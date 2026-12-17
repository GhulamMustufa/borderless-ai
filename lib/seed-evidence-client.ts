/**
 * Client request helpers for the owner-only seed endpoint.
 *
 * The seed fetch must not rely on the Clerk session cookie alone: on
 * 17 Dec 2026 the owner was signed in (client isSignedIn true) yet the
 * server saw no userId and returned 401. Sending the Clerk session token
 * explicitly as a Bearer token makes the session reach the server even if
 * the cookie is blocked, partitioned, or not attached to the fetch.
 * Clerk's server auth() accepts this token; the owner-email gate is
 * unchanged.
 */
export function buildSeedRequestInit(
  countryId: string,
  token: string,
): RequestInit {
  return {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ country: countryId }),
  };
}

/** Retry exactly once, only on 401, with a freshly fetched token. */
export function shouldRetrySeed(status: number, attempt: number): boolean {
  return status === 401 && attempt === 0;
}

export type SeedErrorBody = { error?: string; code?: string };

/**
 * Plain-words error for the admin page. Distinguishes "session did not
 * reach / was not accepted by the server" (401) from "signed in but not
 * the owner" (403), so the owner is never told to sign in when he
 * already is.
 */
export function seedErrorMessage(
  status: number,
  body: SeedErrorBody,
  countryName: string,
): string {
  if (body.error) return body.error;
  if (status === 401) {
    return "Your sign-in session did not reach the server. Sign out, sign in again with the owner account, then click seed once more.";
  }
  if (status === 403) {
    return "This action is only for the site owner account.";
  }
  return `Something went wrong. The ${countryName} check is unchanged; please try again.`;
}
