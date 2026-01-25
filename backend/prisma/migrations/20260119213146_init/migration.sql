-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "is_premium" BOOLEAN NOT NULL DEFAULT false,
    "preferred_mode" TEXT NOT NULL DEFAULT 'positive',
    "notification_time" TIME NOT NULL DEFAULT '20:00:00'::time,
    "ghost_runner_name" TEXT NOT NULL DEFAULT 'Ghost Runner',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paths" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "template_id" TEXT NOT NULL,
    "custom_name" TEXT,
    "start_date" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "paused_until" TIMESTAMP(3),
    "paused_at_day" INTEGER,
    "current_day" INTEGER NOT NULL DEFAULT 0,
    "total_days" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "paths_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checkins" (
    "id" TEXT NOT NULL,
    "path_id" TEXT NOT NULL,
    "problem_id" TEXT NOT NULL,
    "day_number" INTEGER NOT NULL,
    "completed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "path_stats" (
    "path_id" TEXT NOT NULL,
    "largest_gap" INTEGER NOT NULL DEFAULT 0,
    "largest_comeback" INTEGER NOT NULL DEFAULT 0,
    "days_closing_gap" INTEGER NOT NULL DEFAULT 0,
    "days_falling_behind" INTEGER NOT NULL DEFAULT 0,
    "comeback_count" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "path_stats_pkey" PRIMARY KEY ("path_id")
);

-- CreateTable
CREATE TABLE "push_tokens" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "push_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "path_templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "total_days" INTEGER NOT NULL,
    "daily_hours" DOUBLE PRECISION NOT NULL,
    "problems" JSONB NOT NULL,
    "schedule" JSONB NOT NULL,

    CONSTRAINT "path_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comeback_stories" (
    "id" TEXT NOT NULL,
    "user_number" INTEGER NOT NULL,
    "path_template" TEXT NOT NULL,
    "largest_gap" INTEGER NOT NULL,
    "days_to_close" INTEGER NOT NULL,
    "total_days" INTEGER NOT NULL,
    "quote" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comeback_stories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "paths_user_id_idx" ON "paths"("user_id");

-- CreateIndex
CREATE INDEX "paths_status_idx" ON "paths"("status");

-- CreateIndex
CREATE INDEX "checkins_path_id_idx" ON "checkins"("path_id");

-- CreateIndex
CREATE INDEX "checkins_path_id_day_number_idx" ON "checkins"("path_id", "day_number");

-- CreateIndex
CREATE UNIQUE INDEX "push_tokens_token_key" ON "push_tokens"("token");

-- CreateIndex
CREATE INDEX "push_tokens_user_id_idx" ON "push_tokens"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "comeback_stories_user_number_key" ON "comeback_stories"("user_number");

-- CreateIndex
CREATE INDEX "comeback_stories_largest_gap_idx" ON "comeback_stories"("largest_gap" DESC);

-- AddForeignKey
ALTER TABLE "paths" ADD CONSTRAINT "paths_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkins" ADD CONSTRAINT "checkins_path_id_fkey" FOREIGN KEY ("path_id") REFERENCES "paths"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "path_stats" ADD CONSTRAINT "path_stats_path_id_fkey" FOREIGN KEY ("path_id") REFERENCES "paths"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "push_tokens" ADD CONSTRAINT "push_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
