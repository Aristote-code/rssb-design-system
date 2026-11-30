"use client";

/**
 * The Do "The count in French" of Textarea's Figma page, with the words of specs/textarea.md. The
 * count and its words are functions, so the provider that sets them sits in a client component.
 */
import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Textarea } from "@/registry/ui/textarea";

const fr: Partial<FieldText> = {
  optional: "(Facultatif)",
  errorPrefix: "Erreur :",
  characterCount: (n, limit) => `${n.toLocaleString("fr")}/${limit.toLocaleString("fr")}`,
  charactersRemaining: (n) => `Il vous reste ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"}`,
  charactersTooMany: (n) => `Vous avez ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"} en trop`,
};

export function FrenchAppeal() {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr" className="flex w-full">
        <Textarea label="Motif de votre recours" required characterLimit={1000} tabIndex={-1} className="w-full" />
      </div>
    </FieldTextProvider>
  );
}
