# API Guide

This document explains all backend endpoints under `app/api/` in simple terms.

---

## 1. `POST /api/score` — Run a Visa Check

Checks a user's profile against verified government rules and returns scored visa options.

- **Who can call it:** Anyone (guests and signed-in users).
- **Rate limit:** `20` requests per minute per IP address (`429` if exceeded).
- **Monthly free limit:** Signed-in Free users get `10` checks per month (`402 Payment Required` with `{ upgradeRequired: true }` when used up). Pro coming soon, no payment today.
- **Request Body** (validated with Zod in `lib/validation.ts`):
  ```json
  {
    "nationality": "India",
    "targetRegion": "canada",
    "age": 28,
    "education": "bachelor",
    "yearsExperience": 4,
    "fieldOfWork": "Software Engineer",
    "englishTest": "ielts",
    "testScore": 7.5,
    "savingsUsd": 15000,
    "goal": "work",
    "hasJobOffer": false
  }
  ```
- **Responses:**
  - `200 OK`: Returns `{ overall_score, summary, pathways }`. Each pathway includes `pathwayId`, `name`, `country`, `status`, `baseScore`, `scoreBreakdown`, `satisfiedRequirements`, `missingRequirements`, `blockingRequirements`, `marginalImprovements`, `topWhatIfScenario`, `reason`, `weaknesses`, `documents`, `next_steps`, verified `citations`, `estimated_timeline`, `top_improvement`, and `source_freshness`.
  - `400 Bad Request`: Invalid or missing form input.
  - `402 Payment Required`: Signed-in Free user hit the `10`/month limit.
  - `429 Too Many Requests`: Too many requests from the same IP in one minute.
  - `503 Service Unavailable`: Returned when the chosen region/country has no human-checked official evidence yet (`UNSUPPORTED_COUNTRY` / `NO_VERIFIED_EVIDENCE`), or when OpenAI synthesis fails safely (`SYNTHESIS_FAILED`). The app stops instead of guessing.
  - `500 Internal Server Error`: Missing server setup (e.g., `OPENAI_API_KEY`) or unexpected failure.

---

## 2. `GET` & `POST /api/chat` — AI Visa Assistant

Powers the conversational assistant on `/chat` and saves conversation history.

### `GET /api/chat`
Loads saved chat conversations for the signed-in user.
- **Sign-in required:** Yes. Guests receive **`401 Unauthorized`**.
- **Query Params:**
  - `threadId` (optional): Returns `{ messages }` for that saved chat thread (owned by the signed-in user).
  - Omitted: Returns `{ threads }` listing the user's past chats (`id`, `title`, `updatedAt`).

### `POST /api/chat`
Streams an answer using verified government rules for the country being discussed.
- **Sign-in required:** Yes. Guests receive **`401 Unauthorized`**.
- **Rate limit:** Per-user request limit (`429` if too many messages are sent too quickly).
- **Request Limits:** `1–50` messages per request; latest message up to `2,000` characters (`400` otherwise).
- **How it handles countries safely (`lib/countries.ts`):**
  1. Checks which country the user is asking about (including earlier messages in the same chat).
  2. If it's a visa question about an **unsupported country** (outside the 16 live countries), it returns a clear refusal explaining that official sources are not checked yet.
  3. If it's a visa question with **no country named**, it politely asks which country the user means instead of mixing countries together.
  4. If it's a **certified country**, it searches `immigration_evidence` strictly for that country (`match_evidence_v2`). If no verified rows match, it declines instead of guessing.
  5. Otherwise, OpenAI (`gpt-4o-mini`) streams a plain-English reply with official links and saves both user and assistant messages to PostgreSQL, returning `X-Thread-Id`.

---

## 3. `GET /api/history` — Saved Visa Checks

Loads past visa checks for the signed-in user (`/history` page).

- **Sign-in required:** Yes (`401 Unauthorized` for guests).
- **Query Params:** `limit` (`1–100`, default `20`), optional `goal` (`work`, `study`, `pr`), optional `region` (a region slug from `lib/regions.ts` — 16 live countries, 7 coming soon).
- **Response:** `200 OK` with `{ items }` sourced from `visa_submissions` for that user.

---

## 4. `POST /api/create-checkout` — Dormant (Pro coming soon)

> **Not live today.** Pro coming soon, no payment today — the Dashboard offers a waitlist, not checkout. This Stripe code is kept in the repo for a future launch and needs Stripe keys that are not set in production.

- **Sign-in required:** Yes (`401` if guest).
- **Behavior (if ever enabled):** Would find or create a Stripe customer for the signed-in user, stores `stripe_customer_id` in `user_subscriptions`, picks a safe return domain via `resolveTrustedOrigin(req)` (never trusting arbitrary `Origin` headers), and would return a `303` redirect to Stripe Checkout.

---

## 5. `POST /api/create-portal` — Dormant (Pro coming soon)

> **Not live today** (no payment today). Kept with the dormant Stripe code above; it would open Stripe's self-serve billing portal if Pro billing launches.

- **Sign-in required:** Yes (`401` if guest; `404` if the user has no Stripe customer record yet).
- **Behavior (if ever enabled):** Would use `resolveTrustedOrigin(req)` for the return URL and send a `303` redirect to the Stripe Billing Portal.

---

## 6. `POST /api/webhooks/stripe` — Dormant (Pro coming soon)

> **Not live today** (no payment today). Kept with the dormant Stripe code above; it would listen for Stripe payment updates so plans stay accurate in PostgreSQL.

- **Verification:** Checks `stripe-signature` against `STRIPE_WEBHOOK_SECRET` (`400` if missing or invalid).
- **Events handled:**
  - `checkout.session.completed` -> marks user `pro` / `active`
  - `customer.subscription.updated` -> updates `pro` or `free` and `status` (`active`, `canceled`, `past_due`), falling back to customer ID lookup if metadata is missing
  - `customer.subscription.deleted` -> reverts user to `free` / `canceled`
- **Reliability:** Returns `500` if writing to PostgreSQL fails so Stripe automatically retries the event instead of silently dropping an upgrade.
