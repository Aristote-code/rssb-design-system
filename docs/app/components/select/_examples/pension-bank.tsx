import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";
import { Select, SelectGroup, SelectItem } from "@/registry/ui/select";
import { BANK_GROUPS } from "./banks";

export function PensionBankAccount() {
  return (
    <Fieldset legend="Bank account for your pension" hint="The account must be in your name" required>
      <div className="grid gap-16 sm:grid-cols-2">
        <Select label="Bank" placeholder="Select a bank" name="bank">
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
        <Input label="Account number" name="accountNumber" inputMode="numeric" spellCheck={false} autoComplete="off" />
      </div>
    </Fieldset>
  );
}
