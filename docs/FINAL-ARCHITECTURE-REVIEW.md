# Engineering Hardening Review & Status

This review tracks key reliability, security, and quality improvements made between early prototypes and the current live version of Borderless AI.

---

## Key Improvements Completed

1. **Separated Visa Rules Data from Code**
   - Visa rule definitions live in [`data/pathways.json`](../data/pathways.json) (`lib/domain.ts`) instead of being mixed directly into prompt strings.

2. **Added Strict Input & Prompt Safety Limits**
   - `lib/validation.ts` enforces length caps (`<= 60` chars) and character rules on free-text form inputs (`nationality`, `fieldOfWork`), and `/api/chat` caps message size (`<= 2,000` chars) and history length (`<= 50` messages).
   - `lib/ai.ts` wraps official documents inside `<evidence>` tags and instructs OpenAI to treat them as untrusted data only.

3. **Simplified the Assessment Loop**
   - Replaced the slow multi-round critic retry loop (`lib/critic.ts`, now unused) with a fast single-pass `json_schema` OpenAI call followed by deterministic rule checks (`lib/evaluator.ts`) and URL sanitization (`sanitizeCitationsForPathway`).

4. **Added Mandatory Human-Review & Fail-Closed Evidence Gates**
   - Added `match_evidence_v2` in PostgreSQL (`db/schema.sql`) checking `verification_status = 'VERIFIED'`, reviewer fields, trusted source tiers (1–3), valid dates, and strict country filtering.
   - If evidence is missing or OpenAI synthesis fails, `runVisaAssessment` stops safely (`503`) instead of showing unverified fallback scores.

5. **Secured Chat, Billing & Scraping**
   - Gated `/chat` and `/api/chat` behind Clerk login (`0` guest messages).
   - Restricted Stripe Checkout / Portal redirects via `resolveTrustedOrigin()` (`lib/stripe.ts`) and returned `500` on webhook DB failures so Stripe retries cleanly.
   - Added `lib/safe-fetch.ts` to protect scraping scripts against unsafe local/private addresses.

---

## Known MVP Tradeoffs Still Open

1. **In-Memory Rate Limiter & Circuit Breaker:** `lib/rate-limit.ts` and `lib/circuit-breaker.ts` run in Node memory (`InMemoryCircuitBreakerAdapter`) and reset across cold starts. Moving state to Redis (such as Vercel KV) would make limits shared across all server instances.
2. **Manual Content Review:** Adding more countries past the current `10` certified countries (`Canada`, `UK`, `USA`, `Germany`, `Sweden`, `Denmark`, `Norway`, `Finland`, `Australia`, `New Zealand`) requires ingesting and reviewing official sources before enabling live scoring.
3. **Automated AI Narrative Judging:** Golden evaluation checks (`30` cases) verify status, pathway matching, fail-closed gating, and schema validity; scoring nuanced explanation quality automatically with a secondary evaluator can be expanded further over time.
