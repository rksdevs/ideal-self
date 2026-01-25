import "dotenv/config"; // Load environment variables
import prisma from "../lib/prisma.js";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Verify DATABASE_URL is set and valid
if (!process.env.DATABASE_URL) {
  console.error("❌ Error: DATABASE_URL environment variable is not set");
  console.error(
    "   Please ensure .env file exists in backend/ directory with DATABASE_URL",
  );
  console.error("   Format: postgresql://username:password@host:port/database");
  process.exit(1);
}

// Validate DATABASE_URL format
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl.includes("://") || !dbUrl.includes("@")) {
  console.error("❌ Error: DATABASE_URL appears to be malformed");
  console.error(
    "   Expected format: postgresql://username:password@host:port/database",
  );
  console.error(
    `   Got: ${dbUrl.substring(0, 20)}... (truncated for security)`,
  );
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read GhostRunnerMap from local data folder (Deployment friendly)
// Path: backend/src/scripts -> backend/src/data/ghostRunnerMap.json
const ghostRunnerMapPath = join(__dirname, "../data/ghostRunnerMap.json");
let ghostRunnerMap;

try {
  ghostRunnerMap = JSON.parse(readFileSync(ghostRunnerMapPath, "utf-8"));
} catch (error) {
  console.error(`❌ Error reading GhostRunnerMap from: ${ghostRunnerMapPath}`);
  console.error(
    `   Make sure src/data/ghostRunnerMap.json exists in the backend version.`,
  );
  throw error;
}

/**
 * Transform GhostRunnerMap path structure to templateData format
 */
function createTemplateData(pathLevel, days) {
  const pathData = ghostRunnerMap.paths[pathLevel];
  if (!pathData) {
    throw new Error(`Path level "${pathLevel}" not found in GhostRunnerMap`);
  }

  const planStructure = pathData.plans[days.toString()];
  if (!planStructure) {
    throw new Error(
      `Plan for ${days} days not found for path level "${pathLevel}"`,
    );
  }

  return {
    type: "predefined",
    version: "1.0",
    meta: {
      platform: ghostRunnerMap.meta.platform,
      defaultLanguage: ghostRunnerMap.meta.defaultLanguage,
      targetRole: ghostRunnerMap.meta.targetRole,
      source: "ghostRunnerMap",
    },
    difficultyPresets: ghostRunnerMap.difficultyPresets,
    topicLibrary: pathData.topicLibrary,
    plans: {
      [days.toString()]: planStructure,
    },
  };
}

/**
 * Seed pre-defined templates
 */
async function seedTemplates() {
  console.log("🌱 Starting template seeding...\n");

  try {
    // Templates to create - All combinations: basic/intermediate/advanced × 7/14/30 days
    const pathLevels = ["basic", "intermediate", "advanced"];
    const dayOptions = [7, 14, 30];

    const templates = [];

    for (const pathLevel of pathLevels) {
      for (const days of dayOptions) {
        // Skip if path level doesn't exist in ghostRunnerMap
        if (!ghostRunnerMap.paths[pathLevel]) {
          console.log(
            `⚠️  Skipping ${pathLevel}-${days}: Path level not found in GhostRunnerMap`,
          );
          continue;
        }

        // Skip if days option doesn't exist for this path level
        if (!ghostRunnerMap.paths[pathLevel].plans[days.toString()]) {
          console.log(
            `⚠️  Skipping ${pathLevel}-${days}: Plan structure not found`,
          );
          continue;
        }

        const levelNames = {
          basic: "Basic DSA",
          intermediate: "Intermediate DSA",
          advanced: "Advanced DSA",
        };

        const descriptions = {
          basic: {
            7: "Quick sprint through fundamentals. Perfect for time-constrained learners.",
            14: "Foundations: Arrays, Strings, HashMaps, Two Pointers. Perfect for beginners.",
            30: "Comprehensive basic DSA coverage. Steady pace for thorough understanding.",
          },
          intermediate: {
            7: "Fast-paced intermediate concepts. Intensive learning sprint.",
            14: "Problem Solving Layer: Backtracking, Graphs, Advanced Patterns. Fast-paced.",
            30: "Deep dive into intermediate concepts. Balanced learning with practice.",
          },
          advanced: {
            7: "Expert-level sprint. Advanced algorithms and data structures.",
            14: "Comprehensive advanced DSA. Complex problem-solving patterns.",
            30: "Master-level advanced DSA. Deep understanding of complex algorithms.",
          },
        };

        templates.push({
          id: `${pathLevel}-${days}`,
          name: `${levelNames[pathLevel]} (${days} Days)`,
          description:
            descriptions[pathLevel]?.[days] ||
            `${levelNames[pathLevel]} ${days}-day program.`,
          pathLevel: pathLevel,
          days: days,
          totalDays: days,
          dailyHours: 4.0, // Recommended hours
        });
      }
    }

    for (const template of templates) {
      console.log(`📝 Creating template: ${template.name}...`);

      // Create templateData
      const templateData = createTemplateData(
        template.pathLevel,
        template.days,
      );

      // Upsert template (create or update if exists)
      // Note: problems and schedule are legacy fields, set to null for new templates
      const result = await prisma.pathTemplate.upsert({
        where: { id: template.id },
        update: {
          name: template.name,
          description: template.description,
          pathLevel: template.pathLevel,
          totalDays: template.totalDays,
          dailyHours: template.dailyHours,
          templateData: templateData,
          version: 1,
          isCustom: false,
          problems: null, // Legacy field - deprecated
          schedule: null, // Legacy field - deprecated
          updatedAt: new Date(),
        },
        create: {
          id: template.id,
          name: template.name,
          description: template.description,
          pathLevel: template.pathLevel,
          totalDays: template.totalDays,
          dailyHours: template.dailyHours,
          templateData: templateData,
          version: 1,
          isCustom: false,
          problems: null, // Legacy field - deprecated
          schedule: null, // Legacy field - deprecated
        },
      });

      console.log(`   ✅ Created/Updated: ${result.id}`);
      console.log(
        `   📊 Path Level: ${result.pathLevel}, Days: ${result.totalDays}\n`,
      );
    }

    console.log("✨ Template seeding completed successfully!");
    console.log(`\n📋 Summary:`);
    console.log(`   - Created/Updated ${templates.length} templates`);

    // Count by path level
    const byLevel = templates.reduce((acc, t) => {
      acc[t.pathLevel] = (acc[t.pathLevel] || 0) + 1;
      return acc;
    }, {});

    Object.entries(byLevel).forEach(([level, count]) => {
      console.log(
        `   - ${level.charAt(0).toUpperCase() + level.slice(1)}: ${count} templates`,
      );
    });
  } catch (error) {
    console.error("❌ Error seeding templates:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run seed when script is executed directly
seedTemplates()
  .then(() => {
    console.log("\n✅ Seed script completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Seed script failed:", error);
    process.exit(1);
  });

export default seedTemplates;
