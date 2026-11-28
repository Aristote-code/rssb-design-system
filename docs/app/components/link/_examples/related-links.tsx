import { Link } from "@/registry/ui/link";

export function RelatedLinks() {
  return (
    <nav aria-label="Related pages" className="grid gap-12">
      <h4 className="text-content-bold text-primary">Related pages</h4>
      <ul className="grid gap-12">
        <li>
          <Link variant="standalone" size="sm" href="#pensions/old-age">
            Old-age pension
          </Link>
        </li>
        <li>
          <Link variant="standalone" size="sm" href="#pensions/survivors">
            Survivors&apos; pension
          </Link>
        </li>
        <li>
          <Link variant="standalone" size="sm" external href="https://www.minecofin.gov.rw">
            Pension law on the MINECOFIN site
          </Link>
        </li>
      </ul>
    </nav>
  );
}
