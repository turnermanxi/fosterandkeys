# Selling & Onboarding Guide (Concierge MVP)

The playbook for taking on your first paying accounts. Everything is designed
for a **service-led launch**: you onboard each customer by hand, invoice them
manually, and *you* are the onboarding + support layer. No self-serve billing
until there's enough demand to justify Stripe.

---

## 1. Who to sell to first

- **Internal Foster & Keys agents** (you know them, they trust you, and their
  real listings exercise the product daily — this is your free lab).
- **External DFW owner-operators / independent property managers** (2–50 doors)
  who currently juggle Zillow lead alerts, a shared inbox, and spreadsheets —
  that's exactly the pain this product removes.

Target the pain: *"How fast do you respond to a new renter right now?"* Most
say 1–3 days. Foster & Keys replies in seconds and books tours in one tap.

## 2. Pricing (manual invoicing — no in-app billing yet)

Pick one of these lanes and stay consistent while you collect feedback:

- **Per property manager**: $99–149 / month flat (1 agent dashboard).
- **Per unit (scales from day one)**: $1–2 / unit / month.
- **Setup fee**: $150–300 one-time — this is the "I did it for you" call + uploads.

Billing mechanics: invoice via Square/QuickBooks/stripe Dashboard, or just ask
for Zelle/Venmo. Collect the first payment at the end of the onboarding call,
not before — the demo IS the closer.

## 3. The 30-minute onboard call (script)

**Doing this call well is the product.** Follow it exactly, in order:

1. **Connect (2 min)** — who they are, how many doors, where leads come from
   today, how fast they respond.
2. **Create + brand the account (3 min, you do this side)** — sign up on their
   behalf, set the account (name). Their hosted form link is live instantly.
3. **Intake method (5 min)** — pick ONE to start:
   - Foster & Keys agents → WordPress webhook (built) or the shared Gmail.
   - External managers → the hosted form link (`/in/<slug>`) or a Google Form
     wired to the webhook. Email capture is optional.
4. **Inventory (10 min)** — upload their units:
   - CSV import from their spreadsheet, **or**
   - paste listing URLs and let the AI extractor pull rent, beds, deposits,
     pet/vetting policy.
   - This is the heaviest lift — do it with them, teach them the second unit.
5. **Live demo (7 min)** — submit **3 sample leads through their own form**
   while on the call. Watch scoring + matches appear; send one and let them see
   the client's results page. This is the "aha".
6. **Handoff + next steps (3 min)** — show them the 6-hour follow-up banner and
   the dashboard's time-to-tour stats ("that's the metric you'll quote to owners
   next month"). Book a 15-min check-in for 2 days later.
7. **Close** — "I'll shoot you an invoice; your first lead will thank you."

## 4. Kickoff checklist (keep a checklist per customer)

- [ ] Account created with correct name/email (you do it — don't make them)
- [ ] Hosted form link copied + shared (text them the link during the call)
- [ ] OR webhook/Gmail intake wired up (whichever they chose)
- [ ] Units uploaded (CSV or URL extraction) and sanity-checked against one listing
- [ ] 3 sample leads submitted → scored → matched in their dashboard
- [ ] One results email sent so they've seen the client view
- [ ] Invoice sent, first payment collected
- [ ] 2-day check-in booked

## 5. What happens before/during a live first lead

- Lead submits → instant auto-reply goes out (**speed-to-lead**).
- Lead appears in their dashboard, scored + matched within seconds.
- They open it, hit Send → client gets results + can request tours/applications.
- If they haven't touched a lead in 6 hours, the dashboard flags it (⏰).

## 6. FAQ (use these in the pitch)

- **"Is my data separate?"** — Yes. Every account is isolated; you only ever see
  your own leads, units, and forms.
- **"Do I keep my current listing site / Google form?"** — Yes. We push a webhook
  into any page you list (or keep the Google Form — same thing).
- **"Who does the first reply?"** — The app sends an instant "we got your
  request" auto-reply; the personal response (with matching units) is yours and
  goes out whenever you hit Send. You keep the relationship.
- **"What if I don't own any units?"** — Works for agents too: you manage
  tenants' units, or use the tour/application workflow with any inventory list.
- **"Do I need technical help?"** — No. Setup was already done on this call.

## 7. When NOT to hand it over self-serve yet

No Stripe, no team roles, no RLS, no admin panel. So: always create the account
for them, and don't promote a public "pay to sign up" link. When you have ~10
paying accounts and someone asks "can I add my coworker?", that's the trigger to
build team roles + subscriptions (see `SAAS_CONVERSION_GUIDE.md`).

## 8. Your first 90 days (simple goals)

- Onboard 5–8 accounts.
- Collect the **time-to-tour** number every customer produces (dashboard median).
- Screenshot 2 real wins (a lead converted in <24h) for the landing page.
- Run reports monthly: total leads, tours, apps, leases per customer — that
  report is your renewal conversation.