/*
  Warnings:

  - Added the required column `daily_hours` to the `paths` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "PathType" AS ENUM ('LEARNER', 'PROFESSIONAL', 'CUSTOM');

-- AlterTable
ALTER TABLE "paths" ADD COLUMN     "daily_hours" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "days_per_week" INTEGER NOT NULL DEFAULT 7,
ADD COLUMN     "path_type" "PathType" NOT NULL DEFAULT 'LEARNER';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "role" "UserRole" NOT NULL DEFAULT 'USER',
ALTER COLUMN "notification_time" SET DEFAULT '20:00:00'::time;
