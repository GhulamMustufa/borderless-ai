export type HomeDestination = { id: string; name: string; label: string; href: string };

// Live 16, A–Z by country name. One source for home chips.
export const HOME_LIVE_DESTINATIONS: HomeDestination[] = [
  { id: "australia-new-zealand", name: "Australia", label: "🇦🇺 Australia", href: "/australia-visa-eligibility-checker" },
  { id: "canada", name: "Canada", label: "🇨🇦 Canada", href: "/canada-visa-eligibility-checker" },
  { id: "germany-nordics", name: "Germany", label: "🇩🇪 Germany (EU Blue Card)", href: "/germany-work-visa-eligibility-checker" },
  { id: "ireland", name: "Ireland", label: "🇮🇪 Ireland", href: "/ireland-work-visa-eligibility-checker" },
  { id: "japan", name: "Japan", label: "🇯🇵 Japan", href: "/japan-work-visa-eligibility-checker" },
  { id: "malaysia", name: "Malaysia", label: "🇲🇾 Malaysia (No automatic PR)", href: "/malaysia-work-visa-eligibility-checker" },
  { id: "netherlands", name: "Netherlands", label: "🇳🇱 Netherlands", href: "/netherlands-work-visa-eligibility-checker" },
  { id: "new-zealand", name: "New Zealand", label: "🇳🇿 New Zealand", href: "/new-zealand-work-visa-eligibility-checker" },
  { id: "portugal", name: "Portugal", label: "🇵🇹 Portugal", href: "/portugal-work-visa-eligibility-checker" },
  { id: "singapore", name: "Singapore", label: "🇸🇬 Singapore", href: "/singapore-work-visa-eligibility-checker" },
  { id: "south-korea", name: "South Korea", label: "🇰🇷 South Korea", href: "/south-korea-work-visa-eligibility-checker" },
  { id: "spain", name: "Spain", label: "🇪🇸 Spain", href: "/spain-work-visa-eligibility-checker" },
  { id: "sweden", name: "Sweden", label: "🇸🇪 Sweden", href: "/sweden-work-visa-eligibility-checker" },
  { id: "uae", name: "UAE", label: "🇦🇪 UAE (No PR)", href: "/uae-work-visa-eligibility-checker" },
  { id: "uk", name: "United Kingdom", label: "🇬🇧 United Kingdom", href: "/uk-work-visa-eligibility-checker" },
  { id: "usa", name: "United States", label: "🇺🇸 United States", href: "/usa-work-visa-eligibility-checker" },
];

export const HOME_COMING_SOON: string[] = [
  "🇮🇹 Southern Europe (Italy, Greece, Malta)",
  "🌙 Middle East (Saudi, Qatar…)",
  "✈️ Fast-Track Nomad",
  "🌎 Latin America",
  "🏰 Eastern Europe",
  "🐉 Greater China",
  "🦁 Africa",
];
