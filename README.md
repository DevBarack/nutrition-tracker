# NutriTrack — Personal Nutrition Tracker

A full-stack nutrition tracking web app with AI-powered video meal analysis. Track your daily calories, macros, and diet goals with a clean mobile-first dark UI.

## Features

- **Diet Profile Setup** — Set calorie goals and choose from preset diets (Keto, Mediterranean, IF, etc.) with customizable macro splits
- **Daily Calorie Dashboard** — Circular progress ring, macro breakdown bars, and meal list grouped by type
- **Manual Meal Entry** — Quick-add meals with calories, macros, and meal type
- **Video Meal Analyzer** — Paste a YouTube/TikTok URL, AI extracts transcript, Claude estimates calories and macros
- **History & Insights** — 30-day color-coded calendar, weekly trend chart, streak counter
- **Auth** — Email/password authentication via Supabase

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Components:** shadcn/ui-style components
- **State:** Zustand
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security)
- **AI:** Claude API (claude-sonnet-4-20250514) for meal analysis
- **Charts:** Recharts

## Setup

### 1. Install dependencies

```bash
cd nutrition-tracker
npm install
```

### 2. Create Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Go to **SQL Editor** and run the contents of `supabase/migration.sql`
3. Go to **Authentication > Providers** and ensure Email provider is enabled

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in your values:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard > Settings > API |
| `YOUTUBE_API_KEY` | Google Cloud Console > YouTube Data API v3 |
| `ANTHROPIC_API_KEY` | console.anthropic.com |

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Dashboard (daily log)
│   ├── login/page.tsx        # Auth page
│   ├── profile/page.tsx      # Diet profile setup
│   ├── analyzer/page.tsx     # Video meal analyzer
│   ├── history/page.tsx      # History & insights
│   └── api/
│       ├── profile/route.ts  # Profile CRUD
│       └── analyze-video/route.ts  # Video → AI analysis
├── components/
│   ├── ui/                   # Base UI components
│   ├── providers.tsx         # Supabase + toast providers
│   ├── nav-bar.tsx           # Bottom navigation
│   ├── calorie-ring.tsx      # SVG circular progress
│   ├── macro-bar.tsx         # Macro progress bars
│   ├── meal-list.tsx         # Grouped meal display
│   └── meal-form.tsx         # Add meal dialog
├── lib/
│   ├── supabase/client.ts    # Browser Supabase client
│   ├── supabase/server.ts    # Server Supabase client
│   ├── store.ts              # Zustand store
│   ├── types.ts              # TypeScript types
│   ├── diet-presets.ts       # Diet macro presets
│   └── utils.ts              # cn() utility
├── middleware.ts              # Auth redirect middleware
supabase/
└── migration.sql              # Database schema
```

## Database Schema

**user_profiles**: `id`, `user_id`, `calorie_goal`, `diet_type`, `fat_pct`, `protein_pct`, `carbs_pct`, `created_at`, `updated_at`

**meals**: `id`, `user_id`, `meal_name`, `calories`, `fat_g`, `protein_g`, `carbs_g`, `meal_type`, `source`, `video_url`, `logged_at`, `created_at`

All tables have Row Level Security enabled — users can only access their own data.
