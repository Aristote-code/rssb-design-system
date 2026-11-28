import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { LookupResult } from "@/registry/ui/lookup";

/* Found and eligible: the summary, the details, a success Alert and Confirm. */
export function Eligible() {
  return (
    <LookupResult
      status="eligible"
      name="Mukeshimana Claudine"
      meta="RSSB number 10533127B"
      eligibility={{ title: "Medical cover is active", description: "Covered until 31 December 2026." }}
      actions={
        <>
          <Button variant="outline">Cancel</Button>
          <Button leadingIcon="tick-circle">Confirm visit</Button>
        </>
      }
    >
      <DescriptionList columns={2} aria-label="Member details">
        <DescriptionItem label="Date of birth" date="1991-03-14" />
        <DescriptionItem label="Scheme">Medical insurance</DescriptionItem>
      </DescriptionList>
    </LookupResult>
  );
}
