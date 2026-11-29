import { TaskList, TaskListItem, TaskListSummary } from "@/registry/ui/task-list";

export function GroupedTasks() {
  return (
    <div className="flex flex-col gap-32">
      <TaskListSummary completed={3} total={6} />
      <TaskList title="Your company" showSummary={false}>
        <TaskListItem href="#company" title="Company details" status="completed" />
        <TaskListItem href="#owners" title="Owners and directors" status="completed" />
        <TaskListItem href="#bank" title="Bank account" status="completed" />
      </TaskList>
      <TaskList title="Your employees" showSummary={false}>
        <TaskListItem href="#employees" title="Add your employees" status="in-progress" />
        <TaskListItem href="#salaries" title="Salaries for this month" status="not-started" />
        <TaskListItem title="First declaration" status="cannot-start" hint="Add your employees first" />
      </TaskList>
    </div>
  );
}
