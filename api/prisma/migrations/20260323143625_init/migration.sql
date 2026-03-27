-- CreateTable
CREATE TABLE "agents_stats" (
    "agent_name" VARCHAR(50) NOT NULL,
    "total_utilization" DECIMAL(5,1) NOT NULL,
    "map_utilizations" TEXT,

    CONSTRAINT "agents_stats_pkey" PRIMARY KEY ("agent_name")
);

-- CreateTable
CREATE TABLE "maps_stats" (
    "map_name" VARCHAR(50) NOT NULL,
    "times_played" INTEGER NOT NULL DEFAULT 0,
    "attack_win_percent" VARCHAR(10),
    "defense_win_percent" VARCHAR(10),

    CONSTRAINT "maps_stats_pkey" PRIMARY KEY ("map_name")
);

-- CreateTable
CREATE TABLE "event_info" (
    "id" SERIAL NOT NULL,
    "url" TEXT,
    "title" VARCHAR(200) NOT NULL,
    "subtitle" VARCHAR(200),
    "dates" VARCHAR(100),
    "prize_pool" VARCHAR(50),
    "location" VARCHAR(500),

    CONSTRAINT "event_info_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "player_stats" (
    "player_id" INTEGER NOT NULL,
    "player" VARCHAR(100) NOT NULL,
    "player_name" VARCHAR(100) NOT NULL,
    "team" VARCHAR(20),
    "agents" TEXT,
    "agents_count" SMALLINT,
    "rounds" INTEGER NOT NULL DEFAULT 0,
    "rating" DECIMAL(5,2),
    "acs" DECIMAL(7,1),
    "kd_ratio" DECIMAL(5,2),
    "kast" VARCHAR(10),
    "adr" DECIMAL(6,1),
    "kpr" DECIMAL(5,3),
    "apr" DECIMAL(5,3),
    "fkpr" DECIMAL(5,3),
    "fdpr" DECIMAL(5,3),
    "hs_percent" VARCHAR(10),
    "cl_percent" VARCHAR(10),
    "clutches" VARCHAR(20),
    "k_max" SMALLINT,
    "kills" INTEGER,
    "deaths" INTEGER,
    "assists" INTEGER,
    "first_kills" SMALLINT,
    "first_deaths" SMALLINT,

    CONSTRAINT "player_stats_pkey" PRIMARY KEY ("player_id")
);

-- CreateTable
CREATE TABLE "matches" (
    "match_id" INTEGER NOT NULL,
    "date" VARCHAR(30) NOT NULL,
    "time" VARCHAR(8),
    "team1" VARCHAR(100) NOT NULL,
    "score1" SMALLINT NOT NULL DEFAULT 0,
    "team2" VARCHAR(100) NOT NULL,
    "score2" SMALLINT NOT NULL DEFAULT 0,
    "score" VARCHAR(10),
    "winner" VARCHAR(100),
    "status" VARCHAR(20) DEFAULT 'Completed',
    "week" VARCHAR(50),
    "stage" VARCHAR(200),

    CONSTRAINT "matches_pkey" PRIMARY KEY ("match_id")
);

-- CreateTable
CREATE TABLE "detailed_matches_overview" (
    "match_id" INTEGER NOT NULL,
    "match_title" VARCHAR(300),
    "event" VARCHAR(200),
    "date" TIMESTAMP(3),
    "format" VARCHAR(5),
    "teams" VARCHAR(200),
    "score" VARCHAR(10),
    "maps_played" SMALLINT,
    "patch" VARCHAR(20),
    "pick_ban_info" TEXT,

    CONSTRAINT "detailed_matches_overview_pkey" PRIMARY KEY ("match_id")
);

-- CreateTable
CREATE TABLE "detailed_matches_maps" (
    "match_id" INTEGER NOT NULL,
    "map_name" VARCHAR(50) NOT NULL,
    "map_order" SMALLINT NOT NULL,
    "score" VARCHAR(10),
    "winner" VARCHAR(100),
    "duration" VARCHAR(10),
    "picked_by" VARCHAR(100),

    CONSTRAINT "detailed_matches_maps_pkey" PRIMARY KEY ("match_id","map_order")
);

-- CreateTable
CREATE TABLE "detailed_matches_player_stats" (
    "id" BIGSERIAL NOT NULL,
    "match_id" INTEGER NOT NULL,
    "event_name" VARCHAR(200),
    "event_stage" TEXT,
    "match_date" TIMESTAMP(3),
    "team1" VARCHAR(100),
    "team2" VARCHAR(100),
    "score_overall" VARCHAR(10),
    "player_name" VARCHAR(100),
    "player_id" INTEGER,
    "player_team" VARCHAR(100),
    "stat_type" VARCHAR(10) NOT NULL,
    "agent" VARCHAR(200),
    "rating" DECIMAL(4,2),
    "acs" DECIMAL(7,1),
    "k" SMALLINT,
    "d" SMALLINT,
    "a" SMALLINT,
    "kd_diff" SMALLINT,
    "kast" VARCHAR(10),
    "adr" DECIMAL(6,1),
    "hs_percent" VARCHAR(10),
    "fk" SMALLINT,
    "fd" SMALLINT,
    "fk_fd_diff" SMALLINT,
    "map_name" VARCHAR(50),
    "map_winner" VARCHAR(100),

    CONSTRAINT "detailed_matches_player_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "economy_data" (
    "match_id" INTEGER NOT NULL,
    "map" VARCHAR(50) NOT NULL,
    "team" VARCHAR(100) NOT NULL,
    "pistol_won" SMALLINT DEFAULT 0,
    "eco_won" VARCHAR(20),
    "semi_eco_won" VARCHAR(20),
    "semi_buy_won" VARCHAR(20),
    "full_buy_won" VARCHAR(20),

    CONSTRAINT "economy_data_pkey" PRIMARY KEY ("match_id","map","team")
);

-- CreateTable
CREATE TABLE "performance_data" (
    "match_id" INTEGER NOT NULL,
    "map" VARCHAR(50) NOT NULL,
    "player" VARCHAR(100) NOT NULL,
    "team" VARCHAR(10),
    "agent" VARCHAR(50),
    "multi_kill_2k" SMALLINT DEFAULT 0,
    "multi_kill_3k" SMALLINT DEFAULT 0,
    "multi_kill_4k" SMALLINT DEFAULT 0,
    "multi_kill_5k" SMALLINT DEFAULT 0,
    "clutch_1v1" SMALLINT DEFAULT 0,
    "clutch_1v2" SMALLINT DEFAULT 0,
    "clutch_1v3" SMALLINT DEFAULT 0,
    "clutch_1v4" SMALLINT DEFAULT 0,
    "clutch_1v5" SMALLINT DEFAULT 0,
    "econ" SMALLINT,
    "pl" SMALLINT,
    "de" SMALLINT,

    CONSTRAINT "performance_data_pkey" PRIMARY KEY ("match_id","map","player")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(100) NOT NULL,
    "password" TEXT NOT NULL,
    "token" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_token_key" ON "users"("token");

-- AddForeignKey
ALTER TABLE "detailed_matches_overview" ADD CONSTRAINT "detailed_matches_overview_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detailed_matches_maps" ADD CONSTRAINT "detailed_matches_maps_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detailed_matches_player_stats" ADD CONSTRAINT "detailed_matches_player_stats_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "economy_data" ADD CONSTRAINT "economy_data_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_data" ADD CONSTRAINT "performance_data_match_id_fkey" FOREIGN KEY ("match_id") REFERENCES "matches"("match_id") ON DELETE RESTRICT ON UPDATE CASCADE;
