import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-16 text-center sm:px-6">
      <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">
        We cannot find this page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        The link may be old or wrong. No problem — start here instead.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/#quick-start"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Find my best country
        </Link>
        <Link
          href="/explore"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-900 hover:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:text-white"
        >
          Explore countries
        </Link>
      </div>
    </main>
  );
}
