# System Architecture Overview

Borderless AI is built as a single Next.js 14 full-stack application hosted on Vercel, backed by Neon PostgreSQL, Clerk Auth, OpenAI, and Stripe.

---

## Tech Stack (In Plain Words)

- **Website & API (`Next.js 14` + `TypeScript` + `Tailwind CSS`):** Both the pages users see and the `/api/*` backend routes live in one codebase.
- **Database (`Neon PostgreSQL` + `pgvector`):** Stores verified government visa rules (with text embeddings for meaning-based search), past visa checks, saved chats, and plan status.
- **User Accounts (`Clerk`):** Handles sign-in, sign-up, and user sessions.
- **Payments (`Stripe`):** Handles upgrades to the `$9/month` Pro plan and billing management.
- **AI (`OpenAI`):** Uses `text-embedding-3-small` to match user questions to official rules, and `gpt-4o-mini` to write plain-English guidance and checklists.

---

## Key Design Decisions

### 1. Rules & Verified Evidence Before AI
- Every assessment (`POST /api/score`) and visa question (`POST /api/chat`) searches our database for **human-reviewed official government rules** first (`lib/evidence.ts`).
- If a country has not been verified yet (or the database cannot be reached), the app **stops safely** instead of letting the AI guess.
- After the AI drafts a plain-English assessment, our fixed code (`lib/evaluator.ts`) enforces hard blockers (such as missing employer sponsorship) and strips any link that didn't come from our verified sources.

### 2. Guest Access vs Signed-In Features
- **Guests (no account needed):** Can browse `/`, compare 14 regions on `/explore`, fill out `/form`, view `/results`, try the browser-based **What-If Simulator**, and print/save a PDF report.
- **Signed-in Users (Clerk):** Unlock the **AI Visa Assistant** (`/chat`, saved chats in PostgreSQL), **Dashboard** (`/dashboard`, monthly check tracking & Pro upgrade), and **History** (`/history`, side-by-side comparison). Free signed-in users get `5` Visa Checks/month.

### 3. Best-Effort History Logging
- Saving a finished Visa Check to `visa_submissions` runs after scoring completes (`lib/persistence.ts`). If saving history fails temporarily, the user still sees their results. (By contrast, reading verified rules from `immigration_evidence` never guesses if unavailable.)

### 4. Built-In Protections
- **Rate Limits:** IP rate limiting (`20/min`) on `/api/score` and per-user rate limiting on `/api/chat`.
- **Input Limits:** All API inputs are checked with Zod (`lib/validation.ts`) before calling OpenAI.
- **Redirect Safety:** Stripe checkout and billing portal redirects only allow trusted origins (`resolveTrustedOrigin` in `lib/stripe.ts`).

---

## Step-by-Step Flow of a Visa Check (`POST /api/score`)

1. **Client** submits `/form` answers to `POST /api/score`.
2. **Checks:** Server checks IP rate limit, Clerk login status, monthly Free limit (`5/month`), and validates all inputs with Zod.
3. **Clean Inputs:** `lib/profile.ts` converts job title and English test scores into standard formats.
4. **Search Official Rules:** `lib/evidence.ts` maps the target region to canonical countries (`lib/countries.ts`) and loads human-reviewed rows from `immigration_evidence` via `match_evidence_v2`. If none are available, it returns `503` immediately.
5. **AI Summary:** `lib/orchestrator.ts` sends the profile + official evidence to `gpt-4o-mini` (with timeout, retry, and circuit breaker protection).
6. **Hard Rules & Link Check:** `lib/evaluator.ts` applies fixed rules from `data/pathways.json`, locks blocked statuses if hard rules fail, computes improvement ideas (`lib/marginal.ts`), and removes any unverified links.
7. **Save & Return:** Saves a record to `visa_submissions` (if DB write succeeds) and returns the clean JSON response to `/results`.
