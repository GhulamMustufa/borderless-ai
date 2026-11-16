# How the Assessment Pipeline Works

This document explains how `lib/orchestrator.ts` runs a Visa Check step by step — and why we chose a fixed, easy-to-follow flow over an open-ended AI agent.

---

## Why a Fixed Step-by-Step Flow?

When someone asks an open-ended AI agent to browse the web and invent immigration answers, it can loop slowly, burn tokens, or guess rules from unreliable blogs.

Instead, Borderless AI uses **plain TypeScript steps** in `lib/orchestrator.ts`:
- Every step runs in a known order
- Every step is timed and logged (`lib/trace.ts`)
- The AI never gets to pick random websites or skip verified rules

---

## The 5 Steps of a Visa Check (`runVisaAssessment`)

1. **Clean the User Profile (`lib/profile.ts`)**
   Turns job titles and test scores into standard values (for example, `"backend dev"` -> `"Software Engineer"`, `IELTS 7.0` -> `C1` English).

2. **Load Verified Official Rules (`lib/evidence.ts`)**
   Expands the chosen region into exact country names (`lib/countries.ts`) and searches `immigration_evidence` in PostgreSQL via `match_evidence_v2`.
   - Only rules marked `VERIFIED`, checked by a human reviewer, from trusted sources (tiers 1–3), and within valid dates are allowed.
   - **Safety Stop:** If no verified evidence exists for that region (for example, an uncertified preview region), the pipeline stops right here with `EvidenceUnavailableError` (`503`).

3. **Check for Conflicting Rules (`lib/validation.ts`)**
   Logs if two sources disagree and relies on higher-authority official sources first.

4. **Single-Pass AI Explanation (`OpenAI gpt-4o-mini`)**
   Sends your profile, regional visa paths (`data/pathways.json`), and the verified `<evidence>` block to OpenAI using a strict JSON response format (`temperature: 0.2`, `25s` timeout, `withRetry`, and `openAiCircuitBreaker`).
   - **Safety Stop:** If OpenAI is down, the circuit breaker is open, or valid JSON fails, the check stops safely (`SYNTHESIS_FAILED` -> `503`) rather than inventing a fallback score. *(An older separate critic helper exists in `lib/critic.ts`, but the live pipeline now enforces safety directly through strict JSON schema + Step 5 below.)*

5. **Fixed Rule Check & Link Filter (`lib/evaluator.ts`, `lib/marginal.ts`)**
   - Checks hard rules and points requirements from `data/pathways.json`.
   - Locks status to `BLOCKED` (or `CONDITIONALLY_ELIGIBLE` when only sponsorship is missing and other criteria are strong) if a required job offer or salary threshold fails.
   - Deletes any website URL that was not in our verified `<evidence>` list (`sanitizeCitationsForPathway`).
   - Ranks missing improvements by best impact for effort.

---

## Step Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant API as Assessment Pipeline
    participant DB as Verified Gov Rules
    participant AI as OpenAI Summary
    participant Rules as Fixed Rule & Link Checker

    User->>API: Submit Visa Check form
    API->>DB: Search human-checked rules for region
    alt No verified rules found
        DB-->>API: Empty result
        API-->>User: Stop safely (503 - country not covered yet)
    else Verified rules found
        DB-->>API: Official government evidence
        API->>AI: Summarize profile fit from evidence only
        alt OpenAI down or failed
            AI-->>API: Error
            API-->>User: Stop safely (503 - try again later)
        else Valid response
            AI-->>Rules: Draft scores, reasons & citations
            Rules-->>User: Enforced blockers + verified links only
        end
    end
```
