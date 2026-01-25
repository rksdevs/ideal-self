-- AlterTable
ALTER TABLE "path_templates" ALTER COLUMN "problems" DROP NOT NULL,
ALTER COLUMN "schedule" DROP NOT NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "notification_time" SET DEFAULT '20:00:00'::time;
