import { Button } from "@/registry/ui/button";

export default function OutlineDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button variant="outline" leadingIcon="document-download" disabled aria-describedby="outline-disabled-reason">
        Download statement
      </Button>
      <p id="outline-disabled-reason" className="text-caption-regular text-muted">
        Your November statement is ready on 5 December.
      </p>
    </div>
  );
}
