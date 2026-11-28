import { SearchField } from "@/registry/ui/search-field";
import { ButtonGroup, ButtonGroupItem } from "@/registry/ui/button-group";

/* Employer portal: import and export the employee list beside the search. */
export function EmployeesToolbar() {
  return (
    <div className="flex flex-wrap items-end justify-between gap-12">
      <SearchField label="Search employees" placeholder="Name or RSSB number" className="w-full sm:w-auto" />
      <ButtonGroup aria-label="Employee list">
        <ButtonGroupItem leadingIcon="import">Import</ButtonGroupItem>
        <ButtonGroupItem leadingIcon="export">Export</ButtonGroupItem>
      </ButtonGroup>
    </div>
  );
}
