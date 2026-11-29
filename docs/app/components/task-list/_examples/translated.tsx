"use client";

import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function TaskListRw() {
  return (
    <div lang="rw">
      <TaskList
        title="Iyandikishe muri Ejo Heza"
        text={{
          status: { "not-started": "Ntibiratangira", "in-progress": "Birakorwa", completed: "Byarangiye", "cannot-start": "Ntibirashoboka" },
          summary: (done, total) => `Imirimo ${done} kuri ${total} yarangiye`,
        }}
      >
        <TaskListItem href="#ibikuranga" title="Ibikuranga" status="completed" />
        <TaskListItem href="#umusanzu" title="Umusanzu uzajya utanga" status="in-progress" hint="Hitamo amafaranga n'igihe uzajya uyatanga" />
        <TaskListItem href="#abazungura" title="Abazungura" status="not-started" />
        <TaskListItem title="Reba kandi wohereze" status="cannot-start" hint="Banza urangize imirimo yose iri hejuru" />
      </TaskList>
    </div>
  );
}
