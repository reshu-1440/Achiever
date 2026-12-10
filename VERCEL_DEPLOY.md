# Deploying Achiever for Free (Vercel + Neon Postgres)

Achiever works locally with **SQLite** (`start.bat`), and automatically switches to **PostgreSQL** when deployed on **Vercel** using `prisma/schema.postgres.prisma` and `scripts/vercel-build.mjs`.

## Step 1: Create a Free Database on Neon
1. Go to [https://neon.tech](https://neon.tech) and sign up (free, no credit card required).
2. Create a new project (e.g. `achiever-db`) and select a nearby region (e.g. Singapore or US-East).
3. Copy the **Connection String** (looks like `postgresql://neondb_owner:...@ep-xxx.aws.neon.tech/neondb?sslmode=require`).

## Step 2: Push Your Repo to GitHub
1. Commit all your code locally (`.env` and `prisma/*.db` are already ignored by `.gitignore`).
2. Push to a GitHub repository (public or private):
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```

## Step 3: Deploy on Vercel
1. Go to [https://vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. In **Environment Variables**, add:
   - `DATABASE_URL` → paste your Neon `postgresql://...` connection string
   - `APP_PASSCODE` → choose a personal PIN/passcode (protects your deployed site so only you can access it)
   - *(Optional)* `AUTH_SECRET` → any random secret string
3. Click **Deploy**.
   - Vercel automatically runs `npm run vercel-build` (`scripts/vercel-build.mjs`), which:
     1. Generates the PostgreSQL Prisma Client
     2. Pushes the schema to Neon (`prisma db push`)
     3. Seeds the 36 DSA problems, 6-month roadmap, AI/ML syllabus, and suggested projects (`prisma/seed.ts`)
     4. Builds the Next.js production app

## Step 4: Move Your Local Progress to Cloud (Optional)
If you already logged tasks locally on `http://localhost:3000`:
1. Open local `http://localhost:3000/settings` and click **Export Data as JSON**.
2. Open your live `https://<your-app>.vercel.app`, enter your `APP_PASSCODE`, go to `/settings`, and click **Import Backup JSON**.

*(On Vercel's HTTPS URL, mobile home-screen install, mic self-playback, clipboard copy, and browser notifications all work directly on your phone over 4G/5G!)*

## Automated CI / CD Pipeline (`.github/workflows/ci-cd.yml`)
- **CI (runs automatically on every push/PR to `main`):** Installs dependencies, validates both `schema.prisma` and `schema.postgres.prisma`, runs `prisma db push` + `npm run db:seed` against an isolated CI SQLite DB, and verifies `npm test`, `npm run lint`, and `npm run build`.
- **CD (Vercel deployment):**
  - **Default:** Vercel's GitHub integration auto-deploys `main` on every push.
  - **Optional gated CD via GitHub Actions:** If you prefer deploying only after CI passes, disable Git auto-deploy in Vercel Project Settings, add GitHub Repo Secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`), and set GitHub Repo Variable `ENABLE_VERCEL_CLI_DEPLOY=true`.

