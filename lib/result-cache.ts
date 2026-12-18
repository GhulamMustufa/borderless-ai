/**
 * Profile-hash result cache (PR 13): same answers + same country within
 * 24 hours returns the saved result with no AI call and no cost.
 *
 * Storage note (honest): in server memory only — resets on cold starts,
 * not shared between instances, max 200 entries. It is a cost saver,
 * not a correctness feature: a miss simply runs the normal check.
 */
import { createHash } from "crypto";
import type { ScoreResponse } from "./types";

export type CachedResult = {
  response: ScoreResponse;
  sourceIds: string[];
};

const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 200;
const cache = new Map<string, { value: CachedResult; expiresAt: number }>();

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
}

export function profileCacheKey(profile: unknown): string {
  return createHash("sha256").update(stableStringify(profile)).digest("hex");
}

export function getCachedResult(key: string, now: Date = new Date()): CachedResult | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= now.getTime()) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

export function setCachedResult(key: string, value: CachedResult, now: Date = new Date()): void {
  if (cache.size >= MAX_ENTRIES && !cache.has(key)) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { value, expiresAt: now.getTime() + TTL_MS });
}

/** Test helper. */
export function clearResultCache(): void {
  cache.clear();
}
