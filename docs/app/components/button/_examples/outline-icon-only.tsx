import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function OutlineIconOnly() {
  return (
    <>
      <Button iconOnly variant="outline" size="sm" aria-label="Search members">
        <Icon name="search-normal" />
      </Button>
      <Button iconOnly variant="outline" aria-label="Search members">
        <Icon name="search-normal" />
      </Button>
      <Button iconOnly variant="outline" size="lg" aria-label="Search members">
        <Icon name="search-normal" />
      </Button>
    </>
  );
}
