import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Borderless AI terms in plain words: guidance only, not legal advice, no guarantee, and how Free works and Pro coming soon.",
  alternates: { canonical: "https://borderless.ghulam-mustafa.com/terms" },
};

const SECTIONS: Array<{ title: string; body: string[] }> = [
  {
    title: "Guidance only, not legal advice",
    body: [
      "Borderless AI (by Ghulam Mustafa / GM Labs) gives general guidance based on official government sources. It is not legal advice and it is not a law firm or a licensed immigration adviser. For advice about your own case, talk to a licensed immigration lawyer or adviser.",
    ],
  },
  {
    title: "No guarantee — rules change",
    body: [
      "A strength score is profile strength, not your approval chance. We do not guarantee that any visa will be approved, or that scores, timelines, fees, or cut-offs (the lowest score or pay that can pass) are complete or current. Immigration rules change often. Always check the official government links in your result before you apply or pay any fees.",
    ],
  },
  {
    title: "Free and Pro",
    body: [
      "Guests get 3 free visa checks a day, with no card and no account. AI chat needs a free account. Signed-in Free accounts include 10 visa checks per month. Pro is coming soon and is not for sale yet. Free first: guest and Free account checks stay free within their limits, with no card. You can join the Pro waitlist from your dashboard; joining costs nothing and does not start a subscription.",
      "When Pro opens, its price and payment provider will be shown before you pay anything. Questions: email ghulammustafa.mf@gmail.com.",
    ],
  },
  {
    title: "Using the service fairly",
    body: [
      "Give honest answers — results are only as good as the details you enter. Do not try to break, overload, or misuse the service, and do not enter other people's personal details without their permission.",
    ],
  },
  {
    title: "Your data",
    body: [
      "What we store is explained on the Privacy page. By using the checker or chat, you agree to that storage and to your answers and messages being sent to Google Gemini (our AI provider) to produce results and replies.",
    ],
  },
  {
    title: "Changes to these terms",
    body: [
      "We may update these terms as the product changes. The current version is always on this page. Last updated: 19 December 2026.",
    ],
  },
];

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Terms</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Plain words about using Borderless AI. Questions:{" "}
        <a href="mailto:ghulammustafa.mf@gmail.com" className="tap-target -mx-1 inline-flex items-center px-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
          ghulammustafa.mf@gmail.com
        </a>
        . See also our <Link href="/privacy" className="tap-target -mx-1 inline-flex items-center justify-center px-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline">Privacy</Link> page.
      </p>
      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
