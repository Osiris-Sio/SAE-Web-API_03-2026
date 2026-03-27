/*
  Warnings:

  - The primary key for the `detailed_matches_maps` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `detailed_matches_player_stats` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `detailed_matches_player_stats` table. All the data in the column will be lost.
  - The primary key for the `economy_data` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `event_info` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `event_info` table. All the data in the column will be lost.
  - You are about to drop the column `date` on the `matches` table. All the data in the column will be lost.
  - You are about to drop the column `time` on the `matches` table. All the data in the column will be lost.
  - The primary key for the `users` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `users` table. All the data in the column will be lost.
  - You are about to alter the column `username` on the `users` table. The data in that column could be lost. The data in that column will be cast from `VarChar(100)` to `VarChar(50)`.
  - You are about to drop the `detailed_matches_overview` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[email]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - Made the column `player_id` on table `detailed_matches_player_stats` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `event_id` to the `matches` table without a default value. This is not possible if the table is not empty.
  - Added the required column `player_id` to the `performance_data` table without a default value. This is not possible if the table is not empty.
  - Added the required column `email` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password_hash` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "detailed_matches_overview" DROP CONSTRAINT "detailed_matches_overview_match_id_fkey";

-- AlterTable
ALTER TABLE "detailed_matches_maps" DROP CONSTRAINT "detailed_matches_maps_pkey",
ALTER COLUMN "duration" SET DATA TYPE VARCHAR(20),
ADD CONSTRAINT "detailed_matches_maps_pkey" PRIMARY KEY ("match_id", "map_order", "map_name");

-- AlterTable
ALTER TABLE "detailed_matches_player_stats" DROP CONSTRAINT "detailed_matches_player_stats_pkey",
DROP COLUMN "id",
ADD COLUMN     "det_match_plyr_id" BIGSERIAL NOT NULL,
ALTER COLUMN "event_name" SET DATA TYPE TEXT,
ALTER COLUMN "player_id" SET NOT NULL,
ALTER COLUMN "stat_type" SET DATA TYPE VARCHAR(20),
ALTER COLUMN "rating" SET DATA TYPE DECIMAL(5,2),
ALTER COLUMN "hs_percent" SET DATA TYPE VARCHAR(30),
ADD CONSTRAINT "detailed_matches_player_stats_pkey" PRIMARY KEY ("match_id", "det_match_plyr_id");

-- AlterTable
ALTER TABLE "economy_data" DROP CONSTRAINT "economy_data_pkey",
ALTER COLUMN "map" SET DATA TYPE TEXT,
ADD CONSTRAINT "economy_data_pkey" PRIMARY KEY ("match_id", "map", "team");

-- AlterTable
ALTER TABLE "event_info" DROP CONSTRAINT "event_info_pkey",
DROP COLUMN "id",
ADD COLUMN     "event_id" SERIAL NOT NULL,
ADD CONSTRAINT "event_info_pkey" PRIMARY KEY ("event_id");

-- AlterTable
CREATE SEQUENCE matches_match_id_seq;
ALTER TABLE "matches" DROP COLUMN "date",
DROP COLUMN "time",
ADD COLUMN     "date_matches" VARCHAR(100),
ADD COLUMN     "date_overview" TIMESTAMP(3),
ADD COLUMN     "event" TEXT,
ADD COLUMN     "event_id" INTEGER NOT NULL,
ADD COLUMN     "format" VARCHAR(20),
ADD COLUMN     "maps_played" SMALLINT,
ADD COLUMN     "match_title" VARCHAR(300),
ADD COLUMN     "patch" VARCHAR(20),
ADD COLUMN     "pick_ban_info" TEXT,
ADD COLUMN     "teams" VARCHAR(300),
ADD COLUMN     "time_matches" VARCHAR(50),
ALTER COLUMN "match_id" SET DEFAULT nextval('matches_match_id_seq'),
ALTER COLUMN "status" SET DATA TYPE VARCHAR(50),
ALTER COLUMN "week" SET DATA TYPE VARCHAR(100);
ALTER SEQUENCE matches_match_id_seq OWNED BY "matches"."match_id";

-- AlterTable
ALTER TABLE "performance_data" ADD COLUMN     "player_id" INTEGER NOT NULL,
ALTER COLUMN "team" SET DATA TYPE VARCHAR(100);

-- AlterTable
CREATE SEQUENCE player_stats_player_id_seq;
ALTER TABLE "player_stats" ALTER COLUMN "player_id" SET DEFAULT nextval('player_stats_player_id_seq'),
ALTER COLUMN "player_name" DROP NOT NULL,
ALTER COLUMN "team" SET DATA TYPE VARCHAR(100);
ALTER SEQUENCE player_stats_player_id_seq OWNED BY "player_stats"."player_id";

-- AlterTable
ALTER TABLE "users" DROP CONSTRAINT "users_pkey",
DROP COLUMN "id",
DROP COLUMN "password",
ADD COLUMN     "email" VARCHAR(100) NOT NULL,
ADD COLUMN     "is_admin" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "password_hash" TEXT NOT NULL,
ADD COLUMN     "user_id" SERIAL NOT NULL,
ALTER COLUMN "username" SET DATA TYPE VARCHAR(50),
ADD CONSTRAINT "users_pkey" PRIMARY KEY ("user_id");

-- DropTable
DROP TABLE "detailed_matches_overview";

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "matches" ADD CONSTRAINT "matches_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "event_info"("event_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detailed_matches_player_stats" ADD CONSTRAINT "detailed_matches_player_stats_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "player_stats"("player_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "performance_data" ADD CONSTRAINT "performance_data_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "player_stats"("player_id") ON DELETE RESTRICT ON UPDATE CASCADE;
