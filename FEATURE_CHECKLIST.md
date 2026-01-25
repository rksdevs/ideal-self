# Feature Implementation Checklist

**Based on:** `product-overview.md`  
**Last Updated:** January 25, 2026  
**Status:** MVP Development Phase (Polished UI)

---

## 🔐 Authentication & User Management

### Status: 🔄 **IN PROGRESS - OTP IMPLEMENTATION**

| Feature | Status | Notes |
|---------|--------|-------|
| OTP-Based Signup (Email/Phone) | ❌ **Not Implemented** | New requirement: 6-digit OTP verification |
| Auto OTP Reading | ❌ **Not Implemented** | Auto-read SMS/Email for OTP |
| Email Verification | ❌ **Not Implemented** | Required before onboarding |
| Phone Verification | ❌ **Not Implemented** | Alternative to email |
| User Login (Email/Password) | ✅ **Complete** | Existing implementation (will be replaced) |
| JWT Token Management | ✅ **Complete** | Handled securely via `expo-secure-store` and AuthContext |
| Session Management | ✅ **Complete** | Auto-login, logout, storage cleanup |
| Password Reset | ❌ **Not Implemented** | Not started |
| Google OAuth Login | ❌ **Not Required** | Explicitly not needed for MVP |
| **Current MVP Workaround** | ⚠️ **Being Removed** | Temp user system being replaced with OTP auth |

**New Requirements:**

- User chooses email OR phone number for signup
- 6-digit OTP sent via chosen method
- Auto-read OTP from SMS/Email (with permissions)
- Only verified users can access onboarding
- Remove temp user system completely

---

## 🎬 Onboarding Flow

### Status: ✅ **MOSTLY COMPLETE**

| Feature | Status | Notes |
|---------|--------|-------|
| Welcome Screen | ✅ **Complete** | `OnboardingWelcomeScreen.tsx` - Basic welcome |
| Screen 1: The Problem | ✅ **Complete** | High-energy "The Gap" screen with neon silhouettes |
| Screen 2: The Shadow | ✅ **Complete** | "Meet Your Shadow" screen with glowing Ghost Runner |
| Screen 3: Mode Selection | ✅ **Complete** | Integrated in flow with modern UI |
| Path Selection Screen | ✅ **Complete** | `PathSelectionScreen.tsx` - Redesigned with translucent cards |
| Time Commitment Screen | ✅ **Complete** | `TimeCommitmentScreen.tsx` - Updated to new UI |
| Ghost Runner Name Screen | ✅ **Complete** | `GhostRunnerNameScreen.tsx` - Updated to new UI |
| Plan Preview Screen | ✅ **Complete** | `PlanPreviewScreen.tsx` - Shows full plan in new theme |
| Start Date Selection | ✅ **Complete** | `StartDateSelectionScreen.tsx` - Full interactive overhaul |
| Post-Selection Ritual | ✅ **Complete** | Replaced generic contract with "The Ritual" commitment screen |
| First Check-In Tutorial | ❌ **Not Implemented** | Missing tutorial after first check-in |
| First Time Falling Behind | ❌ **Not Implemented** | Missing tutorial when gap reaches 2 days |

**Current Flow:**

1. Welcome → Path Selection → Motivation Mode → Ghost Runner Name → Time Commitment → Plan Preview → Start Date Selection → Dashboard

**Missing:**

- Educational screens about Shadow concept
- Mode selection in proper onboarding sequence
- Contract/commitment screen
- Tutorials for first-time experiences

---

## 📱 Path Selection & Management

### Status: ✅ **CORE COMPLETE, PREMIUM PENDING**

