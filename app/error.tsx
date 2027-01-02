"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FORM_DRAFT_KEY, parseFormDraft } from "@/lib/form-draft";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const [hasDraft, setHasDraft] = useState(false);
  useEffect(() => {
    try {
      setHasDraft(parseFormDraft(localStorage.getItem(FORM_DRAFT_KEY)) !== null);
    } catch {
      setHasDraft(false);
    }
  }, []);
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-16 text-center sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Sorry. This page did not load.{" "}
        {hasDraft
          ? "Your draft answers are still saved in this browser, so you can pick up where you left off. Please try again."
          : "If you had started a check, a draft may be saved in this browser for up to 7 days. Please try again."}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-900 hover:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-white"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
