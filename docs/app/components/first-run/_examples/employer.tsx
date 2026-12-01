"use client";

import { NoEmployeesIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { PageHeader } from "@/registry/ui/page-header";

/* L8 First run, employer: the page keeps its PageHeader (the same title as the navigation item);
   the EmptyState with its drawing says what will appear and how to start. One primary action; a
   second way to start is secondary and comes first. No empty Table, no tour. */
export function NoEmployeesYet() {
  return (
    <>
      <PageHeader title="Employees" hideTitle />
      <EmptyState
        titleAs="h2"
        icon="profile-2user"
        media={<NoEmployeesIllustration />}
        title="No employees yet"
        description="Add your employees so you can declare their salaries every month. You can add them one by one or upload a list."
        actions={
          <>
            <Button variant="secondary" leadingIcon="document-upload">Upload a list</Button>
            <Button leadingIcon="add">Add employee</Button>
          </>
        }
      />
    </>
  );
}
