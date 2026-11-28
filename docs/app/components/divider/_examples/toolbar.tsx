import { Button } from "@/registry/ui/button";
import { Divider } from "@/registry/ui/divider";
import { Icon } from "@/registry/ui/icon";

export function StatementToolbar() {
  return (
    <div className="flex flex-wrap items-stretch gap-8">
      <Button variant="outline" size="sm" leadingIcon="document-download">
        Download
      </Button>
      <Button variant="outline" size="sm" leadingIcon="printer">
        Print
      </Button>
      <Divider orientation="vertical" className="mx-4" />
      <Button variant="ghost" size="sm" iconOnly aria-label="Previous month">
        <Icon name="chevron-left" />
      </Button>
      <Button variant="ghost" size="sm" iconOnly aria-label="Next month">
        <Icon name="chevron-right" />
      </Button>
    </div>
  );
}