| Feature | Status | Notes |
|---------|--------|-------|
| Pre-defined Templates (Basic/Intermediate/Advanced) | ✅ **Complete** | All 9 combinations (3 levels × 3 durations) seeded in DB |
| Path Selection UI | ✅ **Complete** | User selects path level, days, hours per day |
| Template Data Storage (JSONB) | ✅ **Complete** | Templates stored in PostgreSQL with full `templateData` structure |
| Template API | ✅ **Complete** | `GET /api/templates` and `GET /api/templates/:id` |
| Path Creation | ✅ **Complete** | `POST /api/paths` - Creates user path with start date |
| Path Persistence | ✅ **Complete** | Paths saved to database, restored on app restart |
| Free Tier Limit (2 paths) | ❌ **Not Enforced** | No validation preventing 3rd path creation |
| Custom Path Builder | ❌ **Not Implemented** | Premium feature - not started |
| Path Sharing | ❌ **Not Implemented** | Premium feature - not started |
| Social/Race Mode | ❌ **Not Implemented** | Premium feature - not started |
| Path Archive | ❌ **Not Implemented** | No archive functionality |
| Path History | ⚠️ **Partial** | `GET /api/paths/user/:userId` exists but not used in UI |

**Implementation Details:**

- All 9 template combinations available: basic/intermediate/advanced × 7/14/30 days
- Template data includes: `difficultyPresets`, `topicLibrary`, `plans` structure
- Path creation auto-generates user if doesn't exist (MVP workaround)
- Path status: `active`, `paused`, `completed`, `archived` (only `active` used currently)

---

## 🏃 Shadow Dashboard

### Status: ✅ **CORE COMPLETE**

| Feature | Status | Notes |
|---------|--------|-------|
| Side-by-Side Comparison (You vs Shadow) | ✅ **Complete** | Shows day numbers, progress percentages, progress bars |
| Shadow Progress Calculation | ✅ **Complete** | Timestamp-based calculation in `shadowCalculator.ts` |
| Gap Calculation | ✅ **Complete** | Real-time gap (days behind/ahead) with color coding |
| Shadow Current Task Display | ✅ **Complete** | Shows what Shadow is doing right now |
| User Current Day Display | ✅ **Complete** | Shows user's current day and progress |
| Progress Bars (Visual) | ✅ **Complete** | Side-by-side progress bars for You and Shadow |
| Gap Status Styling | ✅ **Complete** | Color-coded: green (on-track), orange (falling-behind), red (crisis) |
| Shadow Status Card | ✅ **Complete** | Shows Shadow's current activity with "LIVE NOW" badge |
| Daily Tasks Display | ✅ **Complete** | Shows tasks for user's current day from template |
| Check-In Buttons | ✅ **Complete** | "Mark Done" buttons for each task |
| Quick Action Buttons | ⚠️ **Partial** | Check-in works, "View Details" and "Pause Path" not implemented |

**Implementation Details:**

- Shadow day calculated from `startDate` using timestamp logic
- Gap calculated as `shadowDay - userDay` (positive = behind)
- Gap status: on-track (0-2), falling-behind (3-7), crisis (8-14), decision-required (15+)
- Tasks fetched from template data based on current day
- Shadow never pauses (unless path is explicitly paused)

---

## ✅ Check-In System

### Status: ✅ **COMPLETE**

| Feature | Status | Notes |
|---------|--------|-------|
| Mark Task as Done | ✅ **Complete** | User can check in tasks via UI |
| Timestamp Recording | ✅ **Complete** | Backend records `completedAt` timestamp |
| Progress Update | ✅ **Complete** | Updates `currentDay` when user progresses |
| Honor System (No Verification) | ✅ **Complete** | No code submission required |
| Check-In API | ✅ **Complete** | `POST /api/paths/:pathId/checkin` |
| Check-In Database Model | ✅ **Complete** | `Checkin` model stores task completions |
| Optimistic UI Updates | ✅ **Complete** | UI updates immediately, reverts on error |
| Task Completion Persistence | ✅ **Complete** | Check-ins saved to database |

**Implementation Details:**

