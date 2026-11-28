import { Select, SelectItem } from "@/registry/ui/select";

/* The months of 2026 an employer can declare: a month opens for declaration once it has ended, so the
   months still to come are shown but cannot be chosen. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LAST_OPEN = 10; // October

export function DeclarationMonth() {
  return (
    <Select label="Month you are declaring" hint="A month opens for declaration once it has ended" required placeholder="Select a month" name="declarationMonth">
      {MONTHS.map((m, i) => (
        <SelectItem key={m} value={String(i + 1)} disabled={i + 1 > LAST_OPEN}>
          {`${m} 2026`}
        </SelectItem>
      ))}
    </Select>
  );
}
