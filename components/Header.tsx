"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";

type Theme = "light" | "dark";

function themeIcon(theme: Theme) {
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 18a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1Zm0-15a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1Zm7 8a1 1 0 1 1 0 2h-2a1 1 0 1 1 0-2h2ZM7 12a1 1 0 0 1-1 1H4a1 1 0 1 1 0-2h2a1 1 0 0 1 1 1Zm9.657 5.243a1 1 0 0 1 1.414 0l1.415 1.414a1 1 0 0 1-1.415 1.414l-1.414-1.414a1 1 0 0 1 0-1.414Zm-11.314 0a1 1 0 0 1 0 1.414L3.93 20.07a1 1 0 1 1-1.415-1.414l1.414-1.414a1 1 0 0 1 1.414 0Zm12.728-12.728a1 1 0 0 1 1.415 1.414l-1.415 1.414a1 1 0 1 1-1.414-1.414l1.414-1.414ZM5.343 4.515a1 1 0 0 1 1.414 0l1.414 1.414A1 1 0 0 1 6.757 7.343L5.343 5.93a1 1 0 0 1 0-1.414ZM12 8a4 4 0 1 1 0 8a4 4 0 0 1 0-8Z"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="currentColor"
        d="M20 14.5A8.5 8.5 0 0 1 9.5 4a.75.75 0 0 0-1.05-.88A10 10 0 1 0 20.88 15.55A.75.75 0 0 0 20 14.5Z"
      />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "dark" || current === "light") {
      setTheme(current);
      document.documentElement.classList.toggle("dark", current === "dark");
      return;
    }
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial: Theme = prefersDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    setTheme(initial);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("visa-score-theme", next);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 dark:border-slate-800 bg-card/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link
          href="/"
          aria-label="Borderless AI home"
          className="tap-target flex shrink-0 items-center gap-2.5 group"
        >
          {/* V2 Gradient Portal Icon */}
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{ stopColor: '#7C3AED' }} />
                <stop offset="100%" style={{ stopColor: '#06B6D4' }} />
              </linearGradient>
            </defs>
            <circle cx="13" cy="16" r="9" stroke="url(#headerGrad)" strokeWidth="3" fill="none"/>
            <circle cx="19" cy="16" r="9" stroke="url(#headerGrad)" strokeWidth="3" fill="none"/>
            <path d="M14.5 12.5 L18.5 16 L14.5 19.5" stroke="url(#headerGrad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-sm font-bold tracking-tight text-foreground group-hover:opacity-80 transition-opacity">
            Borderless AI
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 text-sm md:flex">
          <Link 
            href="/form" 
            className={`tap-target inline-flex items-center px-1 transition-colors ${
              pathname === "/form" 
                ? "text-indigo-600 dark:text-indigo-400 font-semibold" 
                : "text-muted hover:text-foreground"
            }`}
          >
            Visa Check
          </Link>
          <Link 
            href="/explore" 
            className={`tap-target inline-flex items-center px-1 transition-colors ${
              pathname === "/explore" 
                ? "text-indigo-600 dark:text-indigo-400 font-semibold" 
                : "text-muted hover:text-foreground"
            }`}
          >
            Explore
          </Link>
          <Link 
            href="/chat" 
            className={`tap-target inline-flex items-center px-1 transition-colors ${
              pathname === "/chat" 
                ? "text-indigo-600 dark:text-indigo-400 font-semibold" 
                : "text-muted hover:text-foreground"
            }`}
          >
            AI Chat (free account)
          </Link>

          {!isLoaded ? (
            <div className="h-8 w-16 animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800" />
          ) : isSignedIn ? (
            <>
              <Link
                href="/dashboard"
                className={`tap-target inline-flex items-center px-1 transition-colors mr-2 ${
                  pathname === "/dashboard" 
                    ? "text-indigo-600 dark:text-indigo-400 font-semibold" 
                    : "text-muted hover:text-foreground"
                }`}
              >
                Dashboard
              </Link>
              <UserButton />
            </>
          ) : (
            <>
              <SignInButton mode="modal">
                <button className="tap-target inline-flex items-center px-2 transition-colors hover:text-foreground">
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="tap-target inline-flex items-center justify-center rounded-md bg-accent px-3 text-xs font-medium text-white hover:bg-indigo-600">
                  Sign up
                </button>
              </SignUpButton>
            </>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="tap-target inline-flex items-center justify-center rounded-md border border-slate-300/80 dark:border-slate-700 bg-background text-foreground transition hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {themeIcon(theme)}
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="tap-target inline-flex items-center justify-center rounded-md border border-slate-300/80 dark:border-slate-700 bg-background text-foreground transition hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            {menuOpen ? (
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="border-t border-slate-200/80 dark:border-slate-800 bg-card px-4 py-3 md:hidden"
        >
          <div className="flex flex-col text-sm">
            {[
              { href: "/form", label: "Visa Check" },
              { href: "/explore", label: "Explore" },
              { href: "/chat", label: "AI Chat (free account)" },
              ...(isSignedIn ? [{ href: "/dashboard", label: "Dashboard" }] : []),
              { href: "/privacy", label: "Privacy" },
              { href: "/terms", label: "Terms" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`tap-target flex items-center rounded-lg px-3 py-3 font-medium transition-colors ${
                  pathname === link.href
                    ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-3 border-t border-slate-200 dark:border-slate-800 px-3 pt-4 pb-2">
              {!isLoaded ? (
                <div className="h-9 w-24 animate-pulse rounded-md bg-slate-200/60 dark:bg-slate-800" />
              ) : isSignedIn ? (
                <UserButton />
              ) : (
                <>
                  <SignInButton mode="modal">
                    <button
                      onClick={() => setMenuOpen(false)}
                      className="tap-target inline-flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 px-4 text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Sign in
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button
                      onClick={() => setMenuOpen(false)}
                      className="tap-target inline-flex items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-indigo-600"
                    >
                      Sign up
                    </button>
                  </SignUpButton>
                </>
              )}
              <button
                type="button"
                onClick={toggleTheme}
                className="tap-target ml-auto inline-flex items-center justify-center rounded-md border border-slate-300/80 dark:border-slate-700 bg-background text-foreground transition hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              >
                {themeIcon(theme)}
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
