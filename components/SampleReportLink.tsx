"use client";

import { useRouter } from "next/navigation";
import { DEMO_RESULT } from "@/lib/demo";
import { SAMPLE_RESULT_STORAGE_KEY } from "@/lib/storage";
import { trackEvent } from "@/lib/analytics";

export function SampleReportLink() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        trackEvent("sample_viewed");
        sessionStorage.setItem(SAMPLE_RESULT_STORAGE_KEY, JSON.stringify(DEMO_RESULT));
        router.push("/results?sample=1");
      }}
      className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 text-sm font-semibold text-slate-800 dark:text-slate-200 shadow-sm transition hover:bg-slate-50 dark:hover:bg-slate-800"
    >
      See a sample report (Canada example)
    </button>
  );
}
