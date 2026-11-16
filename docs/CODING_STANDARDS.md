# Coding Guidelines: Borderless AI

Practical coding rules for working on this project (Next.js 14 App Router, React 18, TypeScript, Clerk Auth, and Neon PostgreSQL via `pg`).

**Goal:** Keep code simple, safe, readable, and easy to verify.

---

## 1. Keep Functions Focused
- Each function should handle one clear job. If a function grows past ~50–80 lines, split helpers cleanly into `lib/`.
- Keep API route handlers (`app/api/*/route.ts`) clean: validate input, check login/limits, call helpers in `lib/`, and return clear status codes.

## 2. React & Next.js Rules
- **Prefer simple local state:** Use `useState` / `useMemo` instead of adding heavy stores like Redux or Zustand.
- **Avoid extra effects:** Only use `useEffect` when syncing with browser storage (`sessionStorage`, `localStorage`, theme, or URL query params) or fetching data on load.
- **Plain-English UI text:** Write button labels, errors, and helper copy in simple everyday words — avoid legal or technical jargon.
- **Use existing folders consistently:**
  - `app/api/` — Backend routes
  - `app/[page]/` — Frontend pages & layouts
  - `components/` — Reusable UI components (`Header`, `PathwayCard`, `WhatIfSimulator`)
  - `lib/` — Business logic, validation, database queries, and helpers

## 3. TypeScript & Input Checking
- Keep shared types in `lib/types.ts`.
- Avoid `any` for API boundaries — validate incoming JSON with Zod (`lib/validation.ts`) before using it.
- Enforce strict character and length caps on free-text form fields (`nationality`, `fieldOfWork`, chat messages) to stop prompt tricks and bad payloads.

## 4. Database Safety Rules
- **Evidence queries fail closed:** Never silently continue with unverified or empty rules in `lib/evidence.ts`. If `match_evidence_v2` fails or finds no verified rows, stop safely (`EvidenceUnavailableError`).
- **History logging degrades safely:** Saving finished assessments to `visa_submissions` in `lib/persistence.ts` uses `try/catch` so a temporary save hiccup doesn't break a completed report.
- **Use parameterized SQL (`$1`, `$2`)** in every query — never concatenate user text into SQL strings.

## 5. External Calls & Security
- **Timeouts & retries:** Always use `AbortController` timeouts and `withRetry()` (`lib/retry.ts`) for OpenAI calls.
- **Auth checks first:** Protected routes (`/api/chat`, `/api/history`, `/api/create-checkout`, `/api/create-portal`) must check Clerk `auth()` before querying user data or calling paid APIs.
- **Safe redirects & fetches:** Use `resolveTrustedOrigin()` (`lib/stripe.ts`) for Stripe URLs and `safe-fetch.ts` when scraping external pages.

## 6. Code Comments
- Write comments to explain **why** a rule exists, not what obvious syntax does.
  - Good: `// Never return unverified scores if official human-reviewed rules are missing`
  - Avoid: `// loop over items`

## 7. Before Committing or Pushing
Per `AGENTS.md` and `.husky/`:
1. `npx tsc --noEmit` must pass.
2. `npm run build` must pass.
3. Run `npm test` and relevant Playwright checks when changing routes, scoring, or auth flows.
