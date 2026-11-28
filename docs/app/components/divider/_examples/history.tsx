import { Divider } from "@/registry/ui/divider";

export function ContributionHistory() {
  return (
    <div className="grid gap-16 text-content-regular text-primary">
      <div className="flex justify-between gap-16">
        <p>November 2026</p>
        <p className="text-content-bold">RWF 54,000</p>
      </div>
      <div className="flex justify-between gap-16">
        <p>October 2026</p>
        <p className="text-content-bold">RWF 54,000</p>
      </div>
      <Divider label="2025" />
      <div className="flex justify-between gap-16">
        <p>December 2025</p>
        <p className="text-content-bold">RWF 51,000</p>
      </div>
    </div>
  );
}
