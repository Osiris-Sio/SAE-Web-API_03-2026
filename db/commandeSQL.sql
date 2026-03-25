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


-- 2. Fonction suivante qui savoir qui a le plus de chance de remporter un 1v1 entre deux joueurs.
CREATE OR REPLACE FUNCTION get_duel_predict(player_a_name VARCHAR, player_b_name VARCHAR)
RETURNS TEXT AS $$
DECLARE
    -- Scores de puissance (calculés sur l'ACS et le KD de player_stats)
    p_a_power DECIMAL;
    p_b_power DECIMAL;
    -- Probabilités
    prob_a DECIMAL;
    prob_b DECIMAL;
    -- Vainqueur
    winner_name VARCHAR(100);
BEGIN
    -- 1. Calcul du score de puissance pour le Joueur A
    SELECT (acs * 0.4) + (kd_ratio * 60) INTO p_a_power 
    FROM player_stats WHERE player_name ILIKE player_a_name;

    -- 2. Calcul du score de puissance pour le Joueur B
    SELECT (acs * 0.4) + (kd_ratio * 60) INTO p_b_power 
    FROM player_stats WHERE player_name ILIKE player_b_name;

    -- Sécurité si un joueur n'est pas trouvé
    IF p_a_power IS NULL OR p_b_power IS NULL THEN 
        RETURN 'Erreur : Joueurs non trouvés. Veuillez vérifier les noms.'; 
    END IF;

    -- 3. Calcul mathématique de la probabilité relative
    -- Formule : (Power A / Total Power) * 100
    prob_a := ROUND((p_a_power / (p_a_power + p_b_power)) * 100, 2);
    prob_b := 100 - prob_a;

    -- 4. Identification du favori
    IF prob_a > prob_b THEN
        winner_name := player_a_name;
    ELSIF prob_b > prob_a THEN
        winner_name := player_b_name;
    ELSE
        winner_name := 'Égalité';
    END IF;

    -- 5. Résultat textuel direct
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