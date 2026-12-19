"use client";

import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";

/** Test fixture (not in the nav, not indexed): both variants, dismissible and not, a picture, and focus after a dismiss, one per [data-case]. */
export function PromoCardCases() {
  return (
    <main id="main" className="flex flex-col gap-24 p-24">
      <h1>Promo card fixtures</h1>
      <div data-case="compact" className="flex w-sidenav-width flex-col bg-canvas p-16">
        <PromoCard
          variant="compact"
          title="Want to go further?"
          description="Contribute voluntarily and build a stronger pension."
          action={<Button variant="on-brand">Start contributing</Button>}
          onDismiss={() => document.body.setAttribute("data-dismissed", "compact")}
        />
        <a href="#after" data-testid="after">
          Help and support
        </a>
      </div>
      <div data-case="banner">
        <PromoCard variant="banner" title="Save for your retirement" description="Join the voluntary scheme from 500 RWF a month." action={<Button variant="on-brand">Join the scheme</Button>} />
      </div>
      <div data-case="banner-dismissible" className="pt-48">
        <PromoCard
          variant="banner"
          title="Pay your contributions by mobile money"
          description="Link your phone once and pay each month in a few taps."
          action={<Button variant="on-brand">Link my phone</Button>}
          media={<span className="flex size-avatar-64 rounded-full bg-surface" />}
          dismissible
        />
      </div>
    </main>
  );
}
