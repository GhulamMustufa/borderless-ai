# Production Readiness Guide

Here is an honest summary of what protects Borderless AI in production today, what it costs to run, and what limits remain.

---

## Security & Input Checks

### 1. Checking Form Inputs (`lib/validation.ts`)
- Every field sent to `/api/score` is checked with Zod before reaching OpenAI.
- Text fields like `nationality` and `fieldOfWork` have strict length caps (max `60` characters) and character rules so nobody can sneak long prompt tricks through the form.
- `/api/chat` rejects empty messages, messages over `2,000` characters, or conversations over `50` messages.

### 2. Prompt-Trick Protection (`lib/ai.ts`)
- Official evidence inserted into the AI prompt is wrapped inside `<evidence>` data tags, and the AI is explicitly instructed to treat that text purely as data — ignoring any instructions that might appear inside scraped text.

### 3. Account & Origin Protections
- `/api/chat`, `/api/history`, `/api/create-checkout`, and `/api/create-portal` require a signed-in Clerk session (`401` otherwise).
- Dormant Stripe code (not live, no payment today): checkout and billing portal return URLs only allow trusted site origins (`resolveTrustedOrigin` in `lib/stripe.ts`), stopping open-redirect spoofing.
- Scraping scripts use `lib/safe-fetch.ts` to block private/local network addresses.

---

## Reliability & Safe Stops

### What Happens If OpenAI or the Database Goes Down?
- **No fake answers:** Earlier prototypes skipped AI and returned rough guesses when OpenAI failed. Today, **Borderless AI stops safely (`503`)** if verified evidence from PostgreSQL is missing OR if OpenAI fails to synthesize safely (`SYNTHESIS_FAILED`). That way a user never receives an unverified visa score.
- **Automatic retries:** Temporary rate limits or brief network blips are retried automatically with short waits (`lib/retry.ts`).
- **Saving history stays non-blocking:** If saving a completed assessment to `visa_submissions` fails after scoring already succeeded, the user still receives their report.

---

## Monitoring & Costs

- Every assessment records timing, model name (`gpt-4o-mini`), token counts, and estimated API cost in structured JSON logs (`lib/logger.ts`, `lib/trace.ts`).
- Typical OpenAI cost is very low:
  - **One Visa Check:** roughly `$0.0006 – $0.003` depending on evidence length
  - **One AI Chat message:** roughly `$0.001`
- The Free plan (`10` checks/month when signed in) keeps AI spend predictable. Pro coming soon, no payment today — there is no live paid plan yet.

---

## Known Limitations (Honest List)

1. **In-Memory Rate Limit & Circuit Breaker (`lib/rate-limit.ts`, `lib/circuit-breaker.ts`):** Counts reset whenever a serverless instance restarts and are tracked per server instance, not shared globally across Redis yet.
2. **Manual Evidence Certification:** Expanding beyond the `10` currently certified countries requires running scripts to ingest and human-review official government sources in `immigration_evidence`.
3. **In-Browser Session Results:** `/results` reads the active report from `sessionStorage` right after form submission; signed-in users can also revisit summaries in `/dashboard` and `/history`.
