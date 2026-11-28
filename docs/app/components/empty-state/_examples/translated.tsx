"use client";
import { NoClaimsIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";

type Lang = "rw" | "en" | "fr";

/* Every word comes from the product's translation files: the empty state has none of its own. */
const text: Record<Lang, { language: string; title: string; description: string; action: string }> = {
  rw: {
    language: "Ikinyarwanda",
    title: "Nta busabe uratanga",
    description: "Nusaba indamunite y'ubuvuzi cyangwa iya pansiyo, izagaragara hano hamwe n'aho igeze.",
    action: "Tanga ubusabe",
  },
  en: {
    language: "English",
    title: "No claims yet",
    description: "When you claim a medical or pension benefit, it appears here with its status.",
    action: "Start a claim",
  },
  fr: {
    language: "Français",
    title: "Aucune demande pour l'instant",
    description: "Lorsque vous demandez une prestation médicale ou de pension, elle s'affiche ici avec son statut.",
    action: "Faire une demande",
  },
};

export function ClaimsInThreeLanguages() {
  const [lang, setLang] = React.useState<Lang>("rw");
  const t = text[lang];
  return (
    <div className="grid gap-24">
      <div role="group" aria-label="Language" className="flex flex-wrap justify-center gap-8">
        {(Object.keys(text) as Lang[]).map((l) => (
          <Button key={l} size="sm" variant={l === lang ? "primary" : "outline"} aria-pressed={l === lang} lang={l} onClick={() => setLang(l)}>
            {text[l].language}
          </Button>
        ))}
      </div>
      <div lang={lang}>
        <EmptyState media={<NoClaimsIllustration />} icon="receipt-text" title={t.title} description={t.description} actions={<Button leadingIcon="add">{t.action}</Button>} />
      </div>
    </div>
  );
}
