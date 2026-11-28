import { FormSection } from "@/registry/ui/form-section";
import { Input } from "@/registry/ui/input";
import { Select, SelectItem } from "@/registry/ui/select";

/* layout="side" (the default): the words take a third of the width from the lg breakpoint, the fields two thirds. */
export function PensionBankAccount() {
  return (
    <FormSection title="Bank account" description="We pay your pension into this account on the 25th of each month">
      <Select label="Bank" name="bank" placeholder="Select a bank" required>
        <SelectItem value="bk">Bank of Kigali</SelectItem>
        <SelectItem value="equity">Equity Bank</SelectItem>
        <SelectItem value="im">I&M Bank</SelectItem>
      </Select>
      <Input label="Account number" hint="On your bank card or statement" name="accountNumber" inputMode="numeric" spellCheck={false} required />
    </FormSection>
  );
}
