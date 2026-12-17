"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SignInButton, useAuth } from "@clerk/nextjs";
import { NETHERLANDS_EVIDENCE } from "@/lib/netherlands-evidence-data";

type State =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "done"; seeded: number }
  | { kind: "error"; message: string };

export function SeedNetherlandsPanel() {
  const { isLoaded, isSignedIn } = useAuth();
  const [state, setState] = useState<State>({ kind: "idle" });
  // Never hang on "Checking sign-in…" if auth is slow/unavailable:
  // after a few seconds show the sign-in prompt (server still enforces owner).
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  useEffect(() => {
    if (isLoaded) return;
    const t = setTimeout(() => setLoadTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, [isLoaded]);

  async function seed() {
    setState({ kind: "working" });
    try {
      const res = await fetch("/api/admin/seed-netherlands", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        seeded?: number;
        error?: string;
      };
      if (!res.ok) {
        setState({
          kind: "error",
          message:
            data.error ??
            "Something went wrong. The Netherlands check is unchanged; please try again.",
        });
        return;
      }
      setState({ kind: "done", seeded: data.seeded ?? NETHERLANDS_EVIDENCE.length });
    } catch {
      setState({
        kind: "error",
        message:
          "Could not reach the server. The Netherlands check is unchanged; please try again.",
      });
    }
  }

  return (
    <div className="mt-8 space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          What will happen
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <li>
            {NETHERLANDS_EVIDENCE.length} official IND evidence rows are saved
            to the database, marked reviewed by Ghulam Mustafa.
          </li>
          <li>
            Safe to click twice: the same rows are updated, never duplicated.
          </li>
          <li>
            After this, the full Netherlands check stops saying &ldquo;not
            ready&rdquo; and scores normally.
          </li>
          <li>
            Only the site owner account can do this. Anyone else gets a clear
            &ldquo;owner only&rdquo; message and nothing changes.
          </li>
        </ul>
        <ul className="mt-4 space-y-1.5 text-sm">
          {NETHERLANDS_EVIDENCE.map((row) => (
            <li key={row.source_id}>
              <a
                href={row.source_url}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {row.source_title}
              </a>{" "}
              <span className="text-slate-500 dark:text-slate-400">
                ({row.pathway})
              </span>
            </li>
          ))}
        </ul>
      </section>

      {!isLoaded && !loadTimedOut ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Checking sign-in…</p>
      ) : !isSignedIn ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Sign in with the owner account first, then come back to this page
            and click the seed button.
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
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={seed}
            disabled={state.kind === "working"}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {state.kind === "working"
              ? "Seeding… please wait"
              : "Seed Netherlands evidence"}
          </button>

          {state.kind === "done" && (
            <div className="mt-4 text-sm leading-relaxed text-emerald-700 dark:text-emerald-400">
              <p className="font-medium">
                Done — {state.seeded} evidence rows saved.
              </p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                Now try the full check:{" "}
                <Link
                  href="/form?region=netherlands"
                  className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Check Netherlands chances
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
    </div>
  );
}
