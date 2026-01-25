# IdealSelf - Technical Architecture

**Version:** 2.0  
**Last Updated:** January 23, 2026  
**Target Scale:** 100k+ users  
**Deployment:** Hetzner bare-metal server (Docker)

---

## 🎯 Architecture Philosophy

### Core Principles

1. **Server as Source of Truth** - All plan data and progress tracked server-side
2. **Hybrid Model** - Server canonical + client cached for offline support
3. **Scalable by Design** - Phased approach: MVP → 10k → 100k+ users
4. **Security First** - Never trust client data, always validate server-side
5. **Flexible Data Model** - JSONB for flexibility, normalize when needed

---

## 🏗️ System Architecture

### High-Level Overview

```
┌─────────────────┐
│  Mobile App     │
│  (React Native) │
│  + Expo         │
└────────┬────────┘
         │
         │ REST API
         ▼
┌─────────────────┐
│  Backend API     │
│  (Node.js/Express│
│  + Prisma ORM)   │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐  ┌──────────┐
│ Redis  │  │PostgreSQL│
│ Cache  │  │  16      │
│        │  │          │
│Popular │  │JSONB     │
│Plans   │  │Templates │
└────────┘  └──────────┘
```

---

## 📱 Tech Stack

### Mobile: React Native + Expo

**Core Dependencies:**

```json
{
  "expo": "~52.0.0",
  "react-native": "0.76.x",
  "expo-notifications": "latest",
  "@react-navigation/native": "^6.x",
  "expo-secure-store": "latest",
  "axios": "^1.x"
}
```

**Platform Support:**

- ✅ Android (Primary)
- ✅ iOS (Secondary)
- Platform-specific API URL handling (Android: `10.0.2.2`, iOS: `localhost`)

### Backend: Node.js + Express + Prisma

**Core Dependencies:**

```json
{
  "express": "^4.19.0",
  "@prisma/client": "^7.2.0",
  "prisma": "^7.2.0",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3",
  "dotenv": "^16.4.0",
  "cors": "^2.8.5"
}
```

**API Structure:**

```
/api
├── /auth          # Authentication (signup, login)
├── /templates     # Path templates (GET public, POST/PUT/DELETE admin)
├── /paths         # User paths (create, get active, check-in)
└── /health        # Health check
```

### Database: PostgreSQL 16 + Prisma ORM

**Why PostgreSQL + JSONB:**

- ✅ **Compressed storage** - Efficient for nested plan data
- ✅ **Queryable** - Can index and query JSON fields
- ✅ **Versioned** - Easy to track template changes
- ✅ **Flexible** - Can evolve schema without migrations
- ✅ **Fast** - Optimized for JSON operations
- ✅ **Proven at scale** - Used by GitHub, Slack, etc.

---

## 🗄️ Database Schema

### Core Tables

```prisma
// Users
model User {
  id              String   @id @default(uuid())
  email           String   @unique
  passwordHash    String   @map("password_hash")
  role            UserRole @default(USER)
  isPremium       Boolean  @default(false) @map("is_premium")
  preferredMode   String   @default("positive") @map("preferred_mode")
  ghostRunnerName String   @default("Ghost Runner") @map("ghost_runner_name")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")
  
  paths           Path[]
  pushTokens      PushToken[]
}

// Path Templates (Pre-defined and Custom)
model PathTemplate {
  id          String  @id
  name        String
  description String?
  pathLevel   String  @map("path_level") // 'basic', 'intermediate', 'advanced', 'custom'
  isCustom    Boolean @default(false) @map("is_custom")
  version     Int     @default(1)
  totalDays   Int?    @map("total_days")
  dailyHours  Float?  @map("daily_hours")
  
  // Single JSONB field containing full template structure
  templateData Json   @map("template_data")
  
  // Legacy fields (deprecated)
  problems     Json?
  schedule     Json?
  
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")
  
  @@index([pathLevel])
  @@index([isCustom])
}

// User Paths
model Path {
  id            String    @id @default(uuid())
  userId        String    @map("user_id")
  templateId    String    @map("template_id")
  customName    String?   @map("custom_name")
  pathType      PathType  @default(LEARNER) @map("path_type")
  dailyHours    Float     @map("daily_hours")
  daysPerWeek   Int       @default(7) @map("days_per_week")
  startDate     DateTime  @map("start_date")
  status        String    @default("active") // 'active', 'paused', 'completed', 'archived'
  pausedUntil   DateTime? @map("paused_until")
  pausedAtDay   Int?      @map("paused_at_day")
  currentDay    Int       @default(0) @map("current_day")
  totalDays     Int       @map("total_days")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  checkins      Checkin[]
  stats         PathStats?
  
  @@index([userId])
  @@index([status])
}

// Check-ins (Task Completions)
model Checkin {
  id          String   @id @default(uuid())
  pathId      String   @map("path_id")
  problemId   String   @map("problem_id")
  dayNumber   Int      @map("day_number")
  completedAt DateTime @default(now()) @map("completed_at")
  
  path        Path     @relation(fields: [pathId], references: [id], onDelete: Cascade)
  
  @@index([pathId])
  @@index([pathId, dayNumber])
}

// Path Statistics
model PathStats {
  pathId            String   @id @map("path_id")
  largestGap        Int      @default(0) @map("largest_gap")
  largestComeback    Int      @default(0) @map("largest_comeback")
  daysClosingGap     Int      @default(0) @map("days_closing_gap")
  daysFallingBehind  Int      @default(0) @map("days_falling_behind")
  comebackCount      Int      @default(0) @map("comeback_count")
  updatedAt          DateTime @updatedAt @map("updated_at")
  
  path               Path     @relation(fields: [pathId], references: [id], onDelete: Cascade)
}

// Push Tokens (for notifications)
model PushToken {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  token     String   @unique
  platform  String
  createdAt DateTime @default(now()) @map("created_at")
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
}
```

