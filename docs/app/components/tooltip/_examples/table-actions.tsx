import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip, TooltipProvider } from "@/registry/ui/tooltip";

const ROWS = [
  { id: "RCT-0931", month: "November 2026", amount: "45,000 RWF" },
  { id: "RCT-0874", month: "October 2026", amount: "45,000 RWF" },
];

export function ReceiptRows() {
  return (
    <TooltipProvider>
      <ul className="grid">
        {ROWS.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-12 border-b border-default py-8 text-content-regular text-primary">
            <span>
              {r.month} · {r.amount}
            </span>
            <Tooltip content={`Download receipt ${r.id}`}>
              <Button variant="ghost" size="sm" iconOnly aria-label={`Download receipt ${r.id}`}>
                <Icon name="document-download" />
              </Button>
            </Tooltip>
          </li>
        ))}
      </ul>
    </TooltipProvider>
  );
}
