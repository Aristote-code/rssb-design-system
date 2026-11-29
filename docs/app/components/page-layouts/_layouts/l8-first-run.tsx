"use client";

import { NoEmployeesIllustration } from "@/registry/illustrations";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { PageHeader } from "@/registry/ui/page-header";
import { LayoutShell } from "./shell";

/* L8 First run or empty: PageHeader, then one centred EmptyState with its illustration and one primary Button. */
export function FirstRunLayout() {
  return (
    <LayoutShell id="l8" variant="employer" current="employees">
      <PageHeader titleAs="h2" title="Employees" />
      <EmptyState
        media={<NoEmployeesIllustration />}
        icon="profile-2user"
        title="No employees yet"
        description="Add your employees so you can declare their salaries every month."
        actions={<Button leadingIcon="add">Add employees</Button>}
      />
    </LayoutShell>
  );
}
