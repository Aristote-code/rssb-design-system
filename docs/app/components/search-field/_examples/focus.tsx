import { SearchField } from "@/registry/ui/search-field";

export function SearchPensionPayments() {
  return <SearchField label="Search pension payments" placeholder="Month or payment reference" name="q" defaultValue="October 2026" />;
}
