# PathTemplate JSONB Schema Specification

**Version:** 1.0  
**Date:** January 23, 2026  
**Purpose:** Unified JSONB structure for both pre-defined and custom path templates

---

## Overview

The `PathTemplate` model uses a single JSONB field `templateData` to store the complete template structure. This design supports:
- ✅ Pre-defined paths (static templates from GhostRunnerMap)
- ✅ Custom paths (user-created day/hour task matrices)
- ✅ Future extensions (new path types, features)
- ✅ Versioning and migration support

---

## Schema Structure

### PathTemplate Model (Updated)

```prisma
model PathTemplate {
  id            String   @id
  name          String
  description   String?
  pathLevel     String   @map("path_level")  // 'basic', 'intermediate', 'advanced', 'custom'
  isCustom      Boolean  @default(false) @map("is_custom")
  version       Int      @default(1)
  totalDays     Int?     @map("total_days")  // Optional - can be derived from templateData
  dailyHours    Float?   @map("daily_hours") // Optional - can be derived from templateData
  
  // Single JSONB field containing full template structure
  templateData  Json     @map("template_data")
  
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  @@map("path_templates")
}
```

---

## JSONB Structure: `templateData`

### Type 1: Pre-defined Path Template

For static templates (basic, intermediate, advanced paths):

```json
{
  "type": "predefined",
  "version": "1.0",
  "meta": {
    "platform": "Ghost Runner",
    "defaultLanguage": "javascript",
    "targetRole": "fullstack",
    "source": "ghostRunnerMap"
  },
  "difficultyPresets": {
    "2": {
      "label": "Minimum Viable Prep",
      "conceptDepth": "light",
      "internals": false,
      "leetcodeCountMultiplier": 0.5,
      "practiceWeight": 0.6
    },
    "4": {
      "label": "Balanced Prep",
      "conceptDepth": "medium",
      "internals": true,
      "leetcodeCountMultiplier": 1,
      "practiceWeight": 0.8
    },
    "6": {
      "label": "Intensive Prep",
      "conceptDepth": "deep",
      "internals": true,
      "leetcodeCountMultiplier": 1.5,
      "practiceWeight": 1
    }
  },
  "topicLibrary": {
    "BigO": {
      "priority": "mandatory",
      "concepts": ["Time Complexity", "Space Complexity"],
      "internals": ["Operation Cost Model"],
      "practice": ["Complexity Calculation Exercises"]
    },
    "Arrays": {
      "priority": "mandatory",
      "concepts": ["Indexing", "Traversal"],
      "internals": ["Contiguous Memory"],
      "jsSyntax": ["push", "pop", "slice"],
      "leetcode": ["two-sum", "best-time-to-buy-stock"]
    }
  },
  "plans": {
    "7": {
      "structure": {
        "1": ["BigO", "Arrays"],
        "2": ["Strings"],
        "3": ["HashMap"]
      }
    },
    "14": {
      "structure": {
        "1": ["BigO"],
        "2": ["Arrays"],
        "3": ["Strings"]
      }
    },
    "30": {
      "structure": {
        "week1": ["BigO", "Arrays", "Strings"],
        "week2": ["HashMap", "TwoPointers"]
      }
    }
  }
}
```

### Type 2: Custom Path Template

For user-created paths (day/hour task matrix):

```json
{
  "type": "custom",
  "version": "1.0",
  "meta": {
    "createdBy": "user_id_here",
    "createdAt": "2026-01-23T10:00:00Z",
    "language": "javascript",
    "targetRole": "fullstack"
  },
  "config": {
    "days": 7,
    "hoursPerDay": 4,
    "totalTasks": 28
  },
  "dailySchedule": {
    "1": {
      "hours": {
        "1": {
          "taskType": "topic",
          "taskId": "arrays",
          "estimatedMinutes": 60
        },
        "2": {
          "taskType": "leetcode",
          "taskId": "two-sum",
          "estimatedMinutes": 45
        },
        "3": {
          "taskType": "concept",
          "taskId": "time-complexity",
          "estimatedMinutes": 30
        },
        "4": {
          "taskType": "practice",
          "taskId": "array-practice",
          "estimatedMinutes": 45
        }
      }
    },
    "2": {
      "hours": {
        "1": {
          "taskType": "leetcode",
          "taskId": "best-time-to-buy-stock",
          "estimatedMinutes": 60
        },
        "2": {
          "taskType": "topic",
          "taskId": "strings",
          "estimatedMinutes": 60
        },
        "3": {
          "taskType": "leetcode",
          "taskId": "valid-palindrome",
          "estimatedMinutes": 45
        },
        "4": {
          "taskType": "practice",
          "taskId": "string-practice",
          "estimatedMinutes": 15
        }
      }
    }
  }
}
```

