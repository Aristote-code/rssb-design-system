import { Select, SelectGroup, SelectItem } from "@/registry/ui/select";
import { BANK_GROUPS } from "./banks";

export function BankWhenMobileMoney() {
  return (
    <Select
      label="Bank"
      hint="Choose Bank transfer as the payment method to select a bank"
      required
      disabled
      placeholder="Select a bank"
      name="bank"
    >
      {BANK_GROUPS.map((g) => (
        <SelectGroup key={g.label} label={g.label}>
          {g.banks.map((b) => (
            <SelectItem key={b.value} value={b.value}>
              {b.label}
            </SelectItem>
          ))}
        </SelectGroup>
      ))}
    </Select>
  );
}
