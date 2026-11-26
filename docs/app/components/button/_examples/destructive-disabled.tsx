import { Button } from "@/registry/ui/button";

export default function DestructiveDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button variant="destructive" leadingIcon="trash" disabled aria-describedby="destructive-disabled-reason">
        Delete claim
      </Button>
      <p id="destructive-disabled-reason" className="text-caption-regular text-muted">
        Submitted claims cannot be deleted.
      </p>
    </div>
  );
}
