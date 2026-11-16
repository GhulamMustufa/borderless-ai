# Early Architecture Review & What Was Improved

> **Note:** This document started as an early Phase 1 engineering review pointing out major flaws in the first MVP prototype. Every major issue found back then has since been addressed in later phases. Below is a clear summary of what was broken early on vs. what the app runs today.

---

## Early Weaknesses Found -> Current Status

| Early Problem (Phase 1 Prototype) | What Was Built to Fix It |
|---|---|
| **AI guessed points from memory** (giving different scores on repeat tries and using dead rule files) | Added `lib/evaluator.ts` + `data/pathways.json` to check fixed requirements, lock sponsor/job-offer blockers, and rank ROI improvements. |
| **Fake RAG using 17 hardcoded text blocks** | Built Neon PostgreSQL `immigration_evidence` with `pgvector` embeddings (`text-embedding-3-small`) and `match_evidence_v2` SQL filtering. |
| **No verification of links or freshness** | Added human-review gates (`VERIFIED`, `human_reviewed_by`, `human_reviewed_at`), trust tiers (1–3), expiry checks, and `sanitizeCitationsForPathway` to remove unverified URLs. |
| **Guessed answers for unsupported countries** | Switched to safe fail-closed behavior: live scoring and chat only cover **5 certified regions (`10` countries)** and return a clear refusal / `503` outside them. |
| **No automated AI evals or browser tests** | Added `7` Vitest test suites (`61` tests), `30` golden AI evaluation cases (`npm run evaluate`), and Playwright E2E browser tests in GitHub Actions. |
| **No timing or cost tracking** | Added structured JSON decision traces (`lib/trace.ts`, `lib/logger.ts`) tracking step latency, tokens, and estimated API cost per assessment. |
| **Early Supabase Auth prototype** | Migrated cleanly to **Clerk** authentication + **Neon** serverless PostgreSQL. |

---

## Remaining Ongoing Work
- **Expand country coverage carefully:** Moving beyond the initial `10` certified countries requires importing and human-reviewing official government rules for each additional nation.
- **Shared rate-limit store:** In-memory IP/user limiters (`lib/rate-limit.ts`) work per server instance; moving to Redis is the next step at higher scale.
