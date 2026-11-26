import { Fieldset } from "@/registry/ui/field";
import { Select, SelectItem } from "@/registry/ui/select";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/* Newest first: most declarations are for the last few months. */
const YEARS = ["2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017"];

export function ContributionPeriod() {
  return (
    <Fieldset legend="Contribution period" hint="The month and year the salaries were earned" required>
      <div className="grid grid-cols-2 gap-16">
        <Select label="Month" placeholder="Select a month" name="periodMonth">
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1)}>
              {m}
            </SelectItem>
          ))}
        </Select>
        <Select label="Year" placeholder="Select a year" name="periodYear">
          {YEARS.map((y) => (
            <SelectItem key={y} value={y}>
              {y}
            </SelectItem>
          ))}
        </Select>
      </div>
    </Fieldset>
  );
}
