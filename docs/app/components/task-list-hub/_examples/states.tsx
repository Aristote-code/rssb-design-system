"use client";

import { NoAccessIllustration } from "@/registry/illustrations";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/registry/ui/skeleton";
import { TaskList, TaskListItem } from "@/registry/ui/task-list";

/* Loading the saved registration: the summary line and the rows' shape. */
export function HubLoading() {
  return (
    <SkeletonGroup label="Loading your registration" className="flex flex-col gap-16">
      <Skeleton className="w-1/3" />
      <Skeleton shape="block" className="h-control-lg-height w-full" />
      <Skeleton shape="block" className="h-control-lg-height w-full" />
      <Skeleton shape="block" className="h-control-lg-height w-full" />
    </SkeletonGroup>
  );
}

/* Every task done: Check and send becomes a link, the one thing left. */
export function HubReady() {
  return (
    <TaskList title="Send" titleAs="h3" showSummary={false}>
      <TaskListItem href="#check" title="Check and send" status="not-started" hint="Everything is ready. Check your answers, then send." />
    </TaskList>
  );
}

/* Sent back by RSSB: say what to change, and mark that task in progress again. */
export function HubReturned() {
  return (
    <div className="flex flex-col gap-16">
      <Alert variant="warning" title="RSSB asked you to change one task">
        The TIN certificate is not readable. Upload a clearer copy by 10 December 2026.
      </Alert>
      <TaskList title="Your employees" titleAs="h3" showSummary={false}>
        <TaskListItem href="#documents" title="Upload documents" status="in-progress" hint="Upload a clearer TIN certificate" />
      </TaskList>
    </div>
  );
}

/* A task could not save: the work is kept on the device and the task stays in progress. */
export function HubSaveFailed() {
  return (
    <Alert variant="error" title="Bank account not saved" live="assertive" actions={<Button size="sm" variant="link">Try again</Button>}>
      We kept what you typed on this device. The task stays in progress until it saves.
    </Alert>
  );
}

/* Someone who is not the company's registered contact. */
export function HubNoAccess() {
  return <EmptyState media={<NoAccessIllustration />} title="This registration belongs to another person" description="Only Uwase Mutoni, who started it, can continue. Ask her to add you as a contact." />;
}
