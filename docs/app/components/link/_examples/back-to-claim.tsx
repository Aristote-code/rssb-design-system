import { Link } from "@/registry/ui/link";

export function ClaimPageBackLink() {
  return (
    <header className="grid gap-8">
      <Link variant="standalone" size="sm" arrow="back" href="#claims/CLM-2026-0142">
        CLM-2026-0142
      </Link>
      <h4 className="text-heading-4 text-primary">Add a document</h4>
    </header>
  );
}
