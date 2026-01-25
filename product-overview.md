# IdealSelf - Product Overview

**Version:** 2.0  
**Last Updated:** January 23, 2026  
**Purpose:** This document serves as the single source of truth for all product decisions, features, and behavior. Reference this when implementing any feature.

---

## 🎯 Core Product Philosophy

### What We Are

A motivation-as-a-service app that helps users stick to learning paths through a persistent "Shadow" (digital twin) that follows their intended schedule perfectly.

### What We Are NOT

- NOT a LeetCode alternative (we don't provide problem solutions)
- NOT a course platform (we don't teach DSA)
- NOT a gamified todo app (we create emotional accountability, not fantasy rewards)

### Core Belief

**"People will fail, but the one who failed and then caught up is the one who matters."**

### Primary Value Proposition

We don't help you learn DSA. We help you **stick to** learning DSA by showing you what's possible through discipline.

---

## 🧬 The Shadow Mechanic

### What is the Shadow?

The Shadow is a digital twin representing the user's ideal, disciplined self. It:

- Follows the user's chosen path schedule **perfectly**
- Never skips, never procrastinates, never fails
- Operates in real-time (if it's 8 PM Tuesday and the schedule says "solve Binary Search," the Shadow is doing that NOW)
- Never pauses, slows down, or resets automatically
- Maintains its integrity as an aspirational benchmark

### Shadow Behavior Rules

**The Shadow:**

- ✅ Progresses based on timestamp logic (if today is Day 5, Shadow is at Day 5)
- ✅ Shows specific activity ("solving 'Two Sum'", "learning Recursion patterns")
- ✅ Stays visible even when user falls behind
- ✅ Acknowledges user comebacks with subtle tone shifts
- ❌ NEVER stops or pauses unless user explicitly pauses the path
- ❌ NEVER lies about progress or difficulty
- ❌ NEVER adjusts pace automatically

### Shadow Visual Representation

- Semi-transparent avatar in UI (like racing game ghosts)
- Always-on presence (not hidden when user falls behind)
- Shows current activity with timestamp
- Progress bar/timeline showing Shadow's position vs. user's position

---

## 📱 Core Features

### 1. Path Selection & Management

#### Path Types

**Pre-defined Templates:**

- 14-Day Interview Sprint (Working Professionals) - 1.5 hrs/day
- 30-Day Balanced Path (Students/Flexible) - 2-3 hrs/day
- 60-Day Deep Dive (Comprehensive) - 1-2 hrs/day

**Initial Launch Paths:**

- Blind 75 (75 problems, 3 time variants)
- NeetCode 150 (150 problems, 3 time variants)
- Striver SDE Sheet (191 problems, 3 time variants)

**Path Components:**
Each path includes:

- Daily problem allocation
- Topic progression (Arrays → Strings → Trees → DP, etc.)
- Estimated time per day
- Difficulty progression
- Rest days (if applicable)

#### Free Tier Limits

- **2 total paths** (can be run sequentially or concurrently)
- Full access to all Shadow features
- No time limits on path completion
- Access to both Regret and Positive modes

#### Paid Tier ($1.99/month OR $3.99 one-time per additional path)

- Unlimited concurrent paths
- Custom path builder (Premium feature)
- Historical path archive
- Advanced Shadow modes (Competitive, Supportive)
- Comeback Leaderboard access
- Export progress reports
- Social/Race mode (share paths with others)

#### Custom Path Builder (Premium Feature)

**Multi-Step Creation Flow:**

**Step 1: Basic Information**

- Path name (e.g., "My Interview Prep")
- Duration: 7, 14, or 30 days
- Hours per day: 2, 4, or 6 hours
- Description (optional)

**Step 2: Task Selection Matrix**
For each day and hour combination, users select tasks from predefined, validated lists:

- **7 days × 4 hours = 28 task slots** (example)
- Each slot requires selection from:
  - Topics (Arrays, Strings, Trees, DP, etc.)
  - LeetCode Problems (validated list from our database)
  - Concepts (predefined concept library)
  - Practice Types (specific practice activities)

**UI Flow:**

```
Day 1
├── Hour 1: [Dropdown] → Select from Topics/Problems
├── Hour 2: [Dropdown] → Select from Topics/Problems
├── Hour 3: [Dropdown] → Select from Topics/Problems
└── Hour 4: [Dropdown] → Select from Topics/Problems

Day 2
├── Hour 1: [Dropdown] → ...
...
```

**Security & Validation:**

- ✅ **No free-text input** - Users can ONLY select from server-provided lists
- ✅ All topics, problems, concepts come from validated database
- ✅ Prevents JSONB injection attacks
- ✅ Server-side validation before saving
- ✅ Ensures data integrity and consistency

**Step 3: Review & Finalize**

- Complete plan summary
- Time estimate validation
- Gap/overlap checking
- Edit before saving

**Step 4: Save & Share**

- Save to user's custom plans
- Generate share code (e.g., "ABC123")
- Set visibility: Private, Public, or Unlisted
- Share via link or code

#### Social/Race Mode (Premium Feature)

**Core Concept:**
Multiple users can share a custom path and race against each other. Each user has their own Shadow that progresses independently, but they can see each other's progress in real-time.

**Flow:**

1. User A creates a custom path
2. User A shares the path (generates unique share code like "ABC123")
3. User B joins the path using the share code
4. Both users start the path simultaneously (or at different times)
5. Each user has their own Shadow that progresses based on their start time
6. Dashboard shows: "You vs Your Shadow vs Other Participants"

**Race Dashboard View:**

```
┌─────────────────────────────────────┐
│  PATH: Custom DSA Sprint            │
│  Share Code: ABC123                 │
├─────────────────────────────────────┤
│                                     │
│  🏃 Your Shadow: Day 12             │
│  👤 You: Day 10                     │
│                                     │
│  👥 Other Participants:             │
│  ┌─────────────────────────────┐   │
│  │ Alice: Day 11               │   │
│  │ Bob: Day 9                  │   │
│  │ Charlie: Day 8               │   │
│  └─────────────────────────────┘   │
│                                     │
│  Leaderboard:                       │
│  1. Alice (Day 11) 🥇              │
│  2. You (Day 10) 🥈                │
│  3. Bob (Day 9) 🥉                 │
│  4. Charlie (Day 8)                │
│                                     │
└─────────────────────────────────────┘
```

**Key Features:**

- **Independent Shadows:** Each user's Shadow progresses based on their own start date
- **Real-time Progress:** See other participants' current day and progress
- **Leaderboard:** Anonymous or named (user's choice) ranking
- **Privacy Controls:** Users can choose to be anonymous or visible
- **Validation System:** Task completion requires validation to prevent cheating (implementation TBD)

**Validation Methods (To Be Decided):**

- Screenshot upload verification
- Code submission with automated testing
- Time-based validation (minimum time spent)
- Peer review system
- Combination of above methods

**Security in Race Mode:**

- All task completions validated server-side
- Progress updates verified against plan structure
- Prevents time manipulation
- Prevents fake check-ins
- Ensures fair competition

**Sharing Options:**

- **Private:** Only users with share code can join
- **Public:** Listed in public path directory
- **Unlisted:** Accessible via link/code only, not searchable
- **Max Participants:** Configurable limit (default: 10 users)

**Use Cases:**

- Study groups preparing for interviews together
- Friends challenging each other on learning goals
- Online communities sharing learning paths
- Mentors creating paths for mentees

### 2. Shadow Dashboard

**Primary View - Side-by-Side Comparison:**

```
┌─────────────────────────────────────┐
│        YOU    vs.    SHADOW         │
├─────────────────────────────────────┤
│  Day 8/30          Day 12/30        │
│  12 problems       16 problems      │
│  Gap: 4 days behind                 │
│                                     │
│  [Your Progress Bar: 40%]           │
│  [Shadow Progress Bar: 53%]         │
│                                     │
│  Current Task:                      │
│  ❌ Valid Parentheses (skipped)     │
│                                     │
│  Shadow's Current Task:             │
│  ✅ Binary Tree Level Order (8PM)   │
└─────────────────────────────────────┘
```

**Key Elements:**

- Real-time gap calculation (days behind/ahead)
- Current task for both user and Shadow
- Visual progress comparison
- Timestamp showing Shadow's current activity
- Quick action buttons (Check-in, View Details, Pause Path)

### 3. Check-In System

**Simple Binary Tracking:**

- User marks task as "Done" or leaves it unmarked
- No code submission required
- No verification (honor system)
- Timestamp recorded for completion

**Check-In Flow:**

1. User clicks "Mark as Done" on a problem
2. App records timestamp and updates user progress
3. Progress graph updates
4. Gap recalculated
5. Shadow continues regardless

**No Penalties for Honesty:**

- If user skips, they skip (gap grows)
- If user catches up, they catch up (gap shrinks)
- App tracks both accurately

---

## 🔔 Notification Strategy

### Philosophy

**Standard notifications fail because they feel like external commands.**  
**Narrative notifications work because they tell a story about what you're missing RIGHT NOW.**

### Platform-Specific Implementation

#### iOS: Live Activities + Dynamic Island

**Primary Notification Method:**

- Persistent lock screen widget (Live Activities)
- Updates every 5-15 seconds
- Shows Shadow's current task in real-time
- No intrusive pings, just persistent presence

**Dynamic Island Integration:**

```
┌──────────────────────────┐
│  🏃 Shadow: Solving      │
│  "Merge K Sorted Lists"  │
│  Day 12 • 8:47 PM        │
└──────────────────────────┘
```

**Update Frequency:**

- Task changes: Immediate update
- Progress updates: Every 15 minutes
- Gap changes: When user checks in

#### Android: Persistent Notification + Lock Screen Widget

**Always-On Notification:**

```
DisciplinedYou
🏃 Shadow: Day 12/30 - Binary Trees
You: Day 8/30 - 4 days behind
Tap to catch up →
```

**Lock Screen Widget:**

- Shows current gap
- Shadow's current activity
- Quick action to open app

### Notification Copy Framework

#### Copy Style Rules

- ✅ Specific and contextual ("Shadow is solving 'LRU Cache'" not "Time to study")
- ✅ Present tense ("Shadow is doing X" not "You should do X")
- ✅ Fact-based (gap size, current activity) not judgmental
- ❌ NO generic reminders ("Don't forget to practice!")
- ❌ NO commands ("You must study now!")
- ❌ NO excessive emojis or cheerleader language

#### Regret Mode Copy Examples

**Activity Start:**

- "Your Shadow is starting 'Recursion Deep-Dive.' You are currently 3 days behind."
- "Shadow: Day 15, solving 'Binary Tree Maximum Path Sum.' You: Day 11."

**Gap Growing:**

- "The gap is now 5 days. Shadow just completed 'Merge Intervals.'"
- "Shadow has a 7-day streak. Your last check-in was 3 days ago."

**Milestone Missed:**

- "Shadow just hit Day 20/30. You're at Day 14. The gap: 6 days."
- "Shadow completed the Arrays section. You have 4 problems remaining."

#### Positive Mode Copy Examples

**Activity Start:**

- "Shadow is ready for 'Linked Lists.' Join them to stay on track."
- "Next up: 'Valid Parentheses.' Shadow is starting now."

**Gap Closing:**

- "You closed the gap by 1 day! Shadow is 4 days ahead now (was 5)."
- "2 problems today = catching up. Shadow is waiting at Trees."

**Encouragement:**

- "Shadow completed 'Two Sum.' You can do this too."
- "Every problem solved is progress. Shadow believes in you."

### Notification Timing

**Daily Check-In Reminder:**

- Sent at user's preferred study time
- Shows Shadow's scheduled task for that time
- Example: "8:00 PM: Shadow is starting 'Binary Search.' Join?"

**Gap Threshold Alerts:**

- When gap hits 3, 5, 7, 10, 14 days
- Not daily, only when crossing thresholds
- Provides actionable next step

**Comeback Progress:**

- When user closes gap by 2+ days
- Celebrates momentum
- Example: "Gap closed from 8 to 6 days this week. Keep going."

---

## 📊 Comeback Mechanics (Core Differentiator)

### The Problem We're Solving

Users fall behind and quit because:

- The gap feels insurmountable
- They feel shame instead of motivation
- No clear path to recovery

### Our Solution: Explicit Comeback Tracking

The app **celebrates recovery as the real achievement**, not perfect adherence.

### Gap-Based Behavior States

#### State 1: On Track (0-2 Days Behind)

**Status:** "In the race"  
**UI Treatment:** Standard dashboard  
**Notification Style:** Regular motivation  
**Copy Examples:**

- "Shadow: Day 12. You: Day 11. Stay close."
- "1 day behind. One good session closes this."

**No Special Actions Required**

---

#### State 2: Falling Behind (3-7 Days Behind)

**Status:** "Comeback opportunity"  
**UI Treatment:**

- Yellow/orange gap indicator
- "Comeback Progress" mini-graph appears
- Shows gap trend (growing vs. shrinking)

**Notification Style:** Challenge framing  
**Copy Examples:**

- "Shadow is 5 days ahead. This is where discipline is built."
- "Gap: 5 days. Can you close it to 3 by this weekend?"
- "Your Shadow didn't quit when it was hard. Will you?"

**New UI Element - Comeback Progress Graph:**

```
Gap Over Last 7 Days:
Day 1: 3 days behind
Day 2: 4 days behind 📈 (growing)
Day 3: 4 days behind →
Day 4: 3 days behind 📉 (closing!)
Day 5: 3 days behind →
Day 6: 2 days behind 📉 (closing!)
Day 7: 2 days behind →

Comeback Streak: 3 days of closing gap
```

**Actions Available:**

- Continue as normal
- View Comeback Sprint suggestion (optional)

---

#### State 3: Crisis Mode (8-14 Days Behind)

**Status:** "Comeback Sprint Available"  
**UI Treatment:**

- Red gap indicator
- Prominent "Start Comeback Sprint" button
- Warning message appears

**Warning Message:**

```
⚠️ You're 10 days behind your Shadow.

This gap won't close without a plan.
Would you like a Comeback Sprint?

[ View Sprint Plan ] [ I'll Do It My Way ]
```

**Comeback Sprint Feature:**

When activated, shows:

```
🔥 Comeback Sprint Plan

Current Gap: 10 days
Target: Close to 5 days in 7 days

Your Plan:
• Today: Solve 2 problems (close gap by 1 day)
• Tomorrow: Solve 2 problems (close gap by 1 day)
• Wed-Fri: Solve 3 problems each (close gap by 3 days)
• Weekend: Solve 2 problems each (maintain)

By next Tuesday: Gap will be 5 days

This is intense. But you can do it.

[ Start Sprint ] [ Not Ready ]
```

**Sprint Tracking:**

- Daily sprint progress shown
- Notifications reference sprint targets
- "You need 2 more problems today to stay on sprint pace"

**Notification Style:** Tough love + actionable

- "Sprint Day 3: Target is 3 problems. Shadow won't wait."
- "You're behind sprint pace. Need 1 more problem before midnight."
- "Sprint working: Gap was 10, now 8. Keep pushing."

---

#### State 4: Decision Point (15+ Days Behind)

**Status:** "Action Required"  
**UI Treatment:**

- Modal blocks normal app usage
- Forces user to make a choice
- Shows path statistics

**Decision Modal:**

```
⚠️ You're 17 days behind your Shadow.

This gap is too large to close without a decision.
Choose how you want to proceed:

┌─────────────────────────────────────┐
│ Option 1: Slow Restart              │
├─────────────────────────────────────┤
│ • Archive current attempt           │
│ • Shadow resets to Day 1 (new path) │
│ • Old Shadow becomes "Ghost" (stats)│
│ • You start fresh                   │
│                                     │
│ Best for: Wanting a clean slate     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Option 2: Extended Path             │
├─────────────────────────────────────┤
│ • Path extends by 17 days           │
│ • Shadow pauses, waits for you      │
│ • Becomes "Flexible Shadow"         │
│ • Regret Mode locked (Positive only)│
│                                     │
│ Best for: Life got in the way       │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Option 3: Full Reset                │
├─────────────────────────────────────┤
│ • Archive this attempt              │
│ • Start completely fresh            │
│ • Stats show "Attempt #2"           │
│ • Learn from first attempt          │
│                                     │
│ Best for: Wrong path/wrong time     │
└─────────────────────────────────────┘

You must choose to continue.

[ Choose Option ] [ I Need More Time ]
```

**"I Need More Time" leads to Pause feature (see below)**

---

### The Archive Ghost Feature

When user chooses "Slow Restart" or "Full Reset," the old Shadow becomes a transparent "Ghost" visible in background of new attempt.

**Ghost Visualization:**

```
Current Path: Attempt #2
┌─────────────────────────────────────┐
│  Current Shadow: Day 8/30           │
│  You: Day 8/30 ✅ (on track!)       │
│                                     │
│  👻 Ghost (Attempt #1):             │
│  Made it to Day 8, then fell behind │
│  You're already matching your best! │
└─────────────────────────────────────┘
```

**Ghost Purpose:**

- Shows you're not "starting over," you're "leveling up"
- Makes second attempts feel like progress, not failure
- Creates personal benchmark beyond the Shadow

---

### Pause Path Feature

**Available at ANY time, from ANY state**

**Pause Modal:**

```
⏸️ Need a break?

Pausing will:
• Stop Shadow progression
• Stop all notifications
• Preserve current progress

Choose resume date:
[ 3 days ] [ 1 week ] [ 2 weeks ] [ Custom ]

When you resume:
• Shadow resumes from where it paused
• You resume from where you paused
• Gap stays the same

This is not quitting.
This is choosing to fight another day.

[ Confirm Pause ] [ Cancel ]
```

**After Pausing:**

- All notifications stop
- App shows "Paused until [DATE]"
- Can resume early if desired

**Resume Flow:**

```
Welcome back.

You paused on Day 12.
Your Shadow waited.
The gap is still 5 days.

Ready to continue?

[ Resume Path ] [ Extend Pause ]
```

**Pause Limits:**

- Free users: 1 pause per path
- Paid users: Unlimited pauses

---

## 📈 Progress Tracking & Visualization

### Primary Progress View

**The Gap Graph (Most Important):**

```
        Gap Over Time
Days    
Behind  │
 15 ────┤     ╱╲
 10 ────┤    ╱  ╲╱╲
  5 ────┤   ╱      ╲
  0 ────┼──╱────────╲────
 -5 ────┤              ╲
        └─────────────────→
        Day 1      Day 30

📈 Comeback moments: 3
📉 Setback periods: 2
✅ Current trend: Closing gap
```

**Key Metrics Displayed:**

- Current gap (days behind/ahead)
- Gap trend (growing/shrinking/stable)
- Comeback streaks (consecutive days closing gap)
- Total days on track
- Total days behind
- Largest gap overcome

### Secondary Stats

**Discipline Score:**
Not a game score, but a reflection metric.

```
Discipline Reflection

Days closing gap:     12 days
Days falling behind:   8 days
Ratio:                60% comeback rate

You fall behind, but you catch up.
That's what matters.
```

**Comeback History:**

```
Notable Comebacks:

Week 2: Fell to 7 days behind
        Closed to 3 days in 5 days
        
Week 4: Fell to 5 days behind
        Closed to 1 day in 3 days

Your pattern: You recover when challenged.
```

### Path Completion Summary

**Shown at 100% or when path time expires:**

```
🎉 Path Complete

30-Day Blind 75 Journey
Started: Jan 1, 2026
Completed: Feb 5, 2026 (35 days actual)

Your Stats:
• Problems solved: 75/75 ✅
• Days on schedule: 18
• Days behind: 12
• Largest gap: 8 days
• Largest comeback: 8 → 2 days in 1 week

Shadow's Stats:
• Problems solved: 75/75 ✅
• Days on schedule: 30 (perfect)
• Never fell behind

Your Achievement:
You fell behind. You caught up.
You finished.

That's discipline.

[ Share Achievement ] [ Start New Path ] [ View Details ]
```

---

## 🏆 Comeback Leaderboard (Paid Feature)

### Philosophy

**NOT a game leaderboard. An emotional achievement board.**

We celebrate:

- Resilience, not perfection
- Recovery, not flawless execution
- Real human struggle, not fantasy points

### What We Track (Anonymous)

**Comeback Stories (not scores):**

```
Recent Comebacks

User #4721
• Fell 14 days behind on NeetCode 150
• Closed gap in 8 days
• Completed path in 52 days total
• "I thought I'd quit. I didn't."

User #2103  
• Failed first attempt at Day 12
• Restarted with Slow Restart
• Completed second attempt on schedule
• "Attempt #2 is where I found discipline."

User #8834
• Maintained 2-day gap entire path
• Never perfect, never quit
• Finished 32-day path in 34 days
• "Good enough is good enough."
```

### Categories (Not Rankings)

**"Comeback Stories" Tab:**

- Largest gap closed
- Most attempts before completion
- Longest comeback streak
- Highest comeback ratio

**"Resilience" Tab:**

- Users who completed after 15+ day gaps
- Users on Attempt #3+
- Users who never fell more than 3 days behind

**"Just Finished" Tab:**

- Recent completions in last 7 days
- Shows their path journey graph
- Anonymous quotes from users

### User Submission

When user completes a path with significant comeback, app suggests:

```
Your comeback story is inspiring.

You fell 12 days behind and recovered.
Would you like to share your journey
anonymously to inspire others?

[ Share My Story ] [ Keep Private ]
```

**If user shares:**

- Story appears in Comeback Leaderboard
- Completely anonymous (User #XXXX)
- Shows gap graph + one optional quote
- No usernames, no photos, no identifiers

### No Points, No Rankings, No Competition

**We DO NOT show:**

- ❌ "Top 10 users this week"
- ❌ Points or scores
- ❌ Comparative rankings
- ❌ "Beat other users" messaging

**We DO show:**

- ✅ "Others have overcome this too"
- ✅ Real recovery timelines
- ✅ Honest struggle + success
- ✅ "You're not alone" messaging

---

## 💰 Monetization Model

### Free Tier

**2 Total Paths (Forever)**

Includes:

- Full Shadow features (no crippling)
- All pre-defined paths
- Both Regret/Positive modes
- Basic progress tracking
- 1 pause per path
- Live Activities / Persistent notifications

**Does NOT include:**

- Path #3+ (paywall triggers)
- Custom path builder
- Comeback Leaderboard
- Historical archive
- Advanced Shadow modes
- Export/share features

### Paid Tier Options

**Option A: $1.99/month subscription**

- Unlimited concurrent paths
- Custom path builder
- Full historical archive
- Comeback Leaderboard access
- Advanced Shadow modes
- Export progress reports
- Unlimited pauses

**Option B: $3.99 one-time per additional path slot**

- Unlock 1 additional path slot (permanent)
- Can purchase multiple times
- Example: User buys 3 slots = can run 5 paths total

**Our Recommendation:** Offer both, let user choose

### Paywall Trigger Points

**After completing Path #1 (70%+ completion):**

```
🎉 You completed your first path!

[Shows completion graph]

Your Shadow is ready for the next challenge.

You have 1 free path remaining.

[ Start Free Path #2 ] 
[ Unlock Unlimited Paths - $1.99/mo ]
```

**After using both free paths:**

```
You've used both free paths.

Path #1: Blind 75 (Completed)
Path #2: NeetCode 150 (In Progress)

To start another path:

[ Subscribe - $1.99/mo ] 
[ Buy 1 Path Slot - $3.99 ]
[ I'm Good For Now ]
```

**Soft Paywall for Premium Features:**

When user tries to access Comeback Leaderboard:

```
🏆 Comeback Leaderboard

This feature requires DisciplinedYou Premium.

See how others overcame setbacks.
Find inspiration from real comebacks.
Share your own story anonymously.

[ Unlock Premium - $1.99/mo ]
[ Maybe Later ]
```

### Value Justification

**Why users pay $1.99/month:**

- They've already seen it work (completed Path #1)
- They want to run multiple goals (DSA + Side Projects + Fitness)
- They want custom paths (their bootcamp's curriculum)
- They want to see others' comeback stories (emotional connection)
- They want to archive their journey (portfolio piece)

**The app earned the right to ask** because it already helped them achieve something.

---

## 🎨 UI/UX Principles

### Design Philosophy

**Serious, not playful. Reflective, not judgmental.**

### Visual Style

**Color Palette:**

- Shadow: Semi-transparent blue/purple (#6366F1 at 40% opacity)
- User: Solid primary color (#3B82F6)
- Gap Growing: Warm orange/red (#F59E0B → #EF4444)
- Gap Closing: Cool green (#10B981)
- Neutral: Grays for background (#F3F4F6, #1F2937)

**Typography:**

- Headers: Bold, clear (SF Pro Display / Inter)
- Body: Readable, not decorative (SF Pro Text / Inter)
- Metrics: Tabular numbers, monospace for data
- Quotes: Serif for emotional weight (Georgia / Charter)

**Iconography:**

- Minimal, functional
- Shadow represented by ghost icon 👻 or runner 🏃
- No excessive decorations
- No game-like badges

### Tone of Voice

**Written Copy Guidelines:**

- Direct and honest (not sugar-coated)
- Respectful and empowering (not condescending)
- Factual and specific (not vague motivation)
- Present-tense and active (not passive reminders)

**Examples:**

❌ **Don't write:** "You can do it! Just believe in yourself! ✨🌟"  
✅ **Do write:** "Shadow is at Day 12. You're at Day 8. Close the gap."

❌ **Don't write:** "Oops! Looks like someone fell behind! 😅"  
✅ **Do write:** "The gap is 5 days. Here's how to close it."

❌ **Don't write:** "Your Shadow is disappointed in you."  
✅ **Do write:** "Your Shadow is still going. Will you catch up?"

### No Gamification Aesthetics

**We avoid:**

- Cartoon avatars
- Fantasy themes (swords, armor, dragons)
- Excessive animations
- Confetti explosions
- Playful sound effects

**We use:**

- Clean data visualization
- Meaningful progress metrics
- Subtle transitions
- Purposeful micro-interactions
- Respectful acknowledgments

---

## 🛠️ Technical Implementation Notes

### Core Architecture

**Tech Stack Recommendation:**

- **Mobile:** React Native (cross-platform, faster to market)
- **Backend:** Firebase (Firestore + Auth + Cloud Functions)
- **Notifications:**
  - iOS: Apple Push Notification Service + Live Activities API
  - Android: Firebase Cloud Messaging + Persistent Notifications
- **Payments:** RevenueCat or Stripe (subscription management)

### Data Models

**User Profile:**

```javascript
{
  userId: string,
  createdAt: timestamp,
  isPremium: boolean,
  preferredMode: "regret" | "positive",
  notificationSettings: {
    enabled: boolean,
    preferredTime: "HH:MM",
    style: "narrative" | "minimal"
  }
}
```

**Path:**

```javascript
{
  pathId: string,
  userId: string,
  templateId: string, // "blind-75-14day"
  startDate: timestamp,
  status: "active" | "paused" | "completed" | "archived",
  pausedUntil: timestamp | null,
  userProgress: {
    currentDay: number,
    problemsCompleted: number,
    checkIns: [{
      problemId: string,
      completedAt: timestamp
    }]
  },
  shadowProgress: {
    currentDay: number, // Calculated from startDate
    currentTask: string,
    problemsCompleted: number
  },
  stats: {
    largestGap: number,
    largestComeback: number,
    daysClosingGap: number,
    daysFallingBehind: number
  }
}
```

**Path Template:**

```javascript
{
  templateId: string,
  name: "Blind 75 - 14 Day Sprint",
  totalDays: number,
  problemList: ["two-sum", "valid-anagram", ...],
  schedule: [{
    day: number,
    problems: ["problem-id-1", "problem-id-2"],
    topic: "Arrays & Hashing",
    estimatedTime: "1.5 hours"
  }]
}
```

### Shadow Logic

**Timestamp-Based Calculation:**

```javascript
function calculateShadowProgress(path) {
  const daysSinceStart = Math.floor(
    (Date.now() - path.startDate) / (1000 * 60 * 60 * 24)
  );
  
  // If paused, freeze at pause day
  if (path.status === 'paused') {
    return path.shadowProgress.currentDay;
  }
  
  // Shadow progresses linearly with time
  return Math.min(daysSinceStart, path.totalDays);
}

function calculateGap(userDay, shadowDay) {
  return shadowDay - userDay; // Positive = behind, Negative = ahead
}
```

### Notification Engine

**Notification Scheduler:**

```javascript
function scheduleNotifications(path, mode) {
  const gap = calculateGap(path.userProgress.currentDay, path.shadowProgress.currentDay);
  const shadowTask = getCurrentShadowTask(path);
  
  // State-based notification style
  if (gap >= 15) return 'decision-required';
  if (gap >= 8) return 'crisis-mode';
  if (gap >= 3) return 'comeback-opportunity';
  return 'standard';
}
```

**Live Activity Update (iOS):**

```swift
// Update every 15 minutes or on task change
ActivityAttributes {
  shadowDay: Int
  userDay: Int
  currentTask: String
  gap: Int
}
```

### Premium Feature Flags

```javascript
function canAccessFeature(userId, feature) {
  const user = getUser(userId);
  const pathCount = getUserActivePaths(userId).length;
  
  const premiumFeatures = [
    'custom-path-builder',
    'comeback-leaderboard',
    'historical-archive',
    'export-reports',
    'unlimited-paths'
  ];
  
  // Check path count for free tier
  if (!user.isPremium && pathCount >= 2) {
    return false; // Block new path creation
  }
  
  // Check premium features
  if (premiumFeatures.includes(feature) && !user.isPremium) {
    return false;
  }
  
  return true;
}
```

---

## 📋 MVP Feature Checklist

### Phase 1: Core Functionality (Weeks 1-3)

**Must-Have:**

- [ ] User authentication (email/Google)
- [ ] Path selection from 3 pre-defined templates
- [ ] Shadow Dashboard (side-by-side view)
- [ ] Timestamp-based Shadow progression
- [ ] Check-in system (mark problems done)
- [ ] Gap calculation and display
- [ ] Basic notifications (daily reminder)
- [ ] Free tier limit (2 paths max)

**Should-Have:**

- [ ] Live Activities (iOS) / Persistent notification (Android)
- [ ] Regret vs Positive mode toggle
- [ ] Comeback Progress graph (when gap ≥ 3)
- [ ] Pause Path feature
- [ ] Path completion summary

**Nice-to-Have (Later):**

- [ ] Comeback Sprint plans (Crisis mode)
- [ ] Decision Point modal (15+ days)
- [ ] Archive Ghost feature
- [ ] Comeback Leaderboard
- [ ] Custom path builder
- [ ] Export reports

### Phase 2: Monetization (Weeks 4-6)

- [ ] Stripe/RevenueCat integration
- [ ] Paywall flows
- [ ] Premium feature flags
- [ ] Subscription management

### Phase 3: Polish (Weeks 7+)

- [ ] Advanced Shadow modes
- [ ] Detailed analytics
- [ ] Social sharing
- [ ] Community features

---

## 🎯 Success Metrics

### Primary Metrics (Product Health)

**User Retention:**

- Day 7 retention: >40% (did Shadow help for first week?)
- Day 30 retention: >20% (did they complete a path?)
- Path completion rate: >30% (are people finishing?)

**Engagement:**

- Daily active users / Monthly active users ratio
- Average check-ins per week
- Notification open rate: >25%

**Comeback Success:**

- % of users who fall 5+ days behind and recover
- Average gap closed during comeback periods
- Users who complete after falling 10+ days behind

### Secondary Metrics (Business Health)

**Monetization:**

- Free to paid conversion: >10% (after using 2 paths)
- Monthly recurring revenue
- Average revenue per user
- Churn rate: <5% monthly

**Growth:**

- Week-over-week new user growth
- Referral rate (organic sharing)
- App Store rating: >4.5 stars

### Emotional Metrics (Qualitative)

**User Sentiment:**

- "This app made me face myself" - measuring self-awareness impact
- "I didn't quit this time" - measuring perseverance outcomes
- "The Shadow didn't judge me" - measuring emotional safety
- "I finally finished something" - measuring achievement satisfaction

**Sentiment Collection Methods:**

- Post-completion surveys (optional)
- App Store reviews analysis
- Support ticket themes
- Comeback story submissions

**Red Flags to Monitor:**

- Users describing the app as "guilt-inducing" vs. "motivating"
- Reports of anxiety or negative self-talk
- Complaints about Shadow being "unrealistic" or "unfair"
- Users feeling punished rather than challenged

**Positive Signals:**

- Users sharing completion stories organically
- Requests for additional path types
- Users returning for second/third paths
- "Thank you" messages in support tickets

---

## 🚨 Risk Management & Guardrails

### Psychological Safety Considerations

**The Shadow is a tool, not a weapon.**

**Design Guardrails:**

1. **Regret Mode Intensity Limits:**
   - No notifications past 10 PM (respects rest)
   - Maximum 3 notifications per day in crisis mode
   - User can disable Regret Mode at any time
   - First-time users start in Positive Mode (opt-in to Regret)

2. **Mandatory Break Prompts:**
   - If user checks in at 2 AM+, app suggests rest
   - If 7+ consecutive days of activity, app acknowledges (but doesn't require) rest
   - Weekend rest days built into longer paths

3. **Mental Health Triggers:**
   - Never use language like "failure," "loser," "pathetic"
   - Never compare user to others (only to their Shadow)
   - Always provide path to recovery (Comeback Sprint, Pause, Restart)
   - Avoid perfectionist language ("must," "should," "perfect")

4. **Exit Options Always Available:**
   - "Pause Path" accessible from any screen
   - "Delete Path" option in settings (with confirmation)
   - "Disable Notifications" doesn't lock features
   - Can switch to Positive Mode instantly

**Copy Review Checklist (Before Deployment):**

- [ ] Does this notification assume bad intent?
- [ ] Would a struggling person feel worse reading this?
- [ ] Is there a path forward, or just judgment?
- [ ] Does this respect the user's autonomy?
- [ ] Would we be okay if this appeared in a support ticket?

### Misuse Prevention

**Scenarios to Avoid:**

❌ **Eating Disorder Parallel:**

- If users create paths like "30-Day Calorie Restriction"
- If language mirrors restrictive eating patterns
- **Solution:** Exclude fitness/diet path templates in MVP. Stick to learning-focused paths only.

❌ **Toxic Productivity Culture:**

- If users run 5+ concurrent paths (burnout risk)
- If check-ins happen regularly at 3 AM
- **Solution:** Paid tier limits concurrent paths to 5 max. Suggest rest if late-night patterns detected.

❌ **Self-Punishment Tool:**

- If user constantly restarts without completing
- If user only uses Regret Mode and expresses distress
- **Solution:** After 3 failed attempts, suggest Positive Mode or path extension. Offer support resource link.

**Monitoring & Intervention:**

```javascript
// Backend check (runs weekly)
function checkUserWellbeing(userId) {
  const user = getUser(userId);
  const paths = getUserPaths(userId);
  
  const redFlags = {
    excessiveRestarts: paths.filter(p => p.status === 'archived').length > 5,
    lateNightPattern: checkInTimestamps.filter(t => t.hour >= 2 && t.hour <= 5).length > 10,
    neverCompletesPath: paths.every(p => p.userProgress.currentDay < p.totalDays * 0.3),
    onlyRegressMode: user.preferredMode === 'regret' && paths.every(p => p.stats.daysFallingBehind > p.stats.daysClosingGap)
  };
  
  if (Object.values(redFlags).some(flag => flag)) {
    // Send supportive in-app message
    // Suggest mode change or path adjustment
    // Provide mental health resources
  }
}
```

**Support Resources Integration:**

If app detects concerning patterns:

```
We notice you've restarted several times.

Sometimes the path isn't the problem—
it's the timing or the approach.

Would you like to:
[ Try Positive Mode Only ]
[ Extend Current Path ]
[ Talk to Support ]

You're not failing. You're learning what works.
```

---

## 🎬 User Onboarding Flow

### First-Time User Experience

**Goal:** Set expectations correctly. This is not a course, not a game, not magic.

**Onboarding Sequence (4 screens):**

#### Screen 1: The Problem

```
Why do we fail at learning goals?

Not because we can't.
Because we don't stick with it.

[ Next ]
```

#### Screen 2: The Shadow

```
Meet Your Shadow.

Your Shadow is the disciplined version of you.
It follows your plan perfectly.
It never skips. It never quits.

You will fall behind.
Your Shadow won't.

That's the point.

[ Next ]
```

#### Screen 3: The Choice

```
Choose your mode:

POSITIVE MODE
Your Shadow as a companion.
Encouraging. Supportive. Patient.

REGRET MODE  ⚠️
Your Shadow as a mirror.
Honest. Persistent. Unforgiving.

(You can change this anytime.)

[ Choose Mode ]
```

#### Screen 4: Pick Your Path

```
Choose your first path:

[ Blind 75 - 14 Day Sprint ]
  1.5 hrs/day • For interviews soon

[ NeetCode 150 - 30 Day Balanced ]
  2 hrs/day • Comprehensive prep

[ Striver SDE - 60 Day Deep Dive ]
  1-2 hrs/day • Complete mastery

You have 2 free paths.

[ Start Path ]
```

**Post-Selection: The Contract**

```
Starting: Blind 75 - 14 Day Sprint

Your Shadow starts Day 1 at midnight tonight.
Will you?

Your Shadow will solve:
• Day 1: Two Sum, Valid Anagram
• Day 2: Contains Duplicate, Group Anagrams
• Day 3: Top K Frequent Elements, Product of Array

You don't have to be perfect.
But your Shadow will be.

Can you keep up?

[ I'm Ready ] [ Change Path ]
```

### First Check-In Tutorial

After user's first problem completion:

```
✅ You marked "Two Sum" as done.

Your Shadow also completed it.
You're tied at Day 1.

Tomorrow:
• Shadow will move to Day 2
• You can stay on Day 1 or move ahead
• The gap will show how far apart you are

The race has begun.

[ Got It ]
```

### First Time Falling Behind

When gap reaches 2 days for the first time:

```
You're 2 days behind your Shadow.

This will happen. It's normal.
The question is: will you catch up?

The gap will show you the truth.
What you do with that truth is up to you.

[ I'll Catch Up ] [ Tell Me More ]
```

---

## 📱 Platform-Specific Features

### iOS-Specific

**Live Activities Integration:**

```swift
// Lock screen persistent widget
struct ShadowActivity: ActivityAttributes {
    public struct ContentState: Codable, Hashable {
        var shadowDay: Int
        var userDay: Int
        var shadowCurrentTask: String
        var gap: Int
        var gapDirection: String // "growing", "shrinking", "stable"
    }
}
```

**Dynamic Island:**

- Compact: Shadow day + gap number
- Expanded: Full current task + your status
- Tap to open app to check-in

**Widgets:**

- Small: Current gap number + trend arrow
- Medium: Side-by-side progress bars
- Large: Gap graph (last 7 days)

**Apple Watch Complications:**

- Circular: Gap number only
- Rectangular: "Shadow: Day X | You: Day Y"
- Corner: Gap with up/down arrow

### Android-Specific

**Persistent Notification:**

```kotlin
// Always-on notification
NotificationCompat.Builder(context, CHANNEL_ID)
    .setSmallIcon(R.drawable.shadow_icon)
    .setContentTitle("Shadow: Day 12 | You: Day 8")
    .setContentText("Shadow solving: Binary Tree Traversal")
    .setOngoing(true) // Cannot be dismissed
    .setPriority(NotificationCompat.PRIORITY_LOW) // No sound/vibration
```

**Home Screen Widget:**

- 2x2: Current gap + check-in button
- 4x2: Gap graph + Shadow's current task
- 4x4: Full dashboard mini-view

**Lock Screen Widget (Android 14+):**

- Quick glance: Gap number
- Tap to check in without unlocking

---

## 🔄 Future Feature Roadmap

### Phase 4: Community Features (3-6 months post-launch)

**Accountability Partners (Opt-in):**

- Match with one other user on same path
- See each other's gap (not individual days)
- Send pre-written encouragement messages
- No chat, no social media, just accountability

**Anonymous Comebacks Feed:**

- Real-time feed of comeback moments
- "User #4521 just closed their gap from 8 to 5 days"
- "User #1092 completed after falling 12 days behind"
- Purely inspirational, no competition

**Export & Portfolio:**

- Generate PDF report of completed path
- Include gap graph, stats, timeline
- Shareable for resumes/portfolios
- "Completed Blind 75 with 73% adherence despite 2 major setbacks"

### Phase 5: Advanced Shadow Modes (6-12 months)

**Competitive Shadow (Premium):**

- Shadow makes snarky comments when you fall behind
- More aggressive Regret Mode
- **Requires:** User must opt-in AND complete one path successfully first
- **Safety:** Can disable mid-path, has cooldown period before re-enabling

**Supportive Shadow (Premium):**

- Shadow sends encouragement when you're on track
- Celebrates small wins
- Softer than Positive Mode
- For users who respond better to warmth than challenge

**Adaptive Shadow (Premium, Experimental):**

- Shadow slows down if user falls 10+ days behind
- Creates "catch-up windows"
- Controversial: breaks core Shadow integrity
- User must explicitly enable "Adaptive Mode"

### Phase 6: Adjacent Goals (12+ months)

**Expand Beyond DSA:**

- System Design preparation paths
- Side project completion paths (ship in 30 days)
- Research paper reading paths
- Writing/content creation paths

**Custom Path Builder Enhancements:**

- Import from CSV
- Share path templates with others
- Path marketplace (community-created paths)
- Integration with Notion/Obsidian for task lists

---

## 🎓 Learning from Users

### Feedback Collection Strategy

**In-App Feedback Points:**

1. **After first week (Day 7):**

   ```
   You've been with your Shadow for 7 days.
   
   How's it going?
   
   [ Great! ] [ Struggling ] [ It's complicated ]
   ```

   Based on response, ask follow-up:
   - Great → "What's working well?"
   - Struggling → "What feels hard?"
   - Complicated → "Tell us more" (open text)

2. **After path completion:**

   ```
   🎉 Path Complete!
   
   Before you go:
   Did the Shadow help you finish?
   
   [ Yes, significantly ]
   [ Yes, somewhat ]
   [ Not really ]
   [ Made it worse ]
   ```

3. **After falling 10+ days behind:**

   ```
   You're 10 days behind.
   
   Is this because:
   
   [ Life got busy (offer Pause) ]
   [ Lost motivation (offer mode change) ]
   [ Path too hard (offer extension) ]
   [ App not helping (offer feedback) ]
   ```

**Support Ticket Analysis:**

- Weekly review of all support messages
- Tag themes: "too harsh," "too easy," "bug," "feature request"
- Prioritize psychological safety issues
- Monthly summary report to team

**A/B Testing Opportunities:**

Test different notification copy styles:

- Version A: "Shadow is at Day 12. You're at Day 8."
- Version B: "You're 4 days behind. Can you close the gap?"
- Measure: Notification engagement, next-day check-ins, user sentiment

Test gap visualization:

- Version A: Numerical (4 days behind)
- Version B: Visual bar (40% behind)
- Version C: Timeline graph
- Measure: User comprehension, anxiety reports

---

## 📝 Content & Copy Library

### Pre-Written Notification Templates

**Regret Mode - Activity Start:**

1. "Shadow is starting '{problem_name}' right now. You're {gap} days behind."
2. "Your Shadow doesn't wait. It's on Day {shadow_day}. You're on Day {user_day}."
3. "Shadow: {current_task}. You: {gap} days of catching up to do."

**Regret Mode - Gap Growing:**

1. "The gap grew to {gap} days. Shadow doesn't slow down."
2. "Shadow is pulling ahead. Gap is now {gap} days."
3. "You fell further behind. Gap: {gap} days. Will you catch up?"

**Positive Mode - Activity Start:**

1. "Shadow is ready for '{problem_name}'. Join them?"
2. "Next up: {problem_name}. Shadow is waiting for you."
3. "Shadow: Day {shadow_day}. You can catch up. Start with {next_problem}."

**Positive Mode - Gap Closing:**

1. "Gap closed from {old_gap} to {new_gap} days. You're doing it."
2. "Progress. You're {gap} days behind (was {old_gap}). Keep going."
3. "You checked in {streak} days in a row. The gap is shrinking."

**Neutral (Both Modes) - Milestones:**

1. "Shadow reached Day {milestone}. You're at Day {user_day}."
2. "Halfway point. Shadow: {shadow_progress}. You: {user_progress}."
3. "Shadow completed {topic} section. You have {remaining} problems left."

### In-App Microcopy

**Empty States:**

- No paths yet: "Your Shadow is waiting. Choose a path to begin."
- Paused path: "Paused until {date}. Your Shadow is resting too."
- Completed path: "You finished. Your Shadow is proud."

**Error States:**

- Network error: "Can't reach Shadow right now. Your progress is saved."
- Sync failed: "Shadow is ahead. Reconnect to see current gap."

**Confirmation Dialogs:**

- Delete path: "This will archive your progress. Shadow's record stays. Continue?"
- Reset path: "You'll start fresh. Old Shadow becomes a Ghost. Sure?"
- Change mode: "Switching to {mode} Mode. Notifications will change. Okay?"

---

## 🏁 Definition of Done (MVP)

### Launch Criteria (All Must Be True)

**Core Functionality:**

- [ ] User can create account and select a path
- [ ] Shadow progresses automatically based on time
- [ ] User can check in on problems
- [ ] Gap calculates correctly and updates in real-time
- [ ] Notifications send on schedule with correct copy
- [ ] Both Regret and Positive modes work as designed
- [ ] Free tier limits to 2 paths (hard stop at #3)
- [ ] Pause feature works (stops Shadow, stops notifications)

**Quality Standards:**

- [ ] No crashes in critical flows (signup, check-in, path creation)
- [ ] Notification delivery rate >90%
- [ ] Gap calculation accuracy 100% (verified by tests)
- [ ] UI renders correctly on iPhone SE (small) and Pro Max (large)
- [ ] Android app works on Android 10+ (90% of users)

**Content Quality:**

- [ ] All notification copy reviewed for psychological safety
- [ ] Regret Mode tested by 10+ beta users (no reports of distress)
- [ ] Onboarding flow tested (80%+ complete all 4 screens)
- [ ] At least 3 path templates available (Blind 75, NeetCode 150, Striver SDE)

**Business Readiness:**

- [ ] Stripe/RevenueCat integration works (test purchases successful)
- [ ] Paywall triggers correctly (after 2 paths)
- [ ] Privacy policy and terms of service published
- [ ] App Store / Play Store listings ready
- [ ] Support email set up (<support@disciplinedyou.app>)

**Safety & Ethics:**

- [ ] User can disable notifications without losing features
- [ ] User can delete account and all data
- [ ] No personally identifiable info in Comeback Leaderboard
- [ ] Late-night check-in prompt ("Get some rest?") works
- [ ] Mental health resources link added to settings

---

## 🎯 The North Star

**If users say this, we've succeeded:**

> "I've started and quit Blind 75 three times before. This time, I fell behind by 10 days. I thought I'd quit again. But the Shadow kept going, and I realized... I could still finish. I did finish. 45 days instead of 30. But I finished."

**That's the product.**

---

**Document Status:** Complete  
**Version:** 1.0 MVP  
**Last Updated:** January 2026  
**Maintained By:** Product Team  

**Reminder:** This document is the source of truth. Any feature not described here requires a document update before implementation.
