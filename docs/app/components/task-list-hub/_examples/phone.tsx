"use client";

import { PageHeader } from "@/registry/ui/page-header";
import { TaskList, TaskListItem } from "@/registry/ui/task-list";

/* A member joins Ejo Heza on a phone, in Kinyarwanda: one TaskList with its own summary, the status
   words translated, each row a full-width target. */
export function EjoHezaJoinPhone() {
  return (
    <div lang="rw" className="flex flex-col gap-24">
      <PageHeader titleAs="h2" backHref="#home" backLabel="Ahabanza" title="Iyandikishe muri Ejo Heza" description="Kora imirimo uko ubishaka. Tubika buri murimo uko uwurangije." />
      <TaskList
        title="Imirimo yo kwiyandikisha"
        titleAs="h3"
        text={{
          status: { "not-started": "Ntibiratangira", "in-progress": "Birakorwa", completed: "Byarangiye", "cannot-start": "Ntibirashoboka" },
          summary: (done, total) => `Imirimo ${done} kuri ${total} yarangiye`,
        }}
      >
        <TaskListItem href="#about-you" title="Umwirondoro wawe" status="completed" />
        <TaskListItem href="#saving" title="Uko uzajya uzigama" status="in-progress" />
        <TaskListItem href="#beneficiary" title="Uzazungura ubwizigame" status="not-started" />
        <TaskListItem title="Reba kandi wohereze" status="cannot-start" hint="Banza urangize imirimo iri hejuru" />
      </TaskList>
    </div>
  );
}
