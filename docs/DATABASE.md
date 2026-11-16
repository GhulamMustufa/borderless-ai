# Database Guide

Borderless AI uses **PostgreSQL** hosted on **Neon** (with the `pgvector` extension for text-meaning search), using the standard `pg` library.

---

## How Database Reliability Works (Strict vs Best-Effort)

We treat the two main parts of the database differently based on user safety:

1. **Official Visa Evidence (`immigration_evidence`) — Strict Safety Stop**
   - Live scoring (`/api/score`) and visa rules chat (`/api/chat`) **only** work when verified, human-checked evidence is loaded from the database.
   - If the database is unreachable or a country has no approved evidence yet, the app **stops safely** (`503` on `/api/score`, or a clear refusal in `/api/chat`) instead of guessing answers.

2. **Saving Past Checks (`visa_submissions`) — Best-Effort**
   - Saving a completed result for `/history` and `/dashboard` is wrapped in `try/catch` (`lib/persistence.ts`).
   - If saving fails briefly, the user still receives their finished assessment cleanly.

---

## Tables (`db/schema.sql`)

### 1. `immigration_evidence` (Verified Government Rules)
Stores official visa rules and text embeddings used to search for answers.

| Column | Type | Meaning |
|---|---|---|
| `id` | `uuid` | Unique row ID |
| `source_id` | `text` | Unique short ID for the source |
| `authority_tier` | `integer` | Source trust level (`1–3` allowed; `4–5` blogs blocked) |
| `country` | `text` | Exact canonical country name (e.g., `"Canada"`, `"United Kingdom"`) |
| `jurisdiction` | `text` | Level of rule (e.g., `"Federal"`, `"National"`) |
| `pathway` | `text` | Visa program name (e.g., `"Express Entry"`) |
| `claim_type` | `text` | Topic (e.g., `"salary_threshold"`, `"language_requirement"`) |
| `effective_from` | `timestamptz` | Date when the rule starts (optional) |
| `effective_until` | `timestamptz` | Expiry date if the rule ends (optional) |
| `retrieved_at` | `timestamptz` | When the text was fetched |
| `source_url` | `text` | Official government URL shown in citations |
| `source_title` | `text` | Human-readable source title |
| `verification_status` | `text` | Must be `'VERIFIED'` to appear to users |
| `human_reviewed_at` | `timestamptz` | When a reviewer approved this row |
| `human_reviewed_by` | `text` | Reviewer name/ID (cannot be blank) |
| `content` | `text` | Plain rule details, cutoffs, and requirements |
| `content_hash` | `text` | Checksum for detecting content changes |
| `embedding` | `vector(1536)` | Vector used for fast similarity search (`hnsw` index) |

### 2. `visa_submissions` (Saved Visa Checks)
Stores completed assessments so signed-in users can review past checks and track free monthly usage.

| Column | Type | Meaning |
|---|---|---|
| `id` | `serial` | Auto-increment row ID |
| `request_id` | `text` | Unique ID matching server logs |
| `ip` | `text` | Client IP address |
| `user_id` | `text` | Clerk User ID (`null` for guests) |
| `prompt_version` | `text` | Prompt version used (e.g., `"visa-prompt-v7-agentic"`) |
| `model` | `text` | AI model used (e.g., `"gpt-4o-mini"`) |
| `profile` | `jsonb` | Submitted user profile |
| `sources` | `jsonb` | Source IDs retrieved for this check |
| `response` | `jsonb` | Final scored pathways and summary |
| `latency_ms` | `integer` | Total request duration in milliseconds |
| `created_at` | `timestamptz` | Creation timestamp |

### 3. `user_subscriptions` (Pro Plan Status)
Stores Stripe billing state per user (`user_id` primary key, `stripe_customer_id`, `stripe_subscription_id`, `plan` `'free' | 'pro'`, `status` `'active' | 'canceled' | 'past_due'`, `current_period_end`).

### 4. `chat_threads` & `chat_messages` (Saved AI Chats)
- `chat_threads`: `id` (`uuid`), `user_id` (Clerk ID), `title`, `created_at`, `updated_at`.
- `chat_messages`: `id` (`uuid`), `thread_id` (linked to `chat_threads.id`), `role` (`'user' | 'assistant' | 'system'`), `content`, `created_at`.

---

## How Evidence Search Is Protected (`match_evidence_v2`)

Every live search calls the PostgreSQL function `match_evidence_v2(...)`, backed by the partial index `immigration_evidence_human_review_idx`. It automatically blocks any row unless **all** of these checks pass:
1. **Approved by a human:** `verification_status = 'VERIFIED'`, `human_reviewed_at` is set (and not in the future), and `human_reviewed_by` is non-empty.
2. **Trusted source:** `authority_tier` is between `1` and `3` (Tier 1 official government URLs are also checked in code against an approved `.gov` / government domain list).
3. **Not outdated or future-only:** `effective_from <= NOW()`, `effective_until >= NOW()` (or if there is no end date, reviewed within the last `180` days).
4. **Locked to the requested countries:** `filter_countries` cannot be empty (`country = ANY(filter_countries)`), preventing rules from another country from leaking in.

---

## Setup & Migrations

SQL setup files live in [`db/schema.sql`](../db/schema.sql) and [`db/migrations/`](../db/migrations/):
1. `001_add_auth.sql` — user ID & subscriptions columns
2. `002_add_chat_history.sql` — `chat_threads` and `chat_messages`
3. `20260907133700_add_evidence_schema.sql` — `pgvector` + `immigration_evidence`
4. `20261103130000_add_human_review_gate.sql` — human review gate + `match_evidence_v2`

**SSL Connections:** `lib/persistence.ts` connects using `DATABASE_URL` with strict TLS verification (`rejectUnauthorized: true`) for hosted databases; `lib/db.ts` (used by evidence search and CLI scripts) sets `{ rejectUnauthorized: false }` when `NODE_ENV === 'production'`.
