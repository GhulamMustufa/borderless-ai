# Borderless AI — Developer & Assistant Guide (`CLAUDE.md`)

## Project Summary

Borderless AI is a Next.js 14 immigration planning app that checks an applicant's profile against verified government rules and provides scored visa options (`0–100`), missing requirements, checklists, official links, a browser-based What-If Simulator, and an authenticated AI Visa Assistant.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Clerk (Auth) · Neon PostgreSQL (`pg` + `pgvector`) · Stripe (Billing) · OpenAI (`gpt-4o-mini` & `text-embedding-3-small`) · Vercel AI SDK · Vitest & Playwright

---

## Validation Commands

Per [`AGENTS.md`](./AGENTS.md) and `.husky/` git hooks, always run typecheck and production build before committing:

```bash
npm run dev          # Start local app on http://localhost:3000
npx tsc --noEmit     # Required before commit (.husky/pre-commit)
npm run lint         # Next.js ESLint check
npm test             # Run all 7 Vitest files (61 unit & safety tests)
npm run evaluate     # Run 30 golden AI evaluation cases (offline mock mode)
npm run build        # Required before push (.husky/pre-push)
npx playwright test tests/chat.spec.ts   # Mocked browser E2E suite
```

---

## Environment Variables (`.env.local`)

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | OpenAI key for `gpt-4o-mini` and `text-embedding-3-small` |
| `DATABASE_URL` | Neon PostgreSQL connection string (with `pgvector`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `STRIPE_SECRET_KEY` | Stripe key for Pro checkout & billing portal |
| `STRIPE_PRO_PRICE_ID` | Stripe monthly Pro price ID (`$9/mo`) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `NEXT_PUBLIC_SITE_URL` | Public URL (`http://localhost:3000` locally) |

---

## Pages & API Routes

### Pages (`app/`)
- `/` — Landing showcase, sample preview card, 1-click sample presets, recent local checks
- `/form` — 3-step Visa Check wizard (`hasJobOffer`, `?region=` prefill, preview notice on uncertified regions)
- `/results` — Ranked `PathwayCard` results, citation drawer, printable PDF (`window.print()`), What-If Simulator
- `/explore` — Filterable overview of **14 global regions** (`lib/regions.ts`)
- `/chat` — AI Visa Assistant (**sign-in required**, guest gate UI, saved threads sidebar)
- `/dashboard` — Protected Clerk portal: Free (`10/month`) vs Pro plan status, Stripe actions, recent checks
- `/history` — Protected past assessment filter + side-by-side comparison
- `/sign-in`, `/sign-up`, `/robots.ts`, `/sitemap.ts`

### API Routes (`app/api/`)
- `POST /api/score` — IP rate-limited (`20/min`), checks Free limit (`10/month` when signed in), validates with Zod, stops safely (`503`) if a region lacks verified human-reviewed evidence, calls `runVisaAssessment()`, logs to `visa_submissions`.
- `GET` & `POST /api/chat` — **Requires Clerk sign-in (`401` for guests)**. Per-user rate-limited, detects country (`lib/countries.ts`), refuses uncertified destinations, queries country-scoped verified evidence (`match_evidence_v2`), streams via `gpt-4o-mini`, saves threads/messages.
- `GET /api/history` — Requires Clerk sign-in (`401`), returns saved assessments from `visa_submissions`.
- `POST /api/create-checkout` & `POST /api/create-portal` — Requires Clerk sign-in, uses `resolveTrustedOrigin(req)`.
- `POST /api/webhooks/stripe` — Verifies Stripe signature, updates `user_subscriptions`, returns `500` on DB errors.

---

## Certified Coverage & Safety Architecture

- **Certified live countries (`lib/countries.ts`, `CERTIFIED_TARGET_REGIONS` in `lib/regions.ts`):** `5` regions / `10` countries (`Canada`, `UK`, `USA`, `Germany`, `Sweden`, `Denmark`, `Norway`, `Finland`, `Australia`, `New Zealand`).
- **Evidence gate (`db/schema.sql` -> `match_evidence_v2`, `lib/evidence.ts`):** Only rows with `verification_status = 'VERIFIED'`, non-empty `human_reviewed_by`, valid `human_reviewed_at`, `authority_tier BETWEEN 1 AND 3`, valid effective dates (or reviewed within 180 days), and explicit non-empty `filter_countries` are returned.
- **Fail-closed vs best-effort:** Missing evidence or OpenAI failure returns `EvidenceUnavailableError` (`503`) instead of guessing scores. Only `visa_submissions` logging is best-effort (`try/catch`).
- **Deterministic post-check (`lib/evaluator.ts` + `data/pathways.json`):** Checks fixed criteria, enforces sponsor/job-offer blockers, ranks missing ROI steps (`lib/marginal.ts`), and strips unverified citation URLs (`sanitizeCitationsForPathway`).

---

## Tests & CI/CD

- **Vitest (`__tests__/`):** `agent.test.ts`, `api-history.test.ts`, `api-score.test.ts`, `contracts.test.ts`, `phase5a-evidence-safety.test.ts`, `rate-limit.test.ts`, `security-verification.test.ts`.
- **Playwright (`tests/`):**
  - `tests/chat.spec.ts` — Mocked E2E suite run in CI (`mcr.microsoft.com/playwright:v1.63.0-noble` container in `.github/workflows/ci.yml`).
  - `tests/staging.spec.ts` — End-to-end tests against a live staging environment.
- **Note on Clerk testing:** If mocking/testing routes locally without Clerk keys, `middleware.ts` checks env vars before running `clerkMiddleware()`. In Vitest route tests, mock `@clerk/nextjs/server` before importing route handlers.
