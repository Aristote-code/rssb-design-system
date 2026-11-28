import { Link } from "@/registry/ui/link";

export function InlineLink() {
  return (
    <p className="max-w-measure-narrow text-content-regular text-primary">
      Your pension is based on your average salary over the last five years. <Link href="#pension-calculation">See how pensions are calculated</Link>.
    </p>
  );
}
