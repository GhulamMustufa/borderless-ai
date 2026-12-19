export type CheckStatus = {
  plan: "guest" | "free" | "pro";
  limit: number | null;
  used: number;
  remaining: number | null;
  period: "day" | "month" | null;
};

export function checksRemainingLabel(status: CheckStatus): string {
  if (status.plan === "pro" || status.remaining === null) return "Unlimited checks";
  if (status.remaining <= 0) {
    return status.period === "day"
      ? "Free guest checks done today — create a free account for 10 checks a month, or come back tomorrow"
      : "Free checks done this month — they reset next month";
  }
  const noun = status.remaining === 1 ? "free check" : "free checks";
  return `${status.remaining} ${noun} left ${status.period === "day" ? "today" : "this month"}`;
}
