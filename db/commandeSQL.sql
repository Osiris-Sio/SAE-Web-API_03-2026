-- 1. Première fonction/trigger pour mettre à jour le KD ratio en temps réel.
CREATE OR REPLACE FUNCTION update_player_kd_ratio()
RETURNS TRIGGER AS $$
DECLARE
    total_kills INT;
    total_deaths INT;
    new_kd DECIMAL(5,2);
BEGIN
    -- 1. Calculer la somme de tous les kills et deaths du joueur concerné
    SELECT SUM(k), SUM(d) 
    INTO total_kills, total_deaths
    FROM detailed_matches_player_stats
    WHERE player_id = NEW.player_id;

    -- 2. Calculer le ratio (Gestion de la division par zéro avec NULLIF)
    -- Si total_deaths est 0, NULLIF le transforme en NULL, et COALESCE met 1 à la place
    new_kd := total_kills::DECIMAL / COALESCE(NULLIF(total_deaths, 0), 1);

    -- 3. Mettre à jour la table principale player_stats
    UPDATE player_stats
    SET kd_ratio = new_kd,
        kills = total_kills,
        deaths = total_deaths
    WHERE player_id = NEW.player_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Le trigger : 

CREATE TRIGGER trigger_update_kd_after_match
AFTER INSERT OR UPDATE ON detailed_matches_player_stats
FOR EACH ROW
EXECUTE FUNCTION update_player_kd_ratio();


-- 2. Fonction suivante qui va permettre de savoir qui a le plus de chance de remporter un 1v1 entre deux joueurs.
CREATE OR REPLACE FUNCTION get_duel_predict(player_a_name VARCHAR, player_b_name VARCHAR)
RETURNS TEXT AS $$
DECLARE
    p_a_power DECIMAL;
    p_b_power DECIMAL;
    prob_a DECIMAL;
    prob_b DECIMAL;
    winner_name VARCHAR(100);
BEGIN
    -- 1. On cherche sur la colonne "player" (le pseudo) au lieu de player_name
    SELECT (acs * 0.4) + (kd_ratio * 60) INTO p_a_power 
    FROM player_stats WHERE player ILIKE player_a_name;

    SELECT (acs * 0.4) + (kd_ratio * 60) INTO p_b_power 
    FROM player_stats WHERE player ILIKE player_b_name;

    IF p_a_power IS NULL OR p_b_power IS NULL THEN 
        RETURN 'Erreur : Joueurs non trouvés ou stats manquantes (ACS/KD).'; 
    END IF;

    prob_a := ROUND((p_a_power / (p_a_power + p_b_power)) * 100, 2);
    prob_b := 100 - prob_a;

    IF prob_a > prob_b THEN winner_name := player_a_name;
    ELSIF prob_b > prob_a THEN winner_name := player_b_name;
    ELSE winner_name := 'Égalité';
    END IF;

    RETURN 'Potentiel gagnant : ' || winner_name || ' (' || 
           player_a_name || ' : ' || prob_a || '% | ' || 
           player_b_name || ' : ' || prob_b || '%)';
END;
$$ LANGUAGE plpgsql;

-- 3. Fonction pour checker le K/D ratio d'un joueur spécifique 
CREATE OR REPLACE FUNCTION get_player_kd(p_name VARCHAR)
RETURNS TEXT AS $$
DECLARE
    v_kd DECIMAL(5,2);
    v_real_name VARCHAR(100);
BEGIN
    -- On récupère le KD et le nom exact 
    SELECT player, kd_ratio INTO v_real_name, v_kd 
    FROM player_stats 
    WHERE player ILIKE p_name;

    -- Si le joueur est trouvé
    IF v_kd IS NOT NULL THEN
        RETURN 'Le KD de ' || v_real_name || ' est de : ' || v_kd;
    ELSE
        -- Si le joueur n'existe pas
        RETURN 'Joueur "' || p_name || '" introuvable.';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Commandes qui permettent la création de plusieurs éléments(maps,agents,players,event,matches)
