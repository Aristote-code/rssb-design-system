import { Radio, RadioGroup } from "@/registry/ui/radio";

/* data-force-state="focus" draws the keyboard focus ring for this picture only; in a product the
   ring shows when someone tabs to the group or moves with the arrow keys. */
export function StatementFormat() {
  return (
    <RadioGroup legend="Which file do you want?" name="statementFormat" defaultValue="pdf" required>
      <Radio value="pdf" label="PDF, to read or print" data-force-state="focus" />
      <Radio value="csv" label="Spreadsheet (CSV), to work with the figures" />
    </RadioGroup>
  );
}
