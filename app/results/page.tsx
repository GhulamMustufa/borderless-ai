"use client";

import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { parseStoredResult, resolveSampleResult, RESULT_STORAGE_KEY, SAMPLE_RESULT_STORAGE_KEY } from "@/lib/storage";
import { DEMO_RESULT } from "@/lib/demo";
import type { StoredResult } from "@/lib/storage";
import type { VisaProfile, RankedPathway } from "@/lib/types";
import { PathwayCard } from "@/components/PathwayCard";
import { WhatIfSimulator } from "@/components/WhatIfSimulator";
import { normalizeProfile } from "@/lib/profile";
import { PATHWAY_REGISTRY } from "@/lib/domain";
import { useRouter } from "next/navigation";
import { buildResultContext, CHAT_CONTEXT_STORAGE_KEY } from "@/lib/result-context";
import { trackEvent } from "@/lib/analytics";
import { CompareCountries } from "@/components/CompareCountries";
import { bestPathway, doThisFirst, scoreBand } from "@/lib/score-labels";
import { ChecksRemaining } from "@/components/ChecksRemaining";
import { betterCountries, plainVerdict, PREFILL_PROFILE_KEY } from "@/lib/better-countries";
import { COUNTRY_PAGES } from "@/lib/country-pages";

function getProfileHeuristicScore(p: VisaProfile) {
  // Education points (0 - 28)
  let educationPts = 5;
  if (p.education === "bachelor") educationPts = 16;
  else if (p.education === "master") educationPts = 24;
  else if (p.education === "phd") educationPts = 28;

  // Work experience points (0 - 24)
  const exp = Number(p.yearsExperience) || 0;
  let expPts = 0;
  if (exp >= 8) expPts = 24;
  else if (exp >= 5) expPts = 20;
  else if (exp >= 3) expPts = 15;
  else if (exp >= 1) expPts = 8;

  // Savings points (0 - 24)
  const savings = Number(p.savingsUsd) || 0;
  let savingsPts = 0;
  if (savings >= 50000) savingsPts = 24;
  else if (savings >= 25000) savingsPts = 18;
  else if (savings >= 10000) savingsPts = 12;
  else if (savings >= 5000) savingsPts = 6;

  // Language points (0 - 24)
  let langPts = 0;
  if (p.englishTest === "ielts") {
    const score = Number(p.testScore) || 0;
    if (score >= 8) langPts = 24;
    else if (score >= 7) langPts = 18;
    else if (score >= 6) langPts = 12;
    else if (score >= 5) langPts = 6;
  } else if (p.englishTest === "toefl") {
    const score = Number(p.testScore) || 0;
    if (score >= 100) langPts = 24;
    else if (score >= 85) langPts = 18;
    else if (score >= 70) langPts = 12;
    else if (score >= 50) langPts = 6;
  }

  return {
    total: educationPts + expPts + savingsPts + langPts,
    educationPts,
    expPts,
    savingsPts,
    langPts,
  };
}

