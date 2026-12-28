# System Architecture Overview

Borderless AI is built as a single Next.js 14 full-stack application hosted on Vercel, backed by Neon PostgreSQL, Clerk Auth, and OpenAI. Pro coming soon, no payment today — Stripe billing code is kept in the repo but is not live.

---

## Tech Stack (In Plain Words)

- **Website & API (`Next.js 14` + `TypeScript` + `Tailwind CSS`):** Both the pages users see and the `/api/*` backend routes live in one codebase.
- **Database (`Neon PostgreSQL` + `pgvector`):** Stores verified government visa rules (with text embeddings for meaning-based search), past visa checks, saved chats, and plan status.
- **User Accounts (`Clerk`):** Handles sign-in, sign-up, and user sessions.
- **Payments:** None today. **Pro coming soon, no payment today** — users join a waitlist. Stripe checkout/portal/webhook code is kept in the repo (dormant) for a future launch; it does not take live payments.
- **AI (`OpenAI`):** Uses `text-embedding-3-small` to match user questions to official rules, and `gpt-4o-mini` to write plain-English guidance and checklists.

---

## Key Design Decisions

### 1. Rules & Verified Evidence Before AI
- Every assessment (`POST /api/score`) and visa question (`POST /api/chat`) searches our database for **human-reviewed official government rules** first (`lib/evidence.ts`).
- If a country has not been verified yet (or the database cannot be reached), the app **stops safely** instead of letting the AI guess.
- After the AI drafts a plain-English assessment, our fixed code (`lib/evaluator.ts`) enforces hard blockers (such as missing employer sponsorship) and strips any link that didn't come from our verified sources.

### 2. Guest Access vs Signed-In Features
- **Guests (no account needed):** Can browse `/`, compare 16 live countries on `/explore` (7 more coming soon), fill out `/form`, view `/results`, try the browser-based **What-If Simulator**, and print/save a PDF report.
- **Signed-in Users (Clerk):** Unlock the **AI Visa Assistant** (`/chat`, saved chats in PostgreSQL), **Dashboard** (`/dashboard`, monthly check tracking & Pro waitlist — Pro coming soon, no payment today), and **History** (`/history`, side-by-side comparison). Free signed-in users get `10` Visa Checks/month.

### 3. Best-Effort History Logging
- Saving a finished Visa Check to `visa_submissions` runs after scoring completes (`lib/persistence.ts`). If saving history fails temporarily, the user still sees their results. (By contrast, reading verified rules from `immigration_evidence` never guesses if unavailable.)

### 4. Built-In Protections
- **Rate Limits:** IP rate limiting (`20/min`) on `/api/score` and per-user rate limiting on `/api/chat`.
- **Input Limits:** All API inputs are checked with Zod (`lib/validation.ts`) before calling OpenAI.
- **Redirect Safety (dormant billing code):** Stripe checkout and billing portal redirects only allow trusted origins (`resolveTrustedOrigin` in `lib/stripe.ts`). This code is not live today.

---

## Visual System Architecture

```mermaid
flowchart TD
    subgraph Browser["👤 User Browser"]
        Home["🏠 Homepage & Sample Demo"]
        Form["📋 Visa Check Wizard (/form)"]
        Results["📊 Results & Simulator (/results)"]
        Chat["💬 AI Visa Assistant (/chat)"]
        Dash["📈 Dashboard & History (/dashboard)"]
    end

    subgraph Server["⚡ Next.js 14 Full-Stack Server"]
        ScoreRoute["POST /api/score"]
        ChatRoute["POST /api/chat"]
        StripeRoute["POST /api/create-checkout (dormant)"]
        Gate["🛡️ Evidence Safety Gate (lib/evidence.ts)"]
        RuleEngine["🔢 Deterministic Rule Evaluator (lib/evaluator.ts)"]
        CitationFilter["🔍 Citation Sanitizer (lib/evaluator.ts)"]
    end

    subgraph Database["🗄️ Neon Serverless Postgres + pgvector"]
        RulesTable[("immigration_evidence (Certified Laws)")]
        SubmissionsTable[("visa_submissions (User Check History)")]
        ChatsTable[("chat_threads & chat_messages")]
        BillingTable[("user_subscriptions (plan status; Stripe sync dormant)")]
    end

    subgraph AI["🤖 OpenAI API"]
        Embedding["text-embedding-3-small (Vector Search)"]
        LLM["gpt-4o-mini (Plain English Summaries)"]
    end

    Browser --> Server
    Form --> ScoreRoute
    ScoreRoute --> Gate
    Gate -- "Uncertified" --> Refuse["🛑 Safe 503 Refusal (No Guessing)"]
    Gate -- "Certified" --> RulesTable
    RulesTable --> RuleEngine
    RuleEngine --> LLM
    LLM --> CitationFilter
    CitationFilter --> Results

    Chat --> ChatRoute
    ChatRoute --> RulesTable
    ChatRoute --> LLM
    ChatRoute --> ChatsTable

    Dash --> StripeRoute
    StripeRoute --> BillingTable
```

---

## Step-by-Step Flow of a Visa Check (`POST /api/score`)

```mermaid
flowchart LR
    Step1["1. User Submits Form\n(Age, Job, Degree, Savings)"] --> Step2["2. Validation & Gate\n(Zod check & certified country)"]
    Step2 --> Step3["3. Postgres Rule Match\n(match_evidence_v2)"]
    Step3 --> Step4["4. Exact Math Points\n(Hard blockers evaluated)"]
    Step4 --> Step5["5. AI Plain Summary\n(gpt-4o-mini with schema)"]
    Step5 --> Step6["6. Link Sanitization\n(Strip unverified links)"]
    Step6 --> Step7["7. User Results Page\n(What-If Sliders & PDF)"]
```

1. **Client** submits `/form` answers to `POST /api/score`.
2. **Checks:** Server checks IP rate limit, Clerk login status, monthly Free limit (`10/month`), and validates all inputs with Zod.
3. **Clean Inputs:** `lib/profile.ts` converts job title and English test scores into standard formats.
4. **Search Official Rules:** `lib/evidence.ts` maps the target region to canonical countries (`lib/countries.ts`) and loads human-reviewed rows from `immigration_evidence` via `match_evidence_v2`. If none are available, it returns `503` immediately.
5. **AI Summary:** `lib/orchestrator.ts` sends the profile + official evidence to `gpt-4o-mini` (with timeout, retry, and circuit breaker protection).
6. **Hard Rules & Link Check:** `lib/evaluator.ts` applies fixed rules from `data/pathways.json`, locks blocked statuses if hard rules fail, computes improvement ideas (`lib/marginal.ts`), and removes any unverified links.
7. **Save & Return:** Saves a record to `visa_submissions` (if DB write succeeds) and returns the clean JSON response to `/results`.
