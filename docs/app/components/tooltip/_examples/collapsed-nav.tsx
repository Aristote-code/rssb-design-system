import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip, TooltipProvider } from "@/registry/ui/tooltip";

const ITEMS = [
  { icon: "home", label: "Overview" },
  { icon: "wallet-money", label: "Contributions" },
  { icon: "receipt-text", label: "Claims" },
  { icon: "setting-2", label: "Settings" },
] as const;

/* A collapsed side navigation: icons only, each named by aria-label and shown by its tooltip. */
export function CollapsedNav() {
  return (
    <TooltipProvider>
      <nav aria-label="Main" className="inline-flex flex-col gap-4 rounded-lg border border-default bg-surface p-8">
        {ITEMS.map((item) => (
          <Tooltip key={item.label} content={item.label} side="right">
            <Button asChild variant="ghost" iconOnly aria-label={item.label}>
              <a href={`#${item.label.toLowerCase()}`}>
                <Icon name={item.icon} />
              </a>
            </Button>
          </Tooltip>
        ))}
      </nav>
    </TooltipProvider>
  );
}
