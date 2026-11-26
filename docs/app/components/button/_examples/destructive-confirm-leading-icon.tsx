import { Button } from "@/registry/ui/button";

export default function DestructiveConfirmLeadingIcon() {
  return (
    <>
      <Button variant="destructive-confirm" size="sm" leadingIcon="trash">
        Delete claim
      </Button>
      <Button variant="destructive-confirm" leadingIcon="trash">
        Delete claim
      </Button>
      <Button variant="destructive-confirm" size="lg" leadingIcon="trash">
        Delete claim
      </Button>
    </>
  );
}
