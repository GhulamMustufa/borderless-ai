# Borderless AI — Simple Visa Eligibility & Planning

**Check your visa chances in 2 minutes — for free.**

Borderless AI helps people who want to move, work, or study in another country. You share a few basic details about yourself, and the app checks real government visa rules to show which visas fit you, what could hold you back, and what steps to take next.

> ⚠️ **Not legal advice.** Borderless AI is a planning tool to help you research your options. Always double-check with an official government website or a licensed immigration lawyer before you apply.

---

## 🌍 What Does It Do?

Immigration rules are confusing, change often, and differ from country to country. Paying an agent or lawyer just to learn your basic options can cost thousands of dollars.

**Borderless AI gives you an honest starting point.** It checks your details against verified government rules and shows you:
- Which visa options fit your background best
- Hard requirements that may block an application right away
- Exact reasons behind each score — in plain, everyday English
- Clear next steps and links to official government pages

---

## 🎯 Key Features

### 1. 📋 Free Visa Check (`/form`)
Answer a quick 3-step form about your nationality, where you want to go, age, education, work experience, whether you have a job offer, English score, and savings. Takes about 2 minutes — **no account needed**.

### 2. 📊 Your Visa Plan (`/results`)
Right after you submit, you see:
- An overall fit score (0–100) for each visa option
- **What Helps**, **What Is Missing**, and any **Hard Blockers**
- **Best Way to Improve** and a **Save / Print PDF** button so you can save or share your plan
- An interactive **What-If Simulator** — adjust your English test score, work years, savings, or education slider to see instant score updates right in your browser

### 3. 🤖 AI Visa Assistant (`/chat`)
Ask follow-up visa questions in plain English (sign-in required). The assistant:
- Saves your past chats to your account
- Asks which country you mean if you forget to mention one
- Only answers using verified government rules stored in our database, with official links
- Clearly refuses to guess if your question is about a country our team has not checked yet

### 4. 🌐 Explore Countries (`/explore`)
Compare **16 live countries** (7 more coming soon) side by side by goal (`Work Visa`, `Study Abroad`, `Stay Long-Term (PR)`), moving budget, and visa difficulty — with simple pros and cons before you start your visa check.

### 5. 📈 Personal Dashboard (`/dashboard`) & History (`/history`)
Sign in with your account to:
- Track how many free visa checks you have used this month (`10` free checks/month)
- Join the waitlist — **Pro coming soon, no payment today**
- View past visa checks and compare two past assessments side by side on `/history`

---

## 🌐 Country Coverage (Beta)

You can browse **16 live countries** on `/explore` (7 more coming soon) and try sample previews on `/`.

For **live Visa Checks (`/form`) and AI Chat (`/chat`)**, we score and answer for these **16 countries**, where official government rules have been checked:

Australia, Canada, Germany, Ireland, Japan, Malaysia, Netherlands, New Zealand, Portugal, Singapore, South Korea, Spain, Sweden, UAE, United Kingdom, and United States.

If you pick a coming-soon region outside this list (like Southern Europe, Middle East, or Latin America), `/form` shows a clear preview notice and `/api/score` **stops safely instead of guessing** until those rules are verified.

---

## 📊 What Do the Scores Mean?

| Score | Meaning |
|---|---|
| **86 – 100** | **Very strong match.** You meet almost every rule with a strong profile. |
| **70 – 85** | **Strong match.** Realistic option under current government rules. |
| **50 – 69** | **Possible match.** You may qualify, though there is competition or extra steps needed. |
| **30 – 49** | **Weak match.** Missing key points or requirements today. |
| **0 – 29** | **Very unlikely / Blocked.** A major rule or missing requirement is stopping this option right now. |

---

## 💰 Plans & Limits

| Plan | Price | What You Get |
|---|---|---|
| **Guest** | $0 | Visa Check form, sample reports, What-If Simulator, Explore Countries |
| **Free Account** | $0 | Everything above + **10 signed-in Visa Checks/month**, saved History, Dashboard, and **AI Visa Assistant** |
| **Pro Account** | Coming soon | **Pro coming soon — no payment today.** Join the waitlist on the Dashboard; price and details will be shared when Pro opens |

---

## 🚀 Try It Live or Run Locally

