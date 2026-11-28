import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { PrintDocument } from "@/registry/ui/print-document";
import { SummaryTotal } from "@/registry/ui/summary-total";

/* Kinyarwanda: a receipt with longer labels. */
export function Translated() {
  return (
    <div lang="rw" className="w-full">
      <PrintDocument
        title="Inyemezabwishyu"
        reference="Inyemezabwishyu RCT-2026-118734"
        issued="Yatanzwe ku wa 28 Ugushyingo 2026"
        logo={<img src="/rssb-logo.svg" alt="RSSB" />}
        organisation={["Urwego rw'Ubwiteganyirize mu Rwanda", "KN 3 Rd, Kigali"]}
        meta={
          <DescriptionList columns={2} aria-label="Ibisobanuro by'ubwishyu">
            <DescriptionItem label="Umukoresha">Umucyo Builders Ltd</DescriptionItem>
            <DescriptionItem label="Igihe">Ugushyingo 2026</DescriptionItem>
          </DescriptionList>
        }
        footer={<p className="m-0">Iyi nyemezabwishyu ifite agaciro nta mukono.</p>}
      >
        <SummaryTotal title="Imisanzu yishyuwe" titleAs="h2" items={[{ label: "Pansiyo (6%)", value: "RWF 1,638,000" }, { label: "Impanuka z'akazi (2%)", value: "RWF 546,000" }]} label="Igiteranyo cyishyuwe" value="RWF 2,184,000" />
      </PrintDocument>
    </div>
  );
}
