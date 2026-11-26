import { Button } from "@/registry/ui/button";

export default function PrimaryTrailingIcon() {
  return (
    <>
      <Button size="sm" trailingIcon="arrow-right">
        Continue
      </Button>
      <Button trailingIcon="arrow-right">
        Continue
      </Button>
      <Button size="lg" trailingIcon="arrow-right">
        Continue
      </Button>
    </>
  );
}
