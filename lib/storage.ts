import type { RankedPathway, VisaProfile } from "./types";

export const RESULT_STORAGE_KEY = "borderless-ai-result";
// Samples live under their own key so viewing one never overwrites a real result.
export const SAMPLE_RESULT_STORAGE_KEY = "borderless-ai-sample-result";

export type StoredResult = {
  overall_score: number;
  summary: string;
  pathways: RankedPathway[];
  profileSummary: VisaProfile;
};

export function parseStoredResult(raw: string | null): StoredResult | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<StoredResult>;
    if (!Array.isArray(data.pathways) || data.pathways.length === 0) {
      return null;
    }
    
    // For now we trust the JSON payload because it's either from our API or Demo file
    // Ideally this would use Zod, but since it's local storage parsing, we cast.
    return data as StoredResult;
  } catch {
    return null;
  }
}

// Direct/shared sample links (/results?sample=1) have nothing stored yet:
// build the sample on the spot instead of a dead end. Stored sample wins.
export function resolveSampleResult(raw: string | null, demo: StoredResult): StoredResult {
  return parseStoredResult(raw) ?? demo;
}
