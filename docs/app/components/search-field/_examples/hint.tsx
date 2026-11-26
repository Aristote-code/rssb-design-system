import { SearchField } from "@/registry/ui/search-field";

export function SearchBeneficiaries() {
  return (
    <SearchField
      label="Search beneficiaries"
      hint="Searches names, member IDs and national ID numbers"
      placeholder="Name, member ID or national ID"
      name="q"
    />
  );
}
