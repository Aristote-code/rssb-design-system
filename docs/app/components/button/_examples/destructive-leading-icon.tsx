import { Button } from "@/registry/ui/button";

export default function DestructiveLeadingIcon() {
  return (
    <>
      <Button variant="destructive" size="sm" leadingIcon="trash">
        Delete claim
      </Button>
      <Button variant="destructive" leadingIcon="trash">
        Delete claim
      </Button>
      <Button variant="destructive" size="lg" leadingIcon="trash">
        Delete claim
      </Button>
    </>
  );
}
