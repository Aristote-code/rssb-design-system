import { ScrollArea } from "@/registry/ui/scroll-area";

/* When everything fits there is no scrollbar, no fade and no extra Tab stop. */
export function ContentFits() {
  return (
    <div className="rounded-lg border border-default">
      <ScrollArea aria-label="Next payment" className="max-h-menu-max-height">
        <p className="m-0 p-16 text-caption-regular text-secondary">Your next pension payment of RWF 84,500 is on 1 December 2026.</p>
      </ScrollArea>
    </div>
  );
}
