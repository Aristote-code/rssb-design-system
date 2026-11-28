import type { Metadata } from "next";
import { SummaryTotal } from "@/registry/ui/summary-total";

/** Test fixture (not in the nav, not indexed): both variants, deductions, no title, total only and long labels, one per [data-case] cell, for tests/summary-total.test.mjs. */
export const metadata: Metadata = { title: "Summary total fixtures", robots: { index: false } };

const items = [
  { label: "Monthly pension", value: "RWF 380,000" },
  { label: "Arrears (2 months)", value: "RWF 60,000" },
  { label: "Income tax", value: "RWF 27,700", deduction: true },
];

export default function SummaryTotalFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-24 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Summary total fixtures</h1>
      <div data-case="outline">
        <SummaryTotal title="Benefit computation" titleAs="h2" items={items} label="Total payable" value="RWF 412,300" description="Paid on 25 December 2026" />
      </div>
      <div data-case="highlight">
        <SummaryTotal variant="highlight" title="Survivor's pension" titleAs="h2" items={items} label="Total payable" value="RWF 412,300" description="Paid on 25 December 2026" />
      </div>
      <div data-case="no-title">
        <SummaryTotal items={items.slice(0, 2)} label="To pay" value="RWF 440,000" />
      </div>
      <div data-case="total-only">
        <SummaryTotal label="Ejo Heza balance" value="RWF 1,284,650" />
      </div>
      <div data-case="long" lang="fr">
        <SummaryTotal
          variant="highlight"
          title="Calcul de la prestation"
          titleAs="h2"
          items={[{ label: "Arriérés de pension (deux mois de retard)", value: "60 000 RWF" }, { label: "Impôt sur le revenu", value: "27 700 RWF", deduction: true }]}
          label="Total à payer au bénéficiaire"
          value="412 300 RWF"
          text={{ minus: "moins" }}
        />
      </div>
    </main>
  );
}
