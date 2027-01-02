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
  updated?: string;
};

// Content is taken from existing repo data (lib/regions.ts, data/pathways.json,
// lib/demo.ts). Netherlands content comes from official IND pages researched
// 17 Dec 2026; amounts are labelled with their year because IND amounts change
// every 1 January. New Zealand content comes from official INZ pages
// researched 17 Dec 2026 and re-verified 18 Dec 2026; the SMC wage
// threshold (NZD $35/hour from 9 Mar 2026) updates yearly. Ireland content
// comes from official DETE/ISD pages researched 18 Dec 2026; 2026 salary
// bands from 1 Mar 2026, indexed yearly (review Jan 2027). Sweden content
// comes from official Migrationsverket pages researched 18 Dec 2026;
// salary gate SEK 34,470/month from 16 Jun 2026 (median resets each June,
// Blue Card SEK 53,625 resets yearly around July — review Jun/Jul 2027). UAE content
// from official u.ae/ICP/GDRFA/MOFA/ADDED researched 19 Dec 2026; NO PR. Spain
// official UGE/BOE/INE researched 19 Dec 2026; PAC salary UNKNOWN info-only. Japan
// official ISA/MOJ researched 19 Dec 2026; J-Find/J-Skip info-only, PR tighten 1 Apr 2027. Singapore
// official MOM/ICA researched 19 Dec 2026; COMPASS known points only, PR discretionary. Malaysia official ESD/MIDA/MDEC/TalentCorp/MOTAC researched 19 Dec 2026; EP bands 1 Jun 2026, DE Rantau 1 Dec 2026, no automatic PR, RP-T conditional, MM2H info-only. South Korea official MOJ/HiKorea/law.go.kr/Visa Portal/Work24 researched 19 Dec 2026; E-7 floors expire 31 Dec 2026 review Jan 2027, F-2-7 before bonus, E-7-4/F-2-R/D-10/E-9 info-only. Portugal official AIMA/MNE/Diario da Republica/DGERT researched 19 Dec 2026; job-seeker suspended, D3 amber stale AIMA, citizenship 10 years PK/IN.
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
      "Low savings for proof of funds (money you must show in your bank)",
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
      "Australia has points-based visas focused on jobs that are in high demand. This free check scores your profile for Australia in about 2 minutes — no account, no card. New Zealand has its own separate checker and guide.",
    whoFor:
      "Best for degree holders working in shortage jobs with strong English test scores. This page covers Australia only — use the New Zealand checker for New Zealand routes.",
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
        a: "No. This page scores Australia's Skilled Independent Visa (Subclass 189) only. New Zealand has a separate checker and guide — see the other country checkers below.",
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
      "Free Netherlands work visa eligibility checker. See if you fit the Highly Skilled Migrant salary rules (2027 IND amounts) or the graduate Orientation Year, what holds you back, and official IND links. No account needed.",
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
          "2027 salary minimum, gross per month without holiday allowance: €6,168 age 30+, €4,523 under 30, €3,241 reduced for qualifying recent graduates",
          "No university degree test and no Dutch/English test for this route",
          "Salary must also fit the normal pay for similar jobs",
        ],
        blockers: [
          "No Dutch job offer yet — this route cannot start without an employer",
          "Offered salary below the 2027 minimum for your age, or quoted including holiday allowance (holiday allowance does not count)",
          "Employer is not an IND recognised sponsor yet",
        ],
        documents: [
          "Employment contract showing your gross monthly salary",
          "Valid passport",
          "Sponsor declaration from your employer",
          "Antecedents (criminal record) certificate, if IND asks",
        ],
        waitNote: "Official IND aim: decision within 2 weeks for recognised sponsors; legal decision period 45 days. Amounts and fees change every 1 January — check IND.",
        official: {
          title: "Required amounts 2027 — IND (ind.nl)",
          url: "https://ind.nl/en/required-amounts-income-requirements",
        },
      },
      {
        name: "1-year graduate job-search visa (official name: Orientation Year)",
        whoFits:
          "One year to live and work freely in the Netherlands after a qualifying degree. No job offer needed to apply.",
        requirements: [
          "Dutch bachelor's/master's/PhD, Erasmus Mundus master, or foreign top-200 master's/PhD — finished within the last 3 years",
          "Foreign degree route: IELTS 6.0+ or your programme was taught in English or Dutch",
          "Foreign diplomas are checked by Nuffic",
          "After it, a job at the reduced 2027 salary of €3,241/month can move you to Highly Skilled Migrant",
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
        waitNote: "1 year, cannot be extended. Check the official IND page for current rules.",
        official: {
          title: "Orientation Year — IND (ind.nl)",
          url: "https://ind.nl/en/residence-permits/work/residence-permit-for-orientation-year",
        },
      },
      {
        name: "EU Blue Card (Netherlands) — information only",
        whoFits:
          "For highly qualified jobs of at least 6 months. We explain it here but do not score it separately, because in 2027 its salary bar is not lower than Highly Skilled Migrant.",
        requirements: [
          "2027 salary minimum €6,168 gross/month without holiday allowance (€4,935 reduced for recent graduates)",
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
        waitNote: "Check the official IND page for current rules.",
        official: {
          title: "European Blue Card — IND (ind.nl)",
          url: "https://ind.nl/en/residence-permits/work/european-blue-card-residence-permit",
        },
      },
    ],
    lowersScore: [
      "No Dutch job offer from a recognised sponsor yet",
      "Offered salary below the 2027 minimum for your age",
      "Salary quoted including holiday allowance — IND does not count it",
      "Degree finished more than 3 years ago for the 1-year graduate visa",
    ],
    improve: [
      "Apply only to employers on the IND recognised sponsor register",
      "Check every offer against the 2027 minimum without holiday allowance before you sign",
      "Recent graduate? Use the 1-year graduate visa before the 3-year window closes",
      "Plan early for permanent residence: 5 years in the Netherlands plus Dutch A2 civic integration",
    ],
    faqs: [
      {
        q: "Can I check my Netherlands work visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. For the Netherlands we also ask the offered salary, because salary is the main rule.",
      },
      {
        q: "What salary do I need in 2027?",
        a: "Gross per month without holiday allowance: €6,168 if you are 30 or over, €4,523 if you are under 30, and €3,241 reduced for qualifying recent graduates. These are 2027 IND amounts, checked 2 January 2027, and change every 1 January, so check IND before you apply.",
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
  {
    slug: "new-zealand-work-visa-eligibility-checker",
    country: "New Zealand",
    flag: "🇳🇿",
    regionParam: "new-zealand",
    updated: "18 December 2026",
    h1: "New Zealand Work Visa Eligibility Checker for Skilled Workers",
    title: "New Zealand Work Visa Eligibility Checker — Free SMC & Green List Check",
    description:
      "Free New Zealand work visa eligibility checker. See your Skilled Migrant Category points (6 needed), Green List and AEWV fit, what holds you back, and official INZ links. No account needed.",
    intro:
      "New Zealand residence routes are clear, but almost every route needs a New Zealand job offer from an accredited employer (a company approved by Immigration NZ) first. This free check scores your profile in about 2 minutes — no account, no card.",
    whoFor:
      "Best for skilled workers who can get a New Zealand job offer from a company approved by Immigration NZ, paid at least NZD $35/hour (minimum pay from 9 March 2026), with IELTS 6.5+ English.",
    routes: [
      {
        name: "Skilled Migrant Category Resident Visa (Points-based)",
        whoFits:
          "Main residence route. You need 6 skilled resident points, a skilled job offer with an accredited employer, age 55 or younger, and IELTS 6.5+ English.",
        requirements: [
          "6 skilled resident points: 3–6 from ONE category (qualification, NZ occupational registration, or income), plus 1–3 for skilled work experience in New Zealand",
          "Overseas degree points: Bachelor's 4, Master's 5 (bachelor's also required), PhD 6 — overseas degrees need an IQA from NZQA unless exempt",
          "Skilled job or job offer with an INZ-accredited employer, full-time, paid at least NZD $35.00/hour from 9 March 2026 (ANZSCO levels 1–3)",
          "Age 55 or younger, IELTS 6.5+ overall (or TOEFL iBT 79+), health and character checks",
          "Free Expression of Interest first; if invited, apply within 4 months",
        ],
        blockers: [
          "No New Zealand job offer yet — this route cannot start without an accredited employer",
          "Overseas Bachelor's (4 points) or Master's (5 points) alone is short of 6 — most people top up with 1–2 years of skilled work in New Zealand",
          "Overseas work experience gives no SMC points",
          "English below IELTS 6.5, or age over 55",
        ],
        documents: [
          "Employment agreement and job description (occupation, hours, pay)",
          "Degree certificates and transcripts, plus IQA if your degree needs assessment",
          "IELTS 6.5+ result (in-person test, no more than 2 years old)",
          "Medical and chest X-ray, police certificates, passport and photo",
          "IRD summary of earnings for New Zealand work experience, if claiming top-up points",
        ],
        waitNote: "Fee NZD $6,450 for most applicants (Fees Guide INZ 1028, May 2026); the Expression of Interest is free. Residence wait times change weekly — check the official INZ wait-times page.",
        official: {
          title: "Skilled Migrant Category Resident Visa — INZ (immigration.govt.nz)",
          url: "https://www.immigration.govt.nz/visas/skilled-migrant-category-resident-visa/",
        },
      },
      {
        name: "Straight to Residence Visa (Green List Tier 1)",
        whoFits:
          "Fastest residence route if your exact job is on Green List Tier 1. No prior New Zealand work needed — but check your exact occupation on the official Green List, never guess the tier from a job title.",
        requirements: [
          "Job or job offer in a Green List Tier 1 role with an INZ-accredited employer",
          "Full-time, permanent or fixed-term 12+ months, or contract 6+ months",
          "Pay at least the rate specified for your role, or NZD $35.00/hour if no rate is specified — some roles need higher pay, registration, or a set qualification",
          "Age 55 or younger, IELTS 6.5+ English, health and character checks",
        ],
        blockers: [
          "Your exact occupation is not Tier 1, or you do not meet that role's pay, registration, or qualification rule",
          "No job offer from an accredited employer yet",
          "Tier 2 roles are different: they need 24 months of work in New Zealand first (Work to Residence)",
        ],
        documents: [
          "Employment agreement showing the Tier 1 role, hours, and pay",
          "Proof you meet the role's registration or qualification rule, if it has one",
          "IELTS 6.5+ result, medical and chest X-ray, police certificates",
          "Valid passport",
        ],
        waitNote: "Fee NZD $6,450 for most applicants (Fees Guide INZ 1028, May 2026). Check the official Green List for your exact role before you apply or pay.",
        official: {
          title: "Straight to Residence Visa — INZ (immigration.govt.nz)",
          url: "https://www.immigration.govt.nz/visas/straight-to-residence-visa/",
        },
      },
      {
        name: "Accredited Employer Work Visa (AEWV)",
        whoFits:
          "Main work entry route, and often the first step before residence points. The employer must be accredited and pass a Job Check for your exact role before you apply.",
        requirements: [
          "A job offer from a company approved by Immigration NZ who passes a Job Check — no job, no visa",
          "One skill proof: Green List job, pay of NZD $70/hour or more, 2+ years relevant experience, or a relevant Level 4+ qualification (a bachelor's or higher counts for any job)",
          "Full-time work, at least 30 hours a week",
        ],
        blockers: [
          "No New Zealand job offer yet, or the employer is not accredited",
          "Fake job offers are a real scam risk — employers and agents must not charge you recruitment costs, so never pay anyone for a job offer",
          "It is a work visa first, not residence — residence still needs SMC points or a Green List route",
        ],
        documents: [
          "Employment agreement from the accredited employer",
          "Degree certificates or proof of 2+ years relevant experience",
          "Valid passport, medical and police certificates if asked",
        ],
        waitNote: "Fee NZD $1,540 (Fees Guide INZ 1028, May 2026); the employer pays accreditation and Job Check costs separately. Check INZ for current wait times.",
        official: {
          title: "Accredited Employer Work Visa — INZ (immigration.govt.nz)",
          url: "https://www.immigration.govt.nz/visas/accredited-employer-work-visa-support-a-candidates-visa-application/",
        },
      },
    ],
    lowersScore: [
      "No job offer from a company approved by Immigration NZ yet",
      "Offered pay below NZD $35/hour (2026 minimum pay)",
      "SMC points short of 6 — overseas degree alone is usually not enough",
      "English below IELTS 6.5, or no English test yet",
      "Age over 55, or degree not assessed by NZQA (IQA) yet",
    ],
    improve: [
      "Target INZ-accredited employers, and check your exact job on the official Green List",
      "Get your degree assessed (IQA) and raise English to IELTS 6.5+ before you apply",
      "Plan the AEWV first step: New Zealand skilled work adds 1–3 SMC top-up points",
      "Never pay anyone for a job offer — employers cannot charge you recruitment costs",
      "Plan long-term honestly: resident visa travel conditions expire after 2 years, Permanent Resident Visa may follow after 2 years as a resident if conditions are met, and citizenship may be possible after 5 years living in New Zealand as a resident — check govt.nz, nothing is promised",
    ],
    faqs: [
      {
        q: "Can I check my New Zealand visa chances for free?",
        a: "Yes. The Borderless AI check is free, takes about 2 minutes, and needs no account or card. For New Zealand we also ask about your accredited-employer offer and hourly pay in NZD, because every route needs a job offer first.",
      },
      {
        q: "How many SMC points do I need?",
        a: "6 skilled resident points. An overseas Bachelor's gives 4, a Master's 5, and a PhD 6. Most people top up with skilled work experience in New Zealand: 1 year adds 1 point, 1.5 years adds 2, and 2 years adds 3. Overseas experience gives no SMC points.",
      },
      {
        q: "Do I need a job offer for New Zealand?",
        a: "Yes, for the routes in our checker. The employer must be INZ-accredited, and the job must pay at least NZD $35.00/hour from 9 March 2026 for SMC (ANZSCO levels 1–3). Green List Tier 1 roles may need a higher role rate — check the official Green List.",
      },
      {
        q: "What does the New Zealand strength score mean?",
        a: "It is profile strength out of 100, not your approval chance. A strict score shows weak spots early, before you spend NZD $6,450 on a residence application.",
      },
      {
        q: "Where do these New Zealand rules come from?",
        a: "From official Immigration New Zealand pages (immigration.govt.nz), linked on this page, checked 18 December 2026. Minimum pay, most-needed job list roles, and fees change, so always check the linked INZ page before you apply or pay any fees.",
      },
    ],
  },
  {
    slug: "ireland-work-visa-eligibility-checker",
    country: "Ireland",
    flag: "🇮🇪",
    regionParam: "ireland",
    updated: "18 December 2026",
    h1: "Ireland Work Visa Eligibility Checker for Skilled Workers",
    title: "Ireland Work Visa Eligibility Checker — Free Critical Skills & General Permit Check",
    description:
      "Free Ireland work visa eligibility checker. See if you fit the Critical Skills (€40,904/year, 2026) or General (€36,605/year, 2026) permit, what holds you back, and official DETE links. No account needed.",
    intro:
      "Ireland is English-speaking with clear salary rules, but both work permits need an Irish job offer first — no offer, no permit. This free check scores your profile in about 2 minutes — no account, no card. Salary bands below are the 2026 bands from 1 March 2026; they rise yearly, so check DETE for the current year.",
    whoFor:
      "Best for skilled workers who can get a job offer in Ireland at or above the 2026 salary bands. No government English test, age limit, or savings rule for the permit — your employer may still ask for English for the job. Routes at a glance: Critical Skills = higher salary, 2+ year contract, no advert test, spouse can apply to join straight away, Stamp 4 after 21 months. General = lower salary, 12-month contract can qualify, 28-day job advert test in most cases, Stamp 4 after 57 months.",
    routes: [
      {
        name: "Critical Skills Employment Permit",
        whoFits:
          "Main route for shortage jobs. Needs an Irish job offer for 2 years or more, no advert test (official name: Labour Market Needs Test), and your spouse or partner can apply to join you straight away.",
        requirements: [
          "2026 salary band: €40,904/year before tax (bonuses do not count) if your exact job is on the Critical Skills Occupations List and your degree is related to the job",
          "2026 recent-graduate band: €36,848/year if you got your relevant degree within 12 months before applying",
          "2026 high-salary band: over €68,911/year for any job not on the Ineligible List — no degree needed, but you need the right experience",
          "Job offer of at least 2 years from a real employer based and trading in Ireland; stay with that employer at least 9 months",
          "Check your exact job on the official Critical Skills list — a broad job title is not enough, some jobs need a named special skill",
          "Small note on the €40,904 figure: one official DETE summary table shows €40,909 (and €36,849 for recent graduates). If your salary is within a few euro of the band, confirm the exact figure on the official page before you apply",
        ],
        blockers: [
          "No Irish job offer yet, or contract under 2 years — use the General permit instead",
          "Salary below your 2026 band, or your job is not on the Critical Skills list and salary is not over €68,911",
          "Your job is on the Ineligible List — no permit at any salary",
          "Employer-side rules you cannot control: at least half the company's staff must be EEA nationals (official name: 50:50 rule, few exceptions), and the employer must be registered and trading in Ireland",
        ],
        documents: [
          "Passport, signed contract or offer showing salary, job, and start date",
          "Degree certificate (with translation if needed) and CV / experience proof",
          "Employer details; entry visa documents too if your nationality needs a visa to enter Ireland",
          "Apply at least 12 weeks before your start date, online",
        ],
        waitNote: "Fee €1,000 (90% refund if refused). Your employer cannot charge you this fee or take it from your pay — that is against the law. Check current processing dates on enterprise.gov.ie; do not trust a promised date from an agent.",
        official: {
          title: "Critical Skills Employment Permit — DETE (enterprise.gov.ie)",
          url: "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/critical-skills-employment-permit/critical-skills-employment-permits.html",
        },
      },
      {
        name: "General Employment Permit",
        whoFits:
          "Second route for jobs not on the Critical Skills list. Lower 2026 salary band, a 12-month contract can qualify, but your employer usually must advertise the job first.",
        requirements: [
          "2026 salary band: €36,605/year before tax (bonuses do not count, standard 39-hour week)",
          "2026 Irish recent-graduate band: €34,009/year with a relevant degree from an Irish college within the last 12 months",
          "2026 named-role band: €32,691/year only for horticulture worker, meat processor operative, health care assistant, and home support worker — not for other jobs",
          "All jobs are allowed unless on the Ineligible List; you need the right qualifications, skills, or experience for the job",
          "Advert test in most cases: employer advertises on JobsIreland/EURES and one more website for at least 28 days before applying (waived for Critical Skills list jobs and some high-salary jobs)",
        ],
        blockers: [
          "No Irish job offer yet — this route cannot start without an employer",
          "Salary below €36,605/year (2026 band) and no lower band fits you",
          "Your job is on the Ineligible List, or the 28-day advert was not done",
          "Employer-side rules: 50:50 rule (at least half of staff EEA nationals, few exceptions) and employer registered and trading in Ireland",
          "Family joining is not immediate like Critical Skills — conditions apply, so do not plan on a promised date",
        ],
        documents: [
          "Passport, signed contract or offer showing salary, job, and start date",
          "Degree or experience proof for the job, CV",
          "Employer details and advert proof for the advert test, if it applies",
          "Apply at least 12 weeks before your start date, online",
        ],
        waitNote: "Fee €1,000 for a 6–24 month permit (€500 up to 6 months), 90% refund if refused. Your employer cannot charge you this fee or deduct it from pay. Check current processing dates on enterprise.gov.ie.",
        official: {
          title: "General Employment Permit — DETE (enterprise.gov.ie)",
          url: "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/general-employment-permit/general-employment-permit.html",
        },
      },
    ],
    lowersScore: [
      "No job offer from a company in Ireland yet — both routes are blocked without one",
      "Offered salary below the 2026 bands (€36,605 General / €40,904 Critical Skills, before tax, no bonuses)",
      "You do not know if your exact job is on the Critical Skills list — check the official list, never guess",
      "Contract under 2 years blocks Critical Skills (General may still fit)",
      "Scam warning: no one can sell you an Irish permit without a real Irish employer and a signed contract, and an employer or agent cannot charge you the permit fee or deduct it from your pay",
    ],
    improve: [
      "Target Irish employers and aim for salary at or above the 2026 bands; ask for the salary in writing, before tax, without bonuses",
      "Check your exact job on both official lists: Critical Skills Occupations List and Ineligible List (enterprise.gov.ie)",
      "Ask the employer early about the 50:50 rule and, for General, the 28-day advert — these are employer steps, not scored here",
      "Plan long-term honestly: Stamp 4 (work for any employer without a permit) after 21 months on Critical Skills or 57 months on General, long-term residence application after 60 months, and citizenship may be possible after 5 years of reckonable residence — nothing is promised",
      "Ireland is not in Schengen and this is not EU free movement: an Irish permit lets you live and work in Ireland only, not in Germany, the Netherlands, or other EU countries",
    ],
    faqs: [
      {
        q: "Can I apply for Ireland without a job offer?",
        a: "No. Both the Critical Skills and General permits need a job offer from an employer in Ireland first. No offer means no permit, so your first step is finding an Irish employer at or above the 2026 salary bands.",
      },
      {
        q: "Is there an English test for Ireland?",
        a: "No government English test for the work permit, and no age limit or savings rule either. Your employer may still want good English for the job itself.",
      },
      {
        q: "Can my spouse work in Ireland?",
        a: "Yes, with Stamp 1G permission, which lets a spouse or partner work without a work permit. On Critical Skills your spouse can apply to join you straight away. On the General permit, family joining has conditions and is not immediate.",
      },
      {
        q: "When can I work without a permit and settle?",
        a: "Stamp 4 (work for any employer, no permit needed) after 21 months on Critical Skills or 57 months on the General permit. You can apply for long-term residence after 60 months, and citizenship may be possible after 5 years of reckonable residence. Each step must be applied for — nothing is automatic or promised.",
      },
      {
        q: "Does an Irish permit let me work in the EU or Schengen?",
        a: "No. Ireland is not in Schengen, and an Irish work permit is not EU free movement. It lets you live and work in Ireland only. For Germany or the Netherlands you need that country's own permit — see our Germany and Netherlands checkers.",
      },
    ],
  },
  {
    slug: "sweden-work-visa-eligibility-checker",
    country: "Sweden",
    flag: "🇸🇪",
    regionParam: "sweden",
    updated: "18 December 2026",
    h1: "Sweden Work Visa Eligibility Checker for Skilled Workers",
    title: "Sweden Work Visa Eligibility Checker — Free Work Permit & EU Blue Card Check",
    description:
      "Free Sweden work visa eligibility checker. See if you fit the work permit (SEK 34,470/month, 2026) or EU Blue Card (SEK 53,625/month), what holds you back, and official Migrationsverket links. No account needed.",
    intro:
      "Sweden has one clear salary gate, but both routes need a Swedish job offer first — no offer, no permit. This free check scores your profile in about 2 minutes — no account, no card. Salary figures below are the 2026 figures; the median resets every June, so check Migrationsverket for the current year.",
    whoFor:
      "Best for workers who can get a job offer in Sweden at or above SEK 34,470/month (2026). No degree, language test, age limit, or savings rule for the ordinary work permit. Routes at a glance: Work Permit = lower salary gate, permit up to 2 years at a time, permanent residence possible after 4 years of work in 7 years. EU Blue Card = SEK 53,625/month, contract 6+ months, degree or 5 years experience, permit up to 4 years, permanent residence possible after 3 continuous years. Your spouse or partner can work in Sweden.",
    routes: [
      {
        name: "Sweden Work Permit",
        whoFits:
          "Main route for most workers. Needs a Swedish job offer and signed agreement; your employer starts the application and the trade union gets a chance to comment on the terms.",
        requirements: [
          "2026 salary gate: at least SEK 34,470/month (90% of the Swedish median salary, from 16 June 2026)",
          "2026 exempt gate: SEK 28,725/month (75% of median) only for occupations/groups on the official exempt list — for example some IT support, systems administrator, assistant nurse, childcare, welder and electrician roles. Never guess: check your exact job on the official list",
          "Salary must also match Swedish collective-agreement level or common practice for your job — meeting SEK 34,470 alone may not be enough",
          "Employer must arrange health, life, occupational injury and pension insurance by your start date; stays of 1 year or less also need comprehensive health insurance",
          "No degree, English/Swedish test, age limit, or savings rule for this permit",
        ],
        blockers: [
          "No Swedish job offer yet — this route cannot start without an employer and signed agreement",
          "Salary below SEK 34,470/month (2026), or below SEK 28,725 even if exempt",
          "You do not know if your job is exempt — we use the SEK 34,470 gate until you check the official list",
          "Employer has not arranged insurance or the union statement, or salary is below collective-agreement level",
          "Forest berry picker and personal assistant cannot get a work permit from 1 June 2026",
        ],
        documents: [
          "Passport and signed employment agreement showing salary, job, and start date",
          "Employer details and insurance proof; union statement is arranged by the employer",
          "Degree or experience proof if the job needs it; family documents if spouse/children apply with you",
          "Apply before entering Sweden; your employer starts the e-service application",
        ],
        waitNote: "Fee SEK 2,200 for the employee (adult family SEK 1,500, child SEK 750), no refund if refused. Check current waiting times on migrationsverket.se; do not trust a promised date from an agent.",
        official: {
          title: "Salary requirements for a work permit — Migrationsverket",
          url: "https://www.migrationsverket.se/en/word-explanations/salary-requirements-for-a-work-permit.html",
        },
      },
      {
        name: "Sweden EU Blue Card",
        whoFits:
          "Higher-salary route for highly qualified jobs. Longer permit (up to 4 years) and permanent residence possible after 3 continuous years.",
        requirements: [
          "Salary at least SEK 53,625/month (1.25 times the Swedish average salary, set 15 July 2025 and unchanged 1 June 2026; resets yearly)",
          "Signed contract of at least 6 months for a highly qualified job; vacancy advertised at least 10 days in Sweden/EU/EEA/Switzerland",
          "Degree of about 3 years or more, or at least 5 years of relevant professional experience",
          "Terms at collective-agreement level; employer arranges health, life, occupational injury and pension insurance",
          "Spouse or partner and children under 18 can apply to accompany you; adult family members can work (maintenance rules apply)",
        ],
        blockers: [
          "Salary below SEK 53,625/month — the ordinary work permit may still fit at SEK 34,470/month",
          "Contract under 6 months, or no degree and under 5 years relevant experience",
          "Employer has not advertised the vacancy for 10 days or arranged insurance",
          "No Swedish job offer yet — there is also a 9-month job-seeker permit for master's holders to look for work, but you cannot work until you have a contract and work permit application; check Migrationsverket",
        ],
        documents: [
          "Passport, signed agreement (6+ months) showing salary and job",
          "Degree certificate or proof of 5 years relevant experience",
          "Employer details, advert proof, and insurance proof",
          "Family documents and maintenance proof if family applies with you",
        ],
        waitNote: "Fee note, plainly: the official EU Blue Card fees page lists SEK 2,000 for the employee, while the ordinary work-permit fees page lists SEK 2,200. They are two different routes with two listed fees — confirm your fee in the e-service when you apply.",
        official: {
          title: "EU Blue Cards for employers — Migrationsverket",
          url: "https://www.migrationsverket.se/en/employers/you-want-to-employ/employing-someone-from-outside-the-eu-eea/employment/eu-blue-cards.html",
        },
      },
    ],
    lowersScore: [
      "No job offer from a company in Sweden yet — both routes are blocked without one",
      "Offered salary below SEK 34,470/month (2026 gate), or below SEK 53,625/month for the EU Blue Card",
      "You do not know if your exact job is on the exempt list — check the official list, never guess from the job title",
      "Employer insurance or union statement not arranged yet",
      "Scam warning: never pay anyone for a Swedish job offer or permit. Work-linked fees can cause the agency to reject the application",
    ],
    improve: [
      "Target Swedish employers and aim for salary at or above SEK 34,470/month; get the salary and contract length in writing",
      "Check your exact job on the official exempt list before counting on the SEK 28,725 gate",
      "Ask the employer early about collective-agreement salary level, insurance, and the union statement — these are employer steps",
      "Plan long-term honestly: permanent residence possible after 4 years of work in 7 years (EU Blue Card: 3 continuous years), and citizenship now needs 8 years from 6 June 2026 plus income and Swedish language rules — nothing is promised",
      "Rules changed three times in 2026 (salary 1 June, citizenship 6 June, permanent residence groups 12 July) — always check the linked Migrationsverket page before you apply or pay",
    ],
    faqs: [
      {
        q: "Can I apply for Sweden without a job offer?",
        a: "Not for the work permit or EU Blue Card — both need a Swedish job offer and signed agreement first. Master's holders may use the 9-month job-seeker permit to look for work in Sweden, but cannot work until they have a contract and a work permit application. Check Migrationsverket for that permit.",
      },
      {
        q: "Is there a language test, degree, or age limit for Sweden?",
        a: "No degree, English or Swedish test, age limit, or savings rule for the ordinary work permit. The EU Blue Card needs a degree of about 3 years or 5 years of relevant experience. Your employer may still want English or Swedish for the job itself.",
      },
      {
        q: "Can my spouse work in Sweden?",
        a: "Yes. A spouse, registered partner, or cohabiting partner who gets a permit to accompany you is permitted to work in Sweden. Maintenance rules apply: your income must cover housing and living costs for the family.",
      },
      {
        q: "When can I settle permanently and get citizenship?",
        a: "Workers can apply for permanent residence after 4 years of work in Sweden in the past 7 years (EU Blue Card holders after 3 continuous years), if they can support themselves. Citizenship tightened on 6 June 2026: generally 8 years of residence, own income, and Swedish language and society knowledge. Each step must be applied for — nothing is automatic or promised.",
      },
      {
        q: "What are the Sweden fees?",
        a: "Ordinary work permit: SEK 2,200 for the employee. EU Blue Card: SEK 2,000 on the official Blue Card fees page. Adult family member SEK 1,500 and child SEK 750 on both. Fees are not refunded if refused, and you should never pay anyone for a job offer.",
      },
    ],
  },
  {
    slug: "uae-work-visa-eligibility-checker",
    country: "UAE",
    flag: "🇦🇪",
    regionParam: "uae",
    updated: "19 December 2026",
    h1: "UAE Work Visa Eligibility Checker for Skilled Workers",
    title: "UAE Work Visa Eligibility Checker — Free Green & Golden Visa Check (No PR)",
    description:
      "Free UAE work visa checker. Standard visa (employer applies), Green Visa AED 15,000/month, Golden skilled AED 30,000/month. Plain truth: no PR. Official u.ae, ICP and GDRFA links.",
    intro:
      "UAE is a job-first country: get a UAE job offer, the employer applies. There is no PR through these routes — residence is 2, 5 or 10 years, renewable only if conditions still hold. This free check takes about 2 minutes, no account, no card.",
    whoFor:
      "Best for workers with a UAE offer who want to know: is my salary enough for Green (AED 15,000/month) or Golden (AED 30,000/month), and can family join (AED 4,000/month)? If your goal is PR, UAE is a weak fit — pick a PR country instead.",
    routes: [
      {
        name: "UAE Standard Employment Visa (2 years)",
        whoFits: "Most workers with a UAE job. Your employer applies for the work permit and visa — you do not apply alone.",
        requirements: [
          "A signed UAE job offer; employer must apply (u.ae, updated 7 August 2026)",
          "Age 18+; your job matches the company activity; company licence valid",
          "No official minimum salary, degree or English test found — we invent none",
          "Offer in Arabic, English and a language you understand; contract registered within 14 days",
        ],
        blockers: [
          "No UAE job offer yet — this route cannot start",
          "Paying an agent for a visa — employer applies, signed offer first",
          "Goal is PR — this route gives no PR, ever",
        ],
        documents: ["Passport and signed job offer/contract", "Degree and experience letters if the job asks", "Medical fitness test after arrival as required", "Family documents if spouse/children join (AED 4,000/month, or AED 3,000 + accommodation)"],
        waitNote: "Work permit fee AED 250–3,450 by company class — employer-side process, not a worker total. Check your emirate/free zone; Dubai is GDRFA, other emirates ICP.",
        official: { title: "Residence visa for working in the UAE — u.ae", url: "https://u.ae/en/information-and-services/visa-and-emirates-id/Types-of-visas/residence-visa-for-working-in-the-uae" },
      },
      {
        name: "UAE Green Visa — Skilled Workers (5 years)",
        whoFits: "Skilled workers who want 5-year self-sponsored residence and family sponsorship.",
        requirements: [
          "Valid UAE employment contract",
          "Monthly salary at least AED 15,000 (verified on ICP and GDRFA Dubai)",
          "Bachelor's degree minimum and MoHRE skill level 1, 2 or 3",
          "Spouse/children can be sponsored; no sponsor needed for your residence",
        ],
        blockers: [
          "Salary below AED 15,000/month — standard route may still fit",
          "No bachelor's degree, or MoHRE level 4–5 / don't know",
          "Salary counting (basic vs total) is not stated — check how ICP/GDRFA counts yours",
        ],
        documents: ["UAE contract showing salary AED 15,000+", "Bachelor's degree certificate", "Work permit showing MoHRE level 1–3", "Family documents if sponsoring spouse/children"],
        waitNote: "5 years renewable if conditions still hold. Not PR. Check your emirate: Dubai GDRFA, others ICP.",
        official: { title: "Green Residency — ICP", url: "https://icp.gov.ae/en/green-residency" },
      },
      {
        name: "UAE Golden Visa — Skilled Professionals (10 years)",
        whoFits: "Higher-paid professionals and managers who want 10-year residence.",
        requirements: [
          "Valid UAE employment contract and monthly salary at least AED 30,000",
          "MoHRE level 1 (managers/executives) or 2 (professionals) — level 3 does not fit",
          "Bachelor's degree or equivalent (attested in Abu Dhabi detail); licence if your job needs one",
          "Salary AED 30,000 is from official MOFA + Abu Dhabi ADDED pages — check ICP/GDRFA for your emirate",
        ],
        blockers: [
          "Salary below AED 30,000/month — Green at AED 15,000 may fit",
          "MoHRE level 3, 4–5 or don't know",
          "Expecting PR or citizenship — Golden is 10-year residence only, no PR",
        ],
        documents: ["UAE contract showing salary AED 30,000+", "Attested bachelor's degree", "Salary certificate + 6 months bank statements (Abu Dhabi detail)", "Practising licence if your job needs one"],
        waitNote: "Golden fee on primary pages: not confirmed — never trust a summed total from an agent. Check ICP/GDRFA for your emirate.",
        official: { title: "Golden Residence — ICP", url: "https://icp.gov.ae/en/golden-residence/" },
      },
    ],
    lowersScore: [
      "No UAE job offer yet — every route is blocked without one",
      "Salary below AED 15,000/month for Green, or below AED 30,000/month for Golden",
      "MoHRE level unknown — don't know never passes Green/Golden",
      "Goal is PR — UAE gives no PR through work routes",
      "Scam warning: never pay anyone for a UAE visa. Employer applies, signed offer first",
    ],
    improve: [
      "Apply to real UAE employers; get salary and job level in the signed offer",
      "Aim for AED 15,000/month for Green, AED 30,000/month for Golden; check your MoHRE level",
      "Family plan: AED 4,000/month sponsor salary, or AED 3,000 + accommodation",
      "Check your emirate before you apply: Dubai GDRFA, other emirates ICP, free zones differ",
    ],
    faqs: [
      { q: "Is there PR in the UAE?", a: "No PR through these work routes. Standard is 2 years, Green 5 years, Golden skilled 10 years — all time-limited residence, renewable only if conditions still hold. Citizenship is a separate law with no work-route promise. If PR is your goal, UAE is a weak fit." },
      { q: "Can I apply for UAE without a job offer?", a: "No for these routes. The employer applies for the standard visa, and Green/Golden skilled need a valid UAE contract. First step is a real UAE job offer. Never pay an agent for a visa." },
      { q: "What salary do I need for Green and Golden?", a: "Green skilled: AED 15,000/month + bachelor's + MoHRE level 1–3 (verified ICP and GDRFA). Golden skilled: AED 30,000/month + bachelor's + level 1–2 (official MOFA and Abu Dhabi ADDED; check ICP/GDRFA for your emirate). Standard route has no official minimum salary found." },
      { q: "Can my family join me in the UAE?", a: "Yes, conditions apply. Standard family sponsorship needs salary AED 4,000/month, or AED 3,000 + accommodation. Green holders can sponsor spouse/children and first-degree relatives. Family residence is not PR." },
      { q: "Is there an English test or degree rule?", a: "No English test in the official criteria for standard, Green or Golden skilled. Standard route has no official degree rule found. Green and Golden skilled need a bachelor's degree minimum. Your employer may still ask for English or a degree for the job itself." },
    ],
  },
  {
    slug: "spain-work-visa-eligibility-checker",
    country: "Spain",
    flag: "🇪🇸",
    regionParam: "spain",
    updated: "19 December 2026",
    h1: "Spain Work Visa Eligibility Checker for Skilled Workers",
    title: "Spain Work Visa Eligibility Checker — Free Blue Card & Teleworker Check",
    description:
      "Free Spain checker. EU Blue Card \u20ac41,356.36/year (2026, reduced \u20ac33,085.09), teleworker \u20ac2,442/month. PR after 5 years, citizenship 10 years for Pakistan/India. Official UGE links.",
    intro:
      "Spain has two clear skilled routes we can score: EU Blue Card with a Spanish job offer, and teleworker with foreign remote income. Permanent residence is possible after 5 years. Citizenship is a 10-year road for Pakistan/India plus Spanish A2. Free check, about 2 minutes, no account, no card.",
    whoFor:
      "Best for skilled workers with a Spanish offer at/above \u20ac41,356.36/year (2026), recent graduates near \u20ac33,085.09, or remote workers earning \u20ac2,442/month from outside Spain.",
    routes: [
      {
        name: "Spain EU Blue Card (3 years)",
        whoFits: "Highly qualified workers with a Spanish contract or firm offer, 6 months or more.",
        requirements: [
          "Gross salary at least \u20ac41,356.36/year in 2026 (1.4x INE mean pay)",
          "Reduced \u20ac33,085.09/year only if qualification within 3 years, or hard-to-fill manager/professional job — we ask, never guess",
          "Degree 3+ years, or 5 years relevant experience (ICT: 3 years in last 7)",
          "Decision 20 days on official sheet; family can live and work",
        ],
        blockers: [
          "No Spanish job offer yet — Blue Card cannot start",
          "Salary below \u20ac33,085.09/year, or contract under 6 months",
          "Regulated job degree not officially recognised in Spain yet",
        ],
        documents: ["Signed contract/offer showing yearly gross salary", "Degree or experience proof, sworn Spanish translation", "Passport, health cover, family documents if they join", "TIE identity card step within 1 month after social-security registration"],
        waitNote: "Fee form modelo 790 code 038; exact amount was not read on an official page, so we show no fee number. Consulate visa about \u20ac80 in local currency — check your consulate.",
        official: { title: "UGE authorisations — Inclusion (Spain)", url: "https://inclusion.gob.es/web/unidadgrandesempresas/autorizaciones-y-requisitos" },
      },
      {
        name: "Spain International Teleworker (digital nomad)",
        whoFits: "Remote employees/freelancers paid by companies or clients outside Spain.",
        requirements: [
          "Monthly gross income at least \u20ac2,442/month in 2026 (200% of minimum wage)",
          "Family adds: first member +\u20ac916/month, each extra +\u20ac305/month (2026)",
          "With foreign employer/clients 3+ months; company active 1+ year, remote work allowed in writing",
          "Degree, or 3 years similar experience; Spanish clients max 20% if self-employed",
        ],
        blockers: [
          "Income below \u20ac2,442/month for you alone (more with family)",
          "Employer is Spanish as an employee, or Spanish clients over 20%",
          "Visa is max 1 year; 3-year residence permit is applied for inside Spain",
        ],
        documents: ["Remote-work letter with role and salary in euros", "Payslips/invoices + bank proof for last 3 months", "Degree or 3 years experience proof, sworn translation", "Health insurance authorised in Spain, no co-pay/waiting-period policy"],
        waitNote: "Check the exact monthly figure with consulate/UGE before applying — consulates present it differently. Savings can cover a shortfall for the permit period (official tip).",
        official: { title: "UGE teleworker documents — Inclusion (Spain)", url: "https://inclusion.gob.es/documents/d/unidadgrandesempresas/informacion-documentacion-pagina-web-titular-v2" },
      },
      {
        name: "PAC Highly Qualified National Route — info-only",
        whoFits: "Another highly-qualified route with a lower qualification gate (diploma level or 3 years experience).",
        requirements: [
          "Info-only in Borderless: exact 2026 salary was not read on an official page, so we show no number and give no score",
          "Check the official UGE page for the current PAC salary before you rely on it",
        ],
        blockers: ["Do not pay an agent who quotes a PAC salary without the official UGE note"],
        documents: ["Contract, qualification/experience proof — check official UGE list"],
        official: { title: "UGE authorisations — Inclusion (Spain)", url: "https://inclusion.gob.es/web/unidadgrandesempresas/autorizaciones-y-requisitos" },
      },
    ],
    lowersScore: [
      "No Spanish offer for Blue Card, and no foreign remote income for teleworker",
      "Salary below \u20ac41,356.36/year without reduced-rate proof",
      "Teleworker income below \u20ac2,442/month, or family adds not covered",
      "Expecting fast citizenship — it is 10 years for Pakistan/India plus Spanish A2",
      "Scam warning: never pay for a job offer. Check salary yearly vs monthly units",
    ],
    improve: [
      "Blue Card: reach \u20ac41,356.36/year, or prove reduced \u20ac33,085.09 rate",
      "Teleworker: reach \u20ac2,442/month alone, plus family adds, with 3 months proof",
      "Start Spanish early — no test to enter, needed for life, jobs and citizenship",
      "Get documents apostilled and sworn-translated into Spanish early",
    ],
    faqs: [
      { q: "What salary do I need for Spain EU Blue Card?", a: "\u20ac41,356.36 gross per year in 2026. Reduced \u20ac33,085.09 only if your qualification is within 3 years or your manager/professional job is on the hard-to-fill list. Contract or firm offer must be 6 months or more." },
      { q: "What income do I need as a teleworker?", a: "\u20ac2,442/month gross in 2026 for you alone. First family member adds \u20ac916/month, each extra adds \u20ac305/month. Foreign employer/clients for 3+ months, degree or 3 years experience." },
      { q: "Is there PR and citizenship in Spain?", a: "Permanent residence is possible after 5 years legal continuous residence if absence limits are met — not automatic. Citizenship for Pakistan/India is 10 years residence plus Spanish A2 and a civics test. Spain is not a fast-passport country for you." },
      { q: "Do I need Spanish to enter?", a: "No Spanish test is listed for Blue Card or teleworker entry. You will need Spanish for daily life, most jobs, documents in Spanish, and citizenship (DELE A2). Start learning early." },
      { q: "What is the PAC route?", a: "PAC national is another highly-qualified route. It is info-only here because its exact 2026 salary was not read on an official page in our research. We show no number and no score until that official amount is captured. Check UGE." },
    ],
  },
  {
    slug: "japan-work-visa-eligibility-checker",
    country: "Japan",
    flag: "🇯🇵",
    regionParam: "japan",
    updated: "19 December 2026",
    h1: "Japan Work Visa Eligibility Checker for Skilled Workers",
    title: "Japan Work Visa Eligibility Checker — Free Engineer & HSP 70 Points Check",
    description:
      "Free Japan checker. Engineer route hard rules, HSP 70 points with salary \u00a53,000,000/year floor, 80 points band. PR 10 years, 70\u21923 years, 80\u21921 year. Official ISA links.",
    intro:
      "Japan is job-offer first: no Japanese employer, no Engineer or HSP route. Engineer is a hard-rule check. Highly Skilled Professional (HSP) adds real points \u2014 70 points to pass, 80 points for the fastest PR road. J-Find and J-Skip are info-only here, never scored. Free check, about 2 minutes, no account, no card.",
    whoFor:
      "Best for skilled workers with a Japanese offer and a degree related to the job (or 10 years related experience), who want to know if they also reach 70 HSP points.",
    routes: [
      {
        name: "Japan Engineer / Specialist in Humanities / International Services",
        whoFits: "Engineers, IT and office specialists, translators and teachers with a contract in Japan.",
        requirements: [
          "Job offer or contract from an organisation in Japan; stay 5, 3, 1 years or 3 months",
          "Degree in a subject related to the job, or 10+ years related experience",
          "International services (translation, teaching, trade): 3+ years related experience \u2014 graduate translators/teachers need no experience",
          "Pay at least equal to a Japanese worker in the same job \u2014 no fixed yen minimum for this route",
        ],
        blockers: [
          "No Japanese employer yet \u2014 this route cannot start; never pay for a job offer",
          "Degree subject does not match the job and related experience is under 10 years",
          "Simple work does not fit \u2014 duties must need specialist knowledge",
        ],
        documents: ["Contract showing duties and yearly pay in yen", "Degree or related-experience proof", "Employer documents (category 1-4 decides how many)", "Certificate of Eligibility (COE) filed by employer in Japan, then visa at embassy"],
        waitNote: "COE has no ISA fee; standard processing 1-3 months. From 1 October 2026, change/extension fees are \u00a510,000-\u00a575,000 by period granted. Spouse on Dependent status: no work by default, max 28 hours/week with permission.",
        official: { title: "ISA Engineer status — Immigration Services Agency", url: "https://www.moj.go.jp/isa/applications/status/gijinkoku.html" },
      },
      {
        name: "Japan Highly Skilled Professional (i)(b) — 70 points",
        whoFits: "Same specialist job as above, with high points. HSP is not a separate job \u2014 you must fit the Engineer rules first.",
        requirements: [
          "70 points to pass; 80 points is the faster-PR band; salary at least \u00a53,000,000/year even at 70 points",
          "Degree: bachelor 10, master 20, doctorate 30, MBA/MOT +5; related experience 3/5/7/10 years = 5/10/15/20",
          "Age: up to 29 = 15, 30-34 = 10, 35-39 = 5; salary points depend on salary and age together",
          "JLPT N2 +10, N1 +15 (N2 not added with Japanese-degree points); Japanese degree +10; listed university +10 only if you answer yes",
        ],
        blockers: [
          "Salary below \u00a53,000,000/year blocks HSP even with 70 points",
          "Same salary gives fewer points when you are older \u2014 at 40+, salary under \u00a58,000,000 gives 0 salary points",
          "Employer and research bonus points are not counted in your score \u2014 employer must prove them",
        ],
        documents: ["Points proof: degree, related experience, salary in contract", "JLPT certificate if you claim N2/N1 points", "Listed-university proof if you claim +10 \u2014 unknown counts as 0"],
        waitNote: "5-year stay. Spouse can work in specialist jobs without normal degree/experience rules. Priority processing targets: 10 days pre-entry, 5 days in-country \u2014 targets only.",
        official: { title: "ISA Points Calculation Table (English PDF)", url: "https://www.moj.go.jp/isa/content/001398882.pdf" },
      },
      {
        name: "J-Find and J-Skip — info-only, never scored",
        whoFits: "J-Find: recent graduates of top-100 universities. J-Skip: very high salary specialists.",
        requirements: [
          "Info-only in Borderless: J-Find needs a degree from a university top 100 in at least 2 of QS/THE/ARWU, degree within 5 years, savings \u00a5200,000 or more, max 2 years",
          "J-Skip needs master or 10+ years plus salary \u00a520,000,000/year or more \u2014 info-only, almost nobody fits",
          "J-Find is not a general job-seeker visa. If your university is not top-100 in two rankings, this route is closed",
        ],
        blockers: ["Do not pay an agent who sells J-Find as an open job-seeker visa"],
        documents: ["Check the official ISA J-Find page and October 2026 university list"],
        official: { title: "ISA J-Find page", url: "https://www.moj.go.jp/isa/applications/status/designatedactivities51.html" },
      },
    ],
    lowersScore: [
      "No Japanese job offer \u2014 Japan needs a Japanese job offer first, no score yet",
      "Salary below \u00a53,000,000/year, or HSP points below 70",
      "Degree subject not related to the job and related experience under 10 years",
      "Expecting fast PR without high points \u2014 normal PR is 10 years",
      "Scam warning: no employer in Japan = no route. Never pay for a job offer",
    ],
    improve: [
      "Get a Japanese offer first; employer files your COE",
      "Reach 70 points: higher salary band, JLPT N2 (+10) or N1 (+15), more related experience",
      "Check the official listed-university list \u2014 unknown counts as 0 points",
      "Start Japanese early \u2014 not a legal must for most engineer jobs, but N2/N1 can decide HSP",
    ],
    faqs: [
      { q: "Do I need a Japanese job offer first?", a: "Yes. Engineer and HSP both need a contract with an organisation in Japan. Without an offer we show no score \u2014 Japan needs a Japanese job offer first. J-Find is the only no-offer route and it is info-only for top-100 university graduates." },
      { q: "How do HSP 70 points and 80 points work?", a: "70 points passes HSP if salary is at least \u00a53,000,000/year and you fit the Engineer rules. 80 points is the top band. Degree 10/20/30, related experience up to 20, age up to 15, salary points by salary and age, JLPT N2 +10 or N1 +15. Our checker shows your exact points and gap." },
      { q: "Is there PR in Japan?", a: "Yes, but slow for most workers: 10 years residence normally. At 70 points PR is possible after 3 years, at 80 points after 1 year, if you keep the points. PR is discretionary, never automatic. Rules tighten from 1 April 2027, and the PR fee is \u00a5200,000 from October 2026." },
      { q: "Can my spouse work in Japan?", a: "On the Engineer route, spouse is on Dependent status: no work by default, and max 28 hours/week total with permission. HSP spouse can work full-time in specialist jobs without the normal degree/experience rules. Never assume full-time spouse work on the normal route." },
      { q: "What are J-Find and J-Skip?", a: "Info-only routes we never score or rank. J-Find: top-100 university degree within 5 years plus \u00a5200,000 savings, max 2 years job hunting. J-Skip: no points but salary \u00a520,000,000/year or more. Most people do not fit either \u2014 the real routes are Engineer and HSP." },
    ],
  },
  {
    slug: "singapore-work-visa-eligibility-checker",
    country: "Singapore",
    flag: "🇸🇬",
    regionParam: "singapore",
    updated: "19 December 2026",
    h1: "Singapore Work Visa Eligibility Checker for Skilled Workers",
    title: "Singapore Work Visa Eligibility Checker \u2014 Free EP Salary + COMPASS Known Points Check",
    description:
      "Free Singapore checker. EP salary floor from 1 Jan 2027 S$6,000-S$11,500/month by age (finance S$6,600-S$12,700), COMPASS 40 points known points only, S Pass floor, family gate S$6,000. PR discretionary. Official MOM links.",
    intro:
      "Singapore is job-offer first: no Singapore employer, no Employment Pass (EP) or S Pass. EP has two stages \u2014 salary floor for your age, then COMPASS 40 points. Half of COMPASS is about your employer, so we show your known points and points still needed, never a fake total. Free check, about 2 minutes, no account, no card.",
    whoFor:
      "Best for skilled workers with a Singapore offer who want the exact EP or S Pass salary floor for their age and sector, and their known COMPASS points.",
    routes: [
      {
        name: "Singapore Employment Pass (EP) + COMPASS",
        whoFits: "Professionals, managers and executives with a Singapore employer offer.",
        requirements: [
          "Singapore job offer; only the employer or their agent applies \u2014 you cannot self-apply",
          "Stage 1 salary floor by age: from 1 January 2027 S$6,000/month at 23 or below to S$11,500 at 45+; financial services S$6,600 to S$12,700. Before 2027: S$5,600-S$10,700, finance S$6,200-S$11,800",
          "Stage 2 COMPASS needs 40 points. Known from you: degree tier top-tier 20 / other degree 10 / none 0 (self-declared, MOM verifies), shortage-occupation job +10 to +20 depending on the firm",
          "C1 salary benchmark and firm points C3/C4/C6 are unknown here \u2014 employer must run MOM's Self-Assessment Tool (SAT). Exempt from COMPASS at fixed salary S$22,500/month or more",
          "No English test for EP \u2014 employer sets the English level for the job",
        ],
        blockers: [
          "No Singapore employer yet \u2014 EP cannot start; never pay for a job offer",
          "Salary below the floor for your age and sector \u2014 EP is not possible at this salary, whatever the points",
          "Expecting us to confirm COMPASS \u2014 we cannot score your employer's firm points",
        ],
        documents: ["Offer letter with fixed monthly salary in S$", "Degree proof if degree points are needed", "Employer runs MOM SAT before applying"],
        waitNote: "Fees: S$105 application + S$225 issuance. Employer must first advertise on MyCareersFuture for at least 14 days (Fair Consideration Framework) in most cases. Family Dependant's Pass needs holder salary at least S$6,000/month.",
        official: { title: "MOM Employment Pass eligibility", url: "https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility" },
      },
      {
        name: "Singapore S Pass",
        whoFits: "Skilled workers (associate professional and technician level) with a Singapore offer.",
        requirements: [
          "Salary floor by age: from 1 January 2027 S$3,600/month at 23 or below to S$5,100 at 45+; financial services S$4,000 to S$5,650. Before 2027: S$3,300-S$4,800, finance S$3,800-S$5,650",
          "Employer needs quota space (10% services, 15% some sectors) and pays levy S$650/month \u2014 employer side, info only, we cannot check quota",
          "Family Dependant's Pass at holder salary S$6,000/month or more",
        ],
        blockers: ["No Singapore offer, salary below floor, or employer has no quota space"],
        documents: ["Offer letter with fixed monthly salary in S$", "Employer confirms quota space"],
        waitNote: "S Pass fees: S$105 application + S$100 issuance. The 14-day job ad rule also applies in most cases.",
        official: { title: "MOM S Pass eligibility", url: "https://www.mom.gov.sg/passes-and-permits/s-pass/eligibility" },
      },
      {
        name: "ONE Pass and Tech.Pass \u2014 info-only, never scored",
        whoFits: "Very high earners and established tech leaders only.",
        requirements: [
          "Info-only in Borderless: ONE Pass needs about S$30,000/month or outstanding achievements, case by case",
          "Tech.Pass closes: last applications 27 January 2027, 23:59; replaced by ONE Pass (AI and Tech) from 28 January 2027",
          "We never score or rank these routes \u2014 almost nobody fits",
        ],
        blockers: ["Do not pay an agent who sells Tech.Pass or ONE Pass as a normal route"],
        documents: ["Check the official MOM ONE Pass page"],
        official: { title: "MOM ONE Pass eligibility", url: "https://www.mom.gov.sg/passes-and-permits/overseas-networks-expertise-pass/eligibility" },
      },
    ],
    lowersScore: [
      "No Singapore job offer \u2014 Singapore needs a Singapore job offer and salary, no score yet",
      "Salary below the EP floor for your age and sector",
      "Salary below S$6,000/month \u2014 spouse and children cannot join on Dependant's Pass",
      "Expecting PR \u2014 Singapore PR is discretionary, never promise; EP only lets you apply",
      "Scam warning: employer applies, MOM fees are small (S$105 + S$225), 14-day ad is normal. Instant EP offers are a scam sign",
    ],
    improve: [
      "Get a real Singapore offer at or above the floor for your age; check finance vs general sector",
      "Ask the employer to run MOM's free Self-Assessment Tool (SAT) \u2014 it sees firm points we cannot",
      "Keep degree proof ready; top-tier degree is 20 known points, other degree 10",
      "If your job is on the Shortage Occupation List, duties must match \u2014 bonus +10 to +20",
    ],
    faqs: [
      { q: "Do I need a Singapore job offer first?", a: "Yes. EP and S Pass both need a Singapore employer, and only the employer or their agent applies. Without an offer and salary we show no score. ONE Pass is info-only for very high earners." },
      { q: "How does COMPASS 40 points work here?", a: "COMPASS needs 40 points in total. We count only your known points: degree tier (top-tier 20, other degree 10, none 0, self-declared) and shortage-job bonus (+10 to +20, depends on the firm). C1 salary benchmark and firm points C3/C4/C6 are unknown, so we show known points and points still needed. Your employer must run MOM's Self-Assessment Tool. Salary S$22,500/month or more is exempt from COMPASS." },
      { q: "Is there PR in Singapore?", a: "EP and S Pass holders may apply for PR, but Singapore PR is discretionary and not points-based. ICA decides each case on its own. Nobody can promise you PR \u2014 be careful of agents who do. We never score or promise PR." },
      { q: "Can my spouse and children join me?", a: "Yes, on Dependant's Pass if your fixed salary is at least S$6,000/month. Below S$6,000 they cannot join on that pass \u2014 a young EP holder near the floor can be below the family gate. Parents need S$12,000/month or more." },
      { q: "Do I need an English test, and what are the fees?", a: "No English test is required for EP. EP fees are S$105 application + S$225 issuance, paid through the employer process. Your employer must usually advertise the job for 14 days first. Scam warning: never pay large sums for an EP or a job offer." },
    ],
  },
  {
    slug: "malaysia-work-visa-eligibility-checker",
    country: "Malaysia",
    flag: "🇲🇾",
    regionParam: "malaysia",
    updated: "19 December 2026",
    h1: "Malaysia Work Visa Eligibility Checker for Skilled Workers",
    title: "Malaysia Work Visa Eligibility Checker — Free EP RM Salary + DE Rantau Remote Check (No Automatic PR)",
    description:
      "Free Malaysia checker. Employment Pass basic salary from 1 June 2026: RM20,000 / RM10,000-RM19,999 / RM5,000-RM9,999, manufacturing RM7,000. DE Rantau remote USD36,000 tech / USD60,000 non-tech from 1 December 2026. No automatic PR. Official ESD/MDEC links.",
    intro:
      "Malaysia has no automatic PR from work passes — read that first. Two real work routes: a Malaysian job offer on the Employment Pass, or remote work for a foreign employer on DE Rantau. Salary bands roughly doubled on 1 June 2026, so old guides with RM3,000 are wrong. Free check, about 2 minutes, no account, no card.",
    whoFor:
      "Best for skilled workers with a Malaysian offer, or remote workers paid by a foreign employer or clients who want to live in Malaysia. Not a PR route.",
    routes: [
      {
        name: "Malaysia Employment Pass (EP)",
        whoFits: "Professionals with a job offer from a company in Malaysia. Your employer applies — you cannot apply alone.",
        requirements: [
          "Basic salary only, from 1 June 2026: Category I RM20,000/month or more; Category II RM10,000-RM19,999; Category III RM5,000-RM9,999",
          "Manufacturing and manufacturing-related services: Category III floor is RM7,000-RM9,999",
          "Allowances, incentives and bonus do not count — basic salary only, paid and taxed in Malaysia",
          "Qualification plus relevant experience: degree + 3 years, diploma + 5 years, or technical certificate + 7 years",
          "From 1 January 2027, employer must submit a succession (local replacement) plan for Category II/III",
          "No government language test found for this pass; papers must be in English",
        ],
        blockers: [
          "No Malaysian employer yet — EP cannot start; never pay for a job offer",
          "Basic salary below RM5,000/month (RM7,000 manufacturing) — EP is not possible at this salary",
          "Expecting PR — Malaysia work passes do not turn into PR automatically",
        ],
        documents: ["Offer letter showing basic salary in RM per month", "Degree, diploma or certificate proof", "Employer does ESD registration and application"],
        waitNote: "Fees: ESD application RM2,160 including SST, endorsement RM200/year + RM125 processing. Ask your employer who pays. Family can join on Dependant Pass, including Category III from 1 June 2026, but spouse cannot work on Dependant Pass.",
        official: { title: "ESD Revised Expatriate Salary Policy (1 June 2026)", url: "https://esd.imi.gov.my/portal/pdf/Revised_Expatriate_Salary_Policy.pdf" },
      },
      {
        name: "Malaysia DE Rantau Nomad Pass",
        whoFits: "Remote workers and freelancers paid by foreign employers or clients only, living in Peninsular Malaysia or Labuan.",
        requirements: [
          "Remote income from 1 December 2026: tech USD36,000/year, non-tech USD60,000/year",
          "Foreign employer or clients only — employer must not be registered in Malaysia; max 3 overseas clients/employers",
          "Signed contract started at least 3 months before applying, with payslips or invoices and bank proof",
          "Age over 18; initial pass up to 12 months, renewals to max 48 months total",
          "Spouse can join as dependant but spouse cannot work in Malaysia on this pass",
        ],
        blockers: [
          "Malaysian employer or Malaysian client income — that is Employment Pass, not DE Rantau",
          "Income below USD36,000 tech / USD60,000 non-tech, or contract under 3 months",
          "Expecting PR — DE Rantau does not provide a pathway to permanent residence or citizenship",
        ],
        documents: ["Remote contract showing foreign employer, title and USD salary", "Last 3 months payslips or invoices", "Last 3 months bank statements"],
        waitNote: "Fees: RM1,080 per applicant including SST, RM540 per dependant, non-refundable, plus pass fee RM360/year. Staying and working from Malaysia can make remote income taxable in Malaysia — get tax advice, do not assume tax-free.",
        official: { title: "MDEC DE Rantau", url: "https://mdec.my/derantau" },
      },
      {
        name: "Residence Pass-Talent (RP-T) — conditional, not PR",
        whoFits: "People already working in Malaysia on an Employment Pass who want a longer pass not tied to one employer.",
        requirements: [
          "Worked in Malaysia on Employment Pass for 3 consecutive years",
          "Basic salary RM15,000/month or more; at least 5 years total work experience",
          "Degree, diploma or recognised certificate; Malaysian tax paid for most recent 2 years",
          "10-year renewable pass; spouse can work without an Employment Pass",
          "Panel decides — meeting the minimums does not guarantee approval",
        ],
        blockers: ["Calling RP-T permanent residence — it is not permanent residence and renewal still needs salary, contract and tax rules"],
        documents: ["Current Employment Pass proof", "Salary and tax proof", "Qualification proof"],
        official: { title: "TalentCorp RP-T eligibility", url: "https://rpt.talentcorp.com.my/eligibility/" },
      },
      {
        name: "MM2H and Professional Visit Pass — info-only, never scored",
        whoFits: "MM2H is for people with large savings who buy a home. Professional Visit Pass is a short project pass, max 12 months.",
        requirements: [
          "MM2H Silver: fixed deposit USD150,000 + must buy home RM600,000 or more, 5 years, cannot work",
          "MM2H Gold USD500,000 / home RM1,000,000+, Platinum USD1,000,000 / home RM2,000,000+; only Platinum may work or do business",
          "MM2H is not permanent residence and Silver/Gold cannot work in Malaysia on MM2H",
          "Professional Visit Pass: max 12 months for a project with a Malaysian host, no Dependant Pass, not a job-seeker route",
          "We never score or rank MM2H or Professional Visit Pass in this work checker",
        ],
        blockers: ["Do not pay an agent who sells MM2H Silver or Gold as a work permit or PR route"],
        documents: ["Check the official MOTAC MM2H page"],
        official: { title: "MOTAC MM2H programme", url: "https://www.motac.gov.my/en/program-kementerian/malaysia-my-second-home-mm2h/" },
      },
    ],
    lowersScore: [
      "No Malaysian offer and no foreign remote income — Malaysia needs one of these, no score yet",
      "Basic salary below RM5,000/month, or below RM7,000 in manufacturing",
      "Counting allowances or bonus toward the EP salary band — basic salary only counts",
      "Remote income below USD36,000 tech / USD60,000 non-tech, or Malaysian clients on DE Rantau",
      "Expecting PR — no automatic PR from EP, DE Rantau, RP-T or MM2H",
      "Scam warning: employer applies for EP, official fees are listed above. Never pay large sums for a job offer or a guaranteed pass",
    ],
    improve: [
      "Get a real Malaysian offer with basic salary at or above RM5,000/month (RM7,000 manufacturing)",
      "For remote work, reach USD36,000/year tech or USD60,000/year non-tech from foreign employers/clients, contract 3+ months",
      "Keep degree, payslip, invoice and bank proof ready in English",
      "If PR is your main goal, compare PR countries first — Malaysia is a work and lifestyle route, not a PR route",
    ],
    faqs: [
      { q: "Is there PR in Malaysia from a work pass?", a: "No automatic PR. Employment Pass, DE Rantau, Residence Pass-Talent and MM2H are passes, not permanent residence. Permanent residence (Entry Permit) is separate and discretionary, and years on a work pass do not guarantee it. We never score or promise Malaysia PR. If PR is your main goal, check PR countries first." },
      { q: "What salary do I need for Malaysia Employment Pass?", a: "Basic salary only, from 1 June 2026: Category I RM20,000/month or more, Category II RM10,000-RM19,999, Category III RM5,000-RM9,999. Manufacturing Category III is RM7,000-RM9,999. Allowances and bonus do not count. Your Malaysian employer applies, and from 1 January 2027 Category II/III employers must submit a succession plan." },
      { q: "Can I work remotely from Malaysia on DE Rantau?", a: "Yes, for foreign employers or clients only. From 1 December 2026 you need USD36,000/year for tech work or USD60,000/year for non-tech, with a signed contract started at least 3 months ago. Max stay is 48 months. Spouse cannot work on this pass, tax may apply in Malaysia, and DE Rantau does not lead to PR." },
      { q: "Can my spouse work in Malaysia?", a: "On Employment Pass Dependant Pass: spouse cannot work; they need their own Employment Pass. On DE Rantau: spouse cannot work. On Residence Pass-Talent: spouse can work without an Employment Pass. That RP-T difference is real, but RP-T is conditional and not permanent residence." },
      { q: "Do I need a language test, and what are the fees?", a: "No government language test was found for EP, DE Rantau or RP-T; your employer decides job language and papers must be in English. EP ESD fee is RM2,160 including SST plus endorsement RM200/year and RM125 processing. DE Rantau is RM1,080 per applicant and RM540 per dependant, non-refundable. Scam warning: never pay for a guaranteed pass." },
    ],
  },
  {
    slug: "south-korea-work-visa-eligibility-checker",
    country: "South Korea",
    flag: "🇰🇷",
    regionParam: "south-korea",
    updated: "19 December 2026",
    h1: "South Korea Work Visa Eligibility Checker for Skilled Workers",
    title: "South Korea Work Visa Eligibility Checker — Free E-7 Pay Floor + F-2-7 Points Check",
    description:
      "Free South Korea checker. E-7 needs a Korean job offer, a job on the E-7 list, and pay at or above KRW 31,120,000/year (E-7-1) or KRW 25,890,000/year (E-7-2/E-7-3) in 2026. Floors expire 31 December 2026. F-2-7 points step-up inside Korea only. Official MOJ/HiKorea links.",
    intro:
      "South Korea is job-offer first: no Korean employer, no E-7. Your job must be on Korea's E-7 list and pay must reach the 2026 floor. There is no open points visa from outside Korea — F-2-7 points residence is a step-up for people already in Korea. Free check, about 2 minutes, no account, no card.",
    whoFor:
      "Best for skilled workers with a job offer in Korea, and people already working or studying in Korea checking the F-2-7 step-up. Pakistan EPS factory/farm path is real but info-only here.",
    routes: [
      {
        name: "South Korea E-7 (E-7-1 / E-7-2 / E-7-3)",
        whoFits: "Skilled workers with a job offer from an employer in Korea, for a job on the government E-7 list.",
        requirements: [
          "Job offer in Korea; your exact job must be on Korea's E-7 list — if it is not on the list, E-7 cannot be used for that job",
          "Pay at or above the 2026 floor: E-7-1 Professional KRW 31,120,000/year; E-7-2 Semi-professional KRW 25,890,000/year; E-7-3 General skilled KRW 25,890,000/year",
          "These pay floors expire on 31 December 2026 — we review them in January 2027 and will not guess the new number",
          "Some jobs have their own pay rule instead of the general floor — check your exact job",
          "Degree/experience: related master or higher, or related bachelor + 1 year related experience, or 5 years related experience",
          "Your employer must also pass company checks; immigration makes the final decision",
        ],
        blockers: [
          "No Korean employer yet — E-7 cannot start; never pay for a job offer",
          "Job not on the E-7 list, or pay below the floor for your E-7 type",
          "Don't know your E-7 type or listed job — we never guess; that needs a check first",
        ],
        documents: ["Offer letter showing yearly pay in KRW and exact job title", "Degree and related experience proof", "Employer confirms E-7 list job and company checks"],
        waitNote: "Fees: visa outside Korea single-entry 91+ days USD 60 (check your Korean embassy, fees differ by country). Inside Korea, change of status KRW 100,000, extension KRW 60,000, residence card KRW 35,000. Spouse and children under 19 can live with you on F-3, but spouse cannot work on the F-3 family visa alone.",
        official: { title: "HiKorea immigration manuals notice", url: "https://www.hikorea.go.kr/board/BoardNtcDetailR.pt?BBS_GB_CD=BS10&BBS_SEQ=1&NTCCTT_SEQ=1062" },
      },
      {
        name: "F-2-7 Points Residence — step-up inside Korea only",
        whoFits: "People already working or studying in Korea who fit an F-2-7 category. From outside Korea, start with E-7.",
        requirements: [
          "80 points or more to pass, shown before bonus — bonus up to +40 more, checked by immigration",
          "Common points: age up to 25, education up to 25 (higher for science/engineering), Korean TOPIK up to 20, last-year Korea income up to 60",
          "Income points use your tax income paper, not your contract salary: KRW 40,000,000 to under 50,000,000 gives 40 points",
          "Category gate also applies — points alone are not enough",
          "Income and Korean decide most cases: TOPIK 3 gives 10 points, TOPIK 5 or higher gives 20",
        ],
        blockers: [
          "Outside Korea — F-2-7 cannot start from Pakistan or India; check E-7 first",
          "Under 80 points before bonus, or no Korean and low Korea income",
        ],
        documents: ["Tax income certificate for last year in Korea", "Degree certificate", "TOPIK result if you claim Korean points"],
        waitNote: "Change of status fee inside Korea KRW 100,000. Permanent residence F-5 is separate: about KRW 105 million/year income (about double average national income) plus a Korean test. No promise.",
        official: { title: "Korea Visa Portal fees", url: "https://www.visa.go.kr/openPage.do?LLANG=EN&MENU_ID=10103" },
      },
      {
        name: "E-7-4, F-2-R, D-10 and E-9 — info-only, never scored",
        whoFits: "Other Korea routes we explain but never score or rank in this checker.",
        requirements: [
          "E-7-4 skilled worker: step-up after years in Korea on E-9/E-10/H-2 — info-only here",
          "F-2-R regional talent: province recommendation, live/work in that area 5+ years, TOPIK 3+ — info-only, places are capped",
          "D-10 job seeker: lets you look for work in Korea, it is not a work visa — info-only, most people outside Korea cannot simply apply",
          "E-9 EPS: Pakistan is an official EPS sending country through government selection and EPS-TOPIK test; India is not on the EPS list — info-only",
          "We never score or rank E-7-4, F-2-R, D-10 or E-9",
        ],
        blockers: ["Scam warning: anyone selling E-9 for India, or a guaranteed Korea visa or job, is a scam sign. Pakistan EPS is real only through the official government system"],
        documents: ["Check the official Work24 EPS page and HiKorea manuals"],
        official: { title: "Work24 Employment Permit System", url: "https://m.work24.go.kr/cm/c/f/1100/selecSystInfo.do?systClId=SC00000335&systId=SI00000332" },
      },
    ],
    lowersScore: [
      "No job offer in Korea — South Korea needs a Korean job offer and salary, no score yet",
      "Pay below KRW 31,120,000/year for E-7-1, or below KRW 25,890,000/year for E-7-2/E-7-3",
      "Job not on the E-7 list, or don't know your E-7 type — we never guess",
      "Pay floors expire 31 December 2026; some jobs have their own pay rule",
      "Expecting F-2-7 from outside Korea, or expecting PR — F-5 needs about KRW 105 million/year plus Korean test, no promise",
      "Scam warning: never pay large sums for a job offer, E-9 for India, or a guaranteed visa",
    ],
    improve: [
      "Get a real offer in Korea for a job on the E-7 list, pay at or above the floor for your type",
      "Check your exact job on the official E-7 list and ask if it has its own pay rule",
      "Start learning Korean early — you may start some E-7 jobs without Korean, but staying long term needs Korean",
      "If already in Korea, raise TOPIK level and Korea income to reach 80 F-2-7 points before bonus",
    ],
    faqs: [
      { q: "Do I need a job offer in Korea first?", a: "Yes. E-7 needs a Korean employer, a job on Korea's E-7 list, the degree/experience rule, and pay at or above the 2026 floor: E-7-1 KRW 31,120,000/year, E-7-2 and E-7-3 KRW 25,890,000/year. Without an offer we show no score. These floors expire on 31 December 2026 and we review them in January 2027; some jobs have their own pay rule." },
      { q: "What is F-2-7 points residence?", a: "A step-up only for people already in Korea who fit an F-2-7 category. You need 80 points or more from age, education, Korean TOPIK and last-year Korea income. We show points before bonus; bonus up to +40 is checked by immigration. From outside Korea, check E-7 first." },
      { q: "Can my spouse work in South Korea?", a: "Your spouse can live with you on the F-3 family visa, but spouse cannot work on the F-3 visa alone. Your spouse needs permission for work outside that status or their own work visa, for example their own E-7. Working first and asking later is illegal work." },
      { q: "Is there permanent residence in South Korea?", a: "Yes, F-5 permanent residence exists, but for most workers the income bar is about double average national income, about KRW 105 million a year at 2026 levels, plus a Korean test (KIIP stage 5 or the PR test). Plan for years of work and Korean study. No promise — nobody can guarantee PR." },
      { q: "What are the fees, and what about Pakistan EPS?", a: "Visa outside Korea: single-entry 91+ days USD 60 on the Korea Visa Portal; check your Korean embassy because fees differ by country. Inside Korea: change of status KRW 100,000, extension KRW 60,000, residence card KRW 35,000. Pakistan is an official EPS sending country for E-9 through government selection; India is not on the EPS list. Scam warning: never pay for E-9 for India or a guaranteed visa." },
    ],
  },
  {
    slug: "portugal-work-visa-eligibility-checker",
    country: "Portugal",
    flag: "🇵🇹",
    regionParam: "portugal",
    updated: "19 December 2026",
    h1: "Portugal Work Visa Eligibility Checker for Skilled Workers",
    title: "Portugal Work Visa Eligibility Checker — Free D1, D3, Tech Visa + D8 Check",
    description:
      "Free Portugal checker. D1 work from €970/month, D3 highly qualified from €1,666.17/month amber needs consulate check, Tech Visa €1,388.48/month, D8 remote €3,880/month in 2027. Job-seeker visa suspended. Official AIMA/MNE links.",
    intro:
      "Portugal has three clear routes in 2027: D1 work with a Portuguese offer from €970/month, D3 highly qualified from €1,666.17/month, and D8 remote work at €3,880/month from outside Portugal. The job-seeker visa is suspended — you cannot apply for it today. Free check, about 2 minutes, no account, no card.",
    whoFor:
      "Best for skilled workers with a Portuguese job offer, or remote workers earning €3,880/month or more from foreign employers or clients. Large Pakistan and India communities already live in Portugal.",
    routes: [
      {
        name: "Portugal D1 Work Residence",
        whoFits: "Workers with a contract, promise, or employer expression of interest in Portugal.",
        requirements: [
          "Portuguese job offer; salary at least €970/month in 2027 (mainland minimum wage)",
          "No degree test, no Portuguese test, no age limit for D1",
          "Residence visa 4 months; apply to AIMA for the permit in that window; some visas are issued without an AIMA appointment",
          "Spouse generally waits 2 years before family reunification on D1 (15 months in some prior-cohabitation cases)",
        ],
        blockers: ["No Portuguese offer yet", "Salary below €970/month", "Expecting spouse to join at once on D1"],
        documents: ["Contract or promise showing monthly salary", "Passport, criminal record with apostille, insurance", "Proof of means and housing"],
        waitNote: "National visa fee €110 (MNE). AIMA permit fees change — check the AIMA fee table. Permit 2 years, renewable for 3-year periods.",
        official: { title: "MNE means of subsistence", url: "https://vistos.mne.gov.pt/en/national-visas/necessary-documentation/means-of-subsistence" },
      },
      {
        name: "Portugal D3 Highly Qualified + EU Blue Card",
        whoFits: "Degree holders or workers with 5+ years comparable experience and a 6+ month Portuguese offer.",
        requirements: [
          "Salary €1,666.17/month or more in 2027 (3x IAS €555.39) is amber — possible pass, needs consulate check",
          "Salary €2,157/month or more is the clear band, but AIMA €2,157 reference uses stale 2023 data — verify current figure",
          "EU Blue Card needs 1.5x average salary with no IAS alternative; same stale reference problem",
          "D3 and EU Blue Card family has no 2-year wait",
        ],
        blockers: ["Salary below €1,666.17/month", "Contract under 6 months", "No degree and under 5 years experience"],
        documents: ["Contract 6+ months showing monthly salary", "Degree or experience proof", "Regulated-profession proof if your job needs it"],
        waitNote: "National visa fee €110. AIMA delays are real; do not promise timelines.",
        official: { title: "AIMA highly qualified art. 90", url: "https://aima.gov.pt/en/trabalhar/autorizacao-de-residencia-para-atividade-altamente-qualificada-art-90-o" },
      },
      {
        name: "Portugal Tech Visa + D8 Remote Work",
        whoFits: "Tech workers with a certified employer, or remote workers paid from outside Portugal.",
        requirements: [
          "Tech Visa: IAPMEI-certified employer only, salary €1,388.48/month in 2027, contract 12+ months",
          "D8 remote: foreign income at least €3,880/month average over last 3 months, +€485 spouse, +€291 per child",
          "D8 spouse generally waits 2 years for family reunification",
          "D2 entrepreneur is info-only here, never scored; job-seeker visa is suspended",
        ],
        blockers: ["Employer not Tech-Visa certified", "Remote income below €3,880/month or from Portugal", "Paying anyone for a job-seeker visa — it is suspended"],
        documents: ["Certified employer term of responsibility, or foreign employer/client declaration", "Last 3 months income proof for D8", "Tax residence document for D8"],
        waitNote: "Scam warning: never pay for a job offer or a job-seeker visa. It is suspended and cannot be applied for today.",
        official: { title: "AIMA remote work", url: "https://aima.gov.pt/en/trabalhar/autorizacao-de-residencia-para-o-exercicio-de-atividade-profissional-prestada-de-forma-remota-com-visto-de-residencia-para-o-exe" },
      },
    ],
    lowersScore: [
      "No Portugal job offer and no foreign remote income — Portugal needs an offer and salary, or remote income of €3,880/month",
      "Salary below €970/month for D1, or below €1,666.17/month for D3",
      "D3 salary €1,666.17–€2,156 is amber and needs a consulate check; AIMA €2,157 is stale 2023 data",
      "Job-seeker visa is suspended — cannot apply today",
      "Spouse wait 2 years on D1/D8; citizenship 10 years for Pakistan/India",
      "Scam warning: never pay for a job offer or job-seeker visa",
    ],
    improve: [
      "Get a Portuguese offer at €970/month or more for D1, higher for D3",
      "Ask the consulate to confirm the current D3 average-salary figure if you are in the amber band",
      "Raise foreign remote income to €3,880/month for D8",
      "Start Portuguese early: PR after 5 years needs basic Portuguese A2",
    ],
    faqs: [
      { q: "Can I apply for Portugal job-seeker visa?", a: "No. The job-seeker visa is suspended. The new skilled job-seeker visa cannot be applied for until the government ordinance is published. Anyone selling it today is selling something that does not exist right now. You need a Portuguese job offer for D1/D3, or foreign remote income for D8." },
      { q: "What salary do I need for Portugal in 2027?", a: "D1 work: at least €970/month. D3 highly qualified: €1,666.17/month (3x IAS) is amber and needs a consulate check; €2,157/month is the clear band but that AIMA reference uses stale 2023 data. Tech Visa certified employer: €1,388.48/month. D8 remote: €3,880/month average over the last 3 months, plus €485 spouse and €291 per child." },
      { q: "Can my spouse join me in Portugal?", a: "On D1 and D8, spouse generally waits 2 years before family reunification (15 months if you lived together at least 18 months before you entered Portugal). On D3 and EU Blue Card, family has no wait. Housing and means without social support are required." },
      { q: "Is there permanent residence and citizenship?", a: "Permanent residence after 5 years plus basic Portuguese at A2 level, means, housing, and tax/Social Security regular. Citizenship is 10 years for Pakistan and India since May 2026; old guides saying 5 years to a passport are out of date. No promise." },
      { q: "What are the fees?", a: "National residence visa fee is €110 on the MNE fees page. AIMA permit fees change and exact 2026 amounts must be checked on the AIMA fee table. D2 entrepreneur route is info-only here. Scam warning: never pay large sums for a job offer, D2 company package, or job-seeker visa." },
    ],
  },
];

export function getCountryPage(slug: string): CountryPageData {
  const page = COUNTRY_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown country page: ${slug}`);
  return page;
}