- Check-in creates/updates `Checkin` record with `pathId`, `problemId`, `dayNumber`
- Updates path's `currentDay` if new day reached
- Updates `PathStats` with gap information
- No validation/verification - pure honor system

---

## 📊 Progress Tracking & Visualization

### Status: ✅ **CORE COMPLETE, ADVANCED PENDING**

| Feature | Status | Notes |
|---------|--------|-------|
| Progress Screen | ✅ **Complete** | `PathProgressScreen.tsx` shows real data |
| Gap Display | ✅ **Complete** | Shows current gap in days |
| Timeline Visualization | ✅ **Complete** | Dots showing completed days (user and shadow) |
| Stats Grid | ✅ **Complete** | Current gap, completed days, progress %, status |
| Gap Over Time Graph | ⚠️ **Placeholder** | UI exists but shows static data (no historical gap tracking) |
| Comeback Progress Graph | ❌ **Not Implemented** | Should show when gap ≥ 3 days |
| Discipline Score | ❌ **Not Implemented** | Reflection metric not implemented |
| Comeback History | ❌ **Not Implemented** | Notable comebacks tracking not implemented |
| Topic Breakdown | ⚠️ **Static** | UI exists but shows dummy data |
| Best Streak Tracking | ❌ **Not Implemented** | Not tracked in database |
| Comeback Rate | ❌ **Not Implemented** | Not calculated |

**Implementation Details:**

- Progress screen fetches real path data
- Shows actual gap, completion status, progress percentage
- Timeline dots reflect actual completed days
- Gap graph is placeholder (needs historical data collection)
- `PathStats` model exists but only tracks `largestGap` currently

---

## 🔔 Notification System

### Status: ✅ **CORE COMPLETE (Android)**

| Feature | Status | Notes |
|---------|--------|-------|
| Daily Check-In Reminder | ✅ **Complete** | Narrative messages scheduled based on Shadow progress |
| Gap Threshold Alerts | ✅ **Complete** | Immediate pings at 3, 7, and 14 day gaps |
| Comeback Progress Notifications | ❌ **Not Implemented** | Not started |
| iOS Live Activities | ❌ **N/A** | Android-first logic |
| iOS Dynamic Island | ❌ **N/A** | Android-first logic |
| Android Persistent Notification | ✅ **Complete** | Sticky status ping updated on dashboard load |
| Android Lock Screen Widget | ❌ **Not Implemented** | Not started |
| Notification Copy Framework | ✅ **Complete** | Supportive/Tough Love logic implemented |
| Regret Mode Notifications | ✅ **Complete** | Integrated with narrative logic |
| Positive Mode Notifications | ✅ **Complete** | Integrated with narrative logic |
| Notification Settings | ❌ **Not Implemented** | No settings UI |
| Push Token Management | ⚠️ **Schema Only** | Local notifications used for MVP |

**Implementation Details:**

- No notification infrastructure
- No push notification service integration
- No notification scheduling
- No platform-specific implementations (Live Activities, Dynamic Island, etc.)

---

## 📈 Comeback Mechanics

### Status: ✅ **CORE COMPLETE**

| Feature | Status | Notes |
|---------|--------|-------|
| Gap-Based Behavior States | ✅ **Complete** | Dashboard reacts to gap with color changes |
| State 1: On Track (0-2 days) | ✅ **Complete** | Green status, normal violet Shadow card |
| State 2: Falling Behind (3-7 days) | ✅ **Complete** | Orange crisis card, "Start Comeback Sprint" button |
| State 3: Crisis Mode (8-14 days) | ✅ **Complete** | Red crisis card, urgent messaging |
| State 4: Decision Point (15+ days) | ❌ **Not Implemented** | No modal blocking app usage |
| Comeback Sprint Plans | ✅ **Complete** | ComebackSprintScreen with recovery strategy |
| Comeback Sprint Commitment | ✅ **Complete** | Alert confirmation when user commits |
| Decision Point Modal | ❌ **Not Implemented** | No options: Slow Restart, Extended Path, Full Reset |
| Archive Ghost Feature | ❌ **Not Implemented** | Not started |
| Pause Path Feature | ❌ **Not Implemented** | Schema supports it but no UI |
| Resume Path Flow | ❌ **Not Implemented** | Not started |
| Gap Trend Tracking | ❌ **Not Implemented** | No historical gap data collection |
| Comeback Streak Calculation | ❌ **Not Implemented** | Not tracked |

