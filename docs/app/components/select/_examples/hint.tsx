import { Select, SelectItem } from "@/registry/ui/select";

export function ContributionMonth() {
  return (
    <Select
      label="Contribution month"
      hint="The month the salaries were earned, not the month you pay"
      required
      placeholder="Select a month"
      name="contributionMonth"
    >
      <SelectItem value="2026-01">January 2026</SelectItem>
      <SelectItem value="2026-02">February 2026</SelectItem>
      <SelectItem value="2026-03">March 2026</SelectItem>
      <SelectItem value="2026-04">April 2026</SelectItem>
      <SelectItem value="2026-05">May 2026</SelectItem>
      <SelectItem value="2026-06">June 2026</SelectItem>
      <SelectItem value="2026-07">July 2026</SelectItem>
      <SelectItem value="2026-08">August 2026</SelectItem>
      <SelectItem value="2026-09">September 2026</SelectItem>
      <SelectItem value="2026-10">October 2026</SelectItem>
      <SelectItem value="2026-11">November 2026</SelectItem>
    </Select>
  );
}
