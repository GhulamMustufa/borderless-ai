"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  readRecentSubmissions,
  type RecentSubmission,
} from "@/lib/submissions";
import { DEMO_RESULT } from "@/lib/demo";
import { SAMPLE_RESULT_STORAGE_KEY } from "@/lib/storage";
import { trackEvent } from "@/lib/analytics";
import { CERTIFIED_TARGET_REGIONS } from "@/lib/regions";
import type { TargetRegion } from "@/lib/types";

function fmtTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown time";
  return d.toLocaleString();
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://borderless.ghulam-mustafa.com";

const homeJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Borderless AI",
    url: BASE_URL,
    description:
      "Borderless AI — Free Visa Checker. Check if you can apply, using official government rules. Live scoring for 16 countries, 7 more coming soon. By Ghulam Mustafa / GM Labs.",
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Borderless AI",
    url: BASE_URL,
    logo: `${BASE_URL}/favicon.svg`,
    sameAs: ["https://ghulam-mustafa.com", "https://github.com/GhulamMustufa"],
    description:
      "Free visa checker and AI assistant helping skilled workers compare work and long-term move options abroad.",
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Borderless AI",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "Check your visa chances in 2 minutes using verified government rules, rejection risk alerts, and a printable checklist.",
  },
];

const REGIONS: Record<string, string> = {
  canada: "🇨🇦 Canada",
  uk: "🇬🇧 United Kingdom",
  "australia-new-zealand": "🇦🇺 Australia",
  "new-zealand": "🇳🇿 New Zealand",
  ireland: "🇮🇪 Ireland",
  sweden: "🇸🇪 Sweden",
  uae: "🇦🇪 UAE (No PR)",
  spain: "🇪🇸 Spain",
  japan: "🇯🇵 Japan",
  singapore: "🇸🇬 Singapore",
  malaysia: "🇲🇾 Malaysia (No automatic PR)",
  "south-korea": "🇰🇷 South Korea",
  portugal: "🇵🇹 Portugal",
  "germany-nordics": "🇩🇪 Germany (EU Blue Card)",
  netherlands: "🇳🇱 Netherlands",
  "southern-europe": "🇮🇹 Southern Europe (Italy, Greece, Malta)",
  "middle-east": "🌙 Middle East (Saudi, Qatar…)",
  usa: "🇺🇸 United States",
  "easy-entry": "✈️ Fast-Track Nomad",
  latam: "🌎 Latin America",
  "eastern-europe": "🏰 Eastern Europe",
  "greater-china": "🐉 Greater China",
  africa: "🦁 Africa",
};

const STEPS = [
  {
    title: "1. Answer a few questions",
    text: "Country, age, degree, work experience, English score, and savings. About 2 minutes, no account. Netherlands, New Zealand, Ireland, Sweden, UAE, Spain, Japan, Singapore, Malaysia, South Korea, and Portugal ask a few extra job questions.",
  },
  {
    title: "2. See your full check score",
    text: "A strict score out of 100. This score shows how strong your answers look. It is not your chance of approval. You also see what helps, what holds you back, and your best next step.",
  },
  {
    title: "3. Follow the plan",
    text: "Document checklist, realistic wait times, and direct links to official government pages. Save or print it, then ask the AI Assistant (free account) if you get stuck.",
  },
];

const FAQS = [
  {
    q: "How is Borderless AI different from ChatGPT?",
    a: "General AI chatbots can guess outdated fees or make up visa rules. Borderless AI checks verified official government pages first, links to the source, and tells you honestly if a country is not covered yet.",
  },
  {
    q: "Why are the visa scores strict?",
    a: "Because real visa officers are strict. Visas often get denied for missing language scores, low savings, or no job offer. Seeing weak spots early helps you fix them before spending government fees you cannot get back.",
  },
  {
    q: "Can I use this without signing up?",
    a: "Yes. Run free checks, browse countries, and try the sample report without an account. A free account is only needed for AI Chat and saving your history.",
  },
  {
    q: "Where do your visa rules come from?",
    a: "Official government immigration websites, including Canada (IRCC), the UK (GOV.UK), Germany (BAMF / Make it in Germany), Australia (Home Affairs), New Zealand (INZ), the Netherlands (IND), Ireland (DETE / ISD), Sweden (Migrationsverket), UAE (u.ae / ICP / GDRFA — no PR), Spain (UGE), Japan (ISA), Singapore (MOM), Malaysia (ESD / MDEC — no automatic PR), South Korea (MOJ / HiKorea), Portugal (AIMA / MNE), and the US (USCIS). Rules change, so always check the linked government page before you apply.",
  },
];

