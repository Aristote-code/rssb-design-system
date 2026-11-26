import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function SecondaryIconOnly() {
  return (
    <>
      <Button iconOnly variant="secondary" size="sm" aria-label="Print statement">
        <Icon name="printer" />
      </Button>
      <Button iconOnly variant="secondary" aria-label="Print statement">
        <Icon name="printer" />
      </Button>
      <Button iconOnly variant="secondary" size="lg" aria-label="Print statement">
        <Icon name="printer" />
      </Button>
    </>
  );
}
