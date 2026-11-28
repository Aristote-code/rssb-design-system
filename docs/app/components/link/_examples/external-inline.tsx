import { Link } from "@/registry/ui/link";

export function ExternalInline() {
  return (
    <p className="max-w-measure-narrow text-content-regular text-primary">
      Employers also declare PAYE to the <Link external href="https://www.rra.gov.rw">Rwanda Revenue Authority</Link> each month.
    </p>
  );
}
