"use client";

import { FieldTextProvider, type FieldText } from "@/registry/ui/field";
import { Textarea } from "@/registry/ui/textarea";

/* One FieldTextProvider: the field's words and the count's words (functions of the count). */
const fr: Partial<FieldText> = {
  optional: "(Facultatif)",
  errorPrefix: "Erreur :",
  charactersRemaining: (n) => `Il vous reste ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"}`,
  charactersTooMany: (n) => `Vous avez ${n.toLocaleString("fr")} ${n <= 1 ? "caractère" : "caractères"} en trop`,
};

export function AccidentDescriptionInFrench() {
  return (
    <FieldTextProvider text={fr}>
      <div lang="fr">
        <Textarea
          label="Description détaillée des circonstances de l'accident survenu sur le lieu de travail"
          hint="Indiquez ce que vous faisiez, à quel endroit, à quelle heure et quelles parties du corps ont été blessées"
          required
          characterLimit={1000}
          rows={3}
          name="description"
          defaultValue="Je déchargeais des sacs de ciment d'un camion dans la cour du chantier de Kicukiro lorsque l'un des sacs a glissé."
        />
      </div>
    </FieldTextProvider>
  );
}
