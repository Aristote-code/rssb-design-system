import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function GhostIconOnly() {
  return (
    <>
      <Button iconOnly variant="ghost" size="sm" aria-label="More actions for claim CLM-0142">
        <Icon name="more" />
      </Button>
      <Button iconOnly variant="ghost" aria-label="More actions for claim CLM-0142">
        <Icon name="more" />
      </Button>
      <Button iconOnly variant="ghost" size="lg" aria-label="More actions for claim CLM-0142">
        <Icon name="more" />
      </Button>
    </>
  );
}
