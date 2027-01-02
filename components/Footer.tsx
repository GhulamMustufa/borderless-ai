import Link from "next/link";

const LINKS = [
  { href: "/form", label: "Visa Check" },
  { href: "/explore", label: "Explore" },
  { href: "/canada-visa-eligibility-checker", label: "Canada Checker" },
  { href: "/uk-work-visa-eligibility-checker", label: "UK Checker" },
  { href: "/germany-work-visa-eligibility-checker", label: "Germany Checker" },
  { href: "/usa-work-visa-eligibility-checker", label: "USA Checker" },
  { href: "/australia-visa-eligibility-checker", label: "Australia Checker" },
  { href: "/netherlands-work-visa-eligibility-checker", label: "Netherlands Checker" },
  { href: "/new-zealand-work-visa-eligibility-checker", label: "New Zealand Checker" },
  { href: "/ireland-work-visa-eligibility-checker", label: "Ireland Checker" },
  { href: "/sweden-work-visa-eligibility-checker", label: "Sweden Checker" },
  { href: "/uae-work-visa-eligibility-checker", label: "UAE Checker (No PR — no permanent stay)" },
  { href: "/spain-work-visa-eligibility-checker", label: "Spain Checker" },
  { href: "/japan-work-visa-eligibility-checker", label: "Japan Checker" },
  { href: "/singapore-work-visa-eligibility-checker", label: "Singapore Checker" },
  { href: "/malaysia-work-visa-eligibility-checker", label: "Malaysia Checker (No automatic PR — permanent stay)" },
  { href: "/south-korea-work-visa-eligibility-checker", label: "South Korea Checker" },
  { href: "/portugal-work-visa-eligibility-checker", label: "Portugal Checker" },
  { href: "/chat", label: "AI Chat (free account)" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0a0f1d] print:hidden">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Borderless AI — Free Visa Checker</p>
            <p className="mt-1 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
              By Ghulam Mustafa / GM Labs. Free visa checker for skilled workers.
              Rules from official government pages — not a government website.
            </p>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Contact:{" "}
              <a
                href="mailto:ghulammustafa.mf@gmail.com"
                className="tap-target inline-flex items-center font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                ghulammustafa.mf@gmail.com
              </a>
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="tap-target inline-flex items-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="mailto:ghulammustafa.mf@gmail.com"
              className="tap-target inline-flex items-center text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Contact
            </a>
          </nav>
        </div>
        <p className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-4 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
          Guidance only, not legal advice. Always check official government links
          before you apply or pay any fees. Visa rules change often.
        </p>
      </div>
    </footer>
  );
}
