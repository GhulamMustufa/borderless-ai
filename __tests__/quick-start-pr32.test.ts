import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { quickBestCountries } from "@/lib/quick-start";
const read=(p:string)=>readFileSync(p,"utf8");
describe("PR32 quick start",()=>{
 it("3 answers give best 3",()=>{const c=quickBestCountries({education:"master",years:5,hasJobOffer:false});expect(c).toHaveLength(3);expect(c[0].country).toBeTruthy();expect(c.every(x=>x.why&&x.blockerShort)).toBe(true)});
 it("no degree still honest 3",()=>{expect(quickBestCountries({education:"high_school",years:0,hasJobOffer:true})).toHaveLength(3)});
 it("home one main button + 3 questions",()=>{const s=read("app/page.tsx")+read("components/QuickStart.tsx");expect(s).toContain("Find my best country");expect(s).toContain("What is your degree?");expect(s).toContain("How many years of work?");expect(s).toContain("job offer abroad");expect(s).toContain("min-h-11")});
});