-- AJOUTER UN EVENT
CREATE OR REPLACE PROCEDURE add_event(id INT, t VARCHAR, u TEXT, sub VARCHAR, d VARCHAR, p VARCHAR, loc VARCHAR) AS $$
BEGIN
    INSERT INTO event_info (event_id, title, url, subtitle, dates, prize_pool, location)
    VALUES (id, t, u, sub, d, p, loc)
    ON CONFLICT (event_id) DO UPDATE SET title = EXCLUDED.title, dates = EXCLUDED.dates;
END; $$ LANGUAGE plpgsql;

-- AJOUTER UN AGENT
CREATE OR REPLACE PROCEDURE add_agent(name VARCHAR, util DECIMAL) AS $$
BEGIN
    INSERT INTO agents_stats (agent_name, total_utilization)
    VALUES (name, util) ON CONFLICT (agent_name) DO NOTHING;
END; $$ LANGUAGE plpgsql;

-- AJOUTER UNE MAP
CREATE OR REPLACE PROCEDURE add_map(name VARCHAR) AS $$
BEGIN
    INSERT INTO maps_stats (map_name, times_played)
    VALUES (name, 0) ON CONFLICT (map_name) DO NOTHING;
END; $$ LANGUAGE plpgsql;

-- AJOUTER UN PLAYER (Profil de base)
CREATE OR REPLACE PROCEDURE add_player(id INT, p_user VARCHAR, p_real_name VARCHAR, t_name VARCHAR) AS $$
BEGIN
    INSERT INTO player_stats (player_id, player, player_name, team)
    VALUES (id, p_user, p_real_name, t_name) ON CONFLICT (player_id) DO NOTHING;
END; $$ LANGUAGE plpgsql;

-- AJOUTER UN MATCH
CREATE OR REPLACE PROCEDURE add_match(
    p_id INT, 
    p_t1 TEXT, 
    p_t2 TEXT, 
    p_e_id INT, 
    p_date TIMESTAMP
) AS $$
BEGIN
    INSERT INTO matches (match_id, team1, team2, event_id, date_overview, status)
    VALUES (p_id, p_t1, p_t2, p_e_id, p_date, 'Upcoming');
END; $$ LANGUAGE plpgsql;

-- Trigger pour initialiser les données d'économie à 0 pour chaque équipe lors de l'insertion d'un match
CREATE OR REPLACE FUNCTION trg_init_match_details() RETURNS TRIGGER AS $$
BEGIN
    -- On crée une ligne d'économie "Global" pour chaque équipe du match
    INSERT INTO economy_data (match_id, team, map) VALUES (NEW.match_id, NEW.team1, 'All Maps');
    INSERT INTO economy_data (match_id, team, map) VALUES (NEW.match_id, NEW.team2, 'All Maps');
    RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER after_match_insert
AFTER INSERT ON matches
FOR EACH ROW EXECUTE FUNCTION trg_init_match_details();


-- Trigger pour mettre à jour les statistiques globales d'un joueur après l'insertion ou la mise à jour de ses performances dans un match
CREATE OR REPLACE FUNCTION trg_update_player_global_stats() RETURNS TRIGGER AS $$
BEGIN
    UPDATE player_stats
    SET 
        kills = (SELECT SUM(k) FROM detailed_matches_player_stats WHERE player_id = NEW.player_id),
        deaths = (SELECT SUM(d) FROM detailed_matches_player_stats WHERE player_id = NEW.player_id),
        kd_ratio = (
            SELECT CAST(SUM(k) AS DECIMAL) / NULLIF(SUM(d), 0) 
            FROM detailed_matches_player_stats 
            WHERE player_id = NEW.player_id
        ),
        acs = (SELECT AVG(acs) FROM detailed_matches_player_stats WHERE player_id = NEW.player_id)
    WHERE player_id = NEW.player_id;
    RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER after_performance_insert
