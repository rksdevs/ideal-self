# IdealSelf MVP Status Checklist

This checklist reflects the **current working state** of the application as per the codebase.

## 🔑 Authentication (Full-Stack)
- ✅ **Account Creation**: Signup with email/password.
- ✅ **Email Verification**: OTP-based verification (Gmail SMTP).
- ✅ **Secure Login**: JWT-based authentication.
- ✅ **Resilient Flow**: Background email sending (prevents app timeouts).

## 🚀 Onboarding Flow (Mobile)
- ✅ **Narrative Intro**: "The Problem" and "The Shadow" educational screens.
- ✅ **Personality Selection**: Choice between **Positive** and **Regret** motivation modes.
- ✅ **Identity Building**: Naming your "Ghost Runner" (Ideal Self).
- ✅ **Path Onboarding**:
    - Browse pre-defined templates (Striver, NeetCode, Blind 75).
    - Select time commitment (1.5h - 4h/day).
    - Set custom start date.
- ✅ **The Contract**: Final screen where users commit to their path.

## 📊 Dashboard & Shadow Mechanics
- ✅ **Gap Logic**: Real-time calculation of days behind/ahead of the Shadow.
- ✅ **Shadow Sync**: The digital twin progresses automatically based on timestamps.
- ✅ **Task Check-ins**: Users can mark problems as solved to update their progress.
- ✅ **Visual Visualization**: Side-by-side comparison of "You" vs "Shadow".

## 🔔 Notification System (Current State)
- ✅ **Infrastructure**: Configured for `expo-notifications` (Local).
- ✅ **Daily Narrative**: Logic to send messages based on "Tough" or "Supportive" modes.
- ✅ **Gap Warning**: Immediate alerts when falling 3, 7, or 14 days behind.
- ✅ **Ritual Confirmation**: "Contract Signed" notification upon completion of onboarding.
- [ ] **APPEAL UPGRADE (Pending)**: Currently functional/text-based. Needs "premium" copywriting and potentially iOS Live Activities for higher engagement.

## ⚙️ Backend Core
- ✅ **PostgreSQL Integration**: Data persistence for users, paths, and check-ins.
- ✅ **Prisma ORM**: Modern database management.
- ✅ **Deployment Ready**: Running on Port 3001 with Nginx reverse proxy.
