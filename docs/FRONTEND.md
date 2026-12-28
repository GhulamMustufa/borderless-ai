# Frontend Guide

The user interface is built with Next.js 14 App Router, React 18, and Tailwind CSS, using simple everyday wording across all pages.

---

## Pages (`app/`)

| Route | Who Can Use It | What It Does |
|---|---|---|
| `/` | Everyone | Landing page showing sample visa result cards, 1-click sample presets (which open `/results` immediately), and clear explanations of how Borderless AI works. |
| `/form` | Everyone | 3-step **Visa Check** form (Basics -> Education & Work -> English, Savings & Goal). Supports `?region=` query pre-selection from `/explore`, includes a job-offer checkbox, and shows a clear notice if an uncertified preview region is picked. |
| `/results` | Everyone | Displays **Your Visa Plan** loaded from `sessionStorage`: overall fit, individual `PathwayCard` scores, What Helps / Missing / Blockers, **View Official Sources** links, **Save / Print PDF** (`window.print()`), and the **What-If Simulator**. |
| `/explore` | Everyone | Lets users compare **16 live countries** (7 more coming soon, `lib/regions.ts`) by goal (`Work`, `Study`, `Stay Long-Term`), moving budget, and difficulty, then jump straight into `/form?region=...`. |
| `/chat` | Signed-in only | **AI Visa Assistant**. Guests see a Sign-In gate (`chat-signin-gate`); signed-in users get real-time streamed replies (`useChat`) and a sidebar of saved past conversations. |
| `/dashboard` | Signed-in only | Shows current plan (`Free` with `X / 10` monthly checks meter), **Pro coming soon — join waitlist** (no payment today, no card), and recent saved visa checks. |
| `/history` | Signed-in only | Lists saved past visa checks with Goal and Region filters, plus a checkbox mode to compare two past checks side by side. |
| `/sign-in` & `/sign-up` | Everyone | Managed Clerk authentication screens. |

---

## Authentication (`Clerk` + `middleware.ts`)

- `app/layout.tsx` wraps the app in `<ClerkProvider>`.
- `components/Header.tsx` reads Clerk's `isLoaded` and `isSignedIn` hooks to show Sign In / Sign Up buttons for guests, or **Dashboard**, **History**, and the user profile menu for signed-in users, alongside light/dark mode toggle.
- `middleware.ts` runs `clerkMiddleware()` when Clerk keys are set (and skips safely if env vars are absent in local/test builds). Route-level protection happens inside `/dashboard` (`currentUser()` redirect), `/chat` (sign-in gate UI + `401` API check), and `/api/history` (`401` API check).

---

## Browser State & Simulator

- We do not use heavy external state libraries (like Redux or Zustand). Local React state (`useState`, `useMemo`) handles form steps, filters, and simulator sliders.
- Completed assessments are stored in `sessionStorage` (`lib/storage.ts`) so `/results` opens immediately after `/form` submits, and recent local check summaries appear on `/` (`lib/submissions.ts`).
- `components/WhatIfSimulator.tsx` lets users adjust English test/score, years of work, savings, and education on `/results`, and `app/results/page.tsx` recalculates score changes directly in the browser without extra server requests.
