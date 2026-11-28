import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { SummaryTotal } from "@/registry/ui/summary-total";

export function SurvivorReview() {
  return (
    <div className="grid gap-24 lg:grid-cols-2">
      <DescriptionList layout="inline">
        <DescriptionItem label="Deceased member">Chantal Maombi</DescriptionItem>
        <DescriptionItem label="RSSB number">10467015E</DescriptionItem>
        <DescriptionItem label="Date of death" date="2026-06-20" />
        <DescriptionItem label="Survivors">Spouse and 2 children</DescriptionItem>
      </DescriptionList>
      <SummaryTotal
        variant="highlight"
        title="Survivor's pension"
        items={[
          { label: "Spouse (50%)", value: "RWF 98,000" },
          { label: "Children (2 × 25%)", value: "RWF 98,000" },
        ]}
        label="Monthly total"
        value="RWF 196,000"
        description="From July 2026, with arrears paid in the first payment"
      />
    </div>
  );
}
