"use client";

import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { Lookup, LookupResult } from "@/registry/ui/lookup";

/* Employer: add a new employee by looking them up first, so their RSSB number is right. */
export function AddEmployee() {
  return (
    <Lookup label="Employee's National ID" inputMode="numeric" defaultValue="1199870045670011" onLookup={() => {}}>
      <LookupResult
        status="eligible"
        name="Mukamana Alice"
        meta="RSSB number 10512390A"
        statusLabel="Can be added"
        eligibility={{ title: "Not on another payroll this month", description: "Her contributions from your company start in December 2026." }}
        actions={
          <>
            <Button variant="outline">Cancel</Button>
            <Button leadingIcon="user-add">Add to payroll</Button>
          </>
        }
      >
        <DescriptionList columns={2} aria-label="Employee details">
          <DescriptionItem label="Date of birth" date="1987-05-21" />
          <DescriptionItem label="Last employer">Kigali Fresh Foods</DescriptionItem>
        </DescriptionList>
      </LookupResult>
    </Lookup>
  );
}
