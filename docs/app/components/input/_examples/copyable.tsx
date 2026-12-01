import { Input } from "@/registry/ui/input";

export function BankTransferReference() {
  return (
    <div className="grid gap-24">
      <Input label="Payment reference" hint="Write it in the description of your bank transfer" readOnly copyable name="reference" defaultValue="PAY-2026-11-03318" />
      <Input label="USSD code" hint="Dial it on the phone registered with RSSB" readOnly copyable name="ussd" defaultValue="*876#" />
    </div>
  );
}
