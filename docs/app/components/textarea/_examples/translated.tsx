"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Textarea } from "@/registry/ui/textarea";

type Lang = "rw" | "en" | "fr";

/* All from the product's translation files, in one FieldTextProvider: the field's words and the
   count (its digits in the language's number format, and its words as functions of the count, so
   each language picks its own plural), with the form's label and hint beside them. English needs no
   provider: it is the default. */
const words: Record<Lang, Partial<FieldText>> = {
  rw: {
    optional: "(Si ngombwa)",
    errorPrefix: "Ikosa:",
    characterCount: (n, limit) => `${n.toLocaleString("en")}/${limit.toLocaleString("en")}`,
    charactersRemaining: (n) => `Usigaje inyuguti ${n.toLocaleString("en")}`,
    charactersTooMany: (n) => `Warengejeho inyuguti ${n.toLocaleString("en")}`,
  },
  en: {},
  fr: {
    optional: "(Facultatif)",
    errorPrefix: "Erreur :",
    characterCount: (n, limit) => `${n.toLocaleString("fr")}/${limit.toLocaleString("fr")}`,
    charactersRemaining: (n) => `Il vous reste ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"}`,
    charactersTooMany: (n) => `Vous avez ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"} en trop`,
  },
};

const formText = {
  rw: { language: "Ikinyarwanda", label: "Impamvu y'ubujurire bwawe", hint: "Sobanura impamvu utemera icyemezo cyafashwe" },
  en: { language: "English", label: "Reason for your appeal", hint: "Say why you think the decision is wrong" },
  fr: { language: "Français", label: "Motif de votre recours", hint: "Expliquez pourquoi vous pensez que la décision est erronée" },
};

export function AppealInThreeLanguages() {
  const [lang, setLang] = React.useState<Lang>("rw");
  const t = formText[lang];
  return (
    <div className="grid gap-24">
      <div role="group" aria-label="Language" className="flex flex-wrap gap-8">
        {(Object.keys(formText) as Lang[]).map((l) => (
          <Button key={l} size="sm" variant={l === lang ? "primary" : "outline"} aria-pressed={l === lang} lang={l} onClick={() => setLang(l)}>
            {formText[l].language}
          </Button>
        ))}
      </div>
      <FieldTextProvider text={words[lang]}>
        <div lang={lang}>
          <Textarea label={t.label} hint={t.hint} required characterLimit={1000} name="appealReason" />
        </div>
      </FieldTextProvider>
    </div>
  );
}
