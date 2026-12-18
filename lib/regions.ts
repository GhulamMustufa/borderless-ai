import type { TargetRegion } from "./types";

export type RegionMeta = {
  id: string;
  name: string;
  countries: string[];
  shortDescription: string;
  cost: "Low" | "Medium" | "High";
  difficulty: "Easy" | "Medium" | "Hard";
  speed: "Fast" | "Medium" | "Slow";
  bestFor: string;
  pros: [string, string, string];
  cons: [string, string, string];
};

export const REGIONS: RegionMeta[] = [
  {
    id: "canada",
    name: "Canada",
    countries: ["Canada"],
    shortDescription: "Clear paths to stay permanently, though high point scores are needed.",
    cost: "High",
    difficulty: "Hard",
    speed: "Medium",
    bestFor:
      "Skilled workers with strong English scores (IELTS), verified degrees, and 3–5 years of experience looking for permanent residency (PR).",
    pros: [
      "Clear points-based path to permanent residency (Express Entry & provincial programs)",
      "Family-friendly rules and clear timeline to citizenship",
      "Strong demand for healthcare, tech, and skilled trade workers",
    ],
    cons: [
      "Needs high English test scores and a strong profile to win an invitation",
      "Requires proof of savings and higher government application fees",
      "Lower point scores face long waits for invitations",
    ],
  },
  {
    id: "uk",
    name: "UK",
    countries: ["United Kingdom"],
    shortDescription: "Fast visa decisions if you already have a UK job offer.",
    cost: "High",
    difficulty: "Medium",
    speed: "Fast",
    bestFor:
      "Applicants with a job offer from an approved UK employer, or students planning to work after graduation.",
    pros: [
      "Quick visa processing once you get a sponsored job offer",
      "Graduate Visa lets students stay and work after university",
      "Strong hiring in healthcare, nursing, and skilled roles",
    ],
    cons: [
      "Most work visas require an approved employer to sponsor you",
      "Upfront visa fees and healthcare charges are expensive",
      "Permanent residency takes several years of continuous stay",
    ],
  },
  {
    id: "australia",
    name: "Australia",
    countries: ["Australia"],
    shortDescription: "Points-based visas focused on jobs that are in high demand.",
    cost: "High",
    difficulty: "Hard",
    speed: "Slow",
    bestFor:
      "Degree holders working in shortage jobs with strong English test scores.",
    pros: [
      "Clear points system and public lists of in-demand jobs",
      "High salaries and great quality of life",
      "Direct path to permanent residency for eligible skilled roles (Subclass 189)",
    ],
    cons: [
      "Many jobs require an official skills check before you can apply",
      "Wait times can be long and minimum scores change often",
      "Moving and visa costs are high",
    ],
  },
  {
    id: "new-zealand",
    name: "New Zealand",
    countries: ["New Zealand"],
    shortDescription: "Residence routes that need a New Zealand job offer from an accredited employer first.",
    cost: "High",
    difficulty: "Hard",
    speed: "Medium",
    bestFor:
      "Skilled workers who can get a New Zealand job offer from an accredited employer, paid at or above NZD $35/hour (2026 SMC wage threshold).",
    pros: [
      "Clear residence routes: Skilled Migrant Category (6 points) and Green List Tier 1 Straight to Residence",
      "English-speaking country with a resident visa that lets you live and work indefinitely",
      "Green List roles show exactly which jobs New Zealand needs people for",
    ],
    cons: [
      "Almost every route needs a New Zealand job offer from an accredited employer first",
      "Overseas degree alone is usually short of 6 SMC points — New Zealand work experience tops it up",
      "Residence fee is high: NZD $6,450 for most applicants (May 2026 Fees Guide)",
    ],
  },
  {
    id: "ireland",
    name: "Ireland",
    countries: ["Ireland"],
    shortDescription: "English-speaking work permits that need an Irish job offer and a set salary first.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Medium",
    bestFor:
      "Skilled workers who can get a job offer in Ireland paid at or above the 2026 salary bands (Critical Skills \u20ac40,904/year, General \u20ac36,605/year).",
    pros: [
      "No government English test, age limit, or savings rule for the permit",
      "Spouse can work: Stamp 1G (immediate family application on Critical Skills)",
      "Stamp 4 (work without a permit) after 21 months on Critical Skills, 57 months on General",
    ],
    cons: [
      "No Irish job offer = no permit — both routes need an employer first",
      "Salary bands are strict and rise yearly; bonuses do not count",
      "Not Schengen or EU free movement — an Irish permit is Ireland only",
    ],
  },
  {
    id: "sweden",
    name: "Sweden",
    countries: ["Sweden"],
    shortDescription: "One clear salary gate: a Swedish job offer paid at least SEK 34,470/month (2026).",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Medium",
    bestFor:
      "Workers who can get a Swedish job offer at or above SEK 34,470/month (2026), or SEK 53,625/month for the EU Blue Card.",
    pros: [
      "No degree, language test, age limit, or savings rule for the ordinary work permit",
      "Spouse or partner can work in Sweden",
      "Permanent residence possible after 4 years of work in 7 years (Blue Card: 3 years)",
    ],
    cons: [
      "No Swedish job offer = no permit; salary gate is strict and resets every June",
      "Employer must arrange insurance and let the union comment on terms",
      "Citizenship now needs 8 years (from 6 June 2026) plus Swedish language and income rules",
    ],
  },
  {
    id: "uae",
    name: "UAE",
    countries: ["United Arab Emirates"],
    shortDescription: "Job-first country: employer applies. Green Visa AED 15,000/month. No PR.",
    cost: "Low",
    difficulty: "Easy",
    speed: "Fast",
    bestFor:
      "Workers with a UAE job offer. Green Visa (5 years) needs AED 15,000/month, bachelor's degree and MoHRE level 1-3. No PR through these routes.",
    pros: [
      "Standard work visa is employer-led; no official salary, degree or English test found",
      "Green Visa 5 years self-sponsored residence at AED 15,000/month; Golden skilled 10 years at AED 30,000/month",
      "Family can join at AED 4,000/month sponsor salary (or AED 3,000 + accommodation)",
    ],
    cons: [
      "No PR and no citizenship path through these work routes — weak fit if your goal is PR",
      "No UAE job offer = no route; employer applies, never pay an agent for a visa",
      "Dubai (GDRFA), other emirates (ICP) and free zones differ — check your emirate",
    ],
  },
  {
    id: "spain",
    name: "Spain",
    countries: ["Spain"],
    shortDescription: "EU Blue Card \u20ac41,356.36/year (2026) or remote teleworker \u20ac2,442/month. PR after 5 years.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Medium",
    bestFor:
      "Skilled workers with a Spanish job offer at/above \u20ac41,356.36/year (2026, reduced \u20ac33,085.09 for recent graduates / some hard-to-fill jobs), or remote workers earning \u20ac2,442/month from outside Spain.",
    pros: [
      "EU Blue Card decision in 20 days on the official sheet; family can live and work",
      "Teleworker route needs no Spanish employer — foreign remote income \u20ac2,442/month (2026)",
      "Permanent residence possible after 5 years legal residence",
    ],
    cons: [
      "Citizenship is a 10-year road for Pakistan/India plus Spanish A2 — not a fast passport",
      "Salary figures move yearly (INE wage survey / SMI) — always check the year",
      "Spanish needed for daily life, most jobs and citizenship; documents need sworn translation",
    ],
  },
  {
    id: "japan",
    name: "Japan",
    countries: ["Japan"],
    shortDescription: "Japanese job offer first. Engineer route hard rules; HSP 70 points, salary at least \u00a53,000,000/year. PR 10 years, faster at 70/80 points.",
    cost: "Medium",
    difficulty: "Hard",
    speed: "Medium",
    bestFor:
      "Skilled workers with a Japanese job offer and a degree related to the job, or 10 years related experience. HSP needs 70 points and salary \u00a53,000,000/year or more.",
    pros: [
      "Engineer route has no fixed yen minimum \u2014 pay must match a Japanese worker in the same job",
      "HSP 70 points: 5-year stay and PR possible after 3 years; 80 points: after 1 year",
      "JLPT N2 adds 10 points, N1 adds 15 \u2014 Japanese can decide HSP",
    ],
    cons: [
      "No Japanese employer = no Engineer/HSP route; never pay for a job offer",
      "Normal PR is slow: 10 years. Rules tighten 1 April 2027",
      "Degree subject must match the job, or 10 years related experience",
    ],
  },
  {
    id: "singapore",
    name: "Singapore",
    countries: ["Singapore"],
    shortDescription: "Singapore job offer first. EP salary floor from S$6,000/month (2027, rises with age) plus COMPASS 40 points. PR discretionary, no promise.",
    cost: "High",
    difficulty: "Hard",
    speed: "Fast",
    bestFor:
      "Skilled workers with a Singapore job offer paid at or above the EP floor for their age (from 1 Jan 2027: S$6,000/month at 23 or below to S$11,500 at 45+; finance S$6,600 to S$12,700).",
    pros: [
      "No English test for the Employment Pass; clear salary floor by age",
      "EP fees are small: S$105 application + S$225 issuance, employer applies",
      "Family can join if holder earns at least S$6,000/month",
    ],
    cons: [
      "No Singapore employer = no EP/S Pass; COMPASS half depends on the firm — we show known points only",
      "Employer must advertise 14 days first; instant offers are a scam sign",
      "PR is discretionary, never promised — EP only lets you apply",
    ],
  },
  {
    id: "germany-nordics",
    name: "Germany",
    countries: ["Germany"],
    shortDescription: "Germany only in our checker (EU Blue Card). Denmark, Norway and Finland are not scored yet; Sweden has its own checker.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Medium",
    bestFor:
      "Engineers, IT workers, healthcare staff, and degree holders who meet salary or language rules.",
    pros: [
      "EU Blue Card and Opportunity Card offer clear work options",
      "Strong demand for engineers, tech, and healthcare talent",
      "Clear rules once you sign a job contract",
    ],
    cons: [
      "Most routes still require a local job offer",
      "Not speaking the local language makes daily life and some renewals harder",
      "Checking foreign degrees or licenses can slow things down",
    ],
  },
  {
    id: "netherlands",
    name: "Netherlands",
    countries: ["Netherlands"],
    shortDescription: "Salary-based work route with a Dutch approved company, plus a 1-year graduate job-search visa.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Fast",
    bestFor:
      "Skilled workers with a Dutch job offer at or above the 2026 salary minimum, and recent graduates from Dutch or top-200 universities.",
    pros: [
      "No degree or language test for the Highly Skilled Migrant route — salary and an approved company are the gate",
      "1-year graduate job-search visa (Orientation Year) lets qualifying recent graduates live and work freely for 1 year",
      "Permanent residence possible after 5 years (Dutch A2 civic integration needed)",
    ],
    cons: [
      "Main route needs a Dutch job offer from an approved company (IND recognised sponsor)",
      "2026 salary minimum is high: \u20ac5,942/month age 30+, \u20ac4,357 under 30, without holiday allowance",
      "Salary amounts change every 1 January — always check IND",
    ],
  },
  {
    id: "portugal",
    name: "Portugal",
    countries: ["Portugal"],
    shortDescription: "D1 work from \u20ac920/month, D3 highly qualified from \u20ac1,611.39/month (amber, consulate check), D8 remote \u20ac3,680/month. Job-seeker visa suspended.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Slow",
    bestFor:
      "Workers with a Portuguese job offer, or remote workers earning \u20ac3,680/month or more from outside Portugal (2026).",
    pros: [
      "Three clear routes: D1 work, D3 highly qualified / Tech Visa, D8 remote",
      "Permanent residence after 5 years with basic Portuguese (A2)",
      "No Portuguese test to enter on D1, D3 or D8",
    ],
    cons: [
      "Job-seeker visa is suspended \u2014 you cannot apply for it today",
      "Spouse generally waits 2 years on D1/D8; D3/EU Blue Card has no wait",
      "Citizenship is 10 years for Pakistan/India since May 2026, not 5",
    ],
  },
  {
    id: "southern-europe",
    name: "Southern Europe",
    countries: ["Italy", "Greece", "Malta"],
    shortDescription: "Italy, Greece and Malta. Spain and Portugal have their own checkers. Study visas, remote worker permits, and seasonal work.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Slow",
    bestFor:
      "Remote workers, students, or applicants flexible on job type and wait time.",
    pros: [
      "Lower day-to-day living costs than Northern Europe",
      "Several countries offer remote worker or easy starter visas",
      "Can lead to long-term European residence over time",
    ],
    cons: [
      "Local salaries are generally lower",
      "Paperwork and government approvals can move slowly",
      "Direct permanent residency takes longer than in Canada",
    ],
  },
  {
    id: "middle-east",
    name: "Middle East",
    countries: ["Saudi Arabia", "Qatar", "Oman", "Bahrain", "Kuwait"],
    shortDescription: "Saudi Arabia, Qatar, Oman, Bahrain and Kuwait. UAE has its own checker. Fast work visas once hired, though permanent stay is rare.",
    cost: "Low",
    difficulty: "Easy",
    speed: "Fast",
    bestFor:
      "People focused on quick employment and tax-free income in healthcare, construction, tech, or services.",
    pros: [
      "Hiring and visa approvals are often very fast",
      "Lower upfront moving and visa fees than Western countries",
      "Low or zero personal income tax in several Gulf nations",
    ],
    cons: [
      "No permanent residency path in most Gulf countries",
      "Your visa stays tied directly to your employer",
      "Staying long-term depends on keeping an active job contract",
    ],
  },
  {
    id: "usa",
    name: "USA",
    countries: ["United States"],
    shortDescription: "Top salaries, but strict yearly visa limits and tough rules.",
    cost: "High",
    difficulty: "Hard",
    speed: "Slow",
    bestFor:
      "Specialists with a US employer sponsor, company transfer option, or standout achievements.",
    pros: [
      "Some of the highest salaries in tech, medicine, and research",
      "Many visa categories for different backgrounds",
      "Strong long-term career benefits once settled",
    ],
    cons: [
      "Most work visas require a US company to sponsor you",
      "The H-1B work visa relies on a yearly lottery",
      "Long wait times and legal costs are common",
    ],
  },
  {
    id: "malaysia",
    name: "Malaysia",
    countries: ["Malaysia"],
    shortDescription: "Employment Pass basic salary from RM5,000/month (manufacturing RM7,000) or DE Rantau remote USD36,000 tech / USD60,000 non-tech. No automatic PR.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Fast",
    bestFor:
      "Workers with a Malaysian job offer at RM5,000/month basic or more (from 1 Jun 2026), or remote workers earning USD36,000/year tech or USD60,000/year non-tech from foreign employers (from 1 Dec 2026).",
    pros: [
      "Two clear routes: Malaysian employer Employment Pass, or foreign remote DE Rantau",
      "No government language test found for these passes; English-friendly workplaces",
      "Family can join on Employment Pass, including Category III from 1 Jun 2026",
    ],
    cons: [
      "No automatic PR: EP, DE Rantau, RP-T and MM2H are passes, not permanent residence",
      "EP salary floors roughly doubled on 1 Jun 2026; allowances and bonus do not count",
      "Spouse cannot work on Dependant Pass or DE Rantau; RP-T spouse can work",
    ],
  },
  {
    id: "south-korea",
    name: "South Korea",
    countries: ["South Korea"],
    shortDescription: "Korean job offer first. E-7 pay floor KRW 31,120,000/year professional, KRW 25,890,000 semi/general skilled (2026, expires 31 Dec 2026). F-2-7 points step-up inside Korea only.",
    cost: "Medium",
    difficulty: "Hard",
    speed: "Medium",
    bestFor:
      "Skilled workers with a job offer in Korea for a job on the E-7 list, paid at or above the 2026 floor. Japan has its own checker.",
    pros: [
      "Clear pay floor: E-7-1 KRW 31,120,000/year, E-7-2/E-7-3 KRW 25,890,000/year in 2026",
      "F-2-7 points residence is a real step-up inside Korea: 80 points, shown before bonus up to +40",
      "Pakistan is an official EPS sending country for E-9 factory/farm work (info-only, government selection)",
    ],
    cons: [
      "No Korean employer or job not on the E-7 list = no E-7; some jobs have their own pay rule",
      "Pay floors expire 31 Dec 2026 — review January 2027, do not rely on old numbers after that",
      "Spouse cannot work on F-3 family visa; PR (F-5) needs about KRW 105 million/year income plus Korean test, no promise",
    ],
  },
  {
    id: "easy-entry",
    name: "Easy Entry Countries",
    countries: ["Azerbaijan", "Turkey", "Thailand", "Georgia", "Sri Lanka", "Indonesia"],
    shortDescription: "Simpler visas to enter quickly, mostly for temporary or remote stays.",
    cost: "Low",
    difficulty: "Easy",
    speed: "Fast",
    bestFor:
      "Remote workers or movers wanting low costs and minimal paperwork to get started.",
    pros: [
      "Much less paperwork needed to apply",
      "Affordable living costs compared to Western destinations",
      "Good short-term base while planning a longer move",
    ],
    cons: [
      "Usually does not lead to permanent residency",
      "Local pay rates are often lower",
      "Long-term stay options can be limited",
    ],
  },
  {
    id: "latam",
    name: "Latin America",
    countries: ["Brazil", "Colombia", "Argentina", "Mexico", "Costa Rica"],
    shortDescription: "Popular remote worker hubs with affordable living costs.",
    cost: "Low",
    difficulty: "Easy",
    speed: "Fast",
    bestFor: "Remote workers and freelancers with outside income looking for lower living costs.",
    pros: [
      "Very affordable cost of living",
      "Simple remote worker visas (like Brazil and Colombia)",
      "Faster citizenship paths in a few countries",
    ],
    cons: [
      "Local pay is low if you don't earn remote income",
      "Paperwork rules can change or move slowly",
      "Cross-border taxes need careful planning",
    ],
  },
  {
    id: "eastern-europe",
    name: "Eastern Europe & Caucasus",
    countries: ["Estonia", "Georgia", "Romania", "Hungary", "Croatia"],
    shortDescription: "Tech-friendly countries with online business and remote worker options.",
    cost: "Low",
    difficulty: "Easy",
    speed: "Fast",
    bestFor: "Remote freelancers, IT workers, and solo founders.",
    pros: [
      "Strong digital setup for remote founders (like Estonia E-Residency)",
      "Low tax rates for independent contractors in several countries",
      "Long visa-free or remote stays available (such as Georgia)",
    ],
    cons: [
      "Remote worker visas rarely lead directly to permanent stay",
      "Local languages can be tricky outside big cities",
      "Smaller local job markets",
    ],
  },
  {
    id: "greater-china",
    name: "Greater China",
    countries: ["Hong Kong", "China", "Taiwan"],
    shortDescription: "Competitive, high-paying business hubs for top talent.",
    cost: "High",
    difficulty: "Hard",
    speed: "Medium",
    bestFor: "Experienced professionals in finance, logistics, tech, and research.",
    pros: [
      "Hong Kong's points program lets some skilled people apply without a job offer",
      "Low income tax rates and high earning potential",
      "Modern transit, safety, and global business connections",
    ],
    cons: [
      "Tough competition and yearly approval limits",
      "Housing and daily living costs are very high",
      "Requires strong proof of degrees, income, and work history",
    ],
  },
  {
    id: "africa",
    name: "Africa",
    countries: ["South Africa", "Mauritius", "Kenya", "Rwanda"],
    shortDescription: "Growing hubs offering critical-skills and remote worker visas.",
    cost: "Medium",
    difficulty: "Medium",
    speed: "Slow",
    bestFor: "Specialists in scarce jobs or remote workers seeking warm destinations.",
    pros: [
      "Direct skilled visas for shortage occupations (such as South Africa)",
      "Simple remote worker permits (like Mauritius)",
      "Lower day-to-day living costs for international earners",
    ],
    cons: [
      "Government processing times can be slow",
      "Employers often must show they couldn't hire a local worker first",
      "Job markets and pay vary widely by country",
    ],
  },
];

