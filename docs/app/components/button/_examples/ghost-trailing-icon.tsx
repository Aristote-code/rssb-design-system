import { Button } from "@/registry/ui/button";

export default function GhostTrailingIcon() {
  return (
    <>
      <Button variant="ghost" size="sm" trailingIcon="chevron-down">
        Newest first
      </Button>
      <Button variant="ghost" trailingIcon="chevron-down">
        Newest first
      </Button>
      <Button variant="ghost" size="lg" trailingIcon="chevron-down">
        Newest first
      </Button>
    </>
  );
}
