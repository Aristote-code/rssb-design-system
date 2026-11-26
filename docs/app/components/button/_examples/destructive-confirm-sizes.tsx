import { Button } from "@/registry/ui/button";

export default function DestructiveConfirmSizes() {
  return (
    <>
      <Button variant="destructive-confirm" size="sm">
        Delete claim
      </Button>
      <Button variant="destructive-confirm">
        Delete claim
      </Button>
      <Button variant="destructive-confirm" size="lg">
        Delete claim
      </Button>
    </>
  );
}
