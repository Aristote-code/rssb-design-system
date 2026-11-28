import { Divider } from "@/registry/ui/divider";

export function PaymentSummary() {
  return (
    <div className="grid gap-12 text-content-regular">
      <div className="flex justify-between gap-16">
        <p className="text-secondary">Pension, 6%</p>
        <p className="text-primary">RWF 2,887,560</p>
      </div>
      <div className="flex justify-between gap-16">
        <p className="text-secondary">Occupational hazards, 2%</p>
        <p className="text-primary">RWF 962,520</p>
      </div>
      <div className="flex justify-between gap-16">
        <p className="text-secondary">Maternity leave, 0.6%</p>
        <p className="text-primary">RWF 288,756</p>
      </div>
      <Divider />
      <div className="flex justify-between gap-16">
        <p className="text-content-bold text-primary">Total due</p>
        <p className="text-content-bold text-primary">RWF 4,138,836</p>
      </div>
    </div>
  );
}
