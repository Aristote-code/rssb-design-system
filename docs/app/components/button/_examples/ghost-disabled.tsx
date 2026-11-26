import { Button } from "@/registry/ui/button";

export default function GhostDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button variant="ghost" leadingIcon="edit" disabled aria-describedby="ghost-disabled-reason">
        Edit
      </Button>
      <p id="ghost-disabled-reason" className="text-caption-regular text-muted">
        Paid claims cannot be changed.
      </p>
    </div>
  );
}