export const EXPLORE_TO_FORM_REGION_MAP: Record<
  string,
  { targetRegion: TargetRegion; label: string }
> = {
  canada: { targetRegion: "canada", label: "Canada" },
  uk: { targetRegion: "uk", label: "UK" },
  // Legacy ids from before the Australia/NZ split keep working and now
  // mean Australia only (saved results and old links stay valid).
  anz: { targetRegion: "australia-new-zealand", label: "Australia" },
  australia: { targetRegion: "australia-new-zealand", label: "Australia" },
  "australia-new-zealand": { targetRegion: "australia-new-zealand", label: "Australia" },
  "new-zealand": { targetRegion: "new-zealand", label: "New Zealand" },
  ireland: { targetRegion: "ireland", label: "Ireland" },
  sweden: { targetRegion: "sweden", label: "Sweden" },
  uae: { targetRegion: "uae", label: "UAE" },
  spain: { targetRegion: "spain", label: "Spain" },
  japan: { targetRegion: "japan", label: "Japan" },
  singapore: { targetRegion: "singapore", label: "Singapore" },
  malaysia: { targetRegion: "malaysia", label: "Malaysia" },
  "south-korea": { targetRegion: "south-korea", label: "South Korea" },
  portugal: { targetRegion: "portugal", label: "Portugal" },
  "germany-nordics": { targetRegion: "germany-nordics", label: "Germany (EU Blue Card only)" },
  netherlands: { targetRegion: "netherlands", label: "Netherlands" },
  "southern-europe": { targetRegion: "southern-europe", label: "Southern Europe" },
  "middle-east": { targetRegion: "middle-east", label: "Middle East" },
  usa: { targetRegion: "usa", label: "USA" },
  // Legacy id from before Malaysia got its own checker.
  "sg-my": { targetRegion: "malaysia", label: "Malaysia" },
  // Legacy id from before South Korea got its own checker (Japan already live).
  "jp-kr": { targetRegion: "south-korea", label: "South Korea" },
  "easy-entry": { targetRegion: "easy-entry", label: "Easy Entry Countries" },
  latam: { targetRegion: "latam", label: "Latin America" },
  "eastern-europe": { targetRegion: "eastern-europe", label: "Eastern Europe & Caucasus" },
  "greater-china": { targetRegion: "greater-china", label: "Greater China" },
  africa: { targetRegion: "africa", label: "Africa" },
  "canada-uk": { targetRegion: "canada", label: "Canada/UK" },
};

export const CERTIFIED_TARGET_REGIONS = new Set<TargetRegion>([
  "canada",
  "uk",
  "usa",
  "germany-nordics",
  "australia-new-zealand",
  "netherlands",
  "new-zealand",
  "ireland",
  "sweden",
  "uae",
  "spain",
  "japan",
  "singapore",
  "malaysia",
  "south-korea",
  "portugal",
]);

/** True only for Explore region ids whose target region can actually be scored. */
export function isCertifiedExploreRegion(regionId: string): boolean {
  const mapped = EXPLORE_TO_FORM_REGION_MAP[regionId];
  return !!mapped && CERTIFIED_TARGET_REGIONS.has(mapped.targetRegion);
}
