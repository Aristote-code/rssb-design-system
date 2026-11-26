import { Button } from "@/registry/ui/button";

export default function GhostLeadingIcon() {
  return (
    <>
      <Button variant="ghost" size="sm" leadingIcon="edit">
        Edit details
      </Button>
      <Button variant="ghost" leadingIcon="edit">
        Edit details
      </Button>
      <Button variant="ghost" size="lg" leadingIcon="edit">
        Edit details
      </Button>
    </>
  );
}
