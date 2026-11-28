import { Button } from "@/registry/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";

const PARTS = [
  { label: "Your share (3%)", amount: "16,875 RWF" },
  { label: "Employer share (5%)", amount: "28,125 RWF" },
];

export function ContributionBreakdown() {
  return (
    <Popover>
      <PopoverTrigger>
        <Button variant="tertiary" size="sm">
          See breakdown
        </Button>
      </PopoverTrigger>
      <PopoverContent title="November contribution" description="Gross salary 562,500 RWF">
        <dl className="grid">
          {PARTS.map((p) => (
            <div key={p.label} className="flex justify-between gap-12 border-b border-default py-8">
              <dt>{p.label}</dt>
              <dd className="text-caption-bold">{p.amount}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-12 pt-8">
            <dt className="text-caption-bold">Total</dt>
            <dd className="text-caption-bold">45,000 RWF</dd>
          </div>
        </dl>
      </PopoverContent>
    </Popover>
  );
}
