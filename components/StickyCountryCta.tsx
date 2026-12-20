"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// Phone sticky CTA, hidden while the hero CTA is on screen (no duplicate).
export function StickyCountryCta({ href }: { href: string }) {
  const [heroVisible, setHeroVisible] = useState(true);
  useEffect(() => {
    const hero = document.getElementById("country-hero-cta");
    if (!hero) { setHeroVisible(false); return; }
    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  if (heroVisible) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-3 backdrop-blur sm:hidden print:hidden">
      <Link href={href} className="flex h-12 items-center justify-center rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25">
        Check my chances — free
      </Link>
    </div>
  );
}
