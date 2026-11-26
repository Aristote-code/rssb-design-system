import { Input } from "@/registry/ui/input";

export function BankAccountForPension() {
  return (
    <div className="grid gap-24">
      <Input label="Name on the account" hint="The account must be in your name" required name="accountName" autoComplete="off" spellCheck={false} />
      <Input
        label="Bank account number"
        hint="As it appears on your bank statement. Spaces are fine."
        required
        name="accountNumber"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}
