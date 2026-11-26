import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export default function PrimaryIconOnly() {
  return (
    <>
      <Button iconOnly size="sm" aria-label="Add employee">
        <Icon name="add" />
      </Button>
      <Button iconOnly aria-label="Add employee">
        <Icon name="add" />
      </Button>
      <Button iconOnly size="lg" aria-label="Add employee">
        <Icon name="add" />
      </Button>
    </>
  );
}
