import { TaskList, TaskListItem } from "@/registry/ui/task-list";

export function EmployerOnboarding() {
  return (
    <TaskList title="Register your company">
      <TaskListItem href="#company-details" title="Company details" status="completed" />
      <TaskListItem href="#bank-account" title="Bank account for contributions" status="completed" />
      <TaskListItem href="#employees" title="Add your employees" status="in-progress" hint="12 of 40 employees added" />
      <TaskListItem href="#documents" title="Upload documents" status="not-started" hint="Certificate of incorporation and TIN certificate" />
      <TaskListItem title="Check and send" status="cannot-start" hint="Finish every task above first" />
    </TaskList>
  );
}
