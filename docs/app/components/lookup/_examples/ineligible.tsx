import { Button } from "@/registry/ui/button";
import { LookupResult } from "@/registry/ui/lookup";

/* Found but not eligible: why, what to do, and the way out. Never Confirm. */
export function Ineligible() {
  return (
    <LookupResult
      status="ineligible"
      name="Habimana Jean"
      meta="RSSB number 10388211C"
      statusLabel="Not covered"
      eligibility={{ title: "Contributions not paid since August 2026", description: "Treat the member as a private patient. Cover starts again when the employer pays." }}
      actions={<Button variant="outline">Check another member</Button>}
    />
  );
}
