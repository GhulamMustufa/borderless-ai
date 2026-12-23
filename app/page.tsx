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
import { HOME_LIVE_DESTINATIONS, HOME_COMING_SOON } from "@/lib/home-destinations";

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
  { icon: "✎", title: "1 · Answer", text: "2 minutes. No account." },
  { icon: "◎", title: "2 · See score", text: "Score /100 + blocker." },
  { icon: "✓", title: "3 · Follow plan", text: "Documents + official links." },
];

const FAQS = [
  {
    q: "How is Borderless AI different from ChatGPT?",
    a: "We check official government pages first and link the source.",
  },
  {
    q: "Why are the visa scores strict?",
    a: "Strict early saves fees. Fix weak spots before you pay.",
  },
  {
    q: "Can I use this without signing up?",
    a: "Yes. Account only for AI chat + saved history.",
  },
  {
    q: "Where do your visa rules come from?",
    a: "Official government sites only. Check the linked page before you apply.",
  },
];

export default function Home() {
  const router = useRouter();
  const [recent, setRecent] = useState<RecentSubmission[]>([]);
  const [showAllCountries, setShowAllCountries] = useState(false);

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
              <strong>16 countries.</strong> Official rules. Clear next step.
              <span className="block">Before you pay an agent or fee.</span>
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

            <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-semibold text-slate-700 dark:text-slate-200">
              <span className="hero-pill inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-center" title="Guest: 3 checks a day, no account"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />Guest 3/day</span>
              <span className="hero-pill inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-center" title="Free account: 10 checks a month plus AI chat"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />Free 10/month + AI chat</span>
              <span className="hero-pill inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 text-center" title="Pro coming soon"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />Pro soon</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
              Made by Ghulam Mustafa,{" "}
              <a href="https://agency.ghulam-mustafa.com/" className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">GM Labs</a>
. Not a government site. {" "}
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

            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Age 29 · Master&apos;s · IELTS 8.0 · ~478 points. Not approval chance.</p>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-2">Helps / holds back</p>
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
      <section className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0f1d] py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How It Works
          </h2>
          
          <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
            {STEPS.map((step) => (
              <article key={step.title} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-center shadow-sm sm:p-6">
                <p aria-hidden="true" className="text-2xl text-indigo-600 dark:text-indigo-400">{step.icon}</p><h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white sm:text-base">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{step.text}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-6 text-center text-xs text-slate-500 dark:text-slate-400">Guidance only, not legal advice.</p>
        </div>
      </section>

      {/* Destinations */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Destinations</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
          16 live · 7 soon
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {(showAllCountries ? HOME_LIVE_DESTINATIONS : HOME_LIVE_DESTINATIONS.slice(0, 8)).map((d) => (
            <Link key={d.id} href={d.href} className="rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-300 hover:text-indigo-700 dark:hover:text-indigo-300">
              {d.label} guide →
            </Link>
          ))}
        </div>
        <button type="button" onClick={() => setShowAllCountries(!showAllCountries)} aria-expanded={showAllCountries} className="mt-4 inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 px-5 text-sm font-semibold text-slate-800 dark:text-slate-200">
          {showAllCountries ? "Show fewer countries" : "See all 16 countries"}
        </button>
        <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Coming soon</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {HOME_COMING_SOON.map((label) => (
            <span key={label} className="rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 px-3.5 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
          ))}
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
              On this device only.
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
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
          Questions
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
              See your options today.
            </h2>
            <p className="mx-auto mt-3 text-sm text-indigo-200">2 minutes · free · no card</p>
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
