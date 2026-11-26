import { SearchField } from "@/registry/ui/search-field";

/* The page does not say what this box searches, so its label shows. */
export function SearchMemberRegister() {
  return <SearchField label="Search the member register" hideLabel={false} placeholder="Name, member ID or national ID" name="q" />;
}
