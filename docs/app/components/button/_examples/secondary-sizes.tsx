import { Button } from "@/registry/ui/button";

export default function SecondarySizes() {
  return (
    <>
      <Button variant="secondary" size="sm">
        Save draft
      </Button>
      <Button variant="secondary">
        Save draft
      </Button>
      <Button variant="secondary" size="lg">
        Save draft
      </Button>
    </>
  );
}
