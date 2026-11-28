"use client";

import { LanguageSwitcher } from "@/registry/ui/language-switcher";

export function TranslatedLabel() {
  return (
    <div className="flex flex-wrap items-center gap-16">
      <LanguageSwitcher label="Ururimi" defaultValue="rw" trigger="outline" />
      <LanguageSwitcher label="Langue" defaultValue="fr" trigger="outline" />
    </div>
  );
}
