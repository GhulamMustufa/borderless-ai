# How Scores Are Calculated

This guide explains how Borderless AI gives you a visa score (0–100) and why hard blockers are never hidden.

---

## The Core Idea: Real Rules + Verified Evidence

Borderless AI never lets the AI freely invent rules from thin air:
1. First, the server retrieves **human-reviewed government rules** for your target country (`Canada`, `UK`, `USA`, `Germany/Northern Europe`, or `Australia/New Zealand`).
2. Next, OpenAI reads your profile alongside those official rules to score each visa option (`0–100`) and write plain-English guidance.
3. Then our deterministic rule checker (`lib/evaluator.ts` + `data/pathways.json`) checks fixed requirements and **overrides** optimistic results if a hard requirement is missing.

If a country does not have verified government evidence in our database yet, Borderless AI stops safely instead of showing a fake score.

---

## What Makes Up Your Score Breakdown

Each visa card on `/results` shows four clear parts:

1. **Eligibility Fit** — Overall fit for that specific visa (`0–100`), capped or marked Blocked if a hard rule is missing.
2. **Profile Strength** — How strong your education and years of work experience are on paper.
3. **Competitiveness** — How well your English test score, work experience, and savings stack up overall.
4. **Evidence Quality** — How solid and verified the official government documents are for this visa.

---

## Hard Blockers vs Soft Points

Some visa rules are **absolute**. Missing one blocks the visa even if the rest of your profile is great.

- **Example — Blocked by a Hard Rule:**
  The **UK Skilled Worker** visa or **US H-1B** visa requires an employer job offer/sponsorship. If you do not check **"I have a job offer or employer sponsorship"**, our rule checker detects the missing sponsor requirement and sets the status to **Blocked** (or **Conditionally Eligible** only if everything else is very strong and only sponsorship is missing).

- **Example — Points-Based Visa:**
  For **Canada Express Entry**, higher education, more years of work, stronger English (like IELTS 8.0), and ideal age add points together. Each met rule and missing rule is listed clearly on your card so you can see exactly why you got that number.

---

## What Status Labels Mean

| Status | Meaning |
|---|---|
| **Eligible** | You appear to meet the core requirements shown in current rules. |
| **Likely Eligible** | Strong match; most rules met. |
| **Conditionally Eligible** | You look solid overall, but still need one major step (such as a job offer or higher test score). |
| **Blocked** | At least one required hard rule is not met right now. |
| **Insufficient Evidence** | Our team does not have enough verified official rules yet to give a clear answer. |

---

## Score Ranges (0 – 100)

| Score | What It Means |
|---|---|
| **86 – 100** | **Very strong match.** Rarely reached without strong language, experience, and degree (or job offer). |
| **70 – 85** | **Strong match.** Realistic option under current rules. |
| **50 – 69** | **Possible match.** Competitive; improving a weak spot could make a big difference. |
| **30 – 49** | **Weak match.** Missing major criteria right now. |
| **0 – 29** | **Very unlikely / Blocked.** A key rule blocks this path today. |

---

## How "Best Way to Improve" & the What-If Simulator Work

### 1. Best Way to Improve (`lib/marginal.ts`)
For every rule you haven't met yet, our code estimates four practical factors:
- **Points gained** if you fix it
- **Money cost**
- **Time required**
- **Difficulty** and **certainty**

We rank the missing actions by return on effort so your top tip highlights the change that gives you the biggest boost for the least hassle.

### 2. What-If Simulator (on `/results`)
When you change sliders on `/results`:
- **English test** (`None`, `IELTS`, `TOEFL` + score)
- **Work Experience** (`0–20` years)
- **Savings** (`$0–$100,000` USD)
- **Education** (`High School` to `PhD`)

Your browser calculates the score difference immediately using simple point bands so you can preview how much improving English or savings helps before taking another assessment.
