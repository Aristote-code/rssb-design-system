"use client";

import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Lookup, LookupResult } from "@/registry/ui/lookup";

/* Officer: check a member's pension eligibility before opening an application. */
export function PensionEligibility() {
  return (
    <Lookup label="RSSB number" defaultValue="10467015E" onLookup={() => {}}>
      <LookupResult
        status="ineligible"
        name="Kamikazi Eliane"
        meta="RSSB number 10467015E"
        statusLabel="Not yet eligible"
        eligibility={{ title: "174 of 180 months contributed", description: "She can apply for an old-age pension from June 2027, or ask for a lump sum now." }}
        actions={
          <>
            <Button variant="outline">Check another member</Button>
            <Button variant="secondary">Start lump sum request</Button>
          </>
        }
      >
        <DescriptionList columns={2} aria-label="Pension details">
          <DescriptionItem label="Date of birth" date="1966-02-09" />
          <DescriptionItem label="Months contributed">174</DescriptionItem>
        </DescriptionList>
      </LookupResult>
    </Lookup>
  );
}
