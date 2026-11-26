"use client";

import * as React from "react";
import { FieldTextProvider } from "@/registry/ui/field";
import { SearchField } from "@/registry/ui/search-field";

/* About a phone's width: the box keeps at least search-field-min-width (192) and the Button its
   whole label. "Shakisha" fits beside the box; "Rechercher un membre" does not, so it wraps under
   the box. A placeholder cannot wrap: the label carries the full meaning and the placeholder stays
   short. Clear's name comes from FieldTextProvider. */
export function FindMemberLongLabels() {
  const [fr, setFr] = React.useState("");
  const [rw, setRw] = React.useState("");
  return (
    <div className="grid gap-24">
      <FieldTextProvider text={{ clearSearch: "Effacer la recherche" }}>
        <div lang="fr" className="grid gap-8">
          <SearchField
            size="lg"
            label="Rechercher un membre affilié par numéro de membre ou par nom"
            hideLabel={false}
            placeholder="Numéro ou nom"
            submitLabel="Rechercher un membre"
            name="q"
            defaultValue="Mukamana Josiane"
            onSearch={setFr}
          />
          <p role="status" className="text-caption-regular text-secondary">
            {fr ? `Résultats pour « ${fr} »` : ""}
          </p>
        </div>
      </FieldTextProvider>
      <FieldTextProvider text={{ clearSearch: "Siba ibyo washakishije" }}>
        <div lang="rw" className="grid gap-8">
          <SearchField
            size="lg"
            label="Shakisha umunyamuryango ukoresheje nimero ye cyangwa izina"
            hideLabel={false}
            placeholder="Nimero cyangwa izina"
            submitLabel="Shakisha"
            name="q"
            onSearch={setRw}
          />
          <p role="status" className="text-caption-regular text-secondary">
            {rw ? `Ibisubizo bya "${rw}"` : ""}
          </p>
        </div>
      </FieldTextProvider>
    </div>
  );
}
