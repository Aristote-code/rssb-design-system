import { Fieldset } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

export function BankAccount() {
  return (
    <Fieldset legend="Bank account for your pension" hint="The account must be in your name" required>
      <div className="grid gap-24 sm:grid-cols-2">
        <Input label="Bank name" name="bankName" autoComplete="off" />
        <Input label="Account number" name="accountNumber" inputMode="numeric" spellCheck={false} autoComplete="off" />
      </div>
    </Fieldset>
  );
}
