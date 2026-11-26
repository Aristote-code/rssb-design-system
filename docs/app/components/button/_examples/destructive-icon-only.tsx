import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function DestructiveIconOnly() {
  return (
    <>
      <Button iconOnly variant="destructive" size="sm" aria-label="Remove payslip.pdf">
        <Icon name="trash" />
      </Button>
      <Button iconOnly variant="destructive" aria-label="Remove payslip.pdf">
        <Icon name="trash" />
      </Button>
      <Button iconOnly variant="destructive" size="lg" aria-label="Remove payslip.pdf">
        <Icon name="trash" />
      </Button>
    </>
  );
}
