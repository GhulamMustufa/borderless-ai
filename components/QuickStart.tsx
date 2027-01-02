"use client";
import Link from "next/link";
import { useState } from "react";
import { quickBestCountries, type QuickAnswers } from "@/lib/quick-start";
import { QUICK_START_HANDOFF_KEY, serializeQuickStartHandoff } from "@/lib/form-draft";
import type { Education } from "@/lib/types";
const btn="min-h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-left text-sm font-semibold text-slate-900 dark:text-white hover:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
export default function QuickStart(){
 const [step,setStep]=useState(0);const [a,setA]=useState<Partial<QuickAnswers>>({});
 const done=step===3&&a.education!==undefined&&a.years!==undefined&&a.hasJobOffer!==undefined;
 const cards=done?quickBestCountries(a as QuickAnswers):[];
 const pick=(patch:Partial<QuickAnswers>)=>{setA(v=>({...v,...patch}));setStep(s=>s+1)};
 return <div id="quick-start" className="mt-8 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-4 shadow-sm sm:p-5">
  <p className="text-base font-bold text-slate-900 dark:text-white">Find my best country — Free</p>
  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">3 quick questions. No account. Rough guide only — not your full score.</p>
  {step<3&&<><p className="mt-4 text-[13px] font-semibold text-indigo-700 dark:text-indigo-300" aria-live="polite">Question {step+1} of 3</p>
  <div className="mt-2 h-2 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{width:`${(step+1)*33.33}%`}}/></div></>}
  {step===0&&<fieldset className="mt-4"><legend className="font-semibold">What is your degree?</legend><div className="mt-3 grid grid-cols-2 gap-2">
   {([["high_school","No degree"],["bachelor","Bachelor"],["master","Master"],["phd","PhD"]] as [Education,string][]).map(([v,l])=><button key={v} className={btn} onClick={()=>pick({education:v})}>{l}</button>)}</div></fieldset>}
  {step===1&&<fieldset className="mt-4"><legend className="font-semibold">How many years of work?</legend><div className="mt-3 grid grid-cols-3 gap-2">
   {[[1,"0–1"],[3,"2–4"],[6,"5+"]].map(([v,l])=><button key={l} className={btn+" text-center"} onClick={()=>pick({years:Number(v)})}>{l}</button>)}</div></fieldset>}
  {step===2&&<fieldset className="mt-4"><legend className="font-semibold">Do you have a job offer abroad?</legend><div className="mt-3 grid grid-cols-2 gap-2">
   <button className={btn} onClick={()=>pick({hasJobOffer:true})}>Yes</button><button className={btn} onClick={()=>pick({hasJobOffer:false})}>No</button></div></fieldset>}
  {step>0&&step<3&&<button className="mt-3 min-h-11 px-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300" onClick={()=>setStep(s=>s-1)}>← Back</button>}
  {done&&<div className="mt-4"><h2 className="font-bold">Your best 3 countries</h2><p className="text-[13px] text-slate-500">Rough guide only — not your full score. Full check asks age + English.</p>
   <div className="mt-3 grid gap-3">{cards.map(c=><article key={c.region} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
    <p className="font-bold">{c.flag} {c.country} — {c.verdict}</p><p className="mt-1 text-sm">Why: {c.why}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Blocker: {c.blockerShort}</p>
    <Link className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" href={`/form?region=${c.region}`} onClick={()=>{try{sessionStorage.setItem(QUICK_START_HANDOFF_KEY,serializeQuickStartHandoff({education:a.education!,years:a.years!,hasJobOffer:a.hasJobOffer!}))}catch{}}}>Check {c.country} fully →</Link>
   </article>)}</div>
   <div className="mt-3 flex flex-wrap gap-3"><button className="min-h-11 text-sm font-semibold text-indigo-700 dark:text-indigo-300" onClick={()=>{setStep(0);setA({})}}>Start again</button>
   <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-indigo-700 dark:text-indigo-300" href="/explore">See all 16 countries</Link></div></div>}
 </div>;
}
