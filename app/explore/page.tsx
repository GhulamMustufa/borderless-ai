"use client";

import Link from "next/link";
import { REGIONS, isCertifiedExploreRegion } from "@/lib/regions";
import { useMemo, useState } from "react";

function toneForCost(value: "Low" | "Medium" | "High") { return "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300"; }

function toneForDifficulty(value: "Easy" | "Medium" | "Hard") { return "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300"; }

function toneForSpeed(value: "Fast" | "Medium" | "Slow") { return "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300"; }

type GoalFilter = "Any" | "Work" | "Study" | "PR";
type BudgetFilter = "Any" | "Low" | "Medium" | "High";
type DifficultyFilter = "Any" | "Easy" | "Medium" | "Hard";

function matchesGoal(goal: GoalFilter, regionText: string): boolean {
  if (goal === "Any") return true;
  if (goal === "Work") return /(work|job|employer|sponsor|employment)/i.test(regionText);
  if (goal === "Study") return /(study|student|graduate|university|post-study)/i.test(regionText);
  return /(pr|permanent residen|stay permanently|permanent stay|citizenship|long-term)/i.test(regionText);
}

const PAGE_SIZE = 6;

export default function ExplorePage() {
  const [goal, setGoal] = useState<GoalFilter>("Any");
  const [budget, setBudget] = useState<BudgetFilter>("Any");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("Any");
  const [showAll, setShowAll] = useState(false);
  const [openProsId, setOpenProsId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return REGIONS.filter((region) => {
      const regionText = [
        region.name,
        region.shortDescription,
        region.bestFor,
        ...region.pros,
        ...region.cons,
      ].join(" ");
      return (
        matchesGoal(goal, regionText) &&
        (budget === "Any" || region.cost === budget) &&
        (difficulty === "Any" || region.difficulty === difficulty)
      );
    });
  }, [goal, budget, difficulty]);

  const visible = showAll ? filtered : filtered.slice(0, PAGE_SIZE);
  const hasFilters = goal !== "Any" || budget !== "Any" || difficulty !== "Any";

  const resetFilters = () => {
    setGoal("Any");
    setBudget("Any");
    setDifficulty("Any");
    setShowAll(false);
    setOpenProsId(null);
  };

  const onFilterChange = () => {
    setShowAll(false);
    setOpenProsId(null);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium uppercase tracking-widest text-accent">
          Explore
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Explore Visa Options by Region
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Compare how expensive, tough, and fast each region is. Live scoring is ready for 16 regions; the other 7 are coming soon — you can still read their pros and cons.
        </p>
      </div>

      <div className="mx-auto mt-8 grid max-w-4xl gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-4 shadow-soft sm:grid-cols-3">
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-800 dark:text-slate-200">Your Main Goal</span>
          <select
            value={goal}
            onChange={(e) => { setGoal(e.target.value as GoalFilter); onFilterChange(); }}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-accent focus:ring-4 focus:ring-[var(--ring)]"
          >
            <option value="Any">Any Goal</option>
            <option value="Work">Work Visa</option>
            <option value="Study">Study Abroad</option>
            <option value="PR">Stay Long-Term (PR)</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-800 dark:text-slate-200">Moving Budget</span>
          <select
            value={budget}
            onChange={(e) => { setBudget(e.target.value as BudgetFilter); onFilterChange(); }}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-accent focus:ring-4 focus:ring-[var(--ring)]"
          >
            <option value="Any">Any Budget</option>
            <option value="Low">Low Cost</option>
            <option value="Medium">Medium Cost</option>
            <option value="High">High Cost</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block font-medium text-slate-800 dark:text-slate-200">How hard is the visa?</span>
          <select
            value={difficulty}
            onChange={(e) => { setDifficulty(e.target.value as DifficultyFilter); onFilterChange(); }}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-200 outline-none focus:border-accent focus:ring-4 focus:ring-[var(--ring)]"
          >
            <option value="Any">Any level</option>
            <option value="Easy">Easier to Qualify</option>
            <option value="Medium">Moderate</option>
            <option value="Hard">Harder / Competitive</option>
          </select>
        </label>
      </div>

      <div className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300" role="status">
          Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "region" : "regions"}
          {filtered.length > PAGE_SIZE && !showAll ? ` (first ${PAGE_SIZE})` : ""}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mx-auto mt-10 max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-8 text-center shadow-soft">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">No regions match those filters</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Try a different goal, budget, or difficulty — or clear the filters to see all 22 regions again.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-indigo-600"
          >
            Clear filters
          </button>
        </div>
      ) : (
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((region) => (
          <article
            key={region.id}
            className="flex h-full flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-card p-5 shadow-soft"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{region.name}</h2>
              {!isCertifiedExploreRegion(region.id) && (
                <span className="rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[13px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Coming soon
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {region.countries.join(", ")}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {region.shortDescription}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${toneForCost(region.cost)}`}
              >
                Cost: {region.cost}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${toneForDifficulty(region.difficulty)}`}
              >
                How hard: {region.difficulty}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${toneForSpeed(region.speed)}`}
              >
                Wait: {region.speed}
              </span>
            </div>

            <div className="mt-4 text-sm">
              <p className="text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Best for:</span>{" "}
                {region.bestFor}
              </p>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/60 p-3">
              <button
                type="button"
                aria-expanded={openProsId === region.id}
                onClick={() => setOpenProsId(openProsId === region.id ? null : region.id)}
                className="flex w-full items-center justify-between text-left text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                <span>Pros &amp; Cons</span>
                <span aria-hidden="true">{openProsId === region.id ? "⌃" : "⌄"}</span>
              </button>
              {openProsId === region.id && (
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">Pros</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                    {region.pros.map((pro) => (
                      <li key={pro}>{pro}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-rose-700 dark:text-rose-400">Cons</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                    {region.cons.map((con) => (
                      <li key={con}>{con}</li>
                    ))}
                  </ul>
                </div>
              </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 pt-1">
              {isCertifiedExploreRegion(region.id) ? (
                <>
                <Link
                  href={`/form?region=${encodeURIComponent(region.id)}`}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-white transition hover:bg-indigo-600"
                >
                  Check My Chances
                </Link>
                {region.id === "canada" && (
                  <Link href="/canada-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Canada guide →
                  </Link>
                )}
                {region.id === "uk" && (
                  <Link href="/uk-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    UK guide →
                  </Link>
                )}
                {region.id === "germany-nordics" && (
                  <Link href="/germany-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Germany guide →
                  </Link>
                )}
                {region.id === "usa" && (
                  <Link href="/usa-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    USA guide →
                  </Link>
                )}
                {region.id === "netherlands" && (
                  <Link href="/netherlands-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Netherlands guide →
                  </Link>
                )}
                {region.id === "new-zealand" && (
                  <Link href="/new-zealand-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    New Zealand guide →
                  </Link>
                )}
                {region.id === "sweden" && (
                  <Link href="/sweden-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Sweden guide →
                  </Link>
                )}
                {region.id === "uae" && (
                  <Link href="/uae-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    UAE guide (no PR) →
                  </Link>
                )}
                {region.id === "spain" && (
                  <Link href="/spain-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Spain guide →
                  </Link>
                )}
                {region.id === "singapore" && (
                  <Link href="/singapore-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Singapore guide →
                  </Link>
                )}
                {region.id === "malaysia" && (
                  <Link href="/malaysia-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Malaysia guide (no automatic PR) →
                  </Link>
                )}
                {region.id === "south-korea" && (
                  <Link href="/south-korea-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    South Korea guide →
                  </Link>
                )}
                {region.id === "portugal" && (
                  <Link href="/portugal-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Portugal guide →
                  </Link>
                )}
                {region.id === "japan" && (
                  <Link href="/japan-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Japan guide →
                  </Link>
                )}
                {region.id === "ireland" && (
                  <Link href="/ireland-work-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Ireland guide →
                  </Link>
                )}
                {region.id === "australia" && (
                  <Link href="/australia-visa-eligibility-checker" className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                    Australia guide →
                  </Link>
                )}
                </>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex h-10 cursor-not-allowed items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 px-4 text-sm font-medium text-slate-500 dark:text-slate-400"
                >
                  Check coming soon
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {showAll ? "Show less" : `Show all ${filtered.length} regions`}
          </button>
        </div>
      )}
    </main>
  );
}
