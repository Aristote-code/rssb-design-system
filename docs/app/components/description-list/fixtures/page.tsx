import type { Metadata } from "next";
import { Badge } from "@/registry/ui/badge";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";

/** Test fixture (not in the nav, not indexed): every layout x columns, empty, amount, date, copyable and long values, one per [data-case] cell, for tests/description-list.test.mjs. */
export const metadata: Metadata = { title: "Description list fixtures", robots: { index: false } };

function Items({ n = 4 }: { n?: number }) {
  const all = [
    <DescriptionItem key="a" label="Full name">Kamikazi Eliane</DescriptionItem>,
    <DescriptionItem key="b" label="Monthly pension" amount={394654} />,
    <DescriptionItem key="c" label="Effective date" date="2024-10-01" />,
    <DescriptionItem key="d" label="Deductions" />,
    <DescriptionItem key="e" label="RSSB number" copyable>
      10467015E
    </DescriptionItem>,
    <DescriptionItem key="f" label="Status">
      <Badge variant="success" showIcon>
        Paid
      </Badge>
    </DescriptionItem>,
    <DescriptionItem key="g" label="District">Gasabo</DescriptionItem>,
    <DescriptionItem key="h" label="Phone number">0788 234 310</DescriptionItem>,
  ];
  return <>{all.slice(0, n)}</>;
}

export default function DescriptionListFixtures() {
  return (
    <main id="main" className="flex flex-col gap-48 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Description list fixtures</h1>
      {([1, 2, 3, 4] as const).map((c) => (
        <div key={c} data-case={`stacked-${c}`}>
          <DescriptionList columns={c} aria-label={`Stacked, ${c} columns`}>
            <Items n={8} />
          </DescriptionList>
        </div>
      ))}
      <div data-case="inline">
        <DescriptionList layout="inline" aria-label="Inline">
          <Items n={5} />
        </DescriptionList>
      </div>
      {([2, 3, 4] as const).map((n) => (
        <div key={n} data-case={`horizontal-${n}`}>
          <DescriptionList layout="horizontal" aria-label={`Horizontal, ${n} items`}>
            <Items n={n} />
          </DescriptionList>
        </div>
      ))}
      <div data-case="values">
        <DescriptionList aria-label="Values">
          <DescriptionItem label="Amount" amount={694842} />
          <DescriptionItem label="Negative amount" amount={-5000} />
          <DescriptionItem label="Date" date="2026-06-20" />
          <DescriptionItem label="Empty" />
          <DescriptionItem label="Empty string">{""}</DescriptionItem>
          <DescriptionItem label="Account number" copyable copyValue="401240023545">
            4012 4002 3545
          </DescriptionItem>
        </DescriptionList>
      </div>
      <div data-case="french" lang="fr">
        <DescriptionList layout="inline" locale="fr-RW" text={{ empty: "Non renseigné", copy: "Copier", copied: "copié" }} aria-label="Détails">
          <DescriptionItem label="Revenu mensuel de la pension avant déductions" amount={394654} />
          <DescriptionItem label="Date d'entrée en vigueur" date="2024-10-01" />
          <DescriptionItem label="Numéro de compte bancaire du bénéficiaire principal" copyable>
            401240023545401240023545
          </DescriptionItem>
          <DescriptionItem label="Téléphone" />
        </DescriptionList>
      </div>
    </main>
  );
}
