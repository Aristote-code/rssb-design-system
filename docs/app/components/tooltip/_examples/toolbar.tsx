import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip, TooltipProvider } from "@/registry/ui/tooltip";

const ACTIONS = [
  { icon: "eye", label: "View claim" },
  { icon: "document-download", label: "Download claim" },
  { icon: "printer", label: "Print claim" },
] as const;

/* One provider for a group: after the first tooltip opens, the next opens at once. */
export function ClaimToolbar() {
  return (
    <TooltipProvider>
      <div role="toolbar" aria-label="Claim CLM-2026-0142" className="flex gap-4">
        {ACTIONS.map((a) => (
          <Tooltip key={a.label} content={a.label} side="bottom">
            <Button variant="ghost" iconOnly aria-label={a.label}>
              <Icon name={a.icon} />
            </Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