### Template Data Structure (JSONB)

The `templateData` field in `PathTemplate` follows this schema:

```typescript
interface TemplateData {
  type: 'predefined' | 'custom';
  version: string;
  meta: {
    platform?: string;
    defaultLanguage?: string;
    targetRole?: string;
    source?: string;
  };
  difficultyPresets?: {
    [hoursPerDay: string]: {
      label: string;
      conceptDepth: 'light' | 'medium' | 'deep';
      internals: boolean;
      leetcodeCountMultiplier: number;
      practiceWeight: number;
    };
  };
  topicLibrary?: {
    [topicName: string]: {
      priority?: 'mandatory' | 'optional';
      concepts?: string[];
      internals?: string[];
      jsSyntax?: string[];
      leetcode?: string[];
      practice?: string[];
    };
  };
  plans?: {
    [duration: string]: {
      structure: {
        [day: string]: string[]; // Array of topic names
      };
    };
  };
}
```

**See:** `backend/docs/PATH_TEMPLATE_JSON_SCHEMA.md` for full schema documentation.

---

## 🚀 Scaling Strategy (Phased Approach)

### Phase 1: MVP (Current → 10k users)

**Architecture:**

```
Mobile App → Express API → PostgreSQL (JSONB) → Redis Cache
```

**Key Decisions:**

- ✅ Store plan templates as JSONB in `path_templates`
- ✅ Generate plans on-demand from templates
- ✅ Cache popular combinations in Redis
- ✅ Store user's final plan snapshot in `paths` table
- ✅ Stateless plan generation API

**Why This Works:**

- Simple to implement and maintain
- JSONB is queryable (can find plans by topic, difficulty)
- Flexible for custom plans
- Easy to cache in Redis
- Can normalize later if needed

**Performance:**

- Plan generation: <100ms (cached) or <500ms (uncached)
- Database queries: <50ms with proper indexes
- API response time: <200ms average

### Phase 2: Scale (10k → 100k users)

**Additions:**

- Topic library table (if analytics show need)
- Plan analytics table
- Recommendation engine
- A/B testing framework
- Connection pooling optimization
- Read replicas for PostgreSQL

**Keep:**

- JSONB for flexibility
- Redis caching
- Stateless generation

**Performance Targets:**

- Plan generation: <50ms (99% cached)
- Database queries: <30ms
- API response time: <150ms average
- Support 1000+ concurrent users

### Phase 3: Enterprise (100k+ users)

**Consider:**

- Full normalization if query patterns demand it
- Microservices for plan generation
- CDN for plan templates
- Advanced recommendation ML
- Horizontal scaling (multiple API servers)
- Database sharding if needed

**Performance Targets:**

- Plan generation: <30ms
- Database queries: <20ms
- API response time: <100ms average
- Support 10,000+ concurrent users

---

## 🔐 Security Architecture

### Authentication & Authorization

