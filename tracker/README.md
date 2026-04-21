# Hunted — Job Tracker

Personal job application tracker for Isai's 3-month battle plan (April 21 → July 13, 2026).

Stack: **Next.js 14 (App Router) · TypeScript · Tailwind · Supabase · Vercel**.

## Features

- Dashboard with KPIs tied to the battle plan:
  - Apps today / this week vs the phase target (5 / 3 / 2 per day)
  - Outreach this week vs target
  - Pace vs plan (ahead / behind expected cumulative)
  - Funnel: **280 → 40 → 15 → 6 → 2-3**
  - Upcoming follow-ups (next 3 days)
- Applications list with search, status filter, min-match filter, inline status change
- Full form per application:
  - **Basics**: company, role, platform, job URL, CV version, applied date, status
  - **Requirements & match**: required stack (array), seniority, match 0–10, red flags
  - **Comp & location**: salary min/max + currency, remote policy, timezone, EU-remote flag
  - **Follow-up**: notes, next action, next action date
- Current phase detection (Saturación / Conversión / Cierre) based on today's date

## 1. Supabase setup (5 min)

1. Create a new project at <https://supabase.com/dashboard>. Free tier is plenty.
2. Open the **SQL Editor** and paste the contents of [`supabase/schema.sql`](./supabase/schema.sql). Run it.
3. Go to **Project Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> RLS is intentionally disabled. The app has no auth and relies on the repo being private + Vercel deployment protection. If you later add auth, enable RLS and add a policy like `using (auth.uid() = user_id)`.

## 2. Local dev

```bash
cp .env.example .env.local
# paste your Supabase URL + anon key into .env.local
npm install
npm run dev
```

Open <http://localhost:3000>.

## 3. Push to GitHub (private repo)

```bash
git init
git add .
git commit -m "Initial commit: hunted-job tracker"
gh repo create hunted-job --private --source=. --remote=origin --push
# or manually: create an empty private repo on github.com and `git push -u origin main`
```

## 4. Deploy to Vercel

1. Go to <https://vercel.com/new> and import the GitHub repo.
2. Framework: **Next.js** (auto-detected).
3. Add the two env vars from `.env.example` (both `NEXT_PUBLIC_*` — yes, they're fine to expose since the anon key is public-safe and RLS would be the gate if you enabled it).
4. Deploy.

### Protecting the public URL

The `anon` key has full table access (RLS off). Don't leave the deployed URL open. Two options:

- **Vercel Password Protection** (Pro): Project → Settings → Deployment Protection → Password. One click, no code.
- **Vercel Authentication** (free on Hobby for preview, paid for production): Settings → Deployment Protection → Vercel Authentication. Locks it to your Vercel account.

If you're on the Hobby plan and want free protection on production, either:
- Add Supabase Auth (email magic-link) and turn on RLS, or
- Use a custom domain + Cloudflare Access in front.

## 5. KPIs — how they're computed

Source: [`src/lib/kpis.ts`](./src/lib/kpis.ts).

| KPI | Definition |
| --- | --- |
| Apps hoy | `applied_date == today` |
| Apps semana | `applied_date` within current ISO week (Mon–Sun) |
| Outreach semana | above + `platform ∈ {outreach, referral, direct}` |
| Pace | `cumulative − expected_by_today`, linear interpolation over 84 days, target 280 |
| Funnel.applications | all rows |
| Funnel.responses | status ∈ {screening, tech, take_home, final, offer, rejected} |
| Funnel.screenings | status ∈ {screening, tech, take_home, final, offer} |
| Funnel.technicals | status ∈ {tech, take_home, final, offer} |
| Funnel.offers | status == offer |

Phase thresholds (apps/day, outreach/week, cumulative target) are in `PHASES` at the top of the same file — tweak if the plan changes.

## 6. Daily flow

1. Morning: open `/` → check apps hoy vs target, outreach vs target, follow-ups due.
2. During applying: `/applications/new` per role. Match score < 5 → don't bother.
3. After any reply: open the row → update status + `next_action` + date.
4. Weekly: check pace. If behind by 10+, escalate (outreach, new boards).

## 7. Tech notes

- Server Components + Server Actions — no API routes.
- Single Supabase client in `src/lib/supabase.ts`; no session persistence (no auth).
- Dark mode follows `prefers-color-scheme`.
- No state library, no ORM — Supabase JS client is enough for this size.

## License

Private. Not for redistribution.
