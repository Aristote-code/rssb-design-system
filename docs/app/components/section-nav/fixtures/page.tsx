import type { Metadata } from "next";
import { SectionNav } from "@/registry/ui/section-nav";

/**
 * Test fixture (not in the nav, not indexed): the Section nav looks and layouts, and a long page of
 * sections for the scroll-spy, for tests/section-nav.test.mjs and the review screenshots.
 */
export const metadata: Metadata = { title: "Section nav fixtures", robots: { index: false } };

const ITEMS = [
  { id: "fx-summary", label: "Summary", icon: "document-text" as const },
  { id: "fx-member", label: "Member", icon: "profile-circle" as const },
  { id: "fx-medical", label: "Medical reports", icon: "health" as const, count: 2 },
  { id: "fx-documents", label: "Documents", icon: "document-copy" as const, count: 1, countTone: "error" as const },
  { id: "fx-decision", label: "Decision", icon: "tick-circle" as const },
];

export default function SectionNavFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Section nav fixtures</h1>
      <div className="flex flex-wrap gap-32">
        <div data-case="line" className="w-sidenav-width">
          <SectionNav variant="line" layout="vertical" label="Line" current="fx-member" items={ITEMS} />
        </div>
        <div data-case="horizontal" className="w-full max-w-measure-narrow">
          <SectionNav layout="horizontal" label="Row" current="fx-documents" items={ITEMS} />
        </div>
        <div data-case="long" className="w-sidenav-width" lang="fr">
          <SectionNav
            layout="vertical"
            label="Long"
            current="l-b"
            items={[
              { id: "l-a", label: "Résumé" },
              { id: "l-b", label: "Rapports médicaux et certificats d'incapacité de travail" },
              { id: "l-c", label: "Décision" },
            ]}
          />
        </div>
      </div>
      <div className="grid gap-24 lg:grid-cols-[auto_1fr]">
        <div data-case="spy" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <SectionNav title="Case sections" items={ITEMS} offset={96} className="lg:w-sidenav-width" />
        </div>
        <div className="flex flex-col gap-24">
          {ITEMS.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`} className="flex min-h-[calc(var(--rssb-space-64)_*_10)] flex-col gap-8 rounded-lg border border-solid border-default bg-surface p-24">
              <h2 id={`${s.id}-t`} className="m-0 text-content-bold">
                {s.label}
              </h2>
              <p className="m-0 text-content-regular text-secondary">Section body.</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
