import { SearchField } from "@/registry/ui/search-field";

export function SearchDependants() {
  return (
    <SearchField
      label="Search dependants"
      placeholder="Dependant name"
      name="q"
      defaultValue="Mu"
      error="Enter at least 3 letters of the name"
    />
  );
}
