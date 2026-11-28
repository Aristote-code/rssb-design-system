import { Link } from "@/registry/ui/link";

export function ExternalStandalone() {
  return (
    <div className="flex flex-wrap items-center gap-24">
      <Link variant="standalone" external href="https://irembo.gov.rw">
        Get a birth certificate on Irembo
      </Link>
      <Link variant="standalone" size="sm" external href="https://irembo.gov.rw">
        Get a birth certificate on Irembo
      </Link>
    </div>
  );
}