export default function Home() {
  const router = useRouter();
  const [recent, setRecent] = useState<RecentSubmission[]>([]);

  useEffect(() => {
    setRecent(readRecentSubmissions());
  }, []);

  const handleTryDemo = () => {
    trackEvent("sample_viewed");
    sessionStorage.setItem(SAMPLE_RESULT_STORAGE_KEY, JSON.stringify(DEMO_RESULT));
    router.push("/results?sample=1");
  };

  return (
    <main className="relative overflow-hidden">
      {homeJsonLd.map((item) => (
        <script
          key={item["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}
      <div className="pointer-events-none absolute inset-x-0 -top-40 h-[650px] bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_70%)]" />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pt-20">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/40 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Official government rules · Honest scores
            </div>

            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Know Your Real{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 bg-clip-text text-transparent">
                Visa Chances
              </span>{" "}
              Before You Apply
            </h1>

            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              For <strong>skilled workers</strong> planning a move abroad. We check your
              answers against <strong>real government rules</strong>, show what might get
              your visa rejected, and give you a clear plan — before you pay an agent or
              a government fee.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/form"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700 active:scale-98"
              >
                <span>Check My Chances — Free</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
              <button
                onClick={handleTryDemo}
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 text-sm font-semibold text-slate-800 dark:text-slate-200 shadow-sm transition hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-98"
              >
                See a Sample Report
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              Questions first?{" "}
              <Link href="/chat" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Ask AI Assistant (free account)
              </Link>{" "}
              or{" "}
              <Link href="/explore" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                explore countries
              </Link>
              .
            </p>

            <div className="mt-5 grid max-w-xl grid-cols-3 gap-2 text-[13px] leading-relaxed">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <p className="font-bold text-slate-900 dark:text-white">Guest</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">3 checks/day, no account, no card.</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <p className="font-bold text-slate-900 dark:text-white">Free account</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">AI chat + 10 checks/month + saved history.</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                <p className="font-bold text-slate-900 dark:text-white">Pro coming soon</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">Free first. Join the waitlist from your dashboard — no card today.</p>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
              Made by Ghulam Mustafa,{" "}
              <a href="https://agency.ghulam-mustafa.com/" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">GM Labs</a>
              . Rules from official government pages — not a government website. What we store:{" "}
              <Link href="/privacy" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Privacy page</Link>.
            </p>
          </div>

          {/* Sample result card */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl shadow-slate-200/50 dark:shadow-none lg:sticky lg:top-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xl" aria-hidden="true">🇨🇦</span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Sample Result — not a real person
                </span>
              </div>
              <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-800">
                Full check score: {DEMO_RESULT.overall_score} / 100
              </span>
            </div>

            <p className="font-bold text-lg text-slate-900 dark:text-white">Canada Express Entry (Skilled Worker)</p>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${DEMO_RESULT.overall_score}%` }} />
            </div>

            <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Sample profile: age 29, Master&apos;s, 6 years in tech, IELTS 8.0. Estimated
              ranking points (~478) are strong for tech selection rounds. This score shows
              how strong your answers look. It is not your chance of approval.
            </p>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-2">What Helps &amp; Hurts</p>
                <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
                  <li className="flex justify-between"><span>Master&apos;s degree</span><span className="text-emerald-600 dark:text-emerald-400 font-semibold">Helps</span></li>
                  <li className="flex justify-between"><span>High English score (IELTS 8.0)</span><span className="text-emerald-600 dark:text-emerald-400 font-semibold">Helps</span></li>
                  <li className="flex justify-between"><span>No Canadian work or study yet</span><span className="text-rose-500 dark:text-rose-400 font-semibold">Holds back</span></li>
                </ul>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                <span>⏱ Typical wait: <strong>6–9 months (after invitation)</strong></span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">📄 Printable plan</span>
              </div>
            </div>

            <button
              onClick={handleTryDemo}
              className="mt-4 w-full rounded-xl bg-slate-900 dark:bg-slate-800 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 dark:hover:bg-slate-700 shadow-sm"
            >
              See Full Sample Report →
            </button>
          </div>
        </div>
      </section>

      {/* How it works + trust */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0f1d] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How It Works
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-slate-500 dark:text-slate-400">
            No agent fees to learn where you stand. We score like a strict visa officer,
            not a salesperson — a low score today can save thousands in fees you cannot get back.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <article key={step.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{step.text}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Guidance only, not legal advice. Every result links to the official government
            source — rules change, so check the date and current rules there before you apply.
          </p>
        </div>
      </section>

      {/* Destinations */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Destinations</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
          Live scoring is ready for 16 countries. The other 7 are coming soon — read the guide for now. No date yet.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {Object.entries(REGIONS).map(([id, label]) => {
            const live = CERTIFIED_TARGET_REGIONS.has(id as TargetRegion);
            const countryHref =
              id === "canada"
                ? "/canada-visa-eligibility-checker"
                : id === "uk"
                  ? "/uk-work-visa-eligibility-checker"
                  : id === "germany-nordics"
                    ? "/germany-work-visa-eligibility-checker"
                    : id === "usa"
                      ? "/usa-work-visa-eligibility-checker"
                      : id === "australia-new-zealand"
                        ? "/australia-visa-eligibility-checker"
                        : id === "netherlands"
                          ? "/netherlands-work-visa-eligibility-checker"
                          : id === "new-zealand"
                            ? "/new-zealand-work-visa-eligibility-checker"
                            : id === "ireland"
                              ? "/ireland-work-visa-eligibility-checker"
                              : id === "sweden"
                                ? "/sweden-work-visa-eligibility-checker"
                                : id === "uae"
                                  ? "/uae-work-visa-eligibility-checker"
                                  : id === "spain"
                                    ? "/spain-work-visa-eligibility-checker"
                                    : id === "japan"
                                      ? "/japan-work-visa-eligibility-checker"
                                      : id === "singapore"
                                        ? "/singapore-work-visa-eligibility-checker"
                                        : id === "malaysia"
                                          ? "/malaysia-work-visa-eligibility-checker"
                                          : id === "south-korea"
                                            ? "/south-korea-work-visa-eligibility-checker"
                                            : id === "portugal"
                                              ? "/portugal-work-visa-eligibility-checker"
                                  : null;
            const chipClass = live
              ? "rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-xs"
              : "rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400";
            return countryHref ? (
              <Link key={id} href={countryHref} className={`${chipClass} hover:border-indigo-300 hover:text-indigo-700 dark:hover:text-indigo-300`}>
                {label} guide →
              </Link>
            ) : (
              <span key={id} className={chipClass}>
                {label}
                {live ? "" : " · Coming soon"}
              </span>
            );
          })}
        </div>
        <div className="mt-6">
          <Link href="/explore" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
            Browse all countries →
          </Link>
        </div>
      </section>

      {/* Recent checks (this device only) */}
      {recent.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
            <div className="mb-1 flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Your Recent Checks</h2>
              <Link href="/history" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
                View all past checks →
              </Link>
            </div>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              Saved on this device only. Clear your browser data to remove this list.
            </p>
            <ul className="space-y-2">
              {recent.map((item) => (
                <li
                  key={`${item.submittedAt}-${item.nationality}-${item.fieldOfWork}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
                >
                  <span>
                    <span className="font-semibold">{item.nationality}</span>
                    {" · "}{REGIONS[item.targetRegion] ?? item.targetRegion}
                    {" · "}{item.goal === "pr" ? "Permanent Stay (PR)" : item.goal === "work" ? "Work" : "Study"}
                    {" · "}{item.fieldOfWork}
                  </span>
                  <span className="shrink-0 text-slate-500">{fmtTime(item.submittedAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQ — exclusive accordion */}
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
          Simple Answers Before You Start
        </h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((item) => (
            <details
              key={item.q}
              name="home-faq"
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4"
            >
              <summary className="cursor-pointer list-none text-sm font-bold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">
                  {item.q}
                  <span aria-hidden="true" className="shrink-0 text-indigo-600 dark:text-indigo-400 transition-transform group-open:rotate-180">⌄</span>
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-950 p-8 sm:p-12 text-center shadow-2xl relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.25),transparent_70%)]" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Stop Guessing. See Your Real Visa Options Today.
            </h2>
            <p className="mx-auto mt-4 text-sm sm:text-base leading-relaxed text-indigo-200">
              A 2-minute check saves months of blind searching. Know where you qualify
              and what to fix next.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/form"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center rounded-xl bg-white px-8 text-sm font-bold text-indigo-900 shadow-lg hover:bg-slate-100 transition active:scale-98"
              >
                Start Free Check
              </Link>
              <Link
                href="/chat"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center rounded-xl border border-indigo-400/40 bg-indigo-950/60 px-6 text-sm font-semibold text-white hover:bg-indigo-900/60 transition active:scale-98"
              >
                Ask AI Assistant (free account)
              </Link>
            </div>
            <p className="mt-5 text-xs text-indigo-300/80">
              Free to start · No card needed · Rules from official government pages
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
