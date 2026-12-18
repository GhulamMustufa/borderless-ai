/**
 * Guest full-check limit (PR 13): 2 full checks per day per guest.
 *
 * Identity is a SHA-256 hash of IP + device id (a random id the browser
 * keeps in local storage). The raw device id is never stored; the IP is
 * already stored with each check as before (see Privacy page).
 *
 * Storage note (honest): counts live in server memory, so they reset on
 * cold starts and are not shared between server instances. As a shared
 * backstop the score route also passes today's guest-check count for the
 * IP from the database (dbCountToday) when no device id was sent.
 * Signed-in users are never guest-limited (free 5/month and Pro rules
 * are unchanged).
 */
import { createHash } from "crypto";

export const GUEST_DAILY_LIMIT = 2;
export const GUEST_LIMIT_MESSAGE =
  "Free guest checks done today. Create a free account for 5 checks a month, or come back tomorrow.";

type GuestIdentity = {
  userId: string | null;
  ip: string;
  deviceId?: string | null;
  now?: Date;
  dbCountToday?: number;
};

const counts = new Map<string, number>();

function dayKey(now: Date): string {
  return now.toISOString().slice(0, 10);
}

function guestKey(ip: string, deviceId: string | null | undefined, now: Date): string {
  const hash = createHash("sha256")
    .update(`${ip}|${deviceId ?? "no-device"}`)
    .digest("hex");
  return `${dayKey(now)}:${hash}`;
}

function pruneOldDays(today: string): void {
  for (const key of Array.from(counts.keys())) {
    if (!key.startsWith(`${today}:`)) counts.delete(key);
  }
}

export function guestCheckDecision(identity: GuestIdentity): {
  allowed: boolean;
  message?: string;
} {
  if (identity.userId) return { allowed: true };
  const now = identity.now ?? new Date();
  pruneOldDays(dayKey(now));
  const usedInMemory = counts.get(guestKey(identity.ip, identity.deviceId, now)) ?? 0;
  const used = Math.max(usedInMemory, identity.dbCountToday ?? 0);
  if (used >= GUEST_DAILY_LIMIT) {
    return { allowed: false, message: GUEST_LIMIT_MESSAGE };
  }
  return { allowed: true };
}

export function recordGuestCheck(identity: GuestIdentity): void {
  if (identity.userId) return;
  const now = identity.now ?? new Date();
  pruneOldDays(dayKey(now));
  const key = guestKey(identity.ip, identity.deviceId, now);
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

/** Test helper. */
export function clearGuestLimits(): void {
  counts.clear();
}