---

## Field Definitions

### Common Fields (Both Types)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | `"predefined" \| "custom"` | ✅ Yes | Template type identifier |
| `version` | `string` | ✅ Yes | Schema version (for migration support) |
| `meta` | `object` | ✅ Yes | Metadata (varies by type) |

### Pre-defined Template Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `difficultyPresets` | `object` | ✅ Yes | Hour-based difficulty configurations |
| `topicLibrary` | `object` | ✅ Yes | Available topics with concepts/problems |
| `plans` | `object` | ✅ Yes | Day-based plan structures (7/14/30) |

### Custom Template Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `config` | `object` | ✅ Yes | Path configuration (days, hours, totals) |
| `dailySchedule` | `object` | ✅ Yes | Day-by-day, hour-by-hour task assignments |

### Task Object (Custom Template)

Each task in `dailySchedule[day].hours[hour]`:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `taskType` | `"topic" \| "leetcode" \| "concept" \| "practice"` | ✅ Yes | Type of task |
| `taskId` | `string` | ✅ Yes | Reference to topic/problem/concept ID |
| `estimatedMinutes` | `number` | ✅ Yes | Estimated time for this task |

---

## Validation Rules

### Pre-defined Templates

1. ✅ `type` must be `"predefined"`
2. ✅ `difficultyPresets` must have keys: `"2"`, `"4"`, `"6"`
3. ✅ `topicLibrary` must contain at least one topic
4. ✅ `plans` must have at least one duration key (`"7"`, `"14"`, or `"30"`)
5. ✅ All topic IDs referenced in `plans` must exist in `topicLibrary`
6. ✅ All LeetCode problem IDs must be valid slugs

### Custom Templates

1. ✅ `type` must be `"custom"`
2. ✅ `config.days` must be one of: `7`, `14`, `30`
3. ✅ `config.hoursPerDay` must be one of: `2`, `4`, `6`
4. ✅ `config.totalTasks` must equal `days × hoursPerDay`
5. ✅ `dailySchedule` must have exactly `config.days` entries
6. ✅ Each day must have exactly `config.hoursPerDay` hour entries
7. ✅ All `taskId` values must reference valid IDs from:
   - `topics_library` (if `taskType === "topic"`)
   - `leetcode_problems` (if `taskType === "leetcode"`)
   - `concepts_library` (if `taskType === "concept"`)
   - `practice_activities` (if `taskType === "practice"`)
8. ✅ `estimatedMinutes` must be > 0 and <= 120 per hour

---

## Migration from Current Schema

If you currently have `problems` and `schedule` fields:

**Option 1: Merge into `templateData`**
```javascript
// Migration script
const template = {
  type: "predefined",
  version: "1.0",
  // ... merge problems and schedule into appropriate structure
  topicLibrary: problems, // or transform as needed
  plans: schedule // or transform as needed
}
```

**Option 2: Keep both (backward compatibility)**
- Keep `problems` and `schedule` for existing templates
- Use `templateData` for new templates
- Gradually migrate old templates

---

## Example: Pre-defined Template (Basic DSA - 14 Days)

