import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";
import { Tooltip, TooltipGroup } from "@/registry/ui/tooltip";

const ACTIONS = [
  { icon: "eye", label: "View claim" },
  { icon: "document-download", label: "Download claim" },
  { icon: "printer", label: "Print claim" },
] as const;

/* One shared tip for the toolbar: moving to the next button glides the tip there. */
export function ClaimToolbar() {
  return (
    <TooltipGroup>
      <div role="toolbar" aria-label="Claim CLM-2026-0142" className="flex gap-4">
        {ACTIONS.map((a) => (
          <Tooltip key={a.label} content={a.label} side="bottom" arrow>
            <Button variant="ghost" iconOnly aria-label={a.label}>
              <Icon name={a.icon} />
            </Button>
          </Tooltip>
        ))}
      </div>
    </TooltipGroup>
  );
}
