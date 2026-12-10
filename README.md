# Achiever — Daily Learning & Internship Prep Platform

A local-first personal execution system built for a 3rd-year B.Tech CSE (AI & ML) student preparing for software/ML internships over 6 months (starting **Wed, 9 Dec 2026**).

## Tech Stack
- **Next.js 16 (App Router)** + **TypeScript** + **Tailwind CSS**
- **SQLite** via **Prisma** (`prisma/dev.db`) — local-first, no cloud account needed
- **Zod** for request/schema validation
- **Vitest** for unit testing core scheduling & spaced-repetition logic

## Setup & Run Locally

### Quick Windows Scripts (Recommended)
- **First-time setup (after cloning/copying the repo):** double-click or run `setup.bat` — creates `.env`, installs npm packages, generates the Prisma client, creates `prisma/dev.db`, and seeds the roadmap.
- **Check prerequisites & launch app:** double-click or run `start.bat` — verifies Node/npm, `.env`, `node_modules`, Prisma client, and `prisma/dev.db` (auto-fixing anything missing), prints both your PC URL and Phone Wi-Fi URL, and starts the server.

### Manual Steps
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment:**
   Ensure `.env` exists (already included or copy `.env.example` to `.env`):
   ```env
   DATABASE_URL="file:./dev.db"
   ```
3. **Generate Prisma client, push schema, and seed the database:**
   ```bash
   npm run db:setup
   ```
   This seeds:
   - 36 pre-loaded basic/easy DSA problems (with early spaced-repetition revisits)
   - Full 28-day roadmap (Days 1–28) with real LeetCode problems
   - Week-level templates for Weeks 5–26 (Months 2–6)
   - AI/ML syllabus checklist, 3 suggested projects, English speaking bank, and Profile checklist
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Opening on Your Phone (Same Wi-Fi)
`npm run dev` binds to `0.0.0.0:3000`. Find your PC's local IPv4 address (run `ipconfig` on Windows) and open `http://<YOUR-PC-IP>:3000` on your phone browser.

### Free Cloud Deployment & CI/CD (GitHub + Vercel + Neon Postgres)
See [VERCEL_DEPLOY.md](VERCEL_DEPLOY.md) for Vercel + Neon Postgres setup, optional `APP_PASSCODE` lock, and the GitHub Actions CI/CD pipeline in `.github/workflows/ci-cd.yml`.

## Tests & Quality Checks
- Run unit tests:
  ```bash
  npm test
  ```
- Lint & production build check:
  ```bash
  npm run lint
  npm run build
  ```

## Phased Roadmap
- **Phase 1 (Complete):** Project setup, full SQLite/Prisma schema, seeded roadmap + 36 starting DSA problems, Today page with 5 time-boxed blocks, per-block Pomodoro timer, mandatory 2-min English speaking countdown, quick Exam/Light mode toggle, streak tracking, and Daily Reflection flow.
- **Phase 2 (Complete):** DSA Tracker (full table, filters, 1/3/7/21-day spaced-repetition due queue, Topic/Difficulty/Weekly charts), AI/ML Syllabus Tracker (Months 1–6 checklist, resources, notes, mini-project links), and English & Communication Tracker (vocabulary log, repeated mistakes, speaking bank + 2-min timer, self-intro editor, weekly confidence trend).
- **Phase 3 (Complete):** Copyable LLM Study Prompts on AI/ML learning tasks & syllabus items, Projects Tracker (3 suggested projects + resume bullet builder), Internship Kanban (Wishlist → Offer, follow-up due badges, weekly targets) + Resume/Profile Checklist, Progress Dashboard (hours by area, 6-month timeline), and Sunday Weekly Review.
- **Phase 4 (Complete):** Settings page (`/settings`) with configurable start date, Semester Exam Date Ranges (auto-applying Light/Exam mode), gentle missed-day carry-over with guilt-free skip, JSON Export/Import backup (`/api/backup`), and browser + in-app daily study reminders.
- **Phase 5 (Complete):** Optional Gemini API integration (`POST /api/ai/regenerate` with strict Zod validation + safe fallback, and `POST /api/ai/coach` stats-aware study coach chat).
