# Project Summary & Resume Highlights

Accurate, plain-language highlights reflecting the live codebase (`Next.js 14`, `TypeScript`, `Clerk`, `Neon PostgreSQL + pgvector`, `OpenAI gpt-4o-mini`, `Stripe`, `Vitest`, `Playwright`).

---

### AI & Product Engineering Highlights
- **Built an Evidence-First Visa Advisory Platform**: Combined PostgreSQL vector search (`pgvector`), fixed TypeScript eligibility checks, and OpenAI `gpt-4o-mini` JSON synthesis to score visa fit (`0–100`), surface hard blockers, and output plain-English next steps.
- **Enforced Human-Reviewed Grounding & Safe Stops**: Built `match_evidence_v2` in Neon PostgreSQL plus post-generation URL checks so live assessments and chat only cite verified, non-expired official government sources across 10 certified countries, stopping safely (`503`) on unverified regions instead of guessing.
- **Created an Evaluation & Safety Test Suite**: Maintained `61` Vitest unit/contract/safety tests, `30` golden AI evaluation cases (covering borderline eligibility and fail-closed country gating), and Playwright E2E browser flows in GitHub Actions (`mcr.microsoft.com/playwright` container).

---

### Full-Stack & Reliability Highlights
- **Delivered Instant In-Browser "What-If" Simulation**: Built a client-side simulator on `/results` (`WhatIfSimulator`) so users can adjust English test scores, savings, work years, and education with instant score feedback and zero extra LLM calls.
- **Hardened Auth, Chat Persistence & Stripe Billing**: Integrated Clerk authentication gates across `/chat`, `/dashboard`, and `/history`, Neon PostgreSQL persistence for multi-turn chat threads and assessments, trusted-origin Stripe Checkout/Portal redirects, and webhook signature verification.
- **Simplified Multi-Page UX for Everyday Users**: Audited and rewrote copy across all pages (`/`, `/form`, `/explore`, `/results`, `/chat`, `/dashboard`, `/history`) into plain everyday language with printable PDF report output.
