"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SignInButton, useAuth } from "@clerk/nextjs";
import {
  buildSeedRequestInit,
  seedErrorMessage,
  shouldRetrySeed,
  type SeedErrorBody,
} from "@/lib/seed-evidence-client";

export type SeedCountryCard = {
  id: string;
  name: string;
  note: string;
  checkHref: string;
  checkLabel: string;
  reviewedBy: string;
  rowCount: number;
  sources: { sourceId: string; title: string; url: string; pathway: string }[];
};

type State =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "done"; seeded: number }
  | { kind: "error"; message: string };

export function SeedEvidencePanel({ countries }: { countries: SeedCountryCard[] }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [states, setStates] = useState<Record<string, State>>({});
  // Never hang on "Checking sign-in…" if auth is slow/unavailable:
  // after a few seconds show the sign-in prompt (server still enforces owner).
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  useEffect(() => {
    if (isLoaded) return;
    const t = setTimeout(() => setLoadTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, [isLoaded]);

  async function seed(country: SeedCountryCard) {
    setStates((prev) => ({ ...prev, [country.id]: { kind: "working" } }));
    try {
      // Send the Clerk session token explicitly: relying on the session
      // cookie alone left the owner signed in on the client while the
      // server saw no userId (401 "Sign in first.", 17 Dec 2026).
      let res: Response | null = null;
      let data: { seeded?: number } & SeedErrorBody = {};
      for (let attempt = 0; attempt < 2; attempt++) {
        const token = await getToken(
          attempt > 0 ? { skipCache: true } : undefined,
        ).catch(() => null);
        if (!token) {
          setStates((prev) => ({
            ...prev,
            [country.id]: {
              kind: "error",
              message:
                "Your sign-in session token is missing. Sign out, sign in again with the owner account, then click seed once more.",
            },
          }));
          return;
        }
        res = await fetch(
          "/api/admin/seed-evidence",
          buildSeedRequestInit(country.id, token),
        );
        data = (await res.json().catch(() => ({}))) as {
          seeded?: number;
        } & SeedErrorBody;
        if (!shouldRetrySeed(res.status, attempt)) break;
      }
      if (!res || !res.ok) {
        setStates((prev) => ({
          ...prev,
          [country.id]: {
            kind: "error",
            message: seedErrorMessage(res?.status ?? 0, data, country.name),
          },
        }));
        return;
      }
      setStates((prev) => ({
        ...prev,
        [country.id]: { kind: "done", seeded: data.seeded ?? country.rowCount },
      }));
    } catch {
      setStates((prev) => ({
        ...prev,
        [country.id]: {
          kind: "error",
          message: `Could not reach the server. The ${country.name} check is unchanged; please try again.`,
        },
      }));
    }
  }

  const signedIn = isLoaded ? isSignedIn : false;

  return (
    <div className="mt-8 space-y-6">
      {!isLoaded && !loadTimedOut ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Checking sign-in…</p>
      ) : !signedIn ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Sign in once with the owner account, then come back to this page.
            Your sign-in stays saved for every country below — one click per
            country, no sign-in each time.
          </p>
          <SignInButton mode="modal">
            <button
              type="button"
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-indigo-700"
            >
              Sign in
            </button>
          </SignInButton>
        </div>
      ) : null}

      {countries.map((country) => {
        const state = states[country.id] ?? { kind: "idle" as const };
        return (
          <section
            key={country.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {country.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {country.note}
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <li>
                {country.rowCount} official rule records are saved to the
                database, marked reviewed by {country.reviewedBy}.
              </li>
              <li>Safe to click again: the same rows are updated, never duplicated.</li>
              <li>
                Only the site owner account can do this. Anyone else gets a
                clear &ldquo;owner only&rdquo; message and nothing changes.
              </li>
            </ul>
            <ul className="mt-4 space-y-1.5 text-sm">
              {country.sources.map((source) => (
                <li key={source.sourceId}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {source.title}
                  </a>{" "}
                  <span className="text-slate-500 dark:text-slate-400">
                    ({source.pathway})
                  </span>
                </li>
              ))}
            </ul>

            {signedIn && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => seed(country)}
                  disabled={state.kind === "working"}
                  className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {state.kind === "working"
                    ? "Seeding… please wait"
                    : `Save ${country.name} official rules`}
                </button>

                {state.kind === "done" && (
                  <div className="mt-4 text-sm leading-relaxed text-emerald-700 dark:text-emerald-400">
                    <p className="font-medium">
                      Done — {state.seeded} official rule records saved for {country.name}.
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">
                      Now try the full check:{" "}
                      <Link
                        href={country.checkHref}
                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {country.checkLabel}
                      </Link>
                    </p>
                  </div>
                )}
                {state.kind === "error" && (
                  <p className="mt-4 text-sm leading-relaxed text-red-600 dark:text-red-400">
                    {state.message}
                  </p>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
