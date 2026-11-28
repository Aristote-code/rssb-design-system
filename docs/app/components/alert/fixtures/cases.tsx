"use client";

import * as React from "react";
import { Alert, type AlertLayout, type AlertVariant } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";

/**
 * Test fixture (not in the nav, not indexed): every Alert variant x layout, with and without a
 * title, actions and dismiss, a live alert that changes after a press, a controlled one, and long
 * translated text, one per [data-case], for tests/alert.test.mjs and the review screenshots.
 */
const VARIANTS: AlertVariant[] = ["info", "success", "warning", "error"];
const LAYOUTS: AlertLayout[] = ["inline", "banner"];

export function AlertCases() {
  const [saved, setSaved] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(0);
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Alert fixtures</h1>
      {LAYOUTS.map((layout) => (
        <section key={layout} aria-label={`Layout ${layout}`} className="grid gap-12">
          <h2 className="text-content-bold">Layout {layout}</h2>
          {VARIANTS.map((v) => (
            <div key={v} data-case={`${v}-${layout}`}>
              <Alert variant={v} layout={layout} title="November contribution">
                Pay 45,000 RWF by 15 December.
              </Alert>
            </div>
          ))}
          <div data-case={`full-${layout}`}>
            <Alert
              variant="warning"
              layout={layout}
              title="Bank account not verified"
              onDismiss={() => setDismissed((n) => n + 1)}
              actions={
                layout === "inline" ? (
                  <>
                    <Button variant="link" size="sm">
                      Verify now
                    </Button>
                    <Button variant="link" size="sm">
                      Why this matters
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" size="sm">
                    Verify now
                  </Button>
                )
              }
            >
              Pension payments are on hold until it is.
            </Alert>
            <Button variant="outline" size="sm" data-testid={`after-${layout}`}>
              Next control
            </Button>
          </div>
        </section>
      ))}
      <p data-testid="dismissed" data-count={dismissed}>
        Dismissed {dismissed}
      </p>
      <section aria-label="Message only" className="grid gap-12">
        <div data-case="message-only">
          <Alert variant="error">Payment failed.</Alert>
        </div>
        <div data-case="title-only">
          <Alert variant="success" title="Claim submitted" />
        </div>
      </section>
      <section aria-label="Live" className="grid gap-12">
        <Button data-testid="save" className="justify-self-start" onClick={() => setSaved(true)}>
          Save
        </Button>
        <div data-case="live">
          <Alert live="polite" variant="success" open={saved}>
            Contact details saved.
          </Alert>
        </div>
        <div data-case="assertive">
          <Alert live="assertive" variant="error">
            Payment failed.
          </Alert>
        </div>
      </section>
      <section aria-label="Long text" className="grid gap-12">
        <div data-case="long-fr" lang="fr">
          <Alert variant="warning" title="Cotisation de novembre à payer dans 3 jours" text={{ warning: "Avertissement", dismiss: "Fermer" }} onDismiss={() => {}}>
            Payez 45 000 RWF avant le 15 décembre pour éviter une pénalité de retard calculée chaque mois.
          </Alert>
        </div>
        <div data-case="long-banner-rw" lang="rw">
          <Alert layout="banner" variant="info" title="Imirimo yo kuvugurura sisitemu" text={{ info: "Amakuru" }} actions={<Button variant="outline" size="sm">Menya byinshi</Button>}>
            Serivisi zo kuri interineti ntizizaboneka ku wa Gatandatu kuva saa yine z&apos;ijoro kugeza saa munani.
          </Alert>
        </div>
      </section>
    </main>
  );
}
