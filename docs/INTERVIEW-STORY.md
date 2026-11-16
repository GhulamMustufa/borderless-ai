# Project Story & Common Questions (`Borderless AI`)

Plain, honest answers about why Borderless AI was built this way and how the pieces fit together.

---

### Why build this?
Visa rules are hard to navigate, and paying an immigration consultant just to find out whether you qualify can cost hundreds or thousands of dollars. Standard AI chatbots are unreliable for visas because they mix up rules between countries, miss hard cutoff rules, and rarely prove where an answer came from.

Borderless AI bridges that gap: **fixed code checks hard rules and links, PostgreSQL stores human-checked government evidence, and OpenAI explains everything in simple English.**

---

### Why not just ask ChatGPT directly?
A normal chatbot gives confident-sounding answers even when a rule changed last month or when it doesn't know whether you need an employer sponsor. In immigration, wrong advice wastes months and money.

Borderless AI protects users by:
- Stopping safely if our team hasn't reviewed official government sources for that country yet
- Locking hard blockers in code (like requiring a job offer when a visa mandates sponsorship)
- Deleting any website link that didn't come straight from our verified evidence database

---

### How do fixed rules and AI work together?
1. **Verified evidence lookup (`lib/evidence.ts`):** Before AI runs, PostgreSQL (`match_evidence_v2`) pulls only human-approved, non-expired official sources for the user's exact target countries.
2. **AI synthesis (`lib/orchestrator.ts`):** OpenAI (`gpt-4o-mini`) reads those official rules and your profile to draft scores (`0–100`), plain-English reasons, checklists, and next steps.
3. **Rule & link post-check (`lib/evaluator.ts`):** Fixed TypeScript rules from `data/pathways.json` check requirements mathematically, enforce `BLOCKED` / `CONDITIONALLY_ELIGIBLE` when required sponsors or cutoffs fail, and strip unverified citation URLs.

---

### Why stop safely ("fail closed") on unsupported countries?
Earlier prototypes tried to score every region even without verified documents. That created guesswork for countries where we didn't have official rules stored yet. Now, live Visa Checks and AI Chat only run for **5 certified regions (`10` countries)** (`Canada`, `UK`, `USA`, `Germany/Nordics`, `Australia/NZ`), and politely refuse unsupported countries instead of inventing an answer.

---

### Why put the What-If Simulator in the browser?
When someone wants to test *"What happens if I raise my IELTS score or save another $5,000?"*, waiting 2–3 seconds and paying for another OpenAI call on every slider drag would feel slow and costly. Running simple point-band calculations right inside the browser (`app/results/page.tsx`) gives instant visual feedback with zero API cost.

---

### Why this stack?
- **Next.js 14 (App Router) + TypeScript:** Keeps UI pages and `/api/*` endpoints together in one fast codebase deployed on Vercel.
- **Neon PostgreSQL + `pgvector`:** Stores user assessments, chat threads, Stripe plan status, and vector embeddings for official visa rules in a single database.
- **Clerk Auth:** Gives clean login, user sessions, and account gates (`/chat`, `/dashboard`, `/history`) without building custom password infrastructure.
- **OpenAI (`gpt-4o-mini` + `text-embedding-3-small`):** Fast, low-cost JSON outputs and semantic evidence matching.
- **Vitest + Playwright CI:** `61` automated unit/safety tests, `30` golden evaluation cases, and headless browser E2E tests running in Playwright's official container in GitHub Actions.

---

### Biggest Honest Limitations Today
1. **Not legal advice:** Real applications depend on personal details like background checks, exact job codes, and employer compliance.
2. **Country rollout takes manual review:** Only `10` countries are certified live because our rules require human verification before appearing to users.
3. **Per-instance rate limit & circuit breaker:** In-memory limiters reset on server cold starts and would move to Redis as traffic grows.
