BEGIN TRANSACTION;

-- =======================================================
-- 1. TABLES DE RÉFÉRENCE (aucune dépendance externe)
-- =======================================================

DROP TABLE IF EXISTS "performance_data" CASCADE;
DROP TABLE IF EXISTS "economy_data" CASCADE;
DROP TABLE IF EXISTS "detailed_matches_player_stats" CASCADE;
DROP TABLE IF EXISTS "detailed_matches_maps" CASCADE;
DROP TABLE IF EXISTS "detailed_matches_overview" CASCADE;
DROP TABLE IF EXISTS "matches" CASCADE;
DROP TABLE IF EXISTS "player_stats" CASCADE;
DROP TABLE IF EXISTS "event_info" CASCADE;
DROP TABLE IF EXISTS "maps_stats" CASCADE;
DROP TABLE IF EXISTS "agents_stats" CASCADE;

CREATE TABLE "agents_stats" (
    "agent_name"        VARCHAR(50)  PRIMARY KEY,
    "total_utilization" NUMERIC(5,1) NOT NULL,
    "map_utilizations"  TEXT
);

CREATE TABLE "maps_stats" (
    "map_name"            VARCHAR(50) PRIMARY KEY,
    "times_played"        INTEGER     NOT NULL DEFAULT 0,
    "attack_win_percent"  VARCHAR(10),
    "defense_win_percent" VARCHAR(10)
);

CREATE TABLE "event_info" (
    "id"         SERIAL       PRIMARY KEY,
    "url"        TEXT,
    "title"      VARCHAR(200) NOT NULL,
    "subtitle"   VARCHAR(200),
    "dates"      VARCHAR(100),
    "prize_pool" VARCHAR(50),
    "location"   VARCHAR(500)
);

CREATE TABLE "player_stats" (
    "player_id"    INTEGER      PRIMARY KEY,
    "player"       VARCHAR(100) NOT NULL,
    "player_name"  VARCHAR(100) NOT NULL,
    "team"         VARCHAR(20),
    "agents"       TEXT,
    "agents_count" SMALLINT,
    "rounds"       INTEGER      NOT NULL DEFAULT 0,
    "rating"       NUMERIC(5,2),
    "acs"          NUMERIC(7,1),
    "kd_ratio"     NUMERIC(5,2),
    "kast"         VARCHAR(10),
    "adr"          NUMERIC(6,1),
    "kpr"          NUMERIC(5,3),
    "apr"          NUMERIC(5,3),
    "fkpr"         NUMERIC(5,3),
    "fdpr"         NUMERIC(5,3),
    "hs_percent"   VARCHAR(10),
    "cl_percent"   VARCHAR(10),
    "clutches"     VARCHAR(20),
    "k_max"        SMALLINT,
    "kills"        INTEGER,
    "deaths"       INTEGER,
    "assists"      INTEGER,
    "first_kills"  SMALLINT,
    "first_deaths" SMALLINT
);

-- =======================================================
-- 2. TABLE PRINCIPALE : MATCHES
-- =======================================================

CREATE TABLE "matches" (
    "match_id" INTEGER      PRIMARY KEY,
    "date"     VARCHAR(30)  NOT NULL,
    "time"     TIME,
    "team1"    VARCHAR(100) NOT NULL,
    "score1"   SMALLINT     NOT NULL DEFAULT 0,
    "team2"    VARCHAR(100) NOT NULL,
    "score2"   SMALLINT     NOT NULL DEFAULT 0,
    "score"    VARCHAR(10),
    "winner"   VARCHAR(100),
    "status"   VARCHAR(20)  DEFAULT 'Completed',
    "week"     VARCHAR(50),
    "stage"    VARCHAR(200)
);

