# Evidence Search & Grounding Evaluation

This guide explains how we test whether Borderless AI finds the right official government rules before the AI writes a single word.

---

## Why We Test Search Quality First

If the database search pulls wrong, expired, or unverified rules, the AI answer will be wrong too ("bad rules in, bad answer out").

We check two layers:
1. **Safety Gate Tests (Always run in `npm test`):** Verified in `__tests__/phase5a-evidence-safety.test.ts` — checks that expired rows, unreviewed rows, Tier 4–5 blogs, future-dated rules, and unsupported countries are blocked before hitting OpenAI.
2. **Search Accuracy Evaluation (`__tests__/evals/run-rag-eval.ts`):** Measures search accuracy against an 8-case test dataset (`__tests__/evals/rag-dataset.json`).

---

## What the Metrics Measure (In Plain English)

1. **Search Precision:** Out of all the government rule snippets we fetched, how many actually belonged to the user's question? (Stops noisy rules from confusing the AI.)
2. **Search Recall:** Out of all the important rules we *needed* to find for that question, how many did we actually pull? (Prevents missing a critical cutoff.)
3. **Conflict Filtering:** When two rules conflict, our code drops lower-trust sources (like Tier 4 blogs) in favor of official Tier 1 government rules before the AI sees them.
4. **Link Accuracy:** Checked after generation by `sanitizeCitationsForPathway` — any URL not present in our retrieved official evidence is removed automatically.

---

## How to Run the Evaluations

### 1. Automated Unit & Evidence Gate Suite (Offline, runs in CI)
```bash
npm test
```

### 2. Golden End-to-End Assessment Evaluation (30 cases — Offline Mock)
```bash
npm run evaluate
# Optional: update docs/EVALUATION-REPORT.md
npm run evaluate -- --write-report
```

### 3. Live Vector Search Recall/Precision Check (Requires `DATABASE_URL` + `OPENAI_API_KEY`)
```bash
npx vite-node __tests__/evals/run-rag-eval.ts
```

This runs `__tests__/evals/rag-dataset.json` against `match_evidence_v2` in PostgreSQL and prints precision and recall scores for each scenario.
