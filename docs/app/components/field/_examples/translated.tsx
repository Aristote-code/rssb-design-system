"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Input } from "@/registry/ui/input";

type Lang = "rw" | "en" | "fr";

/* Both come from the product's translation files: the field's own words (FieldText), and the
   form's labels, hints and errors. English needs no FieldText: it is the default. */
const fieldWords: Record<Lang, Partial<FieldText>> = {
  rw: {
    required: "(birakenewe)",
    optional: "(si ngombwa)",
    errorPrefix: "Ikosa:",
    show: "Erekana",
    hide: "Hisha",
    showPassword: "Erekana ijambobanga",
    hidePassword: "Hisha ijambobanga",
    passwordShown: "Ijambobanga ryawe riragaragara",
    passwordHidden: "Ijambobanga ryawe rirahishwe",
  },
  en: {},
  fr: {
    required: "(obligatoire)",
    optional: "(facultatif)",
    errorPrefix: "Erreur :",
    show: "Afficher",
    hide: "Masquer",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    passwordShown: "Votre mot de passe est affiché",
    passwordHidden: "Votre mot de passe est masqué",
  },
};

const formText = {
  rw: {
    language: "Ikinyarwanda",
    nationalId: "Nimero y'indangamuntu",
    nationalIdHint: "Imibare 16 iri ku ndangamuntu yawe",
    nationalIdError: "Andika imibare 16 yose iri ku ndangamuntu yawe",
    email: "Imeyili",
    password: "Ijambobanga",
  },
  en: {
    language: "English",
    nationalId: "National ID number",
    nationalIdHint: "The 16 digits on your national ID",
    nationalIdError: "Enter all 16 digits of your national ID",
    email: "Email address",
    password: "Password",
  },
  fr: {
    language: "Français",
    nationalId: "Numéro de la carte d'identité nationale",
    nationalIdHint: "Les 16 chiffres de votre carte d'identité",
    nationalIdError: "Saisissez les 16 chiffres de votre carte d'identité",
    email: "Adresse e-mail",
    password: "Mot de passe",
  },
};

export function SignUpInThreeLanguages() {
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
      <FieldTextProvider text={fieldWords[lang]}>
        <div lang={lang} className="grid gap-24">
          <Input
            label={t.nationalId}
            hint={t.nationalIdHint}
            error={t.nationalIdError}
            required
            name="nationalId"
            inputMode="numeric"
            spellCheck={false}
            defaultValue="1198580123456"
          />
          <Input label={t.email} type="email" name="email" autoComplete="email" />
          <Input label={t.password} required type="password" name="password" autoComplete="new-password" />
        </div>
      </FieldTextProvider>
    </div>
  );
}
