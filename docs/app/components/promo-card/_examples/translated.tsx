"use client";

import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";

/* In Kinyarwanda: the words grow, the card grows with them; Dismiss is translated too. */
export function MuKinyarwanda() {
  return (
    <div lang="rw" className="flex w-sidenav-width max-w-full flex-col bg-canvas p-16">
      <PromoCard
        variant="compact"
        title="Murashaka gukomeza?"
        description="Mutange imisanzu ku bushake mwubake pansiyo ikomeye."
        action={<Button variant="on-brand">Tangira gutanga</Button>}
        text={{ dismiss: "Funga" }}
      />
    </div>
  );
}
