-- ==========================================
-- 1. NETTOYAGE
-- ==========================================
DROP TABLE IF EXISTS performance_data CASCADE;
DROP TABLE IF EXISTS economy_data CASCADE;
DROP TABLE IF EXISTS detailed_matches_player_stats CASCADE;
DROP TABLE IF EXISTS detailed_matches_maps CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS player_stats CASCADE;
DROP TABLE IF EXISTS event_info CASCADE;
DROP TABLE IF EXISTS maps_stats CASCADE;
DROP TABLE IF EXISTS agents_stats CASCADE;

-- ==========================================
-- 2. TABLES INDÉPENDANTES (Niveau 0)
-- ==========================================

CREATE TABLE agents_stats(
   agent_name VARCHAR(50) PRIMARY KEY,
   total_utilization DECIMAL(5,1) NOT NULL,
   map_utilizations TEXT
);

CREATE TABLE maps_stats(
   map_name VARCHAR(50) PRIMARY KEY,
   times_played INT NOT NULL DEFAULT 0,
   attack_win_percent VARCHAR(10),
   defense_win_percent VARCHAR(10)
);

CREATE TABLE event_info(
   event_id INT PRIMARY KEY, 
   url TEXT,
   title VARCHAR(200) NOT NULL,
   subtitle VARCHAR(200),
   dates VARCHAR(100),
   prize_pool VARCHAR(50),
   location VARCHAR(500)
);

CREATE TABLE player_stats(
   player_id INT PRIMARY KEY,
   player VARCHAR(100) NOT NULL,
   player_name VARCHAR(100),
   team VARCHAR(100),
   agents TEXT,
   agents_count SMALLINT,
   rounds INT NOT NULL DEFAULT 0,
   rating DECIMAL(5,2),
   acs DECIMAL(7,1),
   kd_ratio DECIMAL(5,2),
   kast VARCHAR(10),
   adr DECIMAL(6,1),
   kpr DECIMAL(5,3),
   apr DECIMAL(5,3),
   fkpr DECIMAL(5,3),
   fdpr DECIMAL(5,3),
   hs_percent VARCHAR(10),
   cl_percent VARCHAR(10),
   clutches VARCHAR(20),
   k_max SMALLINT,
   kills INT,
   deaths INT,
   assists INT,
   first_kills SMALLINT,
   first_deaths SMALLINT
);

-- ==========================================
-- 3. TABLE PIVOT (Niveau 1)
-- ==========================================

CREATE TABLE matches(
   match_id INT PRIMARY KEY,
   date_matches VARCHAR(100),
   time_matches VARCHAR(50), 
   team1 VARCHAR(100) NOT NULL,
   score1 SMALLINT NOT NULL DEFAULT 0,
   team2 VARCHAR(100) NOT NULL,
   score2 SMALLINT NOT NULL DEFAULT 0,
   score VARCHAR(10),
   winner VARCHAR(100),
   status VARCHAR(50) DEFAULT 'Completed',
   week VARCHAR(100),
   stage VARCHAR(200),
   match_title VARCHAR(300),
   event TEXT,
   date_overview TIMESTAMP,
   format VARCHAR(20), 
   teams VARCHAR(300),
   maps_played SMALLINT,
   patch VARCHAR(20),
   pick_ban_info TEXT,
   event_id INT NOT NULL REFERENCES event_info(event_id) 
);

-- ==========================================
-- 4. TABLES DÉPENDANTES (Niveau 2)
-- ==========================================

CREATE TABLE detailed_matches_maps(
   match_id INT REFERENCES matches(match_id),
   map_order SMALLINT,
   map_name VARCHAR(50),
   score VARCHAR(10),
   winner VARCHAR(100),
   duration VARCHAR(20),
   picked_by VARCHAR(100),
   PRIMARY KEY(match_id, map_order, map_name)
);

CREATE TABLE detailed_matches_player_stats(
   match_id INT REFERENCES matches(match_id),
   det_match_plyr_id BIGSERIAL,
   event_name TEXT,
   event_stage TEXT,
   match_date TIMESTAMP,
   team1 VARCHAR(100),
   team2 VARCHAR(100),
   score_overall VARCHAR(10),
   player_name VARCHAR(100),
   player_team VARCHAR(100),
   stat_type VARCHAR(20),
   agent VARCHAR(200),
   rating DECIMAL(5,2),
   acs DECIMAL(7,1),
   adr DECIMAL(6,1),
   k SMALLINT,
   d SMALLINT,
   a SMALLINT,
   kd_diff SMALLINT,
   kast VARCHAR(10),
   hs_percent VARCHAR(30),
   fk SMALLINT,
   fd SMALLINT,
   fk_fd_diff SMALLINT,
   map_name VARCHAR(50),
   map_winner VARCHAR(100),
   player_id INT NOT NULL REFERENCES player_stats(player_id),
   PRIMARY KEY(match_id, det_match_plyr_id)
);

CREATE TABLE economy_data(
   match_id INT REFERENCES matches(match_id),
   map TEXT,
   team VARCHAR(100),
   pistol_won SMALLINT DEFAULT 0,
   eco_won VARCHAR(20),
   semi_eco_won VARCHAR(20),
   semi_buy_won VARCHAR(20),
   full_buy_won VARCHAR(20),
   PRIMARY KEY(match_id, map, team)
);

CREATE TABLE performance_data(
   match_id INT REFERENCES matches(match_id),
   map VARCHAR(50),
   player VARCHAR(100),
   team VARCHAR(100),
   agent VARCHAR(50),
   multi_kill_2k SMALLINT DEFAULT 0,
   multi_kill_3k SMALLINT DEFAULT 0,
   multi_kill_4k SMALLINT DEFAULT 0,
   multi_kill_5k SMALLINT DEFAULT 0,
   clutch_1v1 SMALLINT DEFAULT 0,
   clutch_1v2 SMALLINT DEFAULT 0,
   clutch_1v3 SMALLINT DEFAULT 0,
   clutch_1v4 SMALLINT DEFAULT 0,
   clutch_1v5 SMALLINT DEFAULT 0,
   econ SMALLINT,
   pl SMALLINT,
   de SMALLINT,
   player_id INT NOT NULL REFERENCES player_stats(player_id),
   PRIMARY KEY(match_id, map, player)
);

CREATE TABLE users(
   user_id SERIAL PRIMARY KEY,
   username VARCHAR(50) UNIQUE NOT NULL,
   email VARCHAR(100) UNIQUE NOT NULL,
   password_hash TEXT NOT NULL,
   token TEXT UNIQUE,
   is_admin BOOLEAN DEFAULT FALSE,
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TRÈS IMPORTANT : Créer l'event avant d'insérer les matchs
INSERT INTO event_info (event_id, title) VALUES (1, 'Valorant Champions 2024') ON CONFLICT DO NOTHING;   
UPDATE event_info SET url='https://www.vlr.gg/event/2097/valorant-champions-2024', subtitle='The final event of the 2024 circuit', dates='Aug 1 - 25, 2024', prize_pool='\$2,250,000 USD', location='Seoul, Incheon' WHERE event_id=1;

INSERT INTO users (username, email, password_hash, is_admin) VALUES ('Admin', 'admin@valOracle.com', '00c3c687fd5ca9de18468493218306c09ab815811406cf4734392ea47f77f1aa', TRUE);
INSERT INTO users (username, email, password_hash, is_admin) VALUES ('DefaultUser', 'user@valOracle.com', '618e5950370876d75dbf6993e3aff9765975df84cda7c0e1efc2dedbce88ef31', FALSE);