**Live App:** [https://borderless.ghulam-mustafa.com](https://borderless.ghulam-mustafa.com)

To run locally on your computer:

```bash
# 1. Download the project
git clone https://github.com/GhulamMustufa/borderless-ai.git
cd borderless-ai

# 2. Install packages
npm install --legacy-peer-deps

# 3. Copy the example settings file and add your keys
cp .env.example .env.local

# 4. Start the local website
npm run dev
# Open http://localhost:3000
```

### Environment Variables You Need
```bash
OPENAI_API_KEY=                      # OpenAI API key for AI answers and search matching
DATABASE_URL=                        # PostgreSQL database URL (e.g. Neon)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=   # Clerk login public key
CLERK_SECRET_KEY=                    # Clerk login secret key
STRIPE_SECRET_KEY=                   # Optional, dormant: Stripe code is kept in the repo but not live (Pro coming soon, no payment today)
STRIPE_PRO_PRICE_ID=                 # Optional, dormant: not needed today
STRIPE_WEBHOOK_SECRET=               # Optional, dormant: not needed today
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Useful Commands
```bash
npm test            # Run automated unit and safety tests (61 tests in Vitest)
npm run evaluate    # Run 30 sample test profiles (100% pass rate in mock mode)
npm run lint        # Check code formatting and React lint rules
npx tsc --noEmit    # Check TypeScript types (0 errors)
npm run build       # Build the production site (all 19 routes)
npx playwright test tests/chat.spec.ts   # Run browser end-to-end tests (8 complete edge cases)
```

---

## 🏗️ System Architecture & How It Works

Borderless AI is designed to protect users from made-up rules while keeping the experience fast, simple, and transparent.

### High-Level Architecture

```mermaid
flowchart TD
    subgraph Browser["👤 User Browser"]
        Home["🏠 Homepage & 1-Click Demo"]
        Form["📋 3-Step Visa Form (/form)"]
        Results["📊 Results & What-If Simulator (/results)"]
        Chat["💬 AI Visa Assistant (/chat)"]
        Dash["📈 Dashboard & History (/dashboard)"]
    end

    subgraph App["⚡ Next.js 14 Application (Vercel)"]
        Router["Next.js Pages & Layouts"]
        ScoreAPI["POST /api/score (Visa Scoring)"]
        ChatAPI["POST /api/chat (Streaming Assistant)"]
        BillingAPI["POST /api/create-checkout (dormant — Pro coming soon)"]
        SafetyGate["🛡️ Safety Gate (lib/evidence.ts)"]
        MathEngine["🔢 Point Calculation Engine (lib/evaluator.ts)"]
        LinkSanitizer["🔍 Citation Reviewer (lib/critic.ts)"]
    end

    subgraph Cloud["☁️ Secure Cloud Services"]
        Clerk["🔐 Clerk (User Sign-In & Auth)"]
        NeonDB[("🗄️ Neon Serverless Postgres + pgvector\n(Official Government Rules & User History)")]
        OpenAI["🤖 OpenAI (gpt-4o-mini & Embeddings)"]
        Stripe["💳 Stripe code kept, not live — no payment today"]
    end

    Browser --> Router
    Form --> ScoreAPI
    Chat --> ChatAPI
    Dash --> BillingAPI

    ScoreAPI --> SafetyGate
    SafetyGate -- "Uncertified Country" --> SafeStop["🛑 Stop Safely (Friendly 503 Warning)"]
    SafetyGate -- "Certified Country" --> NeonDB
    NeonDB --> MathEngine
    MathEngine --> OpenAI
    OpenAI --> LinkSanitizer
    LinkSanitizer --> Results

    ChatAPI --> Clerk
    ChatAPI --> NeonDB
    ChatAPI --> OpenAI

    BillingAPI --> Stripe
    Stripe --> NeonDB
```

### Step-by-Step Assessment Flow

```mermaid
flowchart LR
    Step1["1. User fills out 3-step form\n(Age, Job, Education, Savings)"] --> Step2["2. Safety Gate checks official rules\n(Stops if country not verified)"]
    Step2 --> Step3["3. Points calculated by rule engine\n(100% exact math, no guessing)"]
    Step3 --> Step4["4. AI writes plain-English plan\n(Summaries, checklists & next steps)"]
    Step4 --> Step5["5. Link Checker removes fake URLs\n(Keeps only verified government links)"]
    Step5 --> Step6["6. Interactive Report Card\n(What-If Sliders & PDF export)"]
```

---

## 🧠 How Borderless AI Works (Simple Version)

1. **You enter your profile** — basic facts like age, education, work experience, job offer status, English test, and savings.
2. **We check verified government rules first** — the system looks up only official rules that a human has reviewed and approved in our database. If none are available for that country, it stops safely instead of making something up.
3. **We apply hard visa rules + AI explanations** — our rule checker locks in hard blockers (like needing a sponsored job offer) and removes any unverified links, while OpenAI (`gpt-4o-mini`) writes a plain-English summary, checklist, and next steps.
4. **You get an honest plan** — ranked visa options, official government links, a printable PDF view, and a live What-If Simulator.

**Tech stack:** Next.js 14, TypeScript, Tailwind CSS, Clerk Auth, PostgreSQL (Neon with vector search), OpenAI (`gpt-4o-mini` & `text-embedding-3-small`), Vercel, Vitest, and Playwright. Stripe billing code is kept in the repo but is not live — Pro coming soon, no payment today.

---

## 📚 More Documentation

- [How the AI Works](docs/AI-ARCHITECTURE.md)
- [How Scores Are Calculated](docs/SCORING-METHODOLOGY.md)
- [Product Guide](docs/PRODUCT.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [API Guide](docs/API.md)
- [Database Guide](docs/DATABASE.md)

---

## 👥 Contributing

Pull requests are welcome! Please read the [coding guidelines](docs/CODING_STANDARDS.md) before making changes, and make sure `npx tsc --noEmit` and `npm run build` pass cleanly.

---

*Built to make clear, honest visa research accessible to everyone — before paying expensive fees.*
