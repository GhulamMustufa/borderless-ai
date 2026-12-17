import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ClerkProvider } from '@clerk/nextjs';
import { Analytics } from '@vercel/analytics/next';
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://borderless.ghulam-mustafa.com";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Borderless AI — Free Visa Eligibility Checker",
    template: "%s | Borderless AI",
  },
  description:
    "Check your chances for work, study, and long-term visas across 15 global regions. Backed by official government websites—simple language, honest scores, and clear next steps.",
  keywords: [
    "visa eligibility checker",
    "immigration AI",
    "visa score",
    "digital nomad visa",
    "work permit",
    "global mobility",
    "borderless AI",
  ],
  authors: [{ name: "Borderless AI" }],
  creator: "Borderless AI",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    siteName: "Borderless AI",
    title: "Borderless AI — Free Visa Eligibility Checker",
    description:
      "Check your visa chances in minutes using real government rules, clear checklists, and our AI Visa Assistant.",
    url: BASE_URL,
    // og:image comes from app/opengraph-image.tsx (code-generated).
  },
  twitter: {
    card: "summary_large_image",
    title: "Borderless AI — Free Visa Eligibility Checker",
    description:
      "Check your visa chances in minutes using real government rules, clear checklists, and our AI Visa Assistant.",
    // twitter:image comes from app/twitter-image.tsx (code-generated).
  },
  alternates: {
    canonical: BASE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeInitScript = `
    (function() {
      try {
        var saved = localStorage.getItem("visa-score-theme");
        var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        var theme = saved === "dark" || saved === "light" ? saved : (prefersDark ? "dark" : "light");
        document.documentElement.setAttribute("data-theme", theme);
        document.documentElement.classList.toggle("dark", theme === "dark");
      } catch (_) {}
    })();
  `;

  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
    >
      <html lang="en" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans antialiased text-foreground`}
        >
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
          <Header />
          {children}
          <Footer />
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
