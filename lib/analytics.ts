import { track } from "@vercel/analytics";

/**
 * Privacy-honest analytics: event name + region slug only.
 * Never send nationality, age, savings, score, or any personal answer.
 */
export type AnalyticsEvent =
  | "check_started"
  | "check_completed"
  | "sample_viewed"
  | "chat_opened"
  | "result_saved_or_printed"
  | "compare_used";

export function trackEvent(event: AnalyticsEvent, region?: string) {
  try {
    track(event, region ? { region } : undefined);
  } catch {
    // Analytics must never break the user flow.
  }
}
