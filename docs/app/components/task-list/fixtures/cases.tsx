"use client";

import { TaskList, TaskListItem } from "@/registry/ui/task-list";

/* Client cell: the translated summary is a function, which a server page cannot pass. */
export function RwCase() {
  return (
    <div data-case="rw" lang="rw">
      <TaskList
        title="Iyandikishe muri Ejo Heza"
        text={{ status: { completed: "Byarangiye", "not-started": "Ntibiratangira" }, summary: (d, t) => `Imirimo ${d} kuri ${t} yarangiye` }}
      >
        <TaskListItem href="#f" title="Ibikuranga by'umunyamuryango n'aho atuye mu karere ka Gasabo" status="completed" />
        <TaskListItem href="#g" title="Abazungura" status="not-started" hint="Abazahabwa ubwizigame bwawe nupfa" />
      </TaskList>
    </div>
  );
}
