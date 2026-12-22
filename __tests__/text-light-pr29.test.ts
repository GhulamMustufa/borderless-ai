import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const read=(p:string)=>readFileSync(p,"utf8");
describe("text-light PR29",()=>{
 it("home short steps and pricing strip",()=>{const s=read("app/page.tsx");expect(s).toContain("Answer");expect(s).toContain("See score");expect(s).toContain("Follow plan");expect(s).not.toContain("Netherlands, New Zealand, Ireland, Sweden, UAE, Spain, Japan");expect(s).toContain("Guest 3 checks/day")});
 it("result details collapsed, score first kept",()=>{const s=read("app/results/page.tsx");expect(s).toContain("Do this first");expect(s).toContain("More detail");expect(s).toContain("<details")});
 it("route card collapsed details, sources kept",()=>{const s=read("components/PathwayCard.tsx");expect(s).toContain("See route detail");expect(s).toContain("Official government links");expect(s).toContain("<details")});
 it("country summary cards and route details, SEO kept",()=>{const s=read("components/CountryPage.tsx");expect(s).toContain("At a glance");expect(s).toContain("See requirements");expect(s).toContain("page.faqs");expect(s).toContain("Official source")});
 it("compare and explore compact labels",()=>{expect(read("components/CompareCountries.tsx")).toContain("Blocker:");expect(read("app/explore/page.tsx")).toContain("16 live · 7 soon")});
});