function simulatePathway(
  pathway: RankedPathway,
  initialProfile: VisaProfile,
  simProfile: VisaProfile
): RankedPathway {
  const isChanged =
    initialProfile.education !== simProfile.education ||
    initialProfile.yearsExperience !== simProfile.yearsExperience ||
    initialProfile.savingsUsd !== simProfile.savingsUsd ||
    initialProfile.englishTest !== simProfile.englishTest ||
    initialProfile.testScore !== simProfile.testScore;

  const hasOriginalScore =
    (typeof pathway.baseScore === "number" && Number.isFinite(pathway.baseScore)) ||
    (typeof (pathway as any).score === "number" && Number.isFinite((pathway as any).score));

  const originalScore =
    typeof pathway.baseScore === "number" && Number.isFinite(pathway.baseScore)
      ? pathway.baseScore
      : typeof (pathway as any).score === "number" && Number.isFinite((pathway as any).score)
        ? (pathway as any).score
        : 0;

  const initialH = getProfileHeuristicScore(initialProfile);
  const simH = getProfileHeuristicScore(simProfile);
  const delta = simH.total - initialH.total;

  const baselineProfileStrength = Math.min(
    100,
    Math.max(0, Math.round(((initialH.educationPts + initialH.expPts) / 52) * 100))
  );
  const baselineCompetitiveness = Math.min(
    100,
    Math.max(0, Math.round(((initialH.langPts + initialH.expPts + initialH.savingsPts) / 72) * 100))
  );
  const baselineScore = hasOriginalScore ? originalScore : initialH.total;

  if (!isChanged) {
    return {
      ...pathway,
      baseScore: baselineScore,
      scoreBreakdown: {
        eligibilityFit: pathway.scoreBreakdown?.eligibilityFit ?? baselineScore,
        profileStrength: pathway.scoreBreakdown?.profileStrength ?? baselineProfileStrength,
        competitiveness: pathway.scoreBreakdown?.competitiveness ?? baselineCompetitiveness,
        evidenceQuality: pathway.scoreBreakdown?.evidenceQuality ?? 100,
      },
    };
  }

  const rawScore = !hasOriginalScore ? simH.total : originalScore + delta;

  const newBaseScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  let newStatus = pathway.status;
  if (newBaseScore >= 70) {
    newStatus = "ELIGIBLE";
  } else if (newBaseScore >= 45) {
    newStatus = "CONDITIONALLY_ELIGIBLE";
  } else {
    newStatus = "BLOCKED";
  }

  const profileStrength = Math.min(
    100,
    Math.max(0, Math.round(((simH.educationPts + simH.expPts) / 52) * 100))
  );
  const competitiveness = Math.min(
    100,
    Math.max(0, Math.round(((simH.langPts + simH.expPts + simH.savingsPts) / 72) * 100))
  );
  const eligibilityFit = newBaseScore;

  return {
    ...pathway,
    baseScore: newBaseScore,
    status: newStatus as any,
    scoreBreakdown: {
      eligibilityFit,
      profileStrength,
      competitiveness,
      evidenceQuality: pathway.scoreBreakdown?.evidenceQuality || 100,
    },
  };
}

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<StoredResult | null | undefined>(undefined);
  const [isSample, setIsSample] = useState(false);
  const [simulatedProfile, setSimulatedProfile] = useState<VisaProfile | null>(null);

  useEffect(() => {
    const sample = new URLSearchParams(window.location.search).get("sample") === "1";
    setIsSample(sample);
    const raw = sessionStorage.getItem(sample ? SAMPLE_RESULT_STORAGE_KEY : RESULT_STORAGE_KEY);
    const parsed = sample ? resolveSampleResult(raw, DEMO_RESULT) : parseStoredResult(raw);
    setData(parsed);
    if (parsed?.profileSummary) {
      setSimulatedProfile(parsed.profileSummary);
    }
  }, []);

  const handleSimulate = (newProfile: VisaProfile) => {
    setSimulatedProfile(newProfile);
  };

  const handleReset = () => {
    if (data?.profileSummary) {
      setSimulatedProfile(data.profileSummary);
    }
  };

  const simulatedPathways = useMemo(() => {
    if (!data || !simulatedProfile || !data.profileSummary) return data?.pathways || [];
    
    return data.pathways.map((pathway) =>
      simulatePathway(pathway, data.profileSummary, simulatedProfile)
    );
  }, [data, simulatedProfile]);

  if (data === undefined) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center text-slate-600">
        Loading…
      </main>
    );
  }

  if (!data || !simulatedProfile) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">No visa results yet</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Fill out the quick check form first — your results will appear right here.
        </p>
        <Link
          href="/form"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-accent px-6 text-sm font-medium text-white shadow-soft hover:bg-indigo-600"
        >
          Start Visa Check
        </Link>
      </main>
    );
  }

  const readableGoal =
    data.profileSummary.goal === "pr"
      ? "Stay Long-Term (PR)"
      : data.profileSummary.goal === "work"
        ? "Work Visa"
        : "Student Visa";

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        
        {/* Print-Only Executive Letterhead */}
        <div className="hidden print:flex flex-row items-center justify-between border-b-2 border-slate-900 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-base">
              B
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">Borderless AI</h2>
              <p className="text-xs text-slate-500">Borderless AI — Free Visa Checker · by Ghulam Mustafa / GM Labs</p>
            </div>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>Date: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            <p className="font-mono text-[13px] text-slate-500">REF: {data.profileSummary.nationality.slice(0,3).toUpperCase()}-{data.profileSummary.targetRegion.toUpperCase()}</p>
          </div>
        </div>

        {/* Header Area */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent mb-2">
              Your Results
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Your Visa Plan
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{simulatedPathways.length} ways to apply checked</p>
          </div>

        </div>

        {!isSample && (
          <div className="mb-6"><ChecksRemaining /></div>
        )}
        {isSample && (
          <div className="mb-6 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50 dark:bg-indigo-950/40 px-4 py-3 text-sm text-indigo-900 dark:text-indigo-200" role="status">
            <strong>SAMPLE</strong> — example only, not your result.
          </div>
        )}

        {(() => {
          const best = bestPathway(simulatedPathways);
          const bestScore = Math.round(best?.baseScore ?? data.overall_score);
          const band = scoreBand(bestScore);
          const first = doThisFirst(simulatedPathways);
          const countryName = COUNTRY_PAGES.find((c) => c.regionParam === data.profileSummary.targetRegion)?.country ?? "Your country";
          const mainProblem = best?.blockingRequirements?.[0]?.description ?? null;
          const better = betterCountries(data.profileSummary, bestScore, best?.status);
          return (
        <section className="mb-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {countryName} — full check score
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <p className="text-[44px] leading-none font-extrabold tracking-tight text-slate-900 dark:text-white">
              {bestScore} <span className="text-xl font-bold text-slate-500 dark:text-slate-400">/ 100</span>
            </p>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${band.badgeClass}`}>
              {band.name === "strong" ? "Strong" : band.name === "mid" ? "Possible, with work" : "Not ready yet"}
            </span>
          </div>
          <div className="mt-3 h-2.5 max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className={`h-full rounded-full ${band.barClass}`} style={{ width: `${Math.min(100, Math.max(0, bestScore))}%` }} />
          </div>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-700 dark:text-slate-200">
            {plainVerdict(countryName, bestScore, mainProblem)}
          </p>
          <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Not approval chance.</p>
          {first ? (
            <div className="mt-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 p-4">
              <h2 className="text-sm font-bold text-indigo-900 dark:text-indigo-200">Do this first</h2>
              <p className="mt-1 text-sm leading-relaxed text-indigo-900 dark:text-indigo-100">{first}</p>
              {best?.next_steps && best.next_steps.length > 1 ? (
                <details className="mt-3"><summary className="cursor-pointer text-sm font-semibold text-indigo-900 dark:text-indigo-200">Next steps</summary>
                <ol start={2} className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
                  {best.next_steps.slice(1).map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol></details>
              ) : null}
            </div>
          ) : null}
          {best?.documents?.length ? (<div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4"><h2 className="text-sm font-bold">You need — papers you need first</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{best.documents.slice(0,3).map(d=><li key={d}>{d}</li>)}</ul>
          {best.citations?.[0] ? <a className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700" href={best.citations[0].url} target="_blank" rel="noreferrer">Official government page ↗</a> : null}</div>) : null}
                    {better.kind === "better" ? (
            <div className="mt-5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Better for you</h2>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Same answers. Basic fit uses fixed rules — full check score can be different. Not approval chance.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {better.cards.map((c) => (
                  <article key={c.region} className="flex flex-col rounded-xl border border-indigo-200 dark:border-indigo-900/60 p-4">
                    <h3 className="font-bold text-slate-900 dark:text-white">{c.flag} {c.country} — Basic fit {c.basicFit} / 100</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">Why better:</span> {c.whyBetter}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">Main problem:</span> {c.mainProblem}</p>
                    <button type="button" onClick={() => { sessionStorage.setItem(PREFILL_PROFILE_KEY, JSON.stringify({ ...data.profileSummary, targetRegion: c.region, hasJobOffer: false })); router.push(`/form?region=${c.region}`); }} className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">Check {c.country} — answers kept</button>
                  </article>
                ))}
              </div>
            </div>
          ) : better.kind === "none" ? (
            <p className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-600 dark:text-slate-300">No clearly better country with these answers. Improve the main problem first, then check again.</p>
          ) : (
            <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">Good match. You can also compare other countries in See detail below.</p>
          )}
          <details className="mt-4"><summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-indigo-700 dark:text-indigo-300">See detail</summary>
          {simulatedPathways.length > 1 ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Average: {Math.round(data.overall_score)} / 100</p> : null}
          {data.summary ? <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{data.summary}</p> : null}
          <p className="mt-2 text-[13px] text-slate-500 dark:text-slate-400">Help only, not legal advice. Check official links before you pay.</p></details>
          <div className="mt-5 flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => {
                const ctx = buildResultContext(data, isSample);
                if (ctx) sessionStorage.setItem(CHAT_CONTEXT_STORAGE_KEY, JSON.stringify(ctx));
                router.push("/chat?context=result");
              }}
              className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:underline"
            >
              Ask AI
            </button>
            <button
              onClick={() => { trackEvent("result_saved_or_printed", data.profileSummary.targetRegion); window.print(); }}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Save plan
            </button>
            <Link
              href="/form"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Check another country
            </Link>
          </div>
        </section>
          );
        })()}

        <details className="mb-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"><summary className="inline-flex min-h-11 cursor-pointer items-center text-base font-bold text-slate-900 dark:text-white">See detail — compare, your answers, all ways to apply</summary><div className="mt-4"><CompareCountries profile={data.profileSummary} isSample={isSample} /></div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          
          {/* Left Sidebar: Applicant Snapshot & Simulator */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
            
            {/* Applicant Snapshot */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                Your Details
              </h2>
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Type of Work</p>
                  <p className="font-medium text-slate-900 dark:text-white truncate" title={data.profileSummary.fieldOfWork}>{data.profileSummary.fieldOfWork}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Nationality</p>
                  <p className="font-medium text-slate-900 dark:text-white">{data.profileSummary.nationality}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Goal</p>
                  <p className="font-medium text-slate-900 dark:text-white">{readableGoal}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Age</p>
                  <p className="font-medium text-slate-900 dark:text-white">{data.profileSummary.age} years</p>
                </div>
              </div>
            </section>

            {/* Try changes (hidden in printed document) */}
            <div className="print:hidden">
              <WhatIfSimulator 
                initialProfile={data.profileSummary}
                onChange={handleSimulate}
                onReset={handleReset}
              />
            </div>

            {/* Disclaimer */}
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-4 border border-amber-200 dark:border-amber-800/60">
              <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                Help only, not legal advice. Check official site before applying.
              </p>
            </div>
          </div>

          {/* Main Content Area: Pathways */}
          <div className="lg:col-span-8 space-y-6">
            {simulatedPathways.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center shadow-sm">
                <p className="text-slate-500 dark:text-slate-400">No way to apply found for those answers.</p>
              </div>
            ) : (
              simulatedPathways.map((pathway, idx) => (
                <PathwayCard key={`${pathway.pathwayId}-${idx}`} pathway={pathway} />
              ))
            )}
          </div>
        </div>
        </details>
      </div>
    </div>
  );
}
