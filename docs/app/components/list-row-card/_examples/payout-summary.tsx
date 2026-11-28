import { ListRowCard } from "@/registry/ui/list-row-card";

export function PayoutAccount() {
  return (
    <div className="flex flex-col gap-8">
      <p className="m-0 text-caption-medium text-secondary">Your pension is paid into</p>
      <ListRowCard icon="bank" title="Bank of Kigali" description="Account ending 4821 · Paid on the 25th" valueLabel="Monthly" value="RWF 412,300" />
    </div>
  );
}
