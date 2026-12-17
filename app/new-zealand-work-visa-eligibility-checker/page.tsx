import { CountryPage, countryMetadata } from "@/components/CountryPage";
import { getCountryPage } from "@/lib/country-pages";

const page = getCountryPage("new-zealand-work-visa-eligibility-checker");

export const metadata = countryMetadata(page);

export default function Page() {
  return <CountryPage page={page} />;
}
