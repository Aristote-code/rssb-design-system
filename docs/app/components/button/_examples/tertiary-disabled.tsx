import { Button } from "@/registry/ui/button";

export default function TertiaryDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button variant="tertiary" leadingIcon="add" disabled aria-describedby="tertiary-disabled-reason">
        Add another dependant
      </Button>
      <p id="tertiary-disabled-reason" className="text-caption-regular text-muted">
        You have added the most dependants your plan allows.
      </p>
    </div>
  );
}
