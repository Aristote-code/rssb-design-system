import { Button } from "@/registry/ui/button";

export default function TertiaryTrailingIcon() {
  return (
    <>
      <Button variant="tertiary" size="sm" trailingIcon="chevron-down">
        More options
      </Button>
      <Button variant="tertiary" trailingIcon="chevron-down">
        More options
      </Button>
      <Button variant="tertiary" size="lg" trailingIcon="chevron-down">
        More options
      </Button>
    </>
  );
}
