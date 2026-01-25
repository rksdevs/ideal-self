-- AlterTable: Add new columns with defaults/nullable to handle existing data
ALTER TABLE "path_templates" ADD COLUMN "path_level" TEXT;
ALTER TABLE "path_templates" ADD COLUMN "is_custom" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "path_templates" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "path_templates" ADD COLUMN "template_data" JSONB;
ALTER TABLE "path_templates" ADD COLUMN "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "path_templates" ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Make existing columns nullable (they can be derived from template_data)
ALTER TABLE "path_templates" ALTER COLUMN "total_days" DROP NOT NULL;
ALTER TABLE "path_templates" ALTER COLUMN "daily_hours" DROP NOT NULL;

-- Migrate existing data: Create template_data from problems and schedule
-- For existing rows, we'll create a basic structure
UPDATE "path_templates" 
SET 
  "template_data" = jsonb_build_object(
    'type', 'predefined',
    'version', '1.0',
    'meta', jsonb_build_object(
      'platform', 'Ghost Runner',
      'defaultLanguage', 'javascript',
      'targetRole', 'fullstack',
      'migrated', true
    ),
    'topicLibrary', COALESCE("problems", '{}'::jsonb),
    'plans', jsonb_build_object(
      '7', jsonb_build_object('structure', COALESCE("schedule", '{}'::jsonb)),
      '14', jsonb_build_object('structure', COALESCE("schedule", '{}'::jsonb)),
      '30', jsonb_build_object('structure', COALESCE("schedule", '{}'::jsonb))
    ),
    'difficultyPresets', jsonb_build_object(
      '2', jsonb_build_object('label', 'Minimum Viable Prep', 'conceptDepth', 'light', 'internals', false, 'leetcodeCountMultiplier', 0.5, 'practiceWeight', 0.6),
      '4', jsonb_build_object('label', 'Balanced Prep', 'conceptDepth', 'medium', 'internals', true, 'leetcodeCountMultiplier', 1, 'practiceWeight', 0.8),
      '6', jsonb_build_object('label', 'Intensive Prep', 'conceptDepth', 'deep', 'internals', true, 'leetcodeCountMultiplier', 1.5, 'practiceWeight', 1)
    )
  ),
  "path_level" = COALESCE(
    CASE 
      WHEN LOWER("name") LIKE '%basic%' THEN 'basic'
      WHEN LOWER("name") LIKE '%intermediate%' THEN 'intermediate'
      WHEN LOWER("name") LIKE '%advanced%' THEN 'advanced'
      ELSE 'basic'
    END,
    'basic'
  ),
  "is_custom" = false,
  "version" = 1,
  "created_at" = CURRENT_TIMESTAMP,
  "updated_at" = CURRENT_TIMESTAMP
WHERE "template_data" IS NULL;

-- Now make path_level and template_data required (after data migration)
ALTER TABLE "path_templates" ALTER COLUMN "path_level" SET NOT NULL;
ALTER TABLE "path_templates" ALTER COLUMN "template_data" SET NOT NULL;

-- CreateIndex
CREATE INDEX "path_templates_path_level_idx" ON "path_templates"("path_level");
CREATE INDEX "path_templates_is_custom_idx" ON "path_templates"("is_custom");
