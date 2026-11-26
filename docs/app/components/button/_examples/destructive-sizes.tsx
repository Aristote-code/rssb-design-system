import { Button } from "@/registry/ui/button";

export default function DestructiveSizes() {
  return (
    <>
      <Button variant="destructive" size="sm">
        Delete claim
      </Button>
      <Button variant="destructive">
        Delete claim
      </Button>
      <Button variant="destructive" size="lg">
        Delete claim
      </Button>
    </>
  );
}
