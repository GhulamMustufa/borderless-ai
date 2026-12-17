/**
 * Double-save guard for visa checks (PR 12).
 * Same answers on the same day produce the same key, so a retry after a
 * slow connection does not save duplicate history or eat the free limit.
 * Changed answers, or a new day, produce a new key. No schema change:
 * the key is stored in the existing request_id column.
 */

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return `{${entries
    .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`)
    .join(",")}}`;
}

/** Small deterministic hash (FNV-1a + djb2), hex output. Not for security. */
function hashHex(input: string): string {
  let fnv = 0x811c9dc5;
  let djb = 5381;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    fnv ^= c;
    fnv = Math.imul(fnv, 0x01000193);
    djb = (Math.imul(djb, 33) ^ c) >>> 0;
  }
  return (
    (fnv >>> 0).toString(16).padStart(8, "0") +
    djb.toString(16).padStart(8, "0")
  );
}

export function submissionKey(profile: unknown, day: string): string {
  return `sub_${day}_${hashHex(stableStringify(profile))}`;
}

const KEY_RE = /^sub_\d{4}-\d{2}-\d{2}_[0-9a-f]{16}$/;

export function isValidSubmissionKey(value: unknown): value is string {
  return typeof value === "string" && KEY_RE.test(value);
}
