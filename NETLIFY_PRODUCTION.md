# Netlify Production Deployment & Checklist

Everything needed to run Foster & Keys in production on Netlify. The repo is
already wired up (`netlify/` scheduled functions + `netlify.toml` + the Next.js
plugin) — this doc is the manual checklist to actually go live and stay healthy.

## 1. Connected Git repo & build settings

- Link the Netlify site to the GitHub/GitLab repo (a site already exists if you've
  deployed before — use it, don't create a duplicate).
- **Build command:** `npm run build` (set in `netlify.toml`)
- **Publish directory:** `.next` (handled by `@netlify/plugin-nextjs`, keep default)
- **Node version:** `20` is pinned in `netlify.toml` (`build.environment.NODE_VERSION`).
  Do NOT drop below 20.9 — Next.js 16 requires it.

## 2. Environment variables (set in Netlify UI → Site config → Environment)

Runtime + build-time secrets. **All of these must be set**, or auth, email,
scoring, and property sync will silently misbehave:

| Variable | Purpose | Where it's used |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | auth, data |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key | browser client |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side admin key | all API routes |
| `OPENAI_API_KEY` | Lead scoring + email parsing + property extraction | scoring/openai |
| `GMAIL_USER` | Outbound SMTP (nodemailer) + legacy inbound IMAP | mailer, check-email |
| `GMAIL_APP_PASSWORD` | Google App Password for the above | mailer, check-email |
| `WEBHOOK_SECRET` | Guards cron + webhook endpoints | check-email, wpform, forms webhook |
| `NEXT_PUBLIC_BASE_URL` | **The production domain, e.g. `https://app.fosterandkeys.com`** — drives every hosted form link and email button | lead-forms, auth emails |
| `LEAD_NOTIFICATION_EMAIL` | Who gets "new lead" emails | lead processing/mailer |
| `DEFAULT_ACCOUNT_ID` | Legacy fallback for WPForms webhook + shared mailbox | wpform, check-email |

> **Trap:** `NEXT_PUBLIC_BASE_URL` must be the real production domain. Locally it's
> often `http://localhost:3000`, which would make hosted form links
> (`/in/<slug>`) and email buttons point at localhost. Double-check it after deploy.

## 3. Scheduled jobs (currently configured in `netlify.toml`)

| Function | Schedule (UTC) | What it does |
|---|---|---|
| `netlify/functions/sync-properties` | every day 02:00 | Scrapes property listing URLs → updates units |
| `netlify/functions/auto-sync-properties` | every day 03:00 | Runs auto-sync after the explicit sync |

Verify in Netlify → Functions that both scheduled functions are listed with their
cron strings. If they aren't, confirm `[[scheduled_functions]]` entries in
`netlify.toml` are present (they are) and that a non-main branch isn't shadowing them.

> **Gmail inbox polling is NOT a Netlify scheduled function** (it's a Next.js API
> route, which can't be scheduled directly). See §5.

## 4. One-time Supabase hardening

- **Backups:** Supabase has daily backups on the free/pro plans by default — confirm
  they're enabled in Project Settings → Database → Backups.
- **Email delivery:** Supabase's default "Confirm email" / "Reset password" provider is
  slow. The app now sends resets + resends via your own Gmail SMTP (`sendAuthEmail`),
  but the *initial* signup confirmation still comes from Supabase. To speed that up,
  add your own SMTP under Auth → SMTP settings.
- **Migrations applied:** confirm the accounts lifecycle columns, `lead_forms`, and
  `gmail_configs` exist (run `supabase/migrate-signup-rollout.sql` in the SQL editor
  once — it's idempotent).

## 5. Monitoring (free tier is fine)

1. **App uptime** — UptimeRobot or Uptime Kuma → HTTPS monitor on:
   `GET https://<your-domain>/api/health` (expects `200 {"ok":true,...}`).
2. **Gmail polling health** — add a **cron monitor** (UptimeRobot cron monitor, or any
   external scheduler) that hits:
   ```
   POST https://<your-domain>/api/cron/check-email
   Header: x-webhook-secret: <WEBHOOK_SECRET>
   ```
   every 5–10 minutes. This both polls for new lead emails *and* alerts you if the
   endpoint starts failing. Alert on 5xx/non-200, not on the IMAP "no mail" no-ops.
3. **Property sync** — UptimeRobot can also ping the scheduled-function URLs if you
   want alerts for those; otherwise rely on the sync logs in the dashboard.

## 6. Go-live smoke checklist (manual, 5 min)

- [ ] `https://<domain>/` 200, landing renders
- [ ] `/signup` → create test account → confirm email arrives (check spam) → sign in
- [ ] `/login` → "Forgot password?" → reset email arrives fast → set new password → sign in
- [ ] Sign in → onboarding wizard → pick "Built-in form link" → **link uses the real
      domain**, not `localhost`
- [ ] Open the hosted form link, submit → lead appears in dashboard
- [ ] `GET /api/health` returns 200
- [ ] Dashboard "Check Gmail" returns 200 (agent account) and 401 without a session
- [ ] Netlify Functions list shows both sync functions with scheduled times

## 7. Not production-blocking (parked)

- Stripe/billing (manual invoicing for now), RBAC/team roles, RLS, audit logs,
  Twilio, usage limits — see `SAAS_CONVERSION_GUIDE.md` for the roadmap.