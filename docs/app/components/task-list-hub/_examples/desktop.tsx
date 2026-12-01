"use client";

import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/ui/card";
import { NoDocumentsIllustration } from "@/registry/illustrations";
import { PageHeader } from "@/registry/ui/page-header";
import { TaskList, TaskListItem, TaskListSummary } from "@/registry/ui/task-list";

/* L5 Form, task-list hub: a long registration split into tasks the employer does in any order and
   over several days. One summary line counts them; the tasks are grouped; each row is a link with
   its status as a word; the last task (Check and send) cannot start until the others are done, and
   says why. Help sits beside the list, not in it. */
export function EmployerRegistrationHub() {
  return (
    <>
      {/* The hub opens a group of tasks: its intro says what the page is for, with an illustration. */}
      <PageHeader title="Register your company" description="Six short tasks. Do them in any order; your answers are saved as you go." illustration={<NoDocumentsIllustration />} />
      <Alert variant="info" title="Saved on 27 November 2026">
        Your registration stays open for 30 days, until 27 December 2026.
      </Alert>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-32">
        <div className="flex flex-col gap-32">
          <TaskListSummary completed={3} total={6} />
          <TaskList title="Your company" titleAs="h2" showSummary={false}>
            <TaskListItem href="#company" title="Company details" status="completed" />
            <TaskListItem href="#address" title="Address and contact person" status="completed" />
            <TaskListItem href="#bank" title="Bank account for contributions" status="completed" />
          </TaskList>
          <TaskList title="Your employees" titleAs="h2" showSummary={false}>
            <TaskListItem href="#employees" title="Add your employees" status="in-progress" hint="12 of 40 employees added" />
            <TaskListItem href="#documents" title="Upload documents" status="not-started" hint="Certificate of incorporation and the TIN certificate" />
          </TaskList>
          <TaskList title="Send" titleAs="h2" showSummary={false}>
            <TaskListItem title="Check and send" status="cannot-start" hint="Finish every task above first" />
          </TaskList>
        </div>
        <Card className="w-sidenav-width">
          <CardHeader>
            <CardTitle as="h2">Need help?</CardTitle>
            <CardDescription>Call 4044, Monday to Friday, 8:00 to 17:00, or visit any RSSB branch.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="link" size="sm" trailingIcon="arrow-right">
              <a href="#guide">Read the registration guide</a>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
