"use client";

import { NoAccessIllustration, NoEmployeesIllustration } from "@/registry/illustrations";
import { Alert } from "@/registry/ui/alert";
import { Button } from "@/registry/ui/button";
import { EmptyState } from "@/registry/ui/empty-state";
import { FileUploadItem } from "@/registry/ui/file-upload";
import { ProgressBar } from "@/registry/ui/progress-bar";

/* Checking the file: a measured ProgressBar with the rows done, never a spinner on a long check. */
export function DeclarationChecking() {
  return (
    <div className="flex flex-col gap-16">
      <ul className="m-0 list-none p-0">
        <FileUploadItem name="payroll-nov-2026.xlsx" size={48230} fileType="spreadsheet" status="complete" />
      </ul>
      <ProgressBar label="Checking your file" value={62} valueText="15 of 24 rows checked" />
    </div>
  );
}

/* No employees registered yet: nothing can be declared until they are added. */
export function DeclarationNoEmployees() {
  return (
    <EmptyState
      media={<NoEmployeesIllustration />}
      title="Add your employees first"
      description="A declaration lists the salaries of your registered employees. Add them one by one or from a file."
      actions={<Button>Add employees</Button>}
    />
  );
}

/* The file is not the RSSB template: say which columns are missing and where to get the template. */
export function DeclarationWrongFile() {
  return (
    <ul className="m-0 list-none p-0">
      <FileUploadItem name="salaries.xlsx" size={21800} fileType="spreadsheet" status="error" error="This is not the RSSB template: the columns National ID and Gross salary are missing." onRetry={() => {}} onRemove={() => {}} />
    </ul>
  );
}

/* Only the account's administrator or accountant declares. */
export function DeclarationNoAccess() {
  return <EmptyState media={<NoAccessIllustration />} title="You cannot declare for this company" description="Ask Uwase Mutoni, your administrator, to give you the Accountant role." />;
}

/* Already submitted for this month: show it, and the way to ask for a correction. */
export function DeclarationAlreadySent() {
  return (
    <Alert variant="info" title="November is already declared" actions={<Button size="sm" variant="link">Ask for a correction</Button>}>
      Submitted on 28 November 2026 by Uwase Mutoni, reference DCL-2026-11-00418.
    </Alert>
  );
}
