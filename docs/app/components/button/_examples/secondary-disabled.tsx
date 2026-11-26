import { Button } from "@/registry/ui/button";

export default function SecondaryDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button variant="secondary" leadingIcon="save-2" disabled aria-describedby="secondary-disabled-reason">
        Save draft
      </Button>
      <p id="secondary-disabled-reason" className="text-caption-regular text-muted">
        There are no changes to save.
      </p>
    </div>
  );
}
