"use client";

import { Button } from "@/registry/ui/button";
import { Confirmation } from "@/registry/ui/confirmation";

/* Cells for tests/confirmation.test.mjs. The first Confirmation is the page's h1, as in a product. */
export function ConfirmationCases() {
  return (
    <>
      <div data-case="full">
        <Confirmation
          title="Claim sent"
          description="We will reply by SMS within 10 working days."
          reference="CLM-2026-0142"
          nextSteps={["A claims officer checks your documents.", "We pay within 5 days of approval."]}
          actions={
            <>
              <Button variant="outline">Download receipt</Button>
              <Button>Go to my claims</Button>
            </>
          }
        >
          Questions? Call 4044.
        </Confirmation>
      </div>
      <div data-case="node">
        <Confirmation titleAs="h2" title="Application sent" nextSteps={<p className="m-0">Your own content</p>} actions={<Button>Track my application</Button>} />
      </div>
      <div data-case="minimal">
        <Confirmation titleAs="h2" title="Life certificate sent" />
      </div>
      <div data-case="rw" lang="rw">
        <Confirmation
          titleAs="h2"
          title="Ikirego cyoherejwe neza kandi cyakiriwe n'umukozi ushinzwe ibirego"
          reference="CLM-2026-0142"
          text={{ reference: "Nimero y'ikirego", nextSteps: "Ibikurikiraho", copy: "Koporora", copied: "Byakoporowe" }}
          nextSteps={["Umukozi asuzuma inyemezabuguzi yawe."]}
        />
      </div>
    </>
  );
}
