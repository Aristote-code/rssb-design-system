import { Button } from "@/registry/ui/button";

export default function TertiarySizes() {
  return (
    <>
      <Button variant="tertiary" size="sm">
        Show more
      </Button>
      <Button variant="tertiary">
        Show more
      </Button>
      <Button variant="tertiary" size="lg">
        Show more
      </Button>
    </>
  );
}
