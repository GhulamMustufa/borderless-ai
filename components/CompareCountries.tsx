"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { compareCountries, type CompareCard } from "@/lib/compare";
import { trackEvent } from "@/lib/analytics";
import type { VisaProfile } from "@/lib/types";

function Card({
  card,
  isSample,
  open,
  onToggle,
}: {
  card: CompareCard;
  isSample: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const top = card.rank <= 3;
  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${
        card.rank === 1
          ? "border-indigo-300 ring-1 ring-indigo-200 dark:border-indigo-700 dark:ring-indigo-900"
          : "border-slate-200 dark:border-slate-800"
      } ${top ? "" : "opacity-95"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          #{card.rank} {top ? "· Top 3" : ""}
        </p>
        {card.isCurrent ? (
          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[13px] font-semibold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
            {isSample ? "Sample country" : "Your check"}
          </span>
        ) : null}
      </div>
      <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
        {card.flag} {card.country}
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">{card.pathwayName}</p>

      <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {card.basicFit == null ? "Quick compare score: needs salary info" : `Quick compare score: ${card.basicFit} / 100`}
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {card.rulesMet} of {card.rulesTotal} basic rules met · not your chance of approval
      </p>

      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <span className="font-semibold text-slate-900 dark:text-white">Main thing holding you back: </span>
        {card.blocker ?? "Nothing basic holding you back in our fixed rules."}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <span className="font-semibold text-slate-900 dark:text-white">Next step: </span>
        {card.nextStep}
      </p>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="mt-3 inline-flex items-center gap-1 self-start text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
      >
        {open ? "Hide rules" : "See rules checked"}
        <svg
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open ? (
        <div className="mt-2 space-y-2 text-xs leading-relaxed">
          {card.metRules.length ? (
            <ul className="space-y-1 text-emerald-700 dark:text-emerald-400">
              {card.metRules.map((rule) => (
                <li key={rule}>✓ {rule}</li>
              ))}
            </ul>
          ) : null}
          {card.missingRules.length ? (
            <ul className="space-y-1 text-amber-700 dark:text-amber-400">
              {card.missingRules.map((rule) => (
                <li key={rule}>✗ {rule}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <Link
          href={`/form?region=${card.region}`}
          className="inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          Check {card.country}
        </Link>
        <Link
          href={`/${card.countryPageSlug}`}
          aria-label={`${card.country} visa guide`}
          title={`${card.country} visa guide`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6.25v11.5m0-11.5C10.8 5.1 9 4.5 6.75 4.5H4.5v13h2.25c2.25 0 4.05.6 5.25 1.75m0-11.5c1.2-1.15 3-1.75 5.25-1.75h2.25v13h-2.25c-2.25 0-4.05.6-5.25 1.75"
            />
          </svg>
        </Link>
      </div>
    </article>
  );
}

export function CompareCountries({
  profile,
  isSample,
}: {
  profile: VisaProfile;
  isSample: boolean;
}) {
  const [shown, setShown] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [openRegion, setOpenRegion] = useState<string | null>(null);
  const cards = useMemo(() => (shown ? compareCountries(profile) : []), [shown, profile]);

  return (
    <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 print:hidden">
      <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
        Compare my best countries
      </h2>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Same answers, checked against the basic fixed rules for all 16 live countries.
        {isSample ? " This uses the sample profile." : ""} Quick compare score —
        use it only to pick a country. Your full check score above is the main
        score. Neither score is your chance of approval. A job offer only counts
        for the country you checked.
      </p>

      {!shown ? (
        <button
          type="button"
          onClick={() => {
            trackEvent("compare_used", profile.targetRegion);
            setShown(true);
          }}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-medium text-white shadow-soft transition hover:bg-indigo-600"
        >
          Compare my best countries
        </button>
      ) : (
        <>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {cards.slice(0, 3).map((card) => (
              <Card
                key={card.region}
                card={card}
                isSample={isSample}
                open={openRegion === card.region}
                onToggle={() =>
                  setOpenRegion(openRegion === card.region ? null : card.region)
                }
              />
            ))}
          </div>
          {showAll ? (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {cards.slice(3).map((card) => (
              <Card
                key={card.region}
                card={card}
                isSample={isSample}
                open={openRegion === card.region}
                onToggle={() =>
                  setOpenRegion(openRegion === card.region ? null : card.region)
                }
              />
            ))}
          </div>
          ) : null}
          <button type="button" onClick={() => setShowAll(!showAll)} aria-expanded={showAll} aria-label={showAll ? "Show top 3 only" : "See all 16 countries"} className="mt-4 inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 px-5 text-sm font-semibold text-slate-800 dark:text-slate-200">
            {showAll ? "Show top 3 only" : `See all ${cards.length} countries`}
          </button>
          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Ranked by fewest things holding you back first, then quick compare score. Countries check different
            numbers of basic rules, so use this to pick where to run a full check — the full
            check uses official government pages and gives your main score and plan. Guidance
            only, not legal advice.
          </p>
        </>
      )}
    </section>
  );
}
