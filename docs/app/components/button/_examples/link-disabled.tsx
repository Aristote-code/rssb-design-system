import { Button } from "@/registry/ui/button";

export default function LinkDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button variant="link" trailingIcon="arrow-right" disabled aria-describedby="link-disabled-reason">
        Download statement
      </Button>
      <p id="link-disabled-reason" className="m-0 text-caption-regular text-muted">
        Your 2026 statement is ready in January.
      </p>
    </div>
  );
}
