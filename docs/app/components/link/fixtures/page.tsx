import type { Metadata } from "next";
import NextLink from "next/link";
import { Link } from "@/registry/ui/link";

/** Test fixture (not in the nav, not indexed): every Link variant x size x slot, one per [data-case] cell. */
export const metadata: Metadata = { title: "Link fixtures", robots: { index: false } };

export default function LinkFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Link fixtures</h1>
      <section aria-label="Inline" className="grid gap-12">
        <h2 className="text-content-bold">Inline</h2>
        <p data-case="inline" className="text-content-regular">
          Read the <Link href="#rates">contribution rates</Link> before you declare.
        </p>
        <p data-case="inline-caption" className="text-caption-regular text-secondary">
          Files up to 5 MB. <Link href="#accepted">Which documents are accepted</Link>
        </p>
        <p data-case="inline-external" className="text-content-regular">
          Declare PAYE to the <Link external href="https://www.rra.gov.rw">Rwanda Revenue Authority</Link> each month.
        </p>
      </section>
      <section aria-label="Standalone" className="grid gap-12">
        <h2 className="text-content-bold">Standalone</h2>
        {(["sm", "md"] as const).map((size) => (
          <div key={size} className="flex flex-wrap items-center gap-24">
            <div data-case={`standalone-${size}`}>
              <Link variant="standalone" size={size} href="#claims">
                View all claims
              </Link>
            </div>
            <div data-case={`forward-${size}`}>
              <Link variant="standalone" size={size} arrow="forward" href="#claims">
                View all claims
              </Link>
            </div>
            <div data-case={`back-${size}`}>
              <Link variant="standalone" size={size} arrow="back" href="#claims">
                Claims
              </Link>
            </div>
            <div data-case={`external-${size}`}>
              <Link variant="standalone" size={size} external href="https://irembo.gov.rw">
                Irembo
              </Link>
            </div>
          </div>
        ))}
      </section>
      <section aria-label="Other" className="grid gap-12">
        <h2 className="text-content-bold">Other</h2>
        <div data-case="cell" className="text-caption-regular">
          <Link variant="cell" href="#PA-2026-1042">
            PA-2026-1042
          </Link>
        </div>
        <div data-case="router">
          <Link asChild variant="standalone" arrow="forward">
            <NextLink href="#dependants">Manage dependants</NextLink>
          </Link>
        </div>
        <div data-case="translated" lang="fr">
          <Link variant="standalone" external text={{ newTab: "(s'ouvre dans un nouvel onglet)" }} href="https://irembo.gov.rw">
            Obtenir un acte de naissance sur Irembo
          </Link>
        </div>
        <div data-case="narrow" lang="rw" className="w-sidenav-width">
          <Link variant="standalone" size="sm" arrow="forward" href="#imisanzu">
            Reba amateka y&apos;imisanzu yawe yose mu myaka itanu ishize
          </Link>
        </div>
        <div data-case="attrs">
          <Link id="rates-link" title="Rates" className="ms-8" hrefLang="en" href="#rates">
            Rates
          </Link>
        </div>
      </section>
    </main>
  );
}
