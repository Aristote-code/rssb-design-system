"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

/* The × button's name is "Retirer" and the label: one function from the translation files names every tag. */
const FRENCH = { remove: (label: string) => `Retirer ${label}` };

export function TagsInThreeLanguages() {
  return (
    <div className="grid gap-12">
      <TagGroup lang="fr" label="Filtres actifs">
        <Tag text={FRENCH} onRemove={() => {}}>
          Statut : en retard de paiement
        </Tag>
        <Tag text={FRENCH} onRemove={() => {}}>
          Secteur : organisations non gouvernementales
        </Tag>
      </TagGroup>
      <TagGroup lang="rw" label="Akayunguruzo">
        <Tag defaultSelected onSelectedChange={() => {}}>
          Byarishyuwe
        </Tag>
        <Tag onSelectedChange={() => {}}>Byarengeje igihe</Tag>
      </TagGroup>
    </div>
  );
}
