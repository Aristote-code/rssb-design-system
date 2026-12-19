"use client";

import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";

/* The side menu's card: one invitation, one action, and a Dismiss the product remembers. */
export function WantToGoFurther() {
  return (
    <div className="flex w-sidenav-width max-w-full flex-col bg-canvas p-16">
      <PromoCard
        variant="compact"
        title="Want to go further?"
        description="Contribute voluntarily and build a stronger pension."
        action={
          <Button variant="on-brand" asChild>
            <a href="#voluntary">Start contributing</a>
          </Button>
        }
        onDismiss={() => {}}
      />
    </div>
  );
}
