import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function TaskStatuses() {
  return (
    <TaskList aria-label="Task statuses" showSummary={false}>
      <TaskListItem href="#not-started" title="Personal details" status="not-started" />
      <TaskListItem href="#in-progress" title="Employment history" status="in-progress" />
      <TaskListItem href="#completed" title="Bank account" status="completed" />
      <TaskListItem title="Check and send" status="cannot-start" />
    </TaskList>
  );
}
