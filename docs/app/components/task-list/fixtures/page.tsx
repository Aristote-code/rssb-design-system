import type { Metadata } from "next";
import { TaskList, TaskListItem, TaskListSummary } from "@/registry/ui/task-list";
import { RwCase } from "./cases";

/** Test fixture (not in the nav, not indexed): every status, hints, a grouped summary and Kinyarwanda words, one per [data-case] cell, for tests/task-list.test.mjs. */
export const metadata: Metadata = { title: "Task list fixtures", robots: { index: false } };

export default function TaskListFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Task list fixtures</h1>
      <div data-case="statuses">
        <TaskList title="Register your company">
          <TaskListItem href="#a" title="Company details" status="completed" />
          <TaskListItem href="#b" title="Add your employees" status="in-progress" hint="12 of 40 employees added" />
          <TaskListItem href="#c" title="Upload documents" status="not-started" />
          <TaskListItem href="#d" title="Check and send" status="cannot-start" hint="Finish every task above first" />
        </TaskList>
      </div>
      <div data-case="grouped" className="flex flex-col gap-16">
        <TaskListSummary completed={1} total={3} />
        <TaskList title="Your company" showSummary={false}>
          <TaskListItem href="#e" title="Company details" status="completed" />
        </TaskList>
      </div>
      <RwCase />
    </main>
  );
}
