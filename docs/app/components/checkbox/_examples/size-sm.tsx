import { Checkbox, CheckboxGroup } from "@/registry/ui/checkbox";

export function ContributionFilters() {
  return (
    <CheckboxGroup legend="Show contributions" size="sm" name="status" defaultValue={["paid", "overdue"]} hideNecessity>
      <Checkbox value="paid" label="Paid" />
      <Checkbox value="pending" label="Pending" />
      <Checkbox value="overdue" label="Overdue" />
    </CheckboxGroup>
  );
}
