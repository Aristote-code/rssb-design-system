"use client";

import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";
import { LayoutShell } from "./shell";

/* L12 Confirmation: after sending something, the Confirmation is the main region's only content: the
   success icon, what happened, the reference to keep, what happens next and one Button. */
export function ConfirmationLayout() {
  return (
    <LayoutShell id="l12" variant="member" current="claims">
      <div className="py-48">
        <Confirmation
          titleAs="h2"
          title="Claim sent"
          description="We will reply by SMS within 10 working days."
          reference="CLM-2026-0142"
          nextSteps={["A claims officer checks your documents.", "We pay the refund within 5 days of approval."]}
          actions={
            <Button asChild>
              <a href="#l12-claims">Go to my claims</a>
            </Button>
          }
        />
      </div>
    </LayoutShell>
  );
}
