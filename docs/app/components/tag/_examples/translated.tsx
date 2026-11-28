"use client";

import { Tag, TagGroup } from "@/registry/ui/tag";

export function TagsInThreeLanguages() {
  return (
    <div className="grid gap-12">
      <TagGroup lang="fr" label="Filtres actifs">
        <Tag removeLabel="Retirer Statut : en retard de paiement" onRemove={() => {}}>
          Statut : en retard de paiement
        </Tag>
        <Tag removeLabel="Retirer Secteur : organisations non gouvernementales" onRemove={() => {}}>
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
