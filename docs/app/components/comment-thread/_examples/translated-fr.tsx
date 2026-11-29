"use client";

import { CommentThread } from "@/registry/ui/comment-thread";

export function NotesFr() {
  return (
    <div lang="fr">
      <CommentThread
        label="Notes du dossier"
        currentUserId="u-1"
        text={{
          composerLabel: "Ajouter une note",
          composerHint: "Ce que vous avez constaté, décidé ou demandé",
          post: "Publier la note",
          emptyError: "Saisissez une note avant de publier",
          edited: "Modifiée",
          edit: "Modifier",
          delete: "Supprimer",
          editNamed: (t) => `Modifier la note de ${t}`,
          deleteNamed: (t) => `Supprimer la note de ${t}`,
        }}
        notes={[{ id: "f1", author: { id: "u-1", name: "Niyonzima Jean", role: "Inspecteur" }, time: "Hier", body: "Visite du chantier prévue le 4 décembre avec l'employeur." }]}
      />
    </div>
  );
}
