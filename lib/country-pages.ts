export type CountryRoute = {
  name: string;
  whoFits: string;
  requirements: string[];
  blockers: string[];
  documents: string[];
  waitNote?: string;
  official: { title: string; url: string };
};

export type CountryPageData = {
  slug: string;
  country: string;
  flag: string;
  regionParam: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  whoFor: string;
  routes: CountryRoute[];
  lowersScore: string[];
  improve: string[];
  faqs: { q: string; a: string }[];
};

// Content is taken from existing repo data (lib/regions.ts, data/pathways.json,
// lib/demo.ts). Netherlands content comes from official IND pages researched
// 17 Dec 2026; amounts are labelled with their year because IND amounts change
// every 1 January.
export const COUNTRY_PAGES: CountryPageData[] = [
  {
    slug: "canada-visa-eligibility-checker",
    country: "Canada",
    flag: "🇨🇦",
    regionParam: "canada",
    h1: "Canada Visa Eligibility Checker for Skilled Workers",
    title: "Canada Visa Eligibility Checker — Free Express Entry Check",
    description:
      "Free Canada visa eligibility checker for skilled workers. See your Express Entry strength score, what holds you back, documents to prepare, and official IRCC links. No account needed.",
    intro:
      "Canada has clear paths to stay permanently, though high point scores are needed. This free check scores your profile for Canada in about 2 minutes — no account, no card.",
    whoFor:
      "Best for skilled workers with strong English scores (IELTS), verified degrees, and 3–5 years of experience looking for permanent residency (PR).",
    routes: [
      {
        name: "Express Entry (Federal Skilled Worker)",
        whoFits:
          "Points-based route favouring workers with strong English scores and university degrees.",
        requirements: [
          "At least 1 year of continuous skilled work experience",
          "Good English test score (IELTS 6.0+ or TOEFL 72+ in our checker data)",
          "Bachelor's degree or higher helps your points; a Master's or PhD helps more",
          "Bank savings proof (around $10,000+ USD in our checker data) unless you already have a Canadian job",
        ],
        blockers: [
          "Needs high English test scores and a strong profile to win an invitation",
          "Lower point scores face long waits for invitations",
          "No Canadian work or study yet means fewer bonus points",
        ],
        documents: [
          "Official degree check report (from WES or another approved group)",
          "IELTS English test result sheet",
          "Bank statement showing required savings",
          "Job experience letters from past employers (with duties and hours)",
        ],
        waitNote: "Sample estimate in our data: 6–9 months after invitation. Check the official page for current times.",
        official: {
          title: "Federal Skilled Worker Program — IRCC (canada.ca)",
          url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/eligibility/federal-skilled-workers.html",
        },
      },
      {
        name: "Global Talent Stream (Fast Work Permit)",
        whoFits:
          "Software and engineering roles can qualify for faster work-permit review once an approved Canadian employer gives you a job offer.",
        requirements: [
          "A Canadian employer willing to sponsor you and get government hiring approval",
          "A signed Canadian job offer and work contract",
        ],
        blockers: [
          "Starts as a temporary work permit, not permanent residency",
          "You cannot apply for this route without an employer",
        ],
        documents: [
          "Valid passport copy",
          "Degree transcripts and certificates",
          "Updated resume / CV",
          "Signed Canadian job offer and work contract",
        ],
        waitNote: "Sample estimate in our data: 2–4 weeks once a job offer is signed. Check the official page for current times.",
        official: {
          title: "Global Talent Stream — ESDC (canada.ca)",
          url: "https://www.canada.ca/en/employment-social-development/services/foreign-workers/global-talent/requirements.html",
        },
      },
    ],
    lowersScore: [
      "No English test yet, or a low English score",
      "Less than 1 year of skilled work experience",
      "Low savings for proof of funds",
      "No degree, or a degree that is not verified yet",
    ],
    improve: [
      "Raise your English score — IELTS 7.0+ helps a lot in our checker data",
      "Get your degree verified by an approved agency (like WES)",
      "Save towards the proof-of-funds amount before you apply",
      "Watch for provincial invitations, or apply to Canadian employers approved for fast-track hiring",
    ],
    faqs: [
      {
        q: "Can I check my Canada visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. You get a strength score out of 100, what holds you back, and your best next step.",
      },
      {
        q: "What does the Canada strength score mean?",
        a: "It is profile strength, not your approval chance. A strict score shows weak spots early, before you spend money on government fees.",
      },
      {
        q: "Do I need a job offer for Express Entry?",
        a: "Express Entry is points-based and favours strong English scores and university degrees. A Canadian job offer can help, and the Global Talent Stream route does need an approved Canadian employer. Check the official IRCC page for current rules.",
      },
      {
        q: "What documents should I prepare first?",
        a: "Start with a degree check report, your English test result, bank statements showing required savings, and job experience letters from past employers.",
      },
      {
        q: "Where do these Canada rules come from?",
        a: "From official Canadian government pages (IRCC and ESDC), linked on this page. Rules change, so always check the linked government page before you apply or pay any fees.",
      },
    ],
  },
  {
    slug: "uk-work-visa-eligibility-checker",
    country: "UK",
    flag: "🇬🇧",
    regionParam: "uk",
    h1: "UK Work Visa Eligibility Checker for Skilled Workers",
    title: "UK Work Visa Eligibility Checker — Free Skilled Worker Check",
    description:
      "Free UK work visa eligibility checker for skilled workers. See if you fit the Skilled Worker route, what holds you back, documents to prepare, and official GOV.UK links. No account needed.",
    intro:
      "The UK gives fast visa decisions if you already have a UK job offer. This free check scores your profile for the UK in about 2 minutes — no account, no card.",
    whoFor:
      "Best for applicants with a job offer from an approved UK employer, or students planning to work after graduation.",
    routes: [
      {
        name: "Skilled Worker Visa",
        whoFits:
          "Work visa requiring a job offer from an approved UK employer and minimum pay.",
        requirements: [
          "A job offer and sponsor code from an approved UK employer",
          "Job must pay at least £38,700/year in our checker data (sometimes less if under 26 or in a shortage role — check GOV.UK)",
          "At least a basic English test score (IELTS 4.0+ or TOEFL 42+ in our checker data)",
        ],
        blockers: [
          "Most work visas require an approved employer to sponsor you",
          "Upfront visa fees and healthcare charges are expensive — check current amounts on GOV.UK",
          "Permanent residency takes several years of continuous stay",
        ],
        documents: [
          "Sponsor code (Certificate of Sponsorship) from your UK employer",
          "Approved English test certificate (IELTS for UKVI)",
          "Valid passport",
          "Bank statements showing required savings — check the current amount on GOV.UK",
        ],
        waitNote: "Sample estimate in our data: 3–8 weeks. Check GOV.UK for current times.",
        official: {
          title: "Skilled Worker Visa — GOV.UK",
          url: "https://www.gov.uk/skilled-worker-visa",
        },
      },
      {
        name: "Global Talent Visa (Tech Route)",
        whoFits:
          "Senior tech workers who may qualify as a tech leader without needing a company to sponsor the visa.",
        requirements: [
          "Strong proof of tech leadership, such as recommendation letters and evidence of impact",
          "Official tech leader approval before submitting the visa application",
        ],
        blockers: [
          "Requires a strong portfolio of proof — letters, projects, articles, or awards",
          "Reviewers follow strict approval standards for tech leadership",
        ],
        documents: [
          "Recommendation letters from recognized tech leaders",
          "Documents proving major product, code, or business impact",
          "Detailed resume showing your leadership experience",
        ],
        waitNote: "Sample estimate in our data: approval first, then the visa. Check GOV.UK for current times.",
        official: {
          title: "Global Talent Visa: Digital Technology — GOV.UK",
          url: "https://www.gov.uk/global-talent-digital-technology",
        },
      },
    ],
    lowersScore: [
      "No job offer from an approved UK sponsor yet",
      "Job pay below the minimum salary rule for the role",
      "No approved English test score yet",
      "Low savings for upfront fees and healthcare charges",
    ],
    improve: [
      "Apply to UK companies listed on the official Registered Sponsors list",
      "Confirm the job salary meets the minimum required pay for your role",
      "Pass an approved English test before you apply",
      "For the talent route, document measurable product impact and leadership",
    ],
    faqs: [
      {
        q: "Can I check my UK work visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. You get a strength score out of 100, what holds you back, and your best next step.",
      },
      {
        q: "Do I need a job offer for the UK Skilled Worker visa?",
        a: "Yes, in our checker data you must have a job offer and sponsor code from an approved UK employer, and the job must meet the minimum pay rule. Check GOV.UK for current rules.",
      },
      {
        q: "What does the UK strength score mean?",
        a: "It is profile strength, not your approval chance. A strict score shows weak spots early, before you spend money on visa fees.",
      },
      {
        q: "What documents should I prepare first?",
        a: "Start with your sponsor code from the UK employer, an approved English test certificate, a valid passport, and bank statements showing required savings.",
      },
      {
        q: "Where do these UK rules come from?",
        a: "From official GOV.UK pages, linked on this page. Rules and fees change, so always check the linked government page before you apply or pay any fees.",
      },
    ],
  },
  {
    slug: "germany-work-visa-eligibility-checker",
    country: "Germany",
    flag: "🇩🇪",
    regionParam: "germany-nordics",
    h1: "Germany Work Visa Eligibility Checker for Skilled Workers",
    title: "Germany Work Visa Eligibility Checker — Free Blue Card Check",
    description:
      "Free Germany work visa eligibility checker for skilled workers. See if you fit the EU Blue Card or Opportunity Card, what holds you back, documents to prepare, and official German government links. No account needed.",
    intro:
      "Germany offers job-offer visas and job-seeker options for skilled professionals. This free check scores your profile for Germany in about 2 minutes — no account, no card.",
    whoFor:
      "Best for engineers, IT workers, healthcare staff, and degree holders who meet salary or language rules.",
    routes: [
      {
        name: "EU Blue Card (Germany)",
        whoFits:
          "Work and residence visa for university graduates from outside the EU with a skilled job offer.",
        requirements: [
          "A recognized university degree",
          "A signed job contract or formal job offer in Germany",
          "Offered salary must meet Germany's Blue Card minimum — check the official page for the current amount",
        ],
        blockers: [
          "Most routes still require a local job offer",
          "Checking foreign degrees or licenses can slow things down",
          "Not speaking German makes daily life and some renewals harder",
        ],
        documents: [
          "Signed German job contract or formal job offer",
          "Employer work details form signed by the German company",
          "Proof your university degree is recognized in Germany",
        ],
        waitNote: "Sample estimate in our data: 4–6 weeks after contract. Check the official page for current times.",
        official: {
          title: "EU Blue Card Requirements — BAMF (bamf.de)",
          url: "https://www.bamf.de/EN/Themen/MigrationAufenthalt/ZuwandererDrittstaaten/Migrathek/BlaueKarteEU/blauekarteeu-node.html",
        },
      },
      {
        name: "Opportunity Card (Job Search Visa)",
        whoFits:
          "A job-search option for skilled workers who want to look for work in Germany. Our sample profile passes on degree, age, experience, and English points.",
        requirements: [
          "A recognized university degree helps your points",
          "Proof you can pay living costs while you search — check the official page for the current amount and how to prove it",
        ],
        blockers: [
          "You must prove living funds before you travel",
          "It is time-limited while you search for a skilled job in Germany",
        ],
        documents: [
          "Proof your university degree is recognized in Germany (Anabin or ZAB check)",
          "English test certificate, if you use English points",
          "Proof of living funds, as required on the official page",
          "Clear resume (CV) showing your work history",
        ],
        waitNote: "Sample estimate in our data: 4–8 weeks. Check the official page for current times.",
        official: {
          title: "Opportunity Card — Make it in Germany (official portal)",
          url: "https://www.make-it-in-germany.com/en/visa-residence/types/opportunity-card",
        },
      },
    ],
    lowersScore: [
      "No recognized university degree yet",
      "No German job offer for Blue Card routes",
      "Degree recognition not checked yet (Anabin or ZAB)",
      "Low savings for living costs while job searching",
    ],
    improve: [
      "Check if your university and degree are listed on Germany's Anabin website",
      "Apply to German companies open to English-speaking tech hires",
      "Learn basic German (A1/A2) — it helps points and job hunting",
      "Save towards living-funds proof before you apply",
    ],
    faqs: [
      {
        q: "Can I check my Germany work visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. You get a strength score out of 100, what holds you back, and your best next step.",
      },
      {
        q: "Do I need a job offer for Germany?",
        a: "The EU Blue Card needs a signed job contract or formal job offer in Germany. The Opportunity Card is a job-search option, so check the official Make it in Germany page for who can apply without a job offer.",
      },
      {
        q: "What does the Germany strength score mean?",
        a: "It is profile strength, not your approval chance. A strict score shows weak spots early, before you spend money on fees or travel.",
      },
      {
        q: "What documents should I prepare first?",
        a: "Start with proof your degree is recognized in Germany, a clear CV, and — for job-offer routes — your signed German job contract.",
      },
      {
        q: "Where do these Germany rules come from?",
        a: "From official German government pages (BAMF and Make it in Germany), linked on this page. Rules change, so always check the linked government page before you apply or pay any fees.",
      },
    ],
  },
  {
    slug: "usa-work-visa-eligibility-checker",
    country: "USA",
    flag: "🇺🇸",
    regionParam: "usa",
    h1: "USA Work Visa Eligibility Checker for Skilled Workers",
    title: "USA Work Visa Eligibility Checker — Free H-1B Check",
    description:
      "Free USA work visa eligibility checker for skilled workers. See if you fit the H-1B route, what holds you back, documents to prepare, and official USCIS links. No account needed.",
    intro:
      "The USA has top salaries, but strict yearly visa limits and tough rules. This free check scores your profile for the USA in about 2 minutes — no account, no card.",
    whoFor:
      "Best for specialists with a US employer sponsor, a company transfer option, or standout achievements. Our checker currently scores the H-1B route below.",
    routes: [
      {
        name: "H-1B Specialty Occupation",
        whoFits:
          "Work visa where a US employer sponsors you for a specialized job needing a degree.",
        requirements: [
          "A job offer from a US employer willing to sponsor your visa",
          "At least a Bachelor's degree in a matching field",
        ],
        blockers: [
          "Most work visas require a US company to sponsor you",
          "The H-1B work visa relies on a yearly lottery",
          "Long wait times and legal costs are common",
        ],
        documents: [
          "Signed US job offer from the sponsoring employer",
          "Degree certificate and transcripts in a matching field",
          "Updated resume / CV showing your specialized work",
          "Valid passport",
        ],
        official: {
          title: "H-1B Specialty Occupations — USCIS (uscis.gov)",
          url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations",
        },
      },
    ],
    lowersScore: [
      "No US employer willing to sponsor you yet",
      "No Bachelor's degree in a matching field",
      "Job that does not clearly need a degree in a specific field",
      "Low savings for moving and legal costs",
    ],
    improve: [
      "Get a job offer from a US company willing to sponsor H-1B",
      "Complete a Bachelor's degree in a matching field, if you do not have one",
      "Document your specialized skills and work impact clearly",
      "Also compare Canada, UK, and Germany — they may not need a lottery",
    ],
    faqs: [
      {
        q: "Can I check my USA work visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. You get a strength score out of 100, what holds you back, and your best next step.",
      },
      {
        q: "Do I need a job offer for the H-1B visa?",
        a: "Yes, in our checker data you need a job offer from a US employer willing to sponsor your visa, plus at least a Bachelor's degree in a matching field. Check the official USCIS page for current rules.",
      },
      {
        q: "What does the USA strength score mean?",
        a: "It is profile strength, not your approval chance and not your lottery chance. A strict score shows weak spots early, before you spend money on fees.",
      },
      {
        q: "What documents should I prepare first?",
        a: "Start with a signed US job offer from the sponsoring employer, your degree certificate and transcripts, an updated resume, and a valid passport.",
      },
      {
        q: "Where do these USA rules come from?",
        a: "From the official USCIS page linked on this page. Rules change, so always check the linked government page before you apply or pay any fees.",
      },
    ],
  },
  {
    slug: "australia-visa-eligibility-checker",
    country: "Australia",
    flag: "🇦🇺",
    regionParam: "australia-new-zealand",
    h1: "Australia Visa Eligibility Checker for Skilled Workers",
    title: "Australia Visa Eligibility Checker — Free Skilled Check",
    description:
      "Free Australia visa eligibility checker for skilled workers. See if you fit the Skilled Independent (Subclass 189) route, what holds you back, documents to prepare, and official Home Affairs links. No account needed.",
    intro:
      "Australia has points-based visas focused on jobs that are in high demand. This free check scores your profile in about 2 minutes — no account, no card. In our checker this region is labelled Australia / New Zealand, and the route scored below is the Australia route.",
    whoFor:
      "Best for degree holders working in shortage jobs with strong English test scores. This page covers the Australia route in our checker — it does not promise a separate New Zealand score.",
    routes: [
      {
        name: "Skilled Independent Visa (Subclass 189)",
        whoFits:
          "Points-based permanent visa for invited workers whose skills Australia needs.",
        requirements: [
          "Strong English score (IELTS 6.0+ or TOEFL 72+ in our checker data)",
          "Age under 45 years helps your points in our checker data",
          "A job and skills Australia needs — many jobs require an official skills check before you can apply",
        ],
        blockers: [
          "Many jobs require an official skills check before you can apply",
          "Wait times can be long and minimum scores change often",
          "Moving and visa costs are high",
        ],
        documents: [
          "English test result sheet (IELTS or TOEFL)",
          "Official skills assessment for your job, if your job requires one",
          "Degree certificate and transcripts",
          "Valid passport",
        ],
        official: {
          title: "Skilled Independent Visa (Subclass 189) — Home Affairs (homeaffairs.gov.au)",
          url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189",
        },
      },
    ],
    lowersScore: [
      "No English test yet, or a low English score",
      "Age 45 or over — fewer points in our checker data",
      "Job not on Australia's in-demand skills lists",
      "No official skills check yet, if your job requires one",
    ],
    improve: [
      "Pass IELTS with 6.0+ (or TOEFL 72+) — higher scores help more",
      "Check if your job is in demand and get the official skills check done early",
      "Document your degree and skilled work experience clearly",
      "Save towards moving and visa costs before you apply",
    ],
    faqs: [
      {
        q: "Can I check my Australia visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. You get a strength score out of 100, what holds you back, and your best next step.",
      },
      {
        q: "Does this page also score New Zealand?",
        a: "Our checker region is labelled Australia / New Zealand, but the route scored on this page is Australia's Skilled Independent Visa (Subclass 189). We do not promise a separate New Zealand score here.",
      },
      {
        q: "What does the Australia strength score mean?",
        a: "It is profile strength, not your approval chance. A strict score shows weak spots early, before you spend money on government fees.",
      },
      {
        q: "What documents should I prepare first?",
        a: "Start with your English test result, an official skills assessment if your job requires one, your degree certificate and transcripts, and a valid passport.",
      },
      {
        q: "Where do these Australia rules come from?",
        a: "From the official Australian Home Affairs page linked on this page. Rules and minimum scores change, so always check the linked government page before you apply or pay any fees.",
      },
    ],
  },
  {
    slug: "netherlands-work-visa-eligibility-checker",
    country: "Netherlands",
    flag: "🇳🇱",
    regionParam: "netherlands",
    h1: "Netherlands Work Visa Eligibility Checker for Skilled Workers",
    title: "Netherlands Work Visa Eligibility Checker — Free Highly Skilled Migrant Check",
    description:
      "Free Netherlands work visa eligibility checker. See if you fit the Highly Skilled Migrant salary rules (2026 IND amounts) or the graduate Orientation Year, what holds you back, and official IND links. No account needed.",
    intro:
      "The Netherlands main work route is simple: a Dutch employer who is an IND recognised sponsor hires you and pays at least the salary minimum for your age. This free check scores your profile in about 2 minutes — no account, no card.",
    whoFor:
      "Best for skilled workers with a Dutch job offer at a good salary, and recent graduates from Dutch or top-200 universities. No degree or language test for the main route — salary is the gate.",
    routes: [
      {
        name: "Highly Skilled Migrant",
        whoFits:
          "Work residence permit where a recognised-sponsor Dutch employer hires you. Only the employer applies, not you.",
        requirements: [
          "A Dutch job offer from an employer (or payroll company) recognised by IND as a sponsor",
          "2026 salary minimum, gross per month without holiday allowance: €5,942 age 30+, €4,357 under 30, €3,122 reduced for qualifying recent graduates",
          "No university degree test and no Dutch/English test for this route",
          "Salary must also fit the normal pay for similar jobs",
        ],
        blockers: [
          "No Dutch job offer yet — this route cannot start without an employer",
          "Offered salary below the 2026 minimum for your age, or quoted including holiday allowance (holiday allowance does not count)",
          "Employer is not an IND recognised sponsor yet",
        ],
        documents: [
          "Employment contract showing your gross monthly salary",
          "Valid passport",
          "Sponsor declaration from your employer",
          "Antecedents (criminal record) certificate, if IND asks",
        ],
        waitNote: "Official IND aim: decision within 2 weeks for recognised sponsors; legal decision period 45 days. 2026 fee €423. Amounts and fees change every 1 January — check IND.",
        official: {
          title: "Required amounts 2026 — IND (ind.nl)",
          url: "https://ind.nl/en/required-amounts-income-requirements",
        },
      },
      {
        name: "Orientation Year for Graduates",
        whoFits:
          "One year to live and work freely in the Netherlands after a qualifying degree. No job offer needed to apply.",
        requirements: [
          "Dutch bachelor's/master's/PhD, Erasmus Mundus master, or foreign top-200 master's/PhD — finished within the last 3 years",
          "Foreign degree route: IELTS 6.0+ or your programme was taught in English or Dutch",
          "Foreign diplomas are checked by Nuffic",
          "After it, a job at the reduced 2026 salary of €3,122/month can move you to Highly Skilled Migrant",
        ],
        blockers: [
          "Degree finished more than 3 years ago — the window has closed",
          "Foreign bachelor's only does not count for this route",
          "University is not top 200 in the rankings IND accepts",
        ],
        documents: [
          "Degree certificate and transcripts",
          "Nuffic diploma evaluation for foreign degrees",
          "IELTS 6.0 result, or proof your programme was taught in English/Dutch",
          "Valid passport",
        ],
        waitNote: "1 year, cannot be extended. 2026 fee €254. Check the official IND page for current rules.",
        official: {
          title: "Orientation Year — IND (ind.nl)",
          url: "https://ind.nl/en/residence-permits/work/residence-permit-for-orientation-year",
        },
      },
      {
        name: "EU Blue Card (Netherlands) — information only",
        whoFits:
          "For highly qualified jobs of at least 6 months. We explain it here but do not score it separately, because in 2026 its salary bar is not lower than Highly Skilled Migrant.",
        requirements: [
          "2026 salary minimum €5,942 gross/month without holiday allowance (€4,754 reduced for recent graduates)",
          "Higher-education diploma of at least 3 years, or enough relevant work experience",
          "Employer does not need to be a recognised sponsor for Blue Card",
        ],
        blockers: [
          "Blue Card is not an easier door in the Netherlands — the salary bar is the same or higher",
          "Diploma must be evaluated if it is foreign",
        ],
        documents: [
          "Employment contract of at least 6 months",
          "Diploma plus Nuffic evaluation for foreign diplomas",
          "Valid passport",
        ],
        waitNote: "2026 fee €423. Check the official IND page for current rules.",
        official: {
          title: "European Blue Card — IND (ind.nl)",
          url: "https://ind.nl/en/residence-permits/work/european-blue-card-residence-permit",
        },
      },
    ],
    lowersScore: [
      "No Dutch job offer from a recognised sponsor yet",
      "Offered salary below the 2026 minimum for your age",
      "Salary quoted including holiday allowance — IND does not count it",
      "Degree finished more than 3 years ago for the Orientation Year",
    ],
    improve: [
      "Apply only to employers on the IND recognised sponsor register",
      "Check every offer against the 2026 minimum without holiday allowance before you sign",
      "Recent graduate? Use the Orientation Year before the 3-year window closes",
      "Plan early for permanent residence: 5 years in the Netherlands plus Dutch A2 civic integration",
    ],
    faqs: [
      {
        q: "Can I check my Netherlands work visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. For the Netherlands we also ask the offered salary, because salary is the main rule.",
      },
      {
        q: "What salary do I need in 2026?",
        a: "Gross per month without holiday allowance: €5,942 if you are 30 or over, €4,357 if you are under 30, and €3,122 reduced for qualifying recent graduates. These are 2026 IND amounts and change every 1 January, so check IND before you apply.",
      },
      {
        q: "Do I need a degree or Dutch language for Highly Skilled Migrant?",
        a: "No degree test and no language test for this route. You need a Dutch job offer from an IND recognised sponsor at or above the salary minimum. For permanent residence after 5 years you do need Dutch A2 civic integration, so plan early.",
      },
      {
        q: "What does the Netherlands strength score mean?",
        a: "It is profile strength, not your approval chance. A strict score shows weak spots early, before you spend money on fees or sign a contract that cannot pass.",
      },
      {
        q: "Where do these Netherlands rules come from?",
        a: "From official IND pages (ind.nl), linked on this page. Salary amounts and fees change every 1 January, so always check the linked IND page before you apply or pay any fees.",
      },
    ],
  },
];

export function getCountryPage(slug: string): CountryPageData {
  const page = COUNTRY_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown country page: ${slug}`);
  return page;
}
