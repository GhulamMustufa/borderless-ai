import { describe, expect, it } from "vitest";
import { deriveMalaysia } from "@/lib/malaysia";
import { compareCountries } from "@/lib/compare";
import { getPathwaysForRegion } from "@/lib/domain";
import { evaluateDomainRequirements } from "@/lib/evaluator";
import { normalizeProfile } from "@/lib/profile";
import { CERTIFIED_TARGET_REGIONS, EXPLORE_TO_FORM_REGION_MAP, REGIONS } from "@/lib/regions";
import { resolveRegionCountries, detectUnsupportedCountryFromQuery, detectCountriesFromQuery } from "@/lib/countries";
import { getSeedableCountry } from "@/lib/evidence-seed-registry";
import { COUNTRY_PAGES } from "@/lib/country-pages";
import type { VisaProfile } from "@/lib/types";
const base: VisaProfile = {
  nationality: "Pakistan", targetRegion: "malaysia", age: 31, education: "master",
  yearsExperience: 5, fieldOfWork: "Software & IT", englishTest: "none",
  testScore: null, savingsUsd: 0, goal: "work", hasJobOffer: true,
  mySalaryRmMonthly: 10000, myManufacturing: "no", myQualification: "degree",
  myRemoteIncomeUsdYearly: 36000, myRemoteTech: "tech", myForeignEmployer: "yes",
  myRemoteContract3Months: "yes", myEpYears: 3, myTax2Years: "yes",
} as VisaProfile;
describe("Malaysia EP bands from 1 Jun 2026 exact", () => {
  it("edges 4999/5000/9999/10000/19999/20000 categories", () => {
    const f=(s:number)=>deriveMalaysia({...base,mySalaryRmMonthly:s});
    expect(f(4999).myEpSalaryOk).toBe(false); expect(f(4999).myEpGapRm).toBe(1); expect(f(4999).myEpCategory).toBeNull();
    expect(f(5000).myEpCategory).toBe("III"); expect(f(9999).myEpCategory).toBe("III");
    expect(f(10000).myEpCategory).toBe("II"); expect(f(19999).myEpCategory).toBe("II");
    expect(f(20000).myEpCategory).toBe("I"); expect(f(20000).myEpSalaryOk).toBe(true);
  });
  it("manufacturing 6999 blocked gap1, 7000 III; unknown 5000-6999 needs sector check not pass", () => {
    const m=(s:number)=>deriveMalaysia({...base,mySalaryRmMonthly:s,myManufacturing:"yes"});
    expect(m(6999).myEpSalaryOk).toBe(false); expect(m(6999).myEpGapRm).toBe(1);
    expect(m(7000).myEpCategory).toBe("III"); expect(m(7000).myEpSalaryOk).toBe(true);
    const u=deriveMalaysia({...base,mySalaryRmMonthly:6000,myManufacturing:"unknown"});
    expect(u.myEpNeedsSectorCheck).toBe(true); expect(u.myEpSalaryOk).toBe(false);
    expect(deriveMalaysia({...base,mySalaryRmMonthly:7000,myManufacturing:"unknown"}).myEpSalaryOk).toBe(true);
  });
  it("offer required, salary unknown, qualification/experience gaps", () => {
    expect(deriveMalaysia({...base,hasJobOffer:false}).myEpOk).toBe(false);
    expect(deriveMalaysia({...base,mySalaryRmMonthly:null}).mySalaryKnown).toBe(false);
    expect(deriveMalaysia({...base,yearsExperience:2}).myQualExpOk).toBe(false);
    expect(deriveMalaysia({...base,yearsExperience:2}).myQualExpGapYears).toBe(1);
    expect(deriveMalaysia({...base,myQualification:"diploma",yearsExperience:5}).myQualExpOk).toBe(true);
    expect(deriveMalaysia({...base,myQualification:"certificate",yearsExperience:6}).myQualExpGapYears).toBe(1);
    expect(deriveMalaysia({...base,myQualification:"none",yearsExperience:20}).myQualExpOk).toBe(false);
  });
});
describe("Malaysia DE Rantau from 1 Dec 2026", () => {
  it("tech 35999/36000, non-tech 59999/60000, unknown uses 60k with conditional note", () => {
    const f=(inc:number,t:string)=>deriveMalaysia({...base,myRemoteIncomeUsdYearly:inc,myRemoteTech:t as never});
    expect(f(35999,"tech").myRemoteIncomeOk).toBe(false); expect(f(35999,"tech").myRemoteGapUsd).toBe(1);
    expect(f(36000,"tech").myDeRantauOk).toBe(true);
    expect(f(59999,"non_tech").myRemoteIncomeOk).toBe(false); expect(f(60000,"non_tech").myDeRantauOk).toBe(true);
    const u=f(40000,"unknown"); expect(u.myRemoteIncomeOk).toBe(false); expect(u.myRemoteTechConditional).toBe(true);
    expect(f(60000,"unknown").myRemoteIncomeOk).toBe(true);
  });
  it("foreign employer + contract 3 months required", () => {
    expect(deriveMalaysia({...base,myForeignEmployer:"no"}).myDeRantauOk).toBe(false);
    expect(deriveMalaysia({...base,myForeignEmployer:"unknown"}).myDeRantauOk).toBe(false);
    expect(deriveMalaysia({...base,myRemoteContract3Months:"no"}).myDeRantauOk).toBe(false);
  });
});
describe("Malaysia RP-T conditional only, never PR", () => {
  it("minimums edges; panel always conditional", () => {
    const ok=deriveMalaysia({...base,mySalaryRmMonthly:15000});
    expect(ok.myRptMinimumsOk).toBe(true); expect(ok.myRptPanelChecked).toBe(false);
    expect(deriveMalaysia({...base,mySalaryRmMonthly:14999}).myRptMinimumsOk).toBe(false);
    expect(deriveMalaysia({...base,mySalaryRmMonthly:15000,myEpYears:2}).myRptMinimumsOk).toBe(false);
    expect(deriveMalaysia({...base,mySalaryRmMonthly:15000,myTax2Years:"unknown"}).myRptMinimumsOk).toBe(false);
    expect(ok.myWording.toLowerCase()).toContain("no automatic pr");
    expect(ok.myWording.toLowerCase()).toContain("not permanent residence");
  });
  it("pathways EP/DE/RP-T conditional, no english/savings, MM2H not scored", () => {
    const ps=getPathwaysForRegion("malaysia");
    expect(ps.map(p=>p.id)).toEqual(["my-employment-pass","my-de-rantau","my-residence-pass-talent"]);
    for(const p of ps){
      const r=evaluateDomainRequirements(p,normalizeProfile({...base,mySalaryRmMonthly:15000}),[]);
      expect(r.deterministicScore).toBeLessThan(100);
      expect(JSON.stringify(p.requirements)).not.toMatch(/english|ielts|savings/i);
    }
    expect(JSON.stringify(ps).toLowerCase()).not.toContain("mm2h");
  });
});
describe("Malaysia wiring 14 live honest", () => {
  it("14 live, 8 coming, 22 regions, legacy sg-my maps to Malaysia", () => {
    expect(CERTIFIED_TARGET_REGIONS.size).toBe(14);
    expect(CERTIFIED_TARGET_REGIONS.has("malaysia" as never)).toBe(true);
    expect(REGIONS).toHaveLength(22);
    const live=REGIONS.filter(r=>{const m=EXPLORE_TO_FORM_REGION_MAP[r.id];return m&&CERTIFIED_TARGET_REGIONS.has(m.targetRegion);});
    expect(live).toHaveLength(14); expect(REGIONS.length-live.length).toBe(8);
    expect(resolveRegionCountries("malaysia")).toEqual(["Malaysia"]);
    expect(EXPLORE_TO_FORM_REGION_MAP["sg-my"].targetRegion).toBe("malaysia");
    expect(detectUnsupportedCountryFromQuery("What are visa requirements to work in Malaysia?")).toEqual([]);
    expect(detectCountriesFromQuery("What are visa requirements to work in Malaysia?")).toEqual(["Malaysia"]);
    expect(detectCountriesFromQuery("I live in Malaysia but want a work visa for Singapore.")).toEqual(["Singapore"]);
  });
  it("country page honesty FAQ5", () => {
    const p=COUNTRY_PAGES.find(x=>x.slug==="malaysia-work-visa-eligibility-checker");
    expect(p?.regionParam).toBe("malaysia"); expect(p?.faqs).toHaveLength(5); expect(COUNTRY_PAGES).toHaveLength(14);
    const t=JSON.stringify(p).toLowerCase();
    for(const s of ["rm20,000","rm10,000","rm19,999","rm5,000","rm9,999","rm7,000","1 june 2026","basic salary","usd36,000","usd60,000","1 december 2026","foreign employer","3 months","rm15,000","residence pass-talent","not permanent residence","no automatic pr","mm2h","silver","only platinum","spouse cannot work","no government language test","succession","1 january 2027","rm2,160","rm1,080","scam"]) expect(t).toContain(s);
  });
  it("compare unknown null needs info, current scored", () => {
    const cards=compareCountries({...base,targetRegion:"canada"});
    expect(cards).toHaveLength(14);
    const my=cards.find(c=>c.country==="Malaysia")!;
    expect(my.basicFit).toBeNull(); expect(my.needsInfo).toMatch(/Malaysia.*needs|needs.*Malaysia/i);
    expect(my.needsInfo).toMatch(/no automatic pr/i);
    const scored=cards.filter(c=>c.basicFit!=null);
    expect(my.rank).toBeGreaterThan(Math.max(...scored.map(c=>c.rank)));
    const cur=compareCountries(base).find(c=>c.country==="Malaysia");
    expect(cur?.isCurrent).toBe(true); expect(cur?.needsInfo).toBeUndefined(); expect(cur?.basicFit).not.toBeNull();
    const blank=compareCountries({...base,hasJobOffer:false,mySalaryRmMonthly:null,myRemoteIncomeUsdYearly:null}).find(c=>c.country==="Malaysia");
    expect(blank?.basicFit).toBeNull();
  });
  it("registry 7 official rows fails closed until seeded", () => {
    const my=getSeedableCountry("malaysia");
    expect(my?.reviewedBy).toBe("Ghulam Mustafa"); expect(my!.evidence).toHaveLength(7);
    for(const row of my!.evidence) expect(row.source_url).toMatch(/esd\.imi\.gov\.my|mida\.gov\.my|mdec\.my|talentcorp\.com\.my|motac\.gov\.my/);
    expect(new Set(my!.evidence.map(r=>r.source_id)).size).toBe(7);
  });
});
