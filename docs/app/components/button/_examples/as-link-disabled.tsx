import Link from "next/link";
import { Button } from "@/registry/ui/button";

export default function AsLinkDisabled() {
  return (
    <div className="flex flex-col items-center gap-8">
      <Button asChild variant="outline" trailingIcon="arrow-right" disabled aria-describedby="as-link-disabled-reason">
        <Link href="#as-link-disabled">View statement</Link>
      </Button>
      <p id="as-link-disabled-reason" className="text-caption-regular text-muted">
        Your November statement is ready on 5 December.
      </p>
    </div>
  );
}
