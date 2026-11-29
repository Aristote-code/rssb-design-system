"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { DescriptionItem, DescriptionList } from "@/registry/ui/description-list";
import { checkIdNumber } from "@/registry/ui/id-number-input";
import { Lookup, LookupResult, type LookupStatus } from "@/registry/ui/lookup";

/* Health facility: check a member's medical cover before treatment. Try 1199580023450022 (covered),
   10388211C (not covered) or any other number (not found). */
export function CheckCover() {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<LookupStatus | null>(null);
  const [error, setError] = React.useState<string>();
  const [confirmed, setConfirmed] = React.useState(false);

  const lookup = (q: string) => {
    setConfirmed(false);
    const problem = checkIdNumber("national-id-or-rssb", q);
    if (problem) {
      setError(problem);
      setStatus(null);
      return;
    }
    setError(undefined);
    setQuery(q);
    setStatus("loading");
    setTimeout(() => setStatus(q === "1199580023450022" || q === "10467015E" ? "eligible" : q === "10388211C" ? "ineligible" : "not-found"), 700);
  };
  const reset = () => setStatus(null);

  return (
    <Lookup
      label="National ID or RSSB number"
      idKind="national-id-or-rssb"
      hint="16 digits for a National ID, or 8 numbers and a letter for an RSSB number"
      error={error}
      defaultValue="1 1995 8 0023450 0 22"
      loading={status === "loading"}
      onLookup={lookup}
    >
      {status === "loading" && <LookupResult status="loading" query={query} />}
      {status === "eligible" && (
        <LookupResult
          status="eligible"
          name="Uwase Diane"
          meta="RSSB number 10467015E"
          statusLabel="Covered"
          eligibility={
            confirmed
              ? { title: "Visit confirmed", description: "Visit V-2026-55102 is open. Bill RSSB for 85% of the cost." }
              : { title: "Medical cover is active", description: "Covered until 31 December 2026. The member pays 15% of the cost." }
          }
          actions={
            confirmed ? (
              <Button variant="outline" onClick={reset}>Check another member</Button>
            ) : (
              <>
                <Button variant="outline" onClick={reset}>Cancel</Button>
                <Button leadingIcon="tick-circle" onClick={() => setConfirmed(true)}>Confirm visit</Button>
              </>
            )
          }
        >
          <DescriptionList columns={2} aria-label="Member details">
            <DescriptionItem label="Date of birth" date="1991-03-14" />
            <DescriptionItem label="Scheme">Medical insurance</DescriptionItem>
            <DescriptionItem label="Employer">Umucyo Builders Ltd</DescriptionItem>
            <DescriptionItem label="Dependants">3</DescriptionItem>
          </DescriptionList>
        </LookupResult>
      )}
      {status === "ineligible" && (
        <LookupResult
          status="ineligible"
          name="Habimana Jean"
          meta="RSSB number 10388211C"
          statusLabel="Not covered"
          eligibility={{ title: "Contributions not paid since August 2026", description: "Treat the member as a private patient. Cover starts again when the employer pays." }}
          actions={<Button variant="outline" onClick={reset}>Check another member</Button>}
        >
          <DescriptionList columns={2} aria-label="Member details">
            <DescriptionItem label="Date of birth" date="1984-07-02" />
            <DescriptionItem label="Employer">Kivu Coffee Cooperative</DescriptionItem>
          </DescriptionList>
        </LookupResult>
      )}
      {status === "not-found" && (
        <LookupResult
          status="not-found"
          query={query}
          eligibility={{ title: `No member found for ${query}`, description: "Check the number with the member. A National ID has 16 digits." }}
          actions={<Button variant="outline" onClick={reset}>Try again</Button>}
        />
      )}
    </Lookup>
  );
}
