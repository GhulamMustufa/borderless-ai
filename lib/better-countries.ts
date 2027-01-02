import { compareCountries, type CompareCard } from "./compare";
import type { VisaProfile } from "./types";

export const PREFILL_PROFILE_KEY = "borderless-prefill-profile";

export type BetterCard = CompareCard & { whyBetter: string; mainProblem: string };
export type BetterResult =
  | { kind: "good" }
  | { kind: "none" }
  | { kind: "better"; cards: BetterCard[] };

/** One plain sentence under the score. Easy words only. */
export function plainVerdict(country: string, score: number, mainProblem?: string | null): string {
  if (score >= 70) return `${country} looks like a good match for you today.`;
  if (score >= 45)
    return `${country} is possible for you, with some work first.${mainProblem ? ` Main problem: ${mainProblem.replace(/\.$/, "")}.` : ""}`;
  return `${country} is hard for you today.${mainProblem ? ` Main problem: ${mainProblem.replace(/\.$/, "")}.` : ""} Low today is not a rejection.`;
}

/**
 * Better-for-you suggestion. Same answers, fixed-rules compare engine,
 * no AI cost. Only when the chosen country is weak (<60 or blocked),
 * and only countries clearly better: basic fit 15+ points above the
 * chosen country's basic fit, or fewer main problems with fit not lower.
 * Countries we cannot judge yet (needs salary/offer) are never suggested
 * with a fake score. A country with a failed hard rule (blocked) is
 * never suggested as "better for you", for any country. A country below
 * its own score threshold (e.g. Australia 45 of 65) is not suggested
 * either: conditional is not "better".
 */
export function betterCountries(
  profile: VisaProfile,
  chosenScore: number,
  bestStatus?: string | null,
): BetterResult {
  const weak = chosenScore < 60 || bestStatus === "BLOCKED";
  if (!weak) return { kind: "good" };

  const cards = compareCountries(profile);
  const current = cards.find((c) => c.isCurrent);
  const currentFit = current?.basicFit ?? chosenScore;
  const currentProblems = current?.blockerCount ?? 99;

  const better = cards
    .filter((c) => !c.isCurrent && c.basicFit != null && c.blockerCount === 0 && c.meetsThreshold)
    .filter(
      (c) =>
        (c.basicFit as number) >= currentFit + 15 ||
        (c.blockerCount < currentProblems && (c.basicFit as number) >= currentFit),
    )
    .slice(0, 2)
    .map((c) => ({
      ...c,
      whyBetter:
        c.blockerCount < currentProblems
          ? `Fewer main problems (${c.blockerCount} vs ${currentProblems}). ${c.rulesMet}/${c.rulesTotal} basic rules fit.`
          : `${c.rulesMet}/${c.rulesTotal} basic rules fit your answers.`,
      mainProblem: c.blocker ?? "No main problem in basic rules.",
    }));

  return better.length ? { kind: "better", cards: better } : { kind: "none" };
}
