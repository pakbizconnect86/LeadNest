# LeadNest — Manage Clients. Never Miss Follow-ups.

Micro-SaaS for freelancers, agencies and small businesses. React + TypeScript + Tailwind + Supabase (Auth, Postgres, RLS) on Vercel.
Features: Dashboard, Clients (+ search), Notes, Follow-up Reminders, Quotations (+ PDF). English / Urdu (RTL).

## 1. Supabase setup
1. Create a project at supabase.com.
2. SQL Editor → run `supabase/migrations/001_init.sql`.
3. Authentication → URL Configuration: set **Site URL** to your Vercel URL and add `http://localhost:5173/**` and `https://YOUR-APP.vercel.app/**` to **Redirect URLs** (needed for email confirmation and password reset).
4. Project Settings → API: copy the **Project URL** and **anon** key.

## 2. Run locally
```bash
cp .env.example .env     # fill in URL + anon key
npm install
npm test                 # quotation calculation tests
npm run dev
```

## 3. Deploy to Vercel
1. Push this folder to GitHub.
2. Vercel → New Project → import the repo (Framework: Vite; build `npm run build`; output `dist`).
3. Add environment variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (and optionally `VITE_CHECKOUT_URL`).
4. Deploy. `vercel.json` already rewrites all routes to `index.html`.

## Security model
- Browser only holds the **anon** key. The service-role key must never be in a `VITE_` variable or in the repo.
- RLS is enabled on every table. Each policy limits rows to `user_id = auth.uid()`; child tables also verify the parent (client / quotation) belongs to the user.
- `subscriptions` is **read-only** for users (no write policy). Only the service role can change a plan.
- Plan limits (10 clients, 5 active reminders on Free) are enforced by **database triggers** using `is_pro()`, which reads `subscriptions`. They cannot be bypassed from the browser.
- Inputs are validated in the UI and again by SQL `CHECK` constraints.
- Known limit: PDF generation runs in the browser, so the "PDF is Pro" rule is a UI rule, not backend-enforced.

## Payments (disabled until configured)
The Pro button is disabled. No payment is simulated and nothing can set a user to Pro from the app.
To enable (Pakistan: PKR 499/mo, international: $5/mo), choose a provider that supports your business (e.g. Lemon Squeezy, Paddle, Stripe, or a local gateway):
1. Create two products/prices ($5 and PKR 499 monthly).
2. Set `VITE_CHECKOUT_URL` to the hosted checkout link (the Upgrade button then appears).
3. Add a Vercel serverless function (e.g. `api/webhook.ts`) that:
   - **verifies the provider's webhook signature**,
   - maps the payment to a user (checkout metadata / email),
   - uses the **service-role key (server env var only, no `VITE_` prefix)** to upsert `subscriptions`:
     `plan='pro', status='active', current_period_end=<paid-until>`; on cancel/failure set `status='canceled'` / `'past_due'`.
4. Register the webhook URL in the provider dashboard. The app and DB limits pick up the change automatically.

## Manual RLS test (do this after setup)
1. Sign up two users, A and B; create a client as A.
2. As B (browser console or REST with B's JWT) `select * from clients` → must return 0 rows; inserting a note with A's `client_id` must fail.
3. As A try `update subscriptions set plan='pro'` → must affect 0 rows / be denied.
4. As A on Free, add an 11th client and a 6th active reminder → must fail with `PLAN_LIMIT_*`.

## Structure
`src/pages` (screens) · `src/lib` (supabase client, auth, i18n, calc, pdf, validation) · `supabase/migrations` (SQL).
