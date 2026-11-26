"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { ErrorSummary } from "@/registry/ui/error-summary";
import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Lang = "rw" | "en" | "fr";

/* The summary's heading is one of the FieldTextProvider words of every form control, from the
   product's translation files. English needs none: it is the default. */
const words: Record<Lang, Partial<FieldText>> = {
  rw: { required: "(birakenewe)", optional: "(si ngombwa)", errorPrefix: "Ikosa:", errorSummaryTitle: "Hari ikibazo" },
  en: {},
  fr: { required: "(obligatoire)", optional: "(facultatif)", errorPrefix: "Erreur :", errorSummaryTitle: "Il y a un problème" },
};

const formText = {
  rw: {
    language: "Ikinyarwanda",
    nationalId: "Nimero y'indangamuntu",
    nationalIdHint: "Imibare 16 iri ku ndangamuntu yawe",
    nationalIdError: "Andika imibare 16 yose iri ku ndangamuntu yawe",
    phone: "Nimero ya telefone",
    phoneError: "Andika nimero ya telefone",
  },
  en: {
    language: "English",
    nationalId: "National ID number",
    nationalIdHint: "The 16 digits on your national ID",
    nationalIdError: "Enter all 16 digits of your national ID",
    phone: "Phone number",
    phoneError: "Enter a phone number",
  },
  fr: {
    language: "Français",
    nationalId: "Numéro de la carte d'identité nationale",
    nationalIdHint: "Les 16 chiffres de votre carte d'identité",
    nationalIdError: "Saisissez les 16 chiffres de votre carte d'identité",
    phone: "Numéro de téléphone",
    phoneError: "Saisissez un numéro de téléphone",
  },
};

export function SummaryInThreeLanguages() {
  const [lang, setLang] = React.useState<Lang>("rw");
  const base = React.useId();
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
        <div lang={lang} className="grid gap-24">
          <ErrorSummary
            errors={[
              { target: `${base}-national-id`, message: t.nationalIdError },
              { target: `${base}-phone`, message: t.phoneError },
            ]}
          />
          <Input
            id={`${base}-national-id`}
            label={t.nationalId}
            hint={t.nationalIdHint}
            error={t.nationalIdError}
            required
            name="nationalId"
            inputMode="numeric"
            spellCheck={false}
            defaultValue="1198580123456"
          />
          <Input id={`${base}-phone`} label={t.phone} error={t.phoneError} required type="tel" name="phone" autoComplete="tel" />
        </div>
      </FieldTextProvider>
    </div>
  );
}
