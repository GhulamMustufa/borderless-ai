/**
 * Easy-words score labels (PR 12 polish).
 * One naming system everywhere:
 * - "Full check score" = the main score from a full check.
 * - "Quick compare score" = basic-rules compare only.
 * Score colour follows the band: green strong, amber mid, red low.
 */

/**
 * Trust rule (P1, 2 January 2027): a route with a failed hard rule is
 * "not ready yet", so its score is capped in the low band (<45).
 * A blocked route must never show a strong-looking number.
 */
export const BLOCKED_SCORE_CAP = 44;

export function capBlockedScore(score: number, blocked: boolean): number {
  const s = Number.isFinite(score) ? score : 0;
  return blocked ? Math.min(s, BLOCKED_SCORE_CAP) : s;
}

export type ScoreBand = {
  name: "strong" | "mid" | "low";
  barClass: string;
  badgeClass: string;
};

export function scoreBand(score: number): ScoreBand {
  const s = Number.isFinite(score) ? score : 0;
  if (s >= 70) {
    return {
      name: "strong",
      barClass: "bg-emerald-500",
      badgeClass:
        "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-800",
    };
  }
  if (s >= 45) {
    return {
      name: "mid",
      barClass: "bg-amber-500",
      badgeClass:
        "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-800",
    };
  }
  return {
    name: "low",
    barClass: "bg-rose-500",
    badgeClass:
      "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 ring-1 ring-rose-200 dark:ring-rose-800",
  };
}

type RouteLike = {
  name?: string;
  baseScore?: number;
  score?: number;
  next_steps?: string[];
  top_improvement?: string;
  blockingRequirements?: Array<{ description?: string }>;
};

function routeScore(route: RouteLike): number {
  if (typeof route.baseScore === "number" && Number.isFinite(route.baseScore))
    return route.baseScore;
  if (typeof route.score === "number" && Number.isFinite(route.score))
    return route.score;
  return 0;
}

/** Best route = highest score. Headline must never be a confusing average. */
export function bestPathway<T extends RouteLike>(routes: T[]): T | null {
  if (!routes.length) return null;
  return routes.reduce((best, route) =>
    routeScore(route) > routeScore(best) ? route : best,
  );
}

/** One clear first action, from the best route. */
export function doThisFirst(routes: RouteLike[]): string | null {
  const best = bestPathway(routes);
  if (!best) return null;
  const step = best.next_steps?.find((s) => s && s.trim());
  if (step) return step;
  if (best.top_improvement?.trim()) return best.top_improvement;
  const blocker = best.blockingRequirements?.find((r) => r.description?.trim());
  if (blocker?.description) return `Fix this first: ${blocker.description}`;
  return null;
}

export function statusLabel(status: string): string {
  switch (status) {
    case "ELIGIBLE":
    case "LIKELY_ELIGIBLE":
      return "Strong match";
    case "CONDITIONALLY_ELIGIBLE":
      return "Possible — some items still needed";
    case "BLOCKED":
      return "Not ready yet";
    default:
      return "Needs double-checking";
  }
}
