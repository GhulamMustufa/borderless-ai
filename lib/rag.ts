import type { TargetRegion } from "./types";

export type RagSource = {
  id: string;
  region: TargetRegion;
  title: string;
  url: string;
  summary: string;
  criteria: string;
};

const SOURCES: RagSource[] = [
  {
    id: "ircc-ee",
    region: "canada",
    title: "IRCC Express Entry",
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html",
    summary: "Official federal pathway for skilled immigration with ranking-based invitations.",
    criteria: `- CRS score typically needs 470+ for general draws (varies each round)
- Minimum CLB 7 (IELTS 6.0 each band) for TEER 0/1/2/3 occupations
- At least 1 year of skilled work experience in the past 10 years required
- Foreign degrees require ECA (WES or equivalent credential assessment)
- Settlement funds: ~CAD $13,757 single applicant / $17,127 with one dependent`,
  },
  {
    id: "ircc-study",
    region: "canada",
    title: "IRCC Study Permit",
    url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit.html",
    summary: "Study permit requirements, funds proof, and compliance obligations.",
    criteria: `- Letter of Acceptance from a Designated Learning Institution (DLI) required
- Proof of funds: tuition fees + CAD $10,000/yr living expenses (CAD $11,000 in Quebec)
- No federal IELTS minimum for permit (set by institution; typically 6.0–6.5 overall)
- Intent to leave Canada after studies must be demonstrated
- Student Direct Stream (SDS): faster processing for eligible countries with stricter criteria`,
  },
  {
    id: "govuk-swv",
    region: "uk",
    title: "GOV.UK Skilled Worker Visa",
    url: "https://www.gov.uk/skilled-worker-visa",
    summary: "Points-based work route requiring sponsorship, salary thresholds, and English proof.",
    criteria: `- Job offer from a UK Home Office–licensed sponsor (Certificate of Sponsorship) required
- Salary floor: £26,200/yr general minimum (or role-specific going rate if higher)
- English B1 minimum (IELTS 4.0 each band) required
- Mandatory 50 points: sponsored job (20 pts) + salary (20 pts) + English (10 pts)
- NHS Immigration Health Surcharge: £1,035/yr (paid upfront for full visa term)`,
  },
  {
    id: "govuk-student",
    region: "uk",
    title: "GOV.UK Student Visa",
    url: "https://www.gov.uk/student-visa",
    summary: "Student visa requirements including CAS, funds, and language conditions.",
    criteria: `- Confirmation of Acceptance for Studies (CAS) from a UKVI-licensed institution required
- Funds: full tuition + £1,334/month (London) or £1,023/month (outside London) for up to 9 months
- English B2 minimum (IELTS 5.5 each band) typically required by institutions
- Graduate Route: 2 years post-study work rights (3 years for PhD) after degree completion
- Parental consent required if under 18`,
  },
  {
    id: "homeaffairs-au",
    region: "australia-new-zealand",
    title: "Australian Department of Home Affairs Visa Finder",
    url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-finder",
    summary: "Official listing and requirements for Australian migration pathways.",
    criteria: `- 65 points minimum to lodge Skilled Independent (subclass 189); competitive invitations need 80+
- Age 25–32 scores highest (30 pts); zero points at 45+
- English: Competent (IELTS 6.0) = 0 bonus; Proficient (IELTS 7.0) = +10 pts; Superior (IELTS 8.0) = +20 pts
- Occupation must appear on MLTSSL or relevant skilled occupation list
- Skills assessment from relevant authority required (e.g., Engineers Australia, VETASSESS, AHPRA)`,
  },
  {
    id: "immigration-nz",
    region: "new-zealand",
    title: "Immigration New Zealand",
    url: "https://www.immigration.govt.nz/new-zealand-visas",
    summary: "Visa categories and criteria for work, study, and residence.",
    criteria: `- Skilled Migrant Category: 6 skilled resident points needed (qualification, NZ registration, or income, plus 1–3 top-up for skilled work in NZ)
- Overseas degree points: Bachelor's 4, Master's 5, PhD 6; overseas experience gives no SMC points
- Skilled job offer with an INZ-accredited employer required, paid at least NZD $35.00/hour from 9 March 2026 (ANZSCO levels 1–3)
- English: IELTS overall 6.5+ (or TOEFL iBT 79+) for skilled residence; age 55 or younger
- Green List Tier 1: Straight to Residence with a Tier 1 job offer — check the exact occupation on the official Green List`,
  },
  {
    id: "dete-ireland",
    region: "ireland",
    title: "DETE Ireland Employment Permits",
    url: "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/critical-skills-employment-permit/critical-skills-employment-permits.html",
    summary: "Official Critical Skills and General Employment Permit rules for Ireland.",
    criteria: `- Both routes need an Irish job offer first; no offer = no permit
- Critical Skills 2026 (from 1 Mar 2026): EUR 40,904/yr listed job + relevant degree, EUR 36,848 recent graduate, over EUR 68,911 any non-ineligible job; contract 2+ years, no advert test
- General 2026: EUR 36,605/yr, EUR 34,009 Irish recent graduate, EUR 32,691 named care/agri roles only; 28-day advert test in most cases
- Employer 50:50 rule; fee EUR 1,000, employer cannot charge or deduct it
- Stamp 4 after 21 months Critical Skills / 57 months General; spouse Stamp 1G can work; not Schengen/EU free movement; no government English test`,
  },
  {
    id: "mv-sweden",
    region: "sweden",
    title: "Migrationsverket Sweden Work Permits",
    url: "https://www.migrationsverket.se/en/word-explanations/salary-requirements-for-a-work-permit.html",
    summary: "Official Sweden work permit and EU Blue Card rules.",
    criteria: `- Both routes need a Swedish job offer and signed agreement first; no offer = no permit
- Work permit 2026: salary at least SEK 34,470/month (90% of median from 16 Jun 2026); exempt occupations/groups SEK 28,725 (75%) — never guess exemption
- Salary must also match collective-agreement / common-practice level; employer arranges health, life, injury and pension insurance; union gets chance to comment
- EU Blue Card: SEK 53,625/month, contract 6+ months, degree or 5 years relevant experience, vacancy advertised 10+ days, permit up to 4 years
- Fees: work permit SEK 2,200; EU Blue Card SEK 2,000 (separate official fees pages)
- Permanent residence: 4 years work in 7 years; Blue Card 3 continuous years. Citizenship 8 years from 6 Jun 2026. Spouse can work`,
  },
  {
    id: "germany-makeit",
    region: "germany-nordics",
    title: "Make it in Germany",
    url: "https://www.make-it-in-germany.com/en/visa-residence",
    summary: "German visa and residence pathways for qualified professionals.",
    criteria: `- Skilled worker visa: recognized German or equivalent foreign qualification required
- Job offer with salary meeting industry standards required; employer must register with BA
- German language (A1 for family reunification; B1–B2 for most skilled worker jobs)
- Skilled Immigration Act (2023): vocational workers and IT specialists with experience may qualify
- PR (Niederlassungserlaubnis): typically 4 years; 2 years with Blue Card + German B1`,
  },
  {
    id: "eu-blue-card",
    region: "germany-nordics",
    title: "EU Blue Card Network",
    url: "https://www.apply.eu/",
    summary: "Pan-EU information on Blue Card requirements and national variations.",
    criteria: `- University degree of at least 3 years required (IT professionals may qualify without degree)
- Job offer with min salary: Germany €48,300/yr general (€37,440 for shortage occupations in 2024)
- Contract must be at least 6 months with a licensed employer in the issuing EU state
- Shortage occupations (STEM, doctors, nurses): lower salary threshold applies
- EU mobility: after 18 months, holder can move to another EU member state`,
  },
  {
    id: "ind-netherlands",
    region: "netherlands",
    title: "IND Netherlands — Highly Skilled Migrant & Orientation Year",
    url: "https://ind.nl/en/required-amounts-income-requirements",
    summary: "Official IND salary amounts and work residence permits for the Netherlands.",
    criteria: `- Highly Skilled Migrant 2027 salary (IND, checked 2 January 2027): EUR 6,168/month age 30+, EUR 4,523 under 30, EUR 3,241 reduced criterion (gross, excluding holiday allowance)
- Employer must be an IND recognised sponsor; no degree or language test for this route
- Orientation Year: qualifying Dutch or foreign top-200 master's/PhD within 3 years; foreign route needs IELTS 6.0 or English/Dutch-taught programme
- Amounts change every 1 January — check IND for the current year`,
  },
  {
    id: "euro-immigration-portal",
    region: "southern-europe",
    title: "EU Immigration Portal",
    url: "https://immigration-portal.ec.europa.eu/index_en",
    summary: "Official EU country-by-country migration information and process links.",
    criteria: `- Italy Decreto Flussi quota: annual work permit (very competitive; quota fills within minutes of opening)
- Greece Golden Visa: €250,000 property investment minimum; 5-year renewable; PR pathway
- Most Southern EU work visas require job offer + recognized qualifications + local language B1+`,
  },
  {
    id: "uae-official",
    region: "uae",
    title: "UAE u.ae / ICP / GDRFA Work Residence",
    url: "https://icp.gov.ae/en/green-residency",
    summary: "Official UAE standard, Green and Golden skilled rules. No PR.",
    criteria: `- Job-first, NO PR: Standard 2 years employer applies, no official salary/degree/English rule found
- Green skilled 5 years: UAE contract + MoHRE level 1-3 + bachelor's + AED 15,000/month (ICP+GDRFA verified)
- Golden skilled 10 years: contract + level 1-2 + bachelor's + AED 30,000/month (MOFA+ADDED official; check ICP/GDRFA for your emirate)
- Family sponsor AED 4,000/month or AED 3,000 + accommodation. Dubai GDRFA, other emirates ICP, free zones differ
- Never pay an agent for a visa; signed offer first, employer applies`,
  },
  {
    id: "uge-spain",
    region: "spain",
    title: "Spain UGE Blue Card & Teleworker",
    url: "https://inclusion.gob.es/web/unidadgrandesempresas/autorizaciones-y-requisitos",
    summary: "Official Spain EU Blue Card and teleworker rules.",
    criteria: `- EU Blue Card 2026: Spanish offer 6+ months, salary EUR 41,356.36/year, reduced EUR 33,085.09 recent graduate/hard-to-fill only
- Teleworker 2026: foreign remote income EUR 2,442/month + family adds, 3+ months, degree or 3 years
- PAC national info-only: exact salary UNKNOWN official, never quote
- PR possible after 5 years; citizenship 10 years Pakistan/India + Spanish A2`,
  },
  {
    id: "travel-state-us-visa",
    region: "usa",
    title: "U.S. Department of State Visa Information",
    url: "https://travel.state.gov/content/travel/en/us-visas.html",
    summary: "Official visa categories and process information for U.S. entries.",
    criteria: `- H-1B specialty occupation: bachelor's degree minimum + US employer sponsorship required
- H-1B cap: 65,000 regular + 20,000 US master's cap exemption; lottery if oversubscribed
- F-1 student: SEVIS fee + Form I-20 from US institution; typically IELTS 6.0–6.5 min
- B-1/B-2 visitor: no set financial floor but bank statements reviewed; refusal rate high for Pakistan
- Pakistani passport: no visa-on-arrival; all categories require embassy interview in Islamabad/Karachi`,
  },
  {
    id: "uscis-working-us",
    region: "usa",
    title: "USCIS Working in the U.S.",
    url: "https://www.uscis.gov/working-in-the-united-states",
    summary: "Employer-based U.S. work options and petition pathways.",
    criteria: `- H-1B: employer files LCA + I-129 petition; 6-year maximum (extendable if green card pending)
- EB-1A extraordinary ability: no job offer required; very high evidence threshold (publications, awards)
- EB-2/EB-3 PERM: labor market test required; employer-sponsored; Pakistan EB backlog is 5–10+ years
- O-1 extraordinary ability: arts, science, business top talents; no annual cap
- TN visa (NAFTA): only available to Canadian and Mexican nationals, not Pakistani nationals`,
  },
  {
    id: "mom-singapore",
    region: "singapore",
    title: "Singapore Ministry of Manpower Work Passes",
    url: "https://www.mom.gov.sg/passes-and-permits",
    summary: "Official permit and eligibility framework for employment in Singapore.",
    criteria: `- Employment Pass: Singapore offer, salary floor by age/sector (from 1 Jan 2027 S$6,000-11,500/month, finance S$6,600-12,700), then COMPASS 40 points; known person points only, employer runs MOM SAT, exempt >=S$22,500
- S Pass: salary floor from 1 Jan 2027 S$3,600-5,100 (finance S$4,000-5,650); employer quota + S$650/month levy info only
- No English test for EP. Employer advertises 14 days (FCF) before EP/S Pass. Fees EP S$105 + S$225
- Family Dependant's Pass at holder salary >=S$6,000/month. PR discretionary, never promised. Tech.Pass closes 27 Jan 2027 23:59 info-only; ONE Pass info-only`,
  },
  {
    id: "imi-malaysia",
    region: "malaysia",
    title: "Malaysia Immigration Department",
    url: "https://www.imi.gov.my/",
    summary: "Official source for visas, passes, and immigration procedures in Malaysia.",
    criteria: `- Employment Pass from 1 Jun 2026 basic salary only: Cat I RM20,000+/month, Cat II RM10,000-19,999, Cat III RM5,000-9,999 (manufacturing RM7,000-9,999); allowances/bonus do not count; Malaysian employer applies; succession plan Cat II/III from 1 Jan 2027
- DE Rantau from 1 Dec 2026: tech USD36,000/year, non-tech USD60,000/year, foreign employer/clients only, contract 3+ months, max 48 months, spouse cannot work, no PR pathway
- RP-T conditional: 3y EP + RM15,000 basic + 5y experience + qualification + 2y tax, panel decides, 10-year pass not PR, spouse can work
- MM2H info-only: Silver USD150,000 deposit + buy home RM600,000+, cannot work; only Platinum may work. No automatic PR from any pass. No government language test found`,
  },
  {
    id: "isa-japan",
    region: "japan",
    title: "Immigration Services Agency of Japan",
    url: "https://www.moj.go.jp/isa/",
    summary: "Official Japanese immigration pathways and procedural requirements.",
    criteria: `- Engineer/Specialist: Japanese offer + related degree or 10y related (international 3y; graduate translator/teacher waived); no fixed yen minimum, equal pay
- HSP (i)(b): 70 points pass, 80 band, salary floor JPY 3,000,000/year; JLPT N2 +10, N1 +15; listed university yes only +10
- J-Find/J-Skip info-only, never scored. PR 10y normal, 70->3y, 80->1y discretionary; tighten 1 Apr 2027
- COE filed by employer in Japan, no ISA fee, 1-3 months standard; fees from 1 Oct 2026, PR JPY 200,000`,
  },
  {
    id: "hikorea",
    region: "south-korea",
    title: "HiKorea Immigration Portal",
    url: "https://www.hikorea.go.kr/",
    summary: "Korean immigration portal for visas and status management.",
    criteria: `- E-7: Korean employer offer + job on E-7 list + degree/experience rule (related master, related bachelor+1y, or 5y related) + 2026 pay floor E-7-1 KRW 31,120,000/year, E-7-2/E-7-3 KRW 25,890,000/year; floors expire 31 Dec 2026, review Jan 2027; some jobs have their own pay rule
- F-2-7 points residence step-up inside Korea only: 80 common points (age/education/TOPIK/income), before bonus up to +40, category gate applies
- E-7-4/F-2-R/D-10/E-9 info-only, never scored. Pakistan EPS real, India not on EPS list
- Spouse cannot work on F-3 alone. F-5 PR about KRW 105M/year income + Korean test, no promise. Fees USD 60 visa, KRW 100,000 change of status`,
  },
  {
    id: "aima-portugal",
    region: "portugal",
    title: "AIMA Portugal Work and Remote Residence",
    url: "https://aima.gov.pt/en/trabalhar",
    summary: "Official Portugal D1, D3, Tech Visa and D8 rules. Job-seeker suspended.",
    criteria: `- D1 work: Portuguese offer, salary at least EUR 970/month in 2027
- D3 highly qualified: offer 6+ months, degree or 5y experience, EUR 1,666.17/month (3x IAS) amber needs consulate check, EUR 2,157 AIMA reference is stale 2023 data
- Tech Visa certified employer only: EUR 1,388.48/month, 12+ month contract
- D8 remote: foreign income EUR 3,880/month average last 3 months plus family
- Job-seeker visa suspended, cannot apply today. Spouse waits 2 years on D1/D8, D3/Blue Card no wait
- PR 5 years + Portuguese A2; citizenship 10 years Pakistan/India since May 2026`,
  },
  {
    id: "iata-travel-centre",
    region: "easy-entry",
    title: "IATA Travel Centre",
    url: "https://www.iatatravelcentre.com/",
    summary: "Officially maintained travel entry requirement lookup by passport and destination.",
    criteria: `- Pakistani passport: Henley Index rank ~97; visa-on-arrival to ~33 countries as of 2024
- Easy-access destinations: Cambodia, Maldives, Nepal, Sri Lanka, Tanzania, Zambia, Rwanda
- Visa-on-arrival typically requires: return ticket, accommodation proof, ~$50–100 fee
- Most allow 30-day stay; extension possible in some countries
- Study/work pathways exist in some easy-entry countries (Cambodia, Rwanda) but are limited`,
  },
];

export function retrieveSources(
  region: TargetRegion,
  goal: string,
  limit = 3,
): RagSource[] {
  const regionDocs = SOURCES.filter((s) => s.region === region);
  const ranked = regionDocs
    .map((doc) => {
      const g = goal.toLowerCase();
      const bonus =
        (g.includes("work") && /work|labor|employment|permit/i.test(doc.summary + doc.title)) ||
        (g.includes("study") && /study|student/i.test(doc.summary + doc.title)) ||
        (g.includes("pr") && /residence|immigration|pathway/i.test(doc.summary + doc.title))
          ? 1
          : 0;
      return { doc, score: bonus };
    })
    .sort((a, b) => b.score - a.score)
    .map((r) => r.doc);
  return ranked.slice(0, limit);
}