**Current MVP Status:** ⚠️ **Half-Baked**

- Backend has JWT auth endpoints (`/api/auth/signup`, `/api/auth/login`)
- Mobile app uses auto-generated `userId` stored in `expo-secure-store`
- Auth middleware commented out for MVP testing
- **TODO:** Implement full auth flow in mobile app

**Future Implementation:**

- JWT tokens with 7-day expiration
- Refresh token mechanism
- Role-based access control (USER, ADMIN)
- OAuth integration (Google, Apple)

### Data Validation

**Server-Side Validation (Critical):**

1. **Never trust client plan JSON**
   - Always regenerate on server
   - Validate all progress updates
   - Recompute stats server-side

2. **Custom Plan Validation**
   - Sanitize user input
   - Validate structure
   - Check topic references exist
   - Enforce time limits
   - Prevent JSONB injection attacks

3. **Progress Validation**
   - Check day number is valid
   - Verify problem IDs exist
   - Prevent time travel (future check-ins)
   - Rate limiting on check-ins

### Input Security

**Custom Path Builder Security:**

- ✅ **No free-text input** - Users can ONLY select from server-provided lists
- ✅ All topics, problems, concepts come from validated database
- ✅ Prevents JSONB injection attacks
- ✅ Server-side validation before saving
- ✅ Ensures data integrity and consistency

**Predefined Lists (Future):**

```sql
-- Topics Library
CREATE TABLE topics_library (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50),
  difficulty VARCHAR(20),
  is_active BOOLEAN DEFAULT true
);

-- LeetCode Problems Library
CREATE TABLE leetcode_problems (
  id VARCHAR(50) PRIMARY KEY, -- LeetCode slug
  title VARCHAR(200) NOT NULL,
  difficulty VARCHAR(20) NOT NULL,
  topic_id VARCHAR(50) REFERENCES topics_library(id),
  is_validated BOOLEAN DEFAULT true
);
```

---

## 📊 Custom Path & Race Mode Architecture

### Custom Path Builder

**Flow:**

1. User creates custom path (Premium feature)
2. Multi-step form: Basic info → Task selection → Review → Save
3. Tasks selected from predefined lists only (no free text)
4. Server validates and sanitizes before saving
5. Saved to `PathTemplate` with `isCustom: true`

**Database:**

- Custom paths stored in `path_templates` table
- `isCustom: true` flag
- `templateData` JSONB contains validated plan structure
- Creator tracked via `creator_user_id` (future)

### Race Mode (1v1 or Group Competition)

**Core Concept:**

- Multiple users share a custom path
- Each user has independent Shadow (based on their start date)
- Real-time progress comparison
- Leaderboard showing all participants

**Database Schema (Future):**

```prisma
model Race {
  id          String   @id @default(uuid())
  pathId      String   @map("path_id") // Custom path template ID
  shareCode   String   @unique @map("share_code") // e.g., "ABC123"
  visibility  String   @default("private") // 'private', 'public', 'unlisted'
  maxParticipants Int  @default(10) @map("max_participants")
  createdAt   DateTime @default(now()) @map("created_at")
  
  participants RaceParticipant[]
}

model RaceParticipant {
  id          String   @id @default(uuid())
  raceId      String   @map("race_id")
  userId      String   @map("user_id")
  pathId      String   @map("path_id") // User's path instance
  isAnonymous Boolean  @default(false) @map("is_anonymous")
  joinedAt    DateTime @default(now()) @map("joined_at")
  
  race        Race     @relation(fields: [raceId], references: [id])
  user        User     @relation(fields: [userId], references: [id])
  path        Path     @relation(fields: [pathId], references: [id])
  
  @@unique([raceId, userId])
  @@index([raceId])
}
```

**Validation in Race Mode:**

- All task completions validated server-side
- Progress updates verified against plan structure
- Prevents time manipulation
- Prevents fake check-ins
- Ensures fair competition

**Validation Methods (TBD):**

- Screenshot upload verification
- Code submission with automated testing
- Time-based validation (minimum time spent)
- Peer review system
- Combination of above methods

---

## 🔄 Data Flow

### Plan Generation Flow

```
1. User selects: pathLevel, days, hoursPerDay
   ↓
2. Mobile app calls: POST /api/paths
   ↓
3. Backend checks Redis cache for: {pathLevel}-{days}-{hoursPerDay}
   ↓
4a. If cached: Return cached plan
4b. If not cached:
    - Fetch template from PostgreSQL
    - Generate plan using planGenerator
    - Cache in Redis (TTL: 24 hours)
    - Return plan
   ↓
5. Backend creates Path record
   ↓
6. Return path data to mobile app
```

