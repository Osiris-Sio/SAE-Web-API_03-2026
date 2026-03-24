-- Ordre d'insertion des tables pour respecter les contraintes et éviter que tout soit à NULL : 

-- 1 event_info (normalement déjà insérer a la création des table mais au cas ou)
-- 2 agents_stats
-- 3 maps_stats
-- 4 player_stats
-- 5 matches (Doit être inséré AVANT tout ce qui suit).
-- 6 detailed_matches_maps
-- 7 detailed_matches_player_stats
-- 8 economy_data
-- 9 performance_data


-- Si besoin de drop la contrainte sur player_id  
ALTER TABLE performance_data ALTER COLUMN player_id DROP NOT NULL;
-- Problème d'insertion de données dans la table performance_data à cause du player_id
ALTER TABLE performance_data ALTER COLUMN player_id SET NOT NULL;
ALTER TABLE detailed_matches_player_stats ALTER COLUMN player_id SET NOT NULL;