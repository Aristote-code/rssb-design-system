import { Button } from "@/registry/ui/button";

export default function TertiaryLeadingIcon() {
  return (
    <>
      <Button variant="tertiary" size="sm" leadingIcon="add">
        Add another dependant
      </Button>
      <Button variant="tertiary" leadingIcon="add">
        Add another dependant
      </Button>
      <Button variant="tertiary" size="lg" leadingIcon="add">
        Add another dependant
      </Button>
    </>
  );
}
