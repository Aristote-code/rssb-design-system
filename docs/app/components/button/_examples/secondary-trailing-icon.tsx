import { Button } from "@/registry/ui/button";

export default function SecondaryTrailingIcon() {
  return (
    <>
      <Button variant="secondary" size="sm" trailingIcon="arrow-right">
        Check answers
      </Button>
      <Button variant="secondary" trailingIcon="arrow-right">
        Check answers
      </Button>
      <Button variant="secondary" size="lg" trailingIcon="arrow-right">
        Check answers
      </Button>
    </>
  );
}
