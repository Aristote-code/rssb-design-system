import type { Metadata } from "next";
import NextLink from "next/link";
import { BreadcrumbItem, Breadcrumbs } from "@/registry/ui/breadcrumbs";

/**
 * Test fixture (not in the nav, not indexed): every Breadcrumbs layout and length, one per
 * [data-case] cell, for tests/breadcrumbs.test.mjs and the review screenshots.
 */
export const metadata: Metadata = { title: "Breadcrumbs fixtures", robots: { index: false } };

const SIX = [
  ["Employers", "#employers"],
  ["EMP-104233", "#employers/EMP-104233"],
  ["Declarations", "#declarations"],
  ["2026", "#declarations/2026"],
  ["October declaration", "#declarations/2026/october"],
  ["Corrections", ""],
] as const;

export default function BreadcrumbsFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Breadcrumbs fixtures</h1>

      <section aria-label="Lengths" className="grid min-w-0 grid-cols-1 gap-16">
        <h2 className="text-content-bold">Lengths</h2>
        <div data-case="two">
          <Breadcrumbs layout="full" text={{ navigation: "Two levels" }}>
            <BreadcrumbItem href="#contributions">Contributions</BreadcrumbItem>
            <BreadcrumbItem>November declaration</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="three">
          <Breadcrumbs layout="full" text={{ navigation: "Three levels" }}>
            <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
            <BreadcrumbItem href="#claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
            <BreadcrumbItem>Attachments</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="four">
          <Breadcrumbs layout="full" maxItems={4} text={{ navigation: "Four levels" }}>
            {SIX.slice(0, 4).map(([t, h], i) => (
              <BreadcrumbItem key={t} href={i < 3 ? h : undefined}>
                {t}
              </BreadcrumbItem>
            ))}
          </Breadcrumbs>
        </div>
        <div data-case="collapsed">
          <Breadcrumbs layout="full" text={{ navigation: "Collapsed" }}>
            {SIX.map(([t, h]) => (
              <BreadcrumbItem key={t} href={h || undefined}>
                {t}
              </BreadcrumbItem>
            ))}
          </Breadcrumbs>
        </div>
        <div data-case="max-five">
          <Breadcrumbs layout="full" maxItems={5} text={{ navigation: "Five shown" }}>
            {SIX.map(([t, h]) => (
              <BreadcrumbItem key={t} href={h || undefined}>
                {t}
              </BreadcrumbItem>
            ))}
          </Breadcrumbs>
        </div>
      </section>

      <section aria-label="Section icon, siblings and a long name" className="grid min-w-0 grid-cols-1 gap-16">
        <h2 className="text-content-bold">Section icon, siblings and a long name</h2>
        <div data-case="siblings" className="min-w-0">
          <Breadcrumbs layout="full" text={{ navigation: "Siblings" }}>
            <BreadcrumbItem href="#applications" icon="document-text">
              Applications
            </BreadcrumbItem>
            <BreadcrumbItem
              siblings={[
                { label: "Pension applications", href: "#queue", current: true },
                { label: "Occupational hazards", href: "#hazards" },
              ]}
              siblingsLabel="Pages beside Pension applications"
            >
              Pension applications
            </BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="truncate" className="min-w-0 max-w-measure-narrow">
          <Breadcrumbs layout="full" text={{ navigation: "Long name" }}>
            <BreadcrumbItem href="#employers">Employers</BreadcrumbItem>
            <BreadcrumbItem>Kigali Health Supplies and Medical Equipment Distribution Company Ltd</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="parents" className="min-w-0">
          <Breadcrumbs parentsOnly text={{ navigation: "Parents only" }}>
            <BreadcrumbItem href="#applications" icon="document-text">
              Applications
            </BreadcrumbItem>
            <BreadcrumbItem href="#duplicates">Possible duplicates</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="fit" className="min-w-0 max-w-measure-narrow">
          <Breadcrumbs layout="full" text={{ navigation: "Fit" }}>
            <BreadcrumbItem href="#applications">Applications</BreadcrumbItem>
            <BreadcrumbItem href="#queue">Pension applications</BreadcrumbItem>
            <BreadcrumbItem href="#case">INV-2026-0087</BreadcrumbItem>
            <BreadcrumbItem>Book a medical board assessment for the member</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="lg" className="min-w-0">
          <Breadcrumbs collapseBelow="lg" text={{ navigation: "Below lg" }}>
            <BreadcrumbItem href="#applications">Applications</BreadcrumbItem>
            <BreadcrumbItem href="#duplicates">Possible duplicates</BreadcrumbItem>
            <BreadcrumbItem>Possible duplicate member</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section aria-label="Layouts" className="grid min-w-0 grid-cols-1 gap-16">
        <h2 className="text-content-bold">Layouts</h2>
        <div data-case="auto">
          <Breadcrumbs text={{ navigation: "Auto" }}>
            <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
            <BreadcrumbItem href="#claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
            <BreadcrumbItem>Attachments</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="compact">
          <Breadcrumbs layout="compact" text={{ navigation: "Compact" }}>
            <BreadcrumbItem href="#claims">Claims</BreadcrumbItem>
            <BreadcrumbItem href="#claims/CLM-2026-0142">CLM-2026-0142</BreadcrumbItem>
            <BreadcrumbItem>Attachments</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="long" lang="fr">
          <Breadcrumbs layout="full" text={{ navigation: "Fil d'Ariane" }}>
            <BreadcrumbItem href="#releves">Relevés de cotisations</BreadcrumbItem>
            <BreadcrumbItem href="#releves/2026">Relevés de cotisations de l&apos;année 2026</BreadcrumbItem>
            <BreadcrumbItem>Relevé de Kigali Health Supplies Ltd pour le mois d&apos;octobre 2026</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>

      <section aria-label="Router links and attributes" className="grid gap-16">
        <h2 className="text-content-bold">Router links and attributes</h2>
        <div data-case="router">
          <Breadcrumbs layout="full" text={{ navigation: "Router" }}>
            <BreadcrumbItem asChild>
              <NextLink href="#members">Members</NextLink>
            </BreadcrumbItem>
            <BreadcrumbItem asChild>
              <NextLink href="#members/1199780012345678">Mukamana Josiane</NextLink>
            </BreadcrumbItem>
            <BreadcrumbItem>Dependants</BreadcrumbItem>
          </Breadcrumbs>
        </div>
        <div data-case="attrs">
          <Breadcrumbs id="claim-trail" className="mb-8" layout="full" text={{ navigation: "Attributes" }}>
            <BreadcrumbItem href="#claims" title="All claims">
              Claims
            </BreadcrumbItem>
            <BreadcrumbItem>CLM-2026-0142</BreadcrumbItem>
          </Breadcrumbs>
        </div>
      </section>
    </main>
  );
}
