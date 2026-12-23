const SHORT_BEST_FOR: Record<string, string> = {
  canada: "Strong English, degree, 3–5 years experience. PR goal.",
  uk: "UK job offer, or recent UK graduate.",
  australia: "Degree in a shortage job. Strong English.",
  "new-zealand": "Approved NZ employer offer, NZD $35/hour+.",
  ireland: "Irish job offer at 2026 salary bands.",
  sweden: "Swedish offer SEK 34,470/month+ (2026).",
  uae: "UAE offer. Green AED 15k/month. No PR.",
  spain: "Spanish offer €41,356/year+, or remote €2,442/month.",
  japan: "Japanese offer + related degree or 10 years.",
  singapore: "Singapore offer at EP salary floor for your age.",
  "germany-nordics": "Engineers, IT, healthcare. Salary or language rules.",
  netherlands: "Dutch offer at salary minimum, or recent graduate.",
  portugal: "Portuguese offer, or remote €3,680/month+.",
  "southern-europe": "Remote workers, students, flexible job type.",
  "middle-east": "Hired workers. Fast visa, PR rare.",
  usa: "US employer sponsor or standout achievements.",
  malaysia: "Malaysian offer, or foreign remote income.",
  "south-korea": "Korean job offer, or already in Korea.",
  "easy-entry": "Flexible workers who want an easier start.",
  latam: "Remote workers and flexible applicants.",
  "greater-china": "Skilled workers with a local job offer.",
  africa: "Flexible workers open to new markets.",
};

export function exploreSubtitle(name: string, countries: string[]): string | null {
  const joined = countries.join(", ");
  if (countries.length === 1) return null;
  return joined;
}

export function shortBestFor(id: string, fallback: string): string {
  return SHORT_BEST_FOR[id] ?? (fallback.length > 72 ? `${fallback.slice(0, 69).trim()}…` : fallback);
}

export const GUIDE_LINKS: Record<string, string> = {
  canada: "/canada-visa-eligibility-checker",
  uk: "/uk-work-visa-eligibility-checker",
  "germany-nordics": "/germany-work-visa-eligibility-checker",
  usa: "/usa-work-visa-eligibility-checker",
  netherlands: "/netherlands-work-visa-eligibility-checker",
  "new-zealand": "/new-zealand-work-visa-eligibility-checker",
  sweden: "/sweden-work-visa-eligibility-checker",
  uae: "/uae-work-visa-eligibility-checker",
  spain: "/spain-work-visa-eligibility-checker",
  singapore: "/singapore-work-visa-eligibility-checker",
  malaysia: "/malaysia-work-visa-eligibility-checker",
  "south-korea": "/south-korea-work-visa-eligibility-checker",
  portugal: "/portugal-work-visa-eligibility-checker",
  japan: "/japan-work-visa-eligibility-checker",
  ireland: "/ireland-work-visa-eligibility-checker",
  australia: "/australia-visa-eligibility-checker",
};
