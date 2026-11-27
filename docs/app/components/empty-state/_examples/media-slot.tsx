import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

export function FirstDeclaration() {
  return (
    <EmptyState
      icon="receipt-add"
      /* RSSB-GAP: illustration. When the RSSB illustration set has one for a first declaration,
         pass it as media={<img src={firstDeclaration} alt="" className="size-empty-state-media" />}:
         it takes the icon's place from the sm breakpoint up, and the icon stays below it. */
      title="No declarations yet"
      description="Declare your employees' salaries each month so RSSB can work out their contributions."
      actions={<Button leadingIcon="add">Declare salaries</Button>}
    />
  );
}