AFTER INSERT OR UPDATE ON detailed_matches_player_stats
FOR EACH ROW EXECUTE FUNCTION trg_update_player_global_stats();
-- Procédure pour ajouter les performances d'un joueur dans un match et mettre à jour les statistiques globales
CREATE OR REPLACE PROCEDURE add_player_performance(
    p_match_id INT,
    p_player_id INT,
    p_map_name TEXT,
    p_agent TEXT,
    p_k INT,
    p_d INT,
    p_a INT,
    p_acs NUMERIC,
    p_adr NUMERIC,
    p_team TEXT
) AS $$
DECLARE
    v_player_name VARCHAR(100);
BEGIN
    -- On récupère le nom du joueur
    SELECT player INTO v_player_name FROM player_stats WHERE player_id = p_player_id;

    IF v_player_name IS NULL THEN
        RAISE EXCEPTION 'Le joueur % n''existe pas.', p_player_id;
    END IF;

    -- Insertion dans detailed_matches_player_stats 
    -- Ajout de 'stat_type' pour satisfaire la contrainte NOT NULL
    INSERT INTO detailed_matches_player_stats (
        match_id, player_id, player_name, player_team, 
        map_name, agent, k, d, a, acs, adr, kd_diff,
        stat_type  -- <-- La colonne qui posait problème
    ) VALUES (
        p_match_id, p_player_id, v_player_name, p_team, 
        p_map_name, p_agent, p_k, p_d, p_a, p_acs, p_adr, (p_k - p_d),
        'Overall'  -- <-- Valeur par défaut (tu peux mettre ce que tu veux)
    );

    -- Insertion dans performance_data
    INSERT INTO performance_data (match_id, map, player, player_id, team, agent)
    VALUES (p_match_id, p_map_name, v_player_name, p_player_id, p_team, p_agent)
    ON CONFLICT DO NOTHING;

END; $$ LANGUAGE plpgsql;

-- tester 
-- Création de l'Event, de la Map et de l'Agent
CALL add_event(888, 'Valo Pro League', 'https://vlr.gg/888', 'Phase Finale', '2026-03', '100k', 'Paris');
CALL add_map('Ascent');
CALL add_agent('Jett', 0.85);

-- Création du Joueur
CALL add_player(888, 'ScreaM', 'Adil Benrlitom', 'Karmine Corp');

-- Création du Match (Ceci déclenche le trigger d'économie)
CALL add_match(888, 'Karmine Corp', 'Fnatic', 888, '2026-03-26 20:00:00');

SELECT * FROM economy_data WHERE match_id = 888;
-- Doit afficher 2 lignes (Karmine Corp et Fnatic) avec la map 'All Maps'.

-- Ajout d'une performance (Ceci déclenche le trigger de KD/ACS global)
CALL add_player_performance(
    888,           -- match_id
    888,           -- player_id
    'Ascent',      -- map
    'Jett',        -- agent
    25,            -- kills
    10,            -- deaths
    5,             -- assists
    320.5,         -- acs
    165.0,         -- adr
    'Karmine Corp' -- team
);

-- 1. Vérifier si le KD global a été calculé (25/10 = 2.5)
SELECT player, kills, deaths, kd_ratio, acs FROM player_stats WHERE player_id = 888;

-- 2. Vérifier si la ligne de performance détaillée est présente
SELECT * FROM detailed_matches_player_stats WHERE match_id = 888 AND player_id = 888;

-- Test des fonctions de lecture (Front-end)
-- Enfin, on teste les fonctions qui renvoient du texte pour ton interface.

-- Test de la phrase KD
SELECT get_player_kd('ScreaM');

-- Test de la prédiction de duel (nécessite un deuxième joueur, ex: ton TestPlayer 999)
SELECT get_duel_predict('ScreaM', 'TestPlayer');