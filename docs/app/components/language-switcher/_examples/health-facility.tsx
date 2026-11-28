"use client";

import { Button } from "@/registry/ui/button";
import { LanguageSwitcher } from "@/registry/ui/language-switcher";

export function FacilityHeader() {
  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-12 rounded-lg border border-solid border-default bg-surface p-16">
      <div className="flex min-w-0 flex-col">
        <p className="m-0 text-content-bold text-primary">Ishema</p>
        <p className="m-0 text-caption-regular text-secondary">CHUK, Kigali</p>
      </div>
      <div className="flex items-center gap-8">
        <LanguageSwitcher defaultValue="fr" />
        <Button variant="outline" size="md" leadingIcon="scan-barcode">
          Vérifier un membre
        </Button>
      </div>
    </div>
  );
}
