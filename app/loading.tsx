export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-16 text-center sm:px-6" aria-busy="true">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600 dark:border-slate-800 dark:border-t-indigo-400" aria-hidden="true" />
      <h1 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">Loading…</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        One moment. We are getting your page ready.
      </p>
      <div className="mx-auto mt-8 max-w-sm space-y-3" aria-hidden="true">
        <div className="h-4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mx-auto h-11 w-48 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </main>
  );
}
