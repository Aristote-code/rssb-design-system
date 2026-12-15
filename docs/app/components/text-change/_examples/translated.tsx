import { TextChange } from "@/registry/ui/text-change";

/* French: the labels and the words screen readers hear come from the translation files. */
export function FrenchChange() {
  return (
    <TextChange
      lang="fr"
      text={{ before: "Avant", after: "Après", removed: "supprimé :", added: "ajouté :" }}
      before="Votre déclaration de novembre est due le 15 décembre."
      after="Votre déclaration de novembre est due le 20 décembre."
    />
  );
}