**Implementation Details:**

- Dynamic UI states based on gap (colors, cards, messaging)
- ComebackSprintScreen shows recovery plan with target reduction
- Shadow Status Card changes color: Violet → Orange → Red
- Crisis alert appears at 3+ day gap with actionable button
- Sprint commitment shows confirmation alert

---

## 💰 Monetization

### Status: ❌ **NOT IMPLEMENTED**

| Feature | Status | Notes |
|---------|--------|-------|
| Stripe/RevenueCat Integration | ❌ **Not Implemented** | Not started |
| Paywall Flows | ❌ **Not Implemented** | No paywall UI |
| Free Tier Enforcement | ❌ **Not Implemented** | No validation for 2-path limit |
| Premium Feature Flags | ❌ **Not Implemented** | No `isPremium` checks in code |
| Subscription Management | ❌ **Not Implemented** | Not started |
| One-Time Purchase (Path Slots) | ❌ **Not Implemented** | Not started |
| Payment Processing | ❌ **Not Implemented** | Not started |
| Receipt Management | ❌ **Not Implemented** | Not started |

**Implementation Details:**

- User model has `isPremium` field but it's not used anywhere
- No payment processing infrastructure
- No paywall triggers
- Free tier limit (2 paths) not enforced

---

## 🎨 UI/UX Features

### Status: ⚠️ **PARTIAL**

| Feature | Status | Notes |
|---------|--------|-------|
| Bottom Navigation | ✅ **Complete** | TabNavigator implemented with Shadow, Progress, Settings |
| Settings Screen | ✅ **Complete** | SettingsScreen.tsx created with Logout functionality |
| Design System v1 | ✅ **Complete** | Glow effects, BackgroundGradients, StandardCard (translucent) |
| Profile Screen | ❌ **Not Implemented** | Not started |
| Mode Toggle (Regret/Positive) | ❌ **Not Implemented** | User has `preferredMode` but can't change it |
| Notification Settings UI | ❌ **Not Implemented** | Not started |
| Account Management | ❌ **Not Implemented** | No account settings |
| Delete Account | ❌ **Not Implemented** | Not started |
| Export Data | ❌ **Not Implemented** | Premium feature - not started |
| Share Progress | ❌ **Not Implemented** | Share button exists but not functional |
| Dark Mode | ❌ **Not Implemented** | Not started |
| Accessibility Features | ❌ **Not Implemented** | Not tested/implemented |

**Implementation Details:**

- Basic navigation structure exists
- Settings screen referenced but not created
- No user preference management UI
- No account management features

---

## 🏆 Premium Features

### Status: ❌ **NOT IMPLEMENTED**

| Feature | Status | Notes |
|---------|--------|-------|
| Custom Path Builder | ❌ **Not Implemented** | Premium feature - not started |
| Comeback Leaderboard | ❌ **Not Implemented** | Premium feature - not started |
| Historical Archive | ❌ **Not Implemented** | Premium feature - not started |
| Advanced Shadow Modes | ❌ **Not Implemented** | Competitive/Supportive modes not started |
| Export Progress Reports | ❌ **Not Implemented** | Premium feature - not started |
| Social/Race Mode | ❌ **Not Implemented** | Premium feature - not started |
| Unlimited Paths | ❌ **Not Enforced** | No limit checking implemented |

---

## 📱 Platform-Specific Features

### Status: ❌ **NOT IMPLEMENTED**

