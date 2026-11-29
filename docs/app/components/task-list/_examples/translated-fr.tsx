"use client";

import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function TaskListFr() {
  return (
    <div lang="fr">
      <TaskList
        title="Enregistrer votre entreprise"
        text={{
          status: { "not-started": "Pas commencé", "in-progress": "En cours", completed: "Terminé", "cannot-start": "Pas encore possible" },
          summary: (done, total) => `Tâches terminées : ${done} sur ${total}`,
        }}
      >
        <TaskListItem href="#entreprise" title="Informations sur l'entreprise" status="completed" />
        <TaskListItem href="#compte" title="Compte bancaire pour les cotisations" status="in-progress" />
        <TaskListItem href="#employes" title="Ajouter vos employés" status="not-started" />
        <TaskListItem title="Vérifier et envoyer" status="cannot-start" hint="Terminez d'abord toutes les tâches ci-dessus" />
      </TaskList>
    </div>
  );
}
