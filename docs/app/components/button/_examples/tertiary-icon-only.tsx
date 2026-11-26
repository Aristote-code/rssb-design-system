import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function TertiaryIconOnly() {
  return (
    <>
      <Button iconOnly variant="tertiary" size="sm" aria-label="Edit phone number">
        <Icon name="edit" />
      </Button>
      <Button iconOnly variant="tertiary" aria-label="Edit phone number">
        <Icon name="edit" />
      </Button>
      <Button iconOnly variant="tertiary" size="lg" aria-label="Edit phone number">
        <Icon name="edit" />
      </Button>
    </>
  );
}