| Feature | Status | Notes |
|---------|--------|-------|
| iOS Live Activities | ❌ **Not Implemented** | Not started |
| iOS Dynamic Island | ❌ **Not Implemented** | Not started |
| iOS Widgets | ❌ **Not Implemented** | Not started |
| iOS Apple Watch Complications | ❌ **Not Implemented** | Not started |
| Android Persistent Notification | ❌ **Not Implemented** | Not started |
| Android Home Screen Widget | ❌ **Not Implemented** | Not started |
| Android Lock Screen Widget | ❌ **Not Implemented** | Not started |

---

## 🔧 Technical Infrastructure

### Status: ✅ **CORE COMPLETE**

| Feature | Status | Notes |
|---------|--------|-------|
| Backend API (Express/Node.js) | ✅ **Complete** | RESTful API with proper routes |
| Database (PostgreSQL) | ✅ **Complete** | Prisma ORM with proper schema |
| Database Migrations | ✅ **Complete** | Prisma migrations working |
| Seed Scripts | ✅ **Complete** | Template seeding script functional |
| Mobile App (React Native/Expo) | ✅ **Complete** | Cross-platform app structure |
| API Service Layer | ✅ **Complete** | Centralized API service with error handling |
| Environment Configuration | ✅ **Complete** | `.env` files for backend, platform detection for mobile |
| Error Handling | ⚠️ **Basic** | Basic error handling, could be improved |
| Logging | ⚠️ **Basic** | Console logs, no structured logging |
| Testing | ❌ **Not Implemented** | No unit tests, integration tests, or E2E tests |
| CI/CD | ❌ **Not Implemented** | Not set up |
| Monitoring/Analytics | ❌ **Not Implemented** | No error tracking or analytics |

**Implementation Details:**

- Backend: Express.js with Prisma ORM
- Database: PostgreSQL with JSONB for template data
- Mobile: React Native with Expo
- API: RESTful endpoints with proper error responses
- Platform detection: Android uses `10.0.2.2`, iOS uses `localhost`

---

## 📋 MVP Launch Criteria (from product-overview.md)

### Core Functionality

| Criterion | Status | Notes |
|----------|--------|-------|
| User can create account and select a path | ✅ **Complete** | Full flow implemented with auth context |
| Shadow progresses automatically based on time | ✅ **Complete** | Timestamp-based calculation working |
| User can check in on problems | ✅ **Complete** | Check-in system functional |
| Gap calculates correctly and updates in real-time | ✅ **Complete** | Gap calculation and display working |
| Notifications send on schedule with correct copy | ✅ **Complete** | Local notifications engine with narrative copy |
| Both Regret and Positive modes work | ✅ **Complete** | UI and notifications react to chosen mode |
| Free tier limits to 2 paths | ❌ **Not Enforced** | No validation |
| Pause feature works | ❌ **Not Implemented** | Schema supports it but no UI/backend logic |

### Quality Standards

| Criterion | Status | Notes |
|----------|--------|-------|
| No crashes in critical flows | ⚠️ **Unknown** | Not thoroughly tested |
| Notification delivery rate >90% | ❌ **N/A** | No notifications |
| Gap calculation accuracy 100% | ✅ **Complete** | Verified in code |
| UI renders correctly on small/large screens | ⚠️ **Unknown** | Not tested on multiple devices |
| Android app works on Android 10+ | ⚠️ **Unknown** | Only tested on emulator |

### Content Quality

| Criterion | Status | Notes |
|----------|--------|-------|
| All notification copy reviewed | ❌ **N/A** | No notifications |
| Regret Mode tested by beta users | ❌ **N/A** | No Regret Mode implementation |
| Onboarding flow tested (80%+ completion) | ⚠️ **Unknown** | Not tested with users |
| At least 3 path templates available | ✅ **Complete** | 9 templates available (3 levels × 3 durations) |

### Business Readiness

