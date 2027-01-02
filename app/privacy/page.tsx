import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Borderless AI stores when you run a visa check, use AI chat, create an account, or join the Pro waitlist — in plain words.",
  alternates: { canonical: "https://borderless.ghulam-mustafa.com/privacy" },
};

// Short version first, in plain words. Detail stays below, unchanged.
const SUMMARY: string[] = [
  "Short version: your check answers and result are saved in our database, even without an account, so we can make and show your result.",
  "AI chat needs a free account. Your chats are saved to your account.",
  "We do not sell your data. We do not run advertising trackers.",
  "No card payments today. Pro is coming soon and is not for sale yet.",
  "Never type passport or bank numbers. We do not need them.",
  "Want your data deleted? Email us and we will help.",
];

const SECTIONS: Array<{ title: string; body: string[] }> = [
  {
    title: "Visa check (no account needed)",
    body: [
      "When you run a visa check, we save your answers (nationality, target region, age, education, work experience, type of work, English test and score, savings, goal, job-offer answer if you give one, for Netherlands checks only — offered salary, recognised-sponsor answer, graduation year/place, and degree-language answer, for New Zealand checks only — accredited-employer offer answer, hourly pay in NZD, years of skilled work in New Zealand, qualification place, IQA status, registration answer, and Green List answer, and — for Ireland checks only — offered salary in euros per year, Critical Skills list answer, degree-related answer, graduation year and place, contract length, and named care/agriculture role answer if asked, for Sweden checks only — offered salary in SEK per month, contract length, exempt-occupation answer, and insurance/union answer, for UAE checks only — offered salary in AED per month, MoHRE level answer, and already-in-UAE answer, and — for Spain checks only — offered salary in euros per year, contract length, graduation year, hard-to-fill answer, remote-work answer, remote income in euros per month, months with foreign employer/clients, Spanish-clients share, and family count, and — for Japan checks only — offered salary in yen per year, job type, degree-related answer, related experience years, JLPT level, Japanese degree answer, listed-university answer, and MBA answer, and — for Singapore checks only — offered salary in S$ per month, financial-sector answer, degree-tier answer, and shortage-occupation answer, and — for Malaysia checks only — basic salary in RM per month, manufacturing answer, qualification answer, remote income in USD per year, tech or non-tech answer, foreign-employer answer, remote-contract answer, years on Malaysia Employment Pass, and Malaysia tax answer, and — for South Korea checks only — offered salary in KRW per year, E-7 type answer, E-7 listed-job answer, degree-related and degree-field answers, related experience years, Korean TOPIK level, in-Korea answer, years in Korea, and last-year Korea income, and — for Portugal checks only — offered salary in euros per month, contract length, Tech-Visa certified answer, remote-work answer, remote income in euros per month, foreign employer answer, family count, and Portuguese level), your result, the sources used, the time, and your IP address in our database. This happens even without an account. If you are signed in, the check is also linked to your account so you can see your history.",
      "Your answers are sent to our AI provider to help produce the result. That is normally Google Gemini; if Gemini is busy or unavailable, the same answers may be sent to a backup AI provider instead (Groq, Cloudflare Workers AI, or OpenAI). Guests can run 3 full checks a day: to count them we use a one-way hash of your IP address and a random device id kept in your browser — the device id itself is not stored. If someone sends the exact same answers for the same country within 24 hours, we may reuse the saved result from server memory instead of asking the AI again. Please do not type passport numbers, bank account numbers, or other secrets into any field — the checker does not need them.",
    ],
  },
  {
    title: "Account and AI chat",
    body: [
      "Accounts are handled by Clerk, our sign-in provider. Clerk stores your sign-in details (such as your email address) and may use cookies that are needed to keep you signed in.",
      "AI chat needs a free account. Your chat messages and the assistant's replies are saved in our database, linked to your account, so you can reopen past chats. Your messages are sent to our AI provider (normally Google Gemini, or a backup provider — Groq, Cloudflare Workers AI, or OpenAI — if Gemini is unavailable) to generate answers. Only your last 10 chat messages are sent each time.",
      "If you tap 'Ask AI about this result', a short summary of that result (target region, top pathway, strength score, biggest blocker, and suggested next step) is kept in your browser and sent with your chat messages so answers can use it. You can remove it any time with 'Clear context' in chat. It is not saved as a separate record, but anything you or the assistant write in chat is saved as described above.",
    ],
  },
  {
    title: "Pro waitlist (no payments yet)",
    body: [
      "Pro is coming soon and is not for sale yet, so we do not take card payments today. If you join the waitlist, your email app sends us an email from your address asking to be added; we keep that email so we can tell you when Pro opens. When payments open, this page will name the payment provider before you pay.",
    ],
  },
  {
    title: "Saved in your browser",
    body: [
      "Your latest result and sample results are kept in your browser's session storage. While you fill in the form, a draft of all your answers so far is kept in local storage on your device so a refresh does not lose your place; the draft is deleted after 7 days, when you submit the check, or when you tap 'Clear draft now' on the form. If you use the 3-question quick start on the home page, those answers are handed to the form through session storage, removed from session storage as soon as the form reads them, and then kept in the form draft in local storage (the same 7-day draft above) so a refresh does not lose them — they are not put in the page address. A short list of recent checks (nationality, target region, goal, type of work, and time — up to 10) and your light/dark theme choice are also kept in local storage on your device. Clearing your browser data removes all of these.",
    ],
  },
  {
    title: "Analytics (Vercel Web Analytics)",
    body: [
      "We use Vercel Web Analytics to count page views and a few simple actions (check started, check completed, sample viewed, chat opened, result saved/printed, countries compared) so we can see where people get stuck. For check events we only send the target region (for example 'canada') — never your nationality, age, savings, score, or other answers, and your answers are never put in the page address, so page URLs sent to analytics cannot contain them (a form link may carry only the target region). Vercel processes basic technical data such as page URL, referrer, browser/device type, and approximate location from IP address to produce these counts. We do not use advertising trackers and we do not sell your data.",
    ],
  },
  {
    title: "What we do not do",
    body: [
      "We do not sell your data. We do not run advertising trackers. We use your IP address to limit abuse (rate limiting) and store it with each visa check as described above.",
    ],
  },
  {
    title: "How long we keep data, and deletion",
    body: [
      "We have not set an automatic deletion period yet, so database records stay until they are deleted. To ask what we hold about you, or to ask us to delete your checks, chats, or account data, email ghulammustafa.mf@gmail.com and we will help. Deleting your browser data only removes the copies on your device.",
    ],
  },
  {
    title: "Changes to this page",
    body: [
      "If what we store changes, we will update this page. Last updated: 2 January 2027.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Privacy</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Plain words about what Borderless AI (by Ghulam Mustafa / GM Labs) stores.
        Questions:{" "}
        <a href="mailto:ghulammustafa.mf@gmail.com" className="tap-target inline-flex items-center font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
          ghulammustafa.mf@gmail.com
        </a>
        . See also our <Link href="/terms" className="tap-target inline-flex items-center font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Terms</Link>.
      </p>
      <section data-testid="privacy-summary" className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Short version</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {SUMMARY.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">Full detail below.</p>
      </section>
      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
