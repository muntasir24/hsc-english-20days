# HSC English 20-Day Sprint (v1)

Mobile-first **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Neon PostgreSQL** study & exam tracker for **HSC English 1st & 2nd Paper (Subject Codes 107 & 108, Full 2026 Syllabus)**.

- **Dates:** Dec 13, 2026 → Jan 1, 2027 (20 consecutive days)
- **Daily Flow (Days 1–18):** 45-min Guided Study Room → Check off topics → Click to Unlock → 20-min Timed Topic Exam
- **Final 2 Days (Days 19–20):** Full 3-Hour Model Test 1 (1st Paper) & Model Test 2 (2nd Paper) with built-in Custom Question Editor + 100-Mark Scorecard
- **Design System:** Clean Neo-Brutalist mobile-first UI inspired by `shobdoai.com` (warm paper canvas `#FAFBF8`, emerald green `#00A651`, crisp `2px` ink borders, `EN | বাং` language switcher)

---

## 1. Run Locally in VS Code (30 Seconds)

1. Unzip `hsc-english-20days-v1.zip` and open the `hsc-english-20days` folder in **VS Code**.
2. Open the VS Code Terminal (`Ctrl + ~`) and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open **http://localhost:3000** in your browser (or inspect with Chrome DevTools Mobile View!).
   - *Note:* It works immediately in **Local Mode** (`localStorage`) even before you connect Neon DB.

---

## 2. Connect Neon PostgreSQL (Free Tier)

1. Go to [console.neon.tech](https://console.neon.tech) and create a new project (e.g., `hsc-english-20days`).
2. Copy the **Connection String** (PostgreSQL URI ending in `?sslmode=require`).
3. Create a `.env.local` file in the project root (copy `.env.example`):
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/neondb?sslmode=require"
   ```
4. Restart `npm run dev`.
   - The app **auto-creates** `student_progress` and `custom_model_tests` tables on first request! (You can also run `db/schema.sql` manually in Neon's SQL Editor if you prefer.)
   - Once connected, the top navbar badge automatically switches from **Local** to **Neon DB**.

---

## 3. Deploy to Vercel

1. Push the folder to a GitHub repository (or run `npx vercel`).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. In **Vercel → Project Settings → Environment Variables**, add:
   - Key: `DATABASE_URL`
   - Value: *(your Neon PostgreSQL connection string)*
4. Click **Deploy** — your sister can open the live URL directly on her phone!