| Criterion | Status | Notes |
|----------|--------|-------|
| Stripe/RevenueCat integration | ❌ **Not Implemented** | Not started |
| Paywall triggers correctly | ❌ **Not Implemented** | No paywalls |
| Privacy policy and terms | ❌ **Not Implemented** | Not created |
| App Store listings ready | ❌ **Not Implemented** | Not prepared |
| Support email set up | ❌ **Not Implemented** | Not set up |

### Safety & Ethics

| Criterion | Status | Notes |
|----------|--------|-------|
| User can disable notifications | ❌ **N/A** | No notifications |
| User can delete account | ❌ **Not Implemented** | Not implemented |
| No PII in Comeback Leaderboard | ❌ **N/A** | No leaderboard |
| Late-night check-in prompt | ❌ **Not Implemented** | Not implemented |
| Mental health resources link | ❌ **Not Implemented** | Not added |

---

## 📊 Summary Statistics

### Implementation Status

- **✅ Complete:** 42 features
- **⚠️ Partial/Half-Baked:** 12 features
- **❌ Not Implemented:** 74 features
- **Total Features Tracked:** 128

### By Category

| Category | Complete | Partial | Not Implemented |
|----------|----------|---------|-----------------|
| Authentication | 0 | 2 | 6 |
| Onboarding | 10 | 0 | 3 |
| Path Management | 6 | 2 | 5 |
| Shadow Dashboard | 9 | 1 | 0 |
| Check-In System | 8 | 1 | 0 |
| Progress Tracking | 4 | 2 | 5 |
| Notifications | 8 | 1 | 3 |
| Comeback Mechanics | 0 | 3 | 9 |
| Monetization | 0 | 0 | 8 |
| UI/UX | 4 | 0 | 6 |
| Premium Features | 0 | 0 | 7 |
| Platform-Specific | 0 | 0 | 7 |
| Technical Infrastructure | 9 | 2 | 3 |

---

## 🎯 Priority Recommendations

### Critical for MVP Launch

1.  **Comeback Mechanics** — Implement gap-based UI states (Dashboard turns Red/Orange) and the "Start Comeback Sprint" button.
2.  **Auth Stabilization** — Finalize the Signup/Login flow and remove the "temp user" workaround to ensure data persistence.
3.  **Historical Progress Graph** — Transition the Progress screen graph from static placeholders to real historical gap tracking.
4.  **Pause Path Feature** — Give users the ability to pause the Shadow (essential for retention/sanity).
5.  **Tutorials** — Add micro-tutorials for the first check-in and the first time a user falls behind.

### Important but Not Blocking

1. **Onboarding Education** - Add Shadow explanation screens
4. **Tutorials** - First check-in, first gap experiences

### Future Enhancements

1. **Monetization** - Payment processing and paywalls
2. **Premium Features** - Custom paths, leaderboard, etc.
3. **Platform-Specific** - Live Activities, widgets, etc.
4. **Advanced Analytics** - Detailed tracking and insights

---

## 📝 Notes

### Current MVP Workarounds

1. **Authentication:** Auto-creates users with temp emails when paths are created. Uses `expo-secure-store` for `userId` persistence. No real login flow.

2. **User Management:** Users are created on-demand. No account management UI. No password reset, email verification, etc.

3. **Free Tier:** No enforcement of 2-path limit. Users can create unlimited paths currently.

4. **Mode Selection:** Users select mode during onboarding, but it's not used anywhere (no mode-specific notifications or UI).

5. **Testing:** No automated tests. Manual testing only.

### Technical Debt

1. Auth middleware commented out - needs to be re-enabled when auth is implemented
2. No input validation on many endpoints
3. No rate limiting
4. No request logging/auditing
5. Error messages could be more user-friendly
6. No API versioning
7. No request/response validation middleware

---

**Last Updated:** January 23, 2026  
**Next Review:** After implementing authentication flow
