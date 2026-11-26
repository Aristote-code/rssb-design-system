import { SearchField } from "@/registry/ui/search-field";

export function SearchStatements() {
  return (
    <SearchField
      label="Search statements"
      hint="Choose an employer above to search its statements"
      placeholder="Statement month"
      name="q"
      disabled
    />
  );
}
