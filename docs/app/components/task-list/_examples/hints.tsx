import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function TaskHints() {
  return (
    <TaskList title="Before you can apply">
      <TaskListItem href="#id" title="Confirm your identity" status="completed" hint="Checked with NIDA on 20 Nov 2026" />
      <TaskListItem href="#medical" title="Medical report" status="not-started" hint="From a doctor at a public hospital, less than 3 months old" />
      <TaskListItem title="Medical board appointment" status="cannot-start" hint="Upload the medical report first" />
    </TaskList>
  );
}