### Check-In Flow

```
1. User marks task as done
   ↓
2. Mobile app calls: POST /api/paths/:pathId/checkin
   Body: { taskId, dayNumber }
   ↓
3. Backend validates:
   - Path exists and belongs to user
   - Day number is valid
   - Task ID exists in template
   ↓
4. Backend creates/updates Checkin record
   ↓
5. Backend updates Path.currentDay if needed
   ↓
6. Backend recalculates gap and updates PathStats
   ↓
7. Return updated path data
```

### Shadow Progress Calculation

```
Shadow Day = floor((Current Date - Start Date) / 1 day) + 1

If path is paused:
  Shadow Day = pausedAtDay (frozen)

Gap = Shadow Day - User Current Day
  Positive = user is behind
  Negative = user is ahead
```

---

## 🚢 Deployment Architecture

### Docker Compose Setup

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: idealself
      POSTGRES_USER: idealself_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://idealself_user:${DB_PASSWORD}@postgres:5432/idealself
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - postgres
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### Environment Variables

```bash
# Database
DB_PASSWORD=your_secure_password
DATABASE_URL=postgresql://idealself_user:${DB_PASSWORD}@localhost:5432/idealself

# Backend
NODE_ENV=production
PORT=3001
JWT_SECRET=your_jwt_secret_min_32_chars

# Redis (Phase 2+)
REDIS_URL=redis://localhost:6379

# Stripe (Future)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Expo (Future)
EXPO_ACCESS_TOKEN=your_expo_token
```

---

## 📈 Performance Optimization

### Caching Strategy

**Redis Cache Keys:**

```
plan:{pathLevel}:{days}:{hoursPerDay} → Generated plan JSON
template:{templateId} → Template data (TTL: 1 hour)
user:{userId}:activePath → Active path data (TTL: 5 minutes)
```

**Cache Invalidation:**

- Plan cache: 24 hours TTL (templates rarely change)
- Template cache: 1 hour TTL (invalidate on template update)
- User path cache: 5 minutes TTL (invalidate on check-in)

### Database Optimization

**Indexes:**

- `users.email` (unique)
- `paths.user_id`
- `paths.status`
- `checkins.path_id`
- `checkins.path_id, day_number` (composite)
- `path_templates.path_level`
- `path_templates.is_custom`

**Query Optimization:**

- Use `include` in Prisma for eager loading
- Limit result sets with pagination
- Use database views for complex queries (future)

### API Optimization

**Response Times (Targets):**

- Health check: <10ms
- Template fetch: <50ms
- Path creation: <200ms
- Check-in: <100ms
- Active path fetch: <50ms

---

## 🔮 Future Enhancements

### Phase 2+ Features

1. **Notification System**
   - Expo Push Notifications
   - iOS Live Activities
   - Android Persistent Notifications
   - Cron jobs for scheduled notifications

2. **Analytics & Monitoring**
   - Error tracking (Sentry)
   - Performance monitoring
   - User analytics
   - Plan effectiveness tracking

3. **Advanced Features**
   - Custom path builder
   - Race mode
   - Comeback leaderboard
   - Export progress reports

4. **Infrastructure**
   - CDN for static assets
   - Load balancing
   - Database read replicas
   - Automated backups

---

## 📝 Development Guidelines

### Code Organization

```
backend/
├── src/
│   ├── controllers/    # Request handlers
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── middleware/     # Auth, validation, etc.
│   ├── lib/            # Prisma client, utilities
│   └── scripts/       # Seed scripts, migrations
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── migrations/     # Migration files
└── docs/               # Documentation

mobile/
├── src/
│   ├── screens/        # React Native screens
│   ├── components/     # Reusable components
│   ├── services/       # API service layer
│   ├── utils/          # Helper functions
│   └── theme/          # Styling constants
```

### Best Practices

1. **Always validate server-side** - Never trust client data
2. **Use TypeScript** - Type safety in mobile app
3. **Error handling** - Proper error messages and logging
4. **Database migrations** - Always use Prisma migrations
5. **Environment variables** - Never commit secrets
6. **Code reviews** - Review all changes before merge

---

**Last Updated:** January 23, 2026  
**Maintained By:** Development Team
