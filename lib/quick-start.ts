import { compareCountries, type CompareCard } from "./compare";
import type { Education, VisaProfile } from "./types";
export type QuickAnswers={education:Education;years:number;hasJobOffer:boolean};
export type QuickCard=CompareCard&{why:string;blockerShort:string;verdict:string};
const short=(s:string|null)=>{if(!s)return"No big blocker in quick check.";const t=s.split(". ")[0];return t.length>95?t.slice(0,92)+"…":t};
export function quickBestCountries(a:QuickAnswers):QuickCard[]{
 const profile:VisaProfile={nationality:"",targetRegion:"canada",age:30,education:a.education,yearsExperience:a.years,fieldOfWork:"Skilled worker",englishTest:"none",testScore:null,savingsUsd:0,goal:"work",hasJobOffer:a.hasJobOffer};
 return compareCountries(profile).slice(0,3).map(c=>({...c,
  why:a.hasJobOffer?"Your degree, work and job offer can help here.":a.education==="high_school"?"Work experience can help here. Degree routes may be hard.":"Your degree and work years fit this route best.",
  blockerShort:short(c.blocker),
  verdict:c.basicFit==null?"Needs offer details":c.basicFit>=70?"Good chance":c.basicFit>=45?"Possible":"Hard now"}));
}