```json
{
  "type": "predefined",
  "version": "1.0",
  "meta": {
    "platform": "Ghost Runner",
    "defaultLanguage": "javascript",
    "targetRole": "fullstack"
  },
  "difficultyPresets": {
    "2": { "label": "Minimum Viable Prep", "conceptDepth": "light", "internals": false, "leetcodeCountMultiplier": 0.5, "practiceWeight": 0.6 },
    "4": { "label": "Balanced Prep", "conceptDepth": "medium", "internals": true, "leetcodeCountMultiplier": 1, "practiceWeight": 0.8 },
    "6": { "label": "Intensive Prep", "conceptDepth": "deep", "internals": true, "leetcodeCountMultiplier": 1.5, "practiceWeight": 1 }
  },
  "topicLibrary": {
    "BigO": {
      "priority": "mandatory",
      "concepts": ["Time Complexity", "Space Complexity"],
      "internals": ["Operation Cost Model"],
      "practice": ["Complexity Calculation Exercises"]
    },
    "Arrays": {
      "priority": "mandatory",
      "concepts": ["Indexing", "Traversal", "Mutation vs Copy"],
      "internals": ["Contiguous Memory", "Cache Locality"],
      "jsSyntax": ["push", "pop", "slice", "splice", "map", "filter"],
      "leetcode": ["two-sum", "best-time-to-buy-stock", "contains-duplicate", "remove-duplicates"]
    }
  },
  "plans": {
    "14": {
      "structure": {
        "1": ["BigO"],
        "2": ["Arrays"],
        "3": ["Strings"],
        "4": ["HashMap"],
        "5": ["TwoPointers"],
        "6": ["SlidingWindow"],
        "7": ["Revision"],
        "8": ["Recursion"],
        "9": ["StackBasics"],
        "10": ["MixedPractice"],
        "11": ["LeetcodeMedium"],
        "12": ["WeakAreaFix"],
        "13": ["Mock"],
        "14": ["FinalRevision"]
      }
    }
  }
}
```

---

## Example: Custom Template (7 Days, 4 Hours/Day)

```json
{
  "type": "custom",
  "version": "1.0",
  "meta": {
    "createdBy": "user_abc123",
    "createdAt": "2026-01-23T10:00:00Z",
    "language": "javascript"
  },
  "config": {
    "days": 7,
    "hoursPerDay": 4,
    "totalTasks": 28
  },
  "dailySchedule": {
    "1": {
      "hours": {
        "1": { "taskType": "topic", "taskId": "arrays", "estimatedMinutes": 60 },
        "2": { "taskType": "leetcode", "taskId": "two-sum", "estimatedMinutes": 45 },
        "3": { "taskType": "concept", "taskId": "time-complexity", "estimatedMinutes": 30 },
        "4": { "taskType": "practice", "taskId": "array-practice", "estimatedMinutes": 45 }
      }
    },
    "2": {
      "hours": {
        "1": { "taskType": "leetcode", "taskId": "best-time-to-buy-stock", "estimatedMinutes": 60 },
        "2": { "taskType": "topic", "taskId": "strings", "estimatedMinutes": 60 },
        "3": { "taskType": "leetcode", "taskId": "valid-palindrome", "estimatedMinutes": 45 },
        "4": { "taskType": "practice", "taskId": "string-practice", "estimatedMinutes": 15 }
      }
    }
  }
}
```

---

## Extensibility

### Adding New Fields

To add new features without breaking existing templates:

1. **Add optional fields** to the schema
2. **Use versioning** - increment `version` when making breaking changes
3. **Migration support** - provide migration functions for old versions

### Example: Adding Tags

```json
{
  "type": "predefined",
  "version": "1.1",  // Incremented version
  "meta": {
    // ... existing fields
    "tags": ["interview-prep", "dsa", "javascript"]  // New optional field
  },
  // ... rest of structure
}
```

---

## Querying JSONB

### Find templates by path level
```sql
SELECT * FROM path_templates 
WHERE template_data->>'type' = 'predefined'
  AND path_level = 'basic';
```

### Find custom templates by creator
```sql
SELECT * FROM path_templates 
WHERE template_data->>'type' = 'custom'
  AND template_data->'meta'->>'createdBy' = 'user_abc123';
```

### Find templates with specific topic
```sql
SELECT * FROM path_templates 
WHERE template_data->'topicLibrary' ? 'Arrays';
```

---

## Best Practices

1. ✅ **Always validate** before saving to database
2. ✅ **Use version field** for schema evolution
3. ✅ **Index frequently queried fields** (pathLevel, isCustom)
4. ✅ **Keep structure consistent** within each type
5. ✅ **Document breaking changes** in version history
6. ✅ **Provide migration utilities** for version upgrades

---

**Last Updated:** January 23, 2026  
**Status:** Ready for implementation
