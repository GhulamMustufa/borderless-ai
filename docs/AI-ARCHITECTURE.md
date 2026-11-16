# How the AI Works

This page explains in simple terms how Borderless AI uses AI safely — and why it does not make up fake visa answers.

---

## The Main Idea

Standard chatbots guess answers from memory. That is risky for visas because rules, salary minimums, and points cutoffs change often.

Borderless AI uses a strict two-part system:
1. **Verified government facts + hard rules come first.** The system checks real rule limits (like needing a job offer or minimum education) and only reads official documents that our team has already checked and approved.
2. **The AI explains things in plain English.** OpenAI (`gpt-4o-mini`) reads those verified documents together with your profile and writes clear reasons, checklists, and next steps — and any link it cites must match our approved source list.

If our database does not have approved official rules for a country yet, **the app stops and tells you honestly instead of guessing.**

---

## Step-by-Step: What Happens When You Click "Check My Chances"

### Step 1 — We Clean Up Your Details
We organize your form answers into a standard shape (`lib/profile.ts`) so they match official visa rules cleanly. For example:
- `"Full stack developer"` -> `"Software Engineer"` (flagged as a tech role)
- `"IELTS 7.0"` -> English level `C1`
- Job offer checked -> `hasJobOffer: true`

### Step 2 — We Search Verified Government Rules
Before any AI runs, we search our PostgreSQL database (`immigration_evidence`) for the country or region you picked.

A rule is only allowed into the check if:
- It has `VERIFIED` status
- A human reviewer checked it (`human_reviewed_by` and `human_reviewed_at`)
- It came from an official government or accredited legal source (tiers 1–3; blogs and unverified websites are rejected)
- It has not expired

**Safety stop:** If a country is not yet covered (currently only **5 certified regions / 10 countries** are live), the check stops immediately and returns a clear message instead of guessing.

### Step 3 — OpenAI Summarizes Your Fit
We send your cleaned profile, known pathway options, and the approved official evidence to OpenAI (`gpt-4o-mini`) with clear instructions:
- Stick strictly to the provided official evidence
- Be honest if a rule is not met
- Write everything in everyday, easy-to-understand English

If OpenAI is down or fails to return valid structured results, **the check stops safely** rather than inventing a fallback score.

### Step 4 — Fixed Rule Check & Link Safety Filter
After the AI responds, our own code (`lib/evaluator.ts`) runs a final safety check on top:
- Evaluates fixed rule checks from `data/pathways.json` (like age, English score, savings, and job offer sponsorship)
- Locks status to **Blocked** or **Conditionally Eligible** if a hard rule (such as a required UK/US/German sponsored job offer) is missing
- Removes any source link that did not come directly from our verified evidence list (`sanitizeCitationsForPathway`)
- Picks the single highest-value next action for you (`lib/marginal.ts`)

### Step 5 — You See Your Results & Can Test "What-If" Changes
On `/results`, you can see each visa score, why you got it, official links, a printable PDF layout, and the **What-If Simulator**.

When you adjust your English score, experience, savings, or education in the What-If Simulator, the browser recalculates score changes instantly using simple point rules — no extra waiting or AI calls needed.

---

## How the AI Visa Assistant (`/chat`) Works

When signed-in users ask a question in `/chat`:
1. The system checks which country your question is about (including earlier messages in the same chat).
2. If you ask about visa rules without naming a country, it asks which country you mean instead of mixing rules from different places.
3. If you ask about an unsupported country, it declines clearly instead of guessing.
4. Otherwise, it searches only verified evidence for that specific country and asks `gpt-4o-mini` to answer with official source links in simple English.

---

## Honesty & Safety Limits

- **Not legal advice:** Real visa decisions involve personal details we cannot check here (such as medical checks, background history, or employer paperwork).
- **10 certified countries live right now:** Canada, UK, USA, Germany, Sweden, Denmark, Norway, Finland, Australia, and New Zealand. Other regions in `/explore` are preview-only until verified rules are added.
- **No made-up links:** Any website link not found in our approved evidence is automatically removed before you see it.
