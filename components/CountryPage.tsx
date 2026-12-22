import Link from "next/link";
import type { Metadata } from "next";
import { COUNTRY_PAGES, type CountryPageData } from "@/lib/country-pages";
import { SampleReportLink } from "@/components/SampleReportLink";
import { StickyCountryCta } from "@/components/StickyCountryCta";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://borderless.ghulam-mustafa.com";

export function countryMetadata(page: CountryPageData): Metadata {
  const url = `${BASE_URL}/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Borderless AI",
      title: page.title,
      description: page.description,
      url,
      // og:image comes from app/opengraph-image.tsx (code-generated).
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      // twitter:image comes from app/twitter-image.tsx (code-generated).
    },
  };
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-slate-700 dark:text-slate-200">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function CountryPage({ page }: { page: CountryPageData }) {
  const url = `${BASE_URL}/${page.slug}`;
  const others = COUNTRY_PAGES.filter((p) => p.slug !== page.slug);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: "Explore", item: `${BASE_URL}/explore` },
        { "@type": "ListItem", position: 3, name: `${page.country} visa eligibility checker`, item: url },
      ],
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 pb-28 sm:px-6 sm:pb-12">
      {jsonLd.map((item) => (
        <script
          key={item["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }}
        />
      ))}

      <nav aria-label="Breadcrumb" className="text-sm text-slate-600 dark:text-slate-300">
        <Link href="/" className="hover:underline">Home</Link>
        {" / "}
        <Link href="/explore" className="hover:underline">Explore</Link>
        {" / "}
        <span aria-current="page">{page.country}</span>
      </nav>

      <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        <span aria-hidden="true">{page.flag} </span>
        {page.h1}
      </h1>
      <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-200">
        Check if you can apply to work in {page.country}. Free, about 2 minutes, no account.
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer text-base font-semibold text-indigo-700 dark:text-indigo-300">
          Read more about {page.country}
        </summary>
        <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-200">{page.intro}</p>
        <p className="mt-3 text-base leading-relaxed text-slate-700 dark:text-slate-200">{page.whoFor}</p>
      </details>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
        By Ghulam Mustafa, GM Labs · Last updated {page.updated ?? "17 December 2026"}
      </p>

      <div id="country-hero-cta" className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href={`/form?region=${page.regionParam}`}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
        >
          Check my chances — free
        </Link>
        <SampleReportLink />
      </div>
      <section aria-label="At a glance" className="mt-6">
        <h2 className="sr-only">At a glance</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[["Routes", String(page.routes.length)],["Time","~2 min"],["Cost","Free"],["Score","/100 · not approval"]].map(([k,v])=>(
            <div key={k} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-center"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{k}</p><p className="mt-1 font-bold text-slate-900 dark:text-white">{v}</p></div>
          ))}
        </div>
      </section>

      <h2 className="mt-12 text-2xl font-bold text-slate-900 dark:text-white">
        Routes
      </h2>
      <div className="mt-5 space-y-4">
        {page.routes.map((route) => (
          <article
            key={route.name}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{route.name}</h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700 dark:text-slate-200">{route.whoFits}</p>

            <details name={`route-${page.slug}`} className="group mt-3"><summary className="cursor-pointer list-none text-sm font-semibold text-indigo-700 dark:text-indigo-300 [&::-webkit-details-marker]:hidden">See requirements <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-180">⌄</span></summary>
            <h4 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">Requirements</h4>
            <List items={route.requirements} />

            <h4 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">Blockers</h4>
            <List items={route.blockers} />

            <h4 className="mt-4 text-sm font-bold text-slate-900 dark:text-white">Documents</h4>
            <List items={route.documents} />

            {route.waitNote && (
              <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">⏱ {route.waitNote}</p>
            )}
            <p className="mt-3 text-sm">
              <a
                href={route.official.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
              >
                Official source: {route.official.title} ↗
              </a>
            </p>
            </details>
          </article>
        ))}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6">
          <details name={`tips-${page.slug}`}><summary className="cursor-pointer text-lg font-bold text-slate-900 dark:text-white">What lowers score</summary>
          <List items={page.lowersScore} /></details>
        </section>
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6">
          <details name={`tips-${page.slug}`}><summary className="cursor-pointer text-lg font-bold text-slate-900 dark:text-white">How to improve</summary>
          <List items={page.improve} /></details>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Questions
        </h2>
        <div className="mt-5 space-y-3">
          {page.faqs.map((faq) => (
            <details
              key={faq.q}
              name={`faq-${page.slug}`}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4"
            >
              <summary className="cursor-pointer list-none text-sm font-bold text-slate-900 dark:text-white [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">
                  {faq.q}
                  <span aria-hidden="true" className="shrink-0 text-indigo-600 dark:text-indigo-300 transition-transform group-open:rotate-180">⌄</span>
                </span>
              </summary>
              <p className="mt-2 text-base leading-relaxed text-slate-700 dark:text-slate-200">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 p-6 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Check {page.country}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-slate-700 dark:text-slate-200">
          Free · 2 min · next step
        </p>
        <Link
          href={`/form?region=${page.regionParam}`}
          className="mt-5 inline-flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-700"
        >
          Check my chances — free
        </Link>
      </section>

      <nav aria-label="Other country checkers" className="mt-10 text-sm text-slate-600 dark:text-slate-300">
        <p className="font-bold text-slate-900 dark:text-white">Other country checkers</p>
        <ul className="mt-2 space-y-1.5">
          {others.slice(0,6).map((other) => (
            <li key={other.slug}>
              <Link href={`/${other.slug}`} className="font-medium text-indigo-600 dark:text-indigo-300 hover:underline">
                {other.flag} {other.h1}
              </Link>
            </li>
          ))}
        </ul>
        <details className="mt-2"><summary className="cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300">More countries</summary>
        <ul className="mt-2 space-y-1.5">
          {others.slice(6).map((other) => (
            <li key={other.slug}><Link href={`/${other.slug}`} className="font-medium text-indigo-600 dark:text-indigo-300 hover:underline">{other.flag} {other.h1}</Link></li>
          ))}
          <li>
            <Link href="/explore" className="font-medium text-indigo-600 dark:text-indigo-300 hover:underline">
              Explore all regions
            </Link>
          </li>
        </ul></details>
      </nav>

      <p className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-4 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
        Guidance only. Check official links before you pay. By Ghulam Mustafa / GM Labs.
      </p>
      {/* Sticky CTA hides while hero CTA visible (IntersectionObserver) */}
      <StickyCountryCta href={`/form?region=${page.regionParam}`} />
    </main>
  );
}
