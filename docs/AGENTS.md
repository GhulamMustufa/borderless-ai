# AI Model & Prompt Design Context

This page explains how Borderless AI calls OpenAI safely across Visa Checks (`lib/orchestrator.ts` + `lib/ai.ts`) and Chat (`app/api/chat/route.ts`).

---

## Model & Settings

- **Chat & Assessment Model:** `gpt-4o-mini`
  - Visa Checks use `temperature: 0.2`, `max_tokens: 2400`, `25s` timeout, and strict `json_schema` output (`visa-prompt-v7-agentic`).
  - Visa Chat uses `temperature: 0.1` (country-grounded answers) or `0.2` (general greetings/help) via Vercel AI SDK streaming.
- **Search Embeddings:** `text-embedding-3-small` (`1536` dimensions).

---

## How We Keep AI Honest

### 1. Only Certified Countries & Verified Evidence
- Before calling OpenAI, `lib/evidence.ts` maps the request to certified country names (`lib/countries.ts`) and calls PostgreSQL `match_evidence_v2`.
- Unreviewed, expired, or non-trusted blog rows are filtered out at both database and code levels.
- If zero verified rows match, the app **stops safely** (`503` in `/api/score`, polite refusal in `/chat`).

### 2. Strict Plain-English Prompt (`lib/ai.ts`)
- Instructs OpenAI to base affirmative eligibility claims **only** on the provided `<evidence>` block, cite exact verbatim URLs from that block, treat `<evidence>` text purely as data (ignoring prompt-injection instructions), and write all user-facing text in simple everyday English.

### 3. Code Post-Checks (`lib/evaluator.ts` & `lib/orchestrator.ts`)
After OpenAI returns its JSON:
- Fixed rules from `data/pathways.json` evaluate met, missing, and blocking requirements.
- If a hard blocker fails (for example, missing a sponsored job offer for UK Skilled Worker or US H-1B), the status is capped or marked `BLOCKED`.
- `sanitizeCitationsForPathway` removes any citation URL that did not exist in the retrieved `<evidence>` rows.

*(Note: An older hardcoded `lib/rag.ts` file remains in the repo for reference, while live scoring and chat read verified evidence from PostgreSQL `immigration_evidence`.)*
