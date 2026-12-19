"use client";

import { NoContributionsIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";

/* A banner with a picture at the end that rises past the top edge, and a Dismiss. The picture is
   decorative and goes below 768. */
export function WithPicture() {
  return (
    <div className="pt-48">
      <PromoCard
        variant="banner"
        title="Pay your contributions by mobile money"
        description="Link your phone once and pay each month in a few taps."
        action={<Button variant="on-brand">Link my phone</Button>}
        media={<NoContributionsIllustration />}
        dismissible
        onDismiss={() => {}}
      />
    </div>
  );
}
