import { Button } from "@/registry/ui/button";

export default function GhostSizes() {
  return (
    <>
      <Button variant="ghost" size="sm">
        Edit
      </Button>
      <Button variant="ghost">
        Edit
      </Button>
      <Button variant="ghost" size="lg">
        Edit
      </Button>
    </>
  );
}
