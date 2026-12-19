# Backend Guide

All server code lives under `app/api/` (route handlers) and `lib/` (shared logic and helpers). Everything runs on Node.js inside Next.js route handlers.

---

## Core Backend Modules (`lib/`)

| File | What It Does in Plain Words |
|---|---|
| `lib/orchestrator.ts` | Coordinates a Visa Check: normalizes inputs, fetches verified evidence, calls OpenAI (`gpt-4o-mini`), runs rule & link checks, and stops safely (`503`) if anything critical is missing. |
| `lib/countries.ts` | Maps user input and region slugs (like `canada`, `anz`, `germany-nordics`) to exact database country names (`10` certified countries) and detects countries in `/chat` messages. |
| `lib/evidence.ts` | Searches `immigration_evidence` via `match_evidence_v2`, enforces human review, trusted source tiers (1–3), and valid dates, and throws `EvidenceUnavailableError` if no approved evidence exists. |
| `lib/evaluator.ts` | Runs fixed rule checks from `data/pathways.json` (like age, education, English, savings, job offer) and strips any citation link that wasn't in our verified evidence. |
| `lib/marginal.ts` | Calculates which missing requirement gives the user the biggest score improvement for the least cost, time, and difficulty. |
| `lib/profile.ts` | Cleans job titles (e.g., `"backend dev"` -> `"Software Engineer"`) and converts IELTS/TOEFL scores into CEFR English levels (`A1–C2`). |
| `lib/ai.ts` | Builds the prompt given to OpenAI, telling it to stick only to the `<evidence>` block, ignore prompt-injection tricks inside text, and write in simple everyday English. |
| `lib/validation.ts` | Validates `/api/score` payloads with Zod (including character allowlists and lengths), checks citation freshness, and flags conflicting claims between sources. |
| `lib/persistence.ts` | Runs PostgreSQL queries for saved Visa Checks (`visa_submissions`), Stripe plan state (`user_subscriptions`), and saved chat history (`chat_threads`, `chat_messages`). |
| `lib/db.ts` | Shared PostgreSQL pool used by `lib/evidence.ts` and database scripts. |
| `lib/rate-limit.ts` | In-memory request counter per IP (for `/api/score`) or per user (for `/api/chat`) to stop sudden request floods. *(Note: resets on cold server restarts.)* |
| `lib/stripe.ts` | Sets up Stripe billing, defines `FREE_MONTHLY_LIMIT = 10`, and provides `resolveTrustedOrigin()` to prevent fake redirect attacks. |
| `lib/retry.ts` | Retries temporary network or rate-limit errors with short waits (`withRetry`). |
| `lib/circuit-breaker.ts` | Temporarily pauses OpenAI calls in memory if OpenAI keeps failing, so requests fail fast instead of hanging. |
| `lib/safe-fetch.ts` | Safety wrapper for scraping scripts that blocks local/private network addresses and limits response sizes. |
| `lib/logger.ts` & `lib/trace.ts` | Writes structured JSON logs with request IDs, timing, token counts, and estimated API cost. |

---

## Key Safety & Security Checks

1. **Authentication Before Heavy Work:** `/api/chat`, `/api/history`, `/api/create-checkout`, and `/api/create-portal` check Clerk `auth()` upfront and reject guests with `401 Unauthorized`.
2. **Quota Check Before AI Calls:** On `/api/score`, signed-in Free users are checked against `countMonthlySubmissions` *before* calling OpenAI, returning `402` once `5` checks are used in the current month.
3. **Input Validation & Prompt Injection Defense:** Strict Zod regex rules and length limits reject odd characters in `nationality` and `fieldOfWork` before prompts are built.
4. **Verified-Only Country Scoping:** Uncertified countries never query unvetted sources — both `/api/score` and `/api/chat` stop cleanly with a clear explanation instead of guessing.
5. **Webhook Signature & Persistence Check:** `/api/webhooks/stripe` verifies Stripe signatures (`STRIPE_WEBHOOK_SECRET`) and returns `500` if saving to PostgreSQL fails so Stripe will retry.