-- =======================================================
-- 3. TABLES DÉPENDANTES (FK déférées pour l'import en bloc)
-- =======================================================

CREATE TABLE "detailed_matches_overview" (
    "match_id"      INTEGER      PRIMARY KEY,
    "match_title"   VARCHAR(300),
    "event"         VARCHAR(200),
    "date"          TIMESTAMP,
    "format"        VARCHAR(5)   CHECK ("format" IN ('Bo3', 'Bo5')),
    "teams"         VARCHAR(200),
    "score"         VARCHAR(10),
    "maps_played"   SMALLINT,
    "patch"         VARCHAR(20),
    "pick_ban_info" TEXT,
    CONSTRAINT fk_dmo_match FOREIGN KEY ("match_id")
        REFERENCES "matches"("match_id") DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE "detailed_matches_maps" (
    "match_id"  INTEGER      NOT NULL,
    "map_name"  VARCHAR(50)  NOT NULL,
    "map_order" SMALLINT     NOT NULL,
    "score"     VARCHAR(10),
    "winner"    VARCHAR(100),
    "duration"  VARCHAR(10),
    "picked_by" VARCHAR(100),
    PRIMARY KEY ("match_id", "map_order"),
    CONSTRAINT fk_dmm_match FOREIGN KEY ("match_id")
        REFERENCES "matches"("match_id") DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE "detailed_matches_player_stats" (
    "id"            BIGSERIAL    PRIMARY KEY,
    "match_id"      INTEGER      NOT NULL,
    "event_name"    VARCHAR(200),
    "event_stage"   TEXT,
    "match_date"    TIMESTAMP,
    "team1"         VARCHAR(100),
    "team2"         VARCHAR(100),
    "score_overall" VARCHAR(10),
    "player_name"   VARCHAR(100),
    "player_id"     INTEGER,
    "player_team"   VARCHAR(100),
    "stat_type"     VARCHAR(10)  NOT NULL CHECK ("stat_type" IN ('overall', 'map')),
    "agent"         VARCHAR(200),
    "rating"        NUMERIC(4,2),
    "acs"           NUMERIC(7,1),
    "k"             SMALLINT,
    "d"             SMALLINT,
    "a"             SMALLINT,
    "kd_diff"       SMALLINT,
    "kast"          VARCHAR(10),
    "adr"           NUMERIC(6,1),
    "hs_percent"    VARCHAR(10),
    "fk"            SMALLINT,
    "fd"            SMALLINT,
    "fk_fd_diff"    SMALLINT,
    "map_name"      VARCHAR(50),
    "map_winner"    VARCHAR(100),
    CONSTRAINT fk_dmps_match FOREIGN KEY ("match_id")
        REFERENCES "matches"("match_id") DEFERRABLE INITIALLY DEFERRED
);

CREATE UNIQUE INDEX uix_dmps
    ON "detailed_matches_player_stats" ("match_id", "player_id", "stat_type", COALESCE("map_name", ''));

CREATE TABLE "economy_data" (
    "match_id"     INTEGER      NOT NULL,
    "map"          VARCHAR(50)  NOT NULL,
    "team"         VARCHAR(100) NOT NULL,
    "pistol_won"   SMALLINT     DEFAULT 0,
    "eco_won"      VARCHAR(20),
    "semi_eco_won" VARCHAR(20),
    "semi_buy_won" VARCHAR(20),
    "full_buy_won" VARCHAR(20),
    PRIMARY KEY ("match_id", "map", "team"),
    CONSTRAINT fk_ed_match FOREIGN KEY ("match_id")
        REFERENCES "matches"("match_id") DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE "performance_data" (
    "match_id"      INTEGER      NOT NULL,
    "map"           VARCHAR(50)  NOT NULL,
    "player"        VARCHAR(100) NOT NULL,
    "team"          VARCHAR(10),
    "agent"         VARCHAR(50),
    "multi_kill_2k" SMALLINT     DEFAULT 0,
    "multi_kill_3k" SMALLINT     DEFAULT 0,
    "multi_kill_4k" SMALLINT     DEFAULT 0,
    "multi_kill_5k" SMALLINT     DEFAULT 0,
    "clutch_1v1"    SMALLINT     DEFAULT 0,
    "clutch_1v2"    SMALLINT     DEFAULT 0,
    "clutch_1v3"    SMALLINT     DEFAULT 0,
    "clutch_1v4"    SMALLINT     DEFAULT 0,
    "clutch_1v5"    SMALLINT     DEFAULT 0,
    "econ"          SMALLINT,
    "pl"            SMALLINT,
    "de"            SMALLINT,
    PRIMARY KEY ("match_id", "map", "player"),
    CONSTRAINT fk_pd_match FOREIGN KEY ("match_id")
        REFERENCES "matches"("match_id") DEFERRABLE INITIALLY DEFERRED
);