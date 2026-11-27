import { Button } from "@/registry/ui/button";

export default function LinkSizes() {
  return (
    <div className="flex flex-col gap-16">
      <p className="m-0 text-caption-regular text-secondary">
        Payments open on 1 December.{" "}
        <Button variant="link" size="sm">
          Change date
        </Button>
      </p>
      <p className="m-0 text-content-regular text-primary">
        Your 2025 statement is ready.{" "}
        <Button variant="link" size="md">
          Download statement
        </Button>
      </p>
    </div>
  );
}
