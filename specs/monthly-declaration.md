# Monthly declaration: rules for agents

A pattern, not a component: an employer declares a month's salaries from a payroll file (upload, check, fix the rows that failed, review the totals, submit, then pay). The page-level version of the Modal's bulk upload. It uses layout **L5 Form or wizard** ([Page layouts](../docs/app/components/page-layouts/page.tsx)) inside the [App shell](app-shell.md), built from [FormWizard](form-wizard.md), [FileUpload](file-upload.md), [ProgressBar](progress-bar.md), [ErrorSummary](error-summary.md), a [Table](table.md) of the rows that failed, [SummaryTotal](summary-total.md), a sticky [ActionFooter](action-footer.md), the submit [Modal](modal.md) and the [Confirmation](confirmation.md). Live page: `/components/monthly-declaration`.

**The decisions this page settles:** three steps (Upload payroll, Fix errors, Review and submit); a bad row never rejects the whole file; every error has its row number, the employee and the fix; the check is measured; submit asks in a Modal with a primary (not red) Button; the Confirmation leads to payment, which is its own flow.

## Don'ts

Each is checkable. `lint` is caught in the source, `render` in a browser, `review` by a person or agent. The checker reports the rule id.

| Don't | Caught by | Rule |
|---|---|---|
| Don't run the whole declaration in a Modal: it is a page with a FormWizard; the Modal upload is only for adding a few employees from a list. | review | `pattern/declaration-in-modal` |
| Don't reject the whole file for a few bad rows: list the rows that failed and let the employer fix them or declare the correct rows now. | review | `pattern/declaration-reject-whole-file` |
| Don't report an error without its row number, the employee and what to fix ("Row 7, Mukeshimana Aline: the National ID has 15 digits"). | review | `pattern/declaration-error-without-row` |
| Don't show file errors in a Toast, or list each row twice: the ErrorSummary at the top of the step counts the rows and links to the Table, which lists each row and what to fix. | review | `pattern/declaration-errors-toast` |
| Don't check a payroll file behind a Spinner: a ProgressBar with the rows checked ("15 of 24 rows checked"). | lint | `pattern/declaration-spinner-check` |
| Don't accept any spreadsheet: the hint names the RSSB template, the types and the size, and a wrong file says which columns are missing. | review | `pattern/declaration-no-template` |
| Don't submit without the totals: the review step shows the employees, the gross salaries and each scheme in a SummaryTotal. | review | `pattern/declaration-no-totals` |
| Don't submit on the first press: a Modal says what is declared and that changes then need a correction request. | review | `pattern/declaration-submit-unasked` |
| Don't make Submit declaration red: it cannot be undone but destroys nothing; the confirm Button is `primary`. | lint | `pattern/declaration-destructive-submit` |
| Don't disable Continue while rows have errors: Continue shows the ErrorSummary, or goes on with the correct rows when the employer chose that. | lint | `pattern/declaration-disabled-continue` |
| Don't end at "Submitted": the Confirmation gives the reference, the amount, the due date and Pay contributions. | review | `pattern/declaration-no-pay-next` |
| Don't split it into more steps than upload, fix and review: payment is its own flow, linked from the Confirmation. | review | `pattern/declaration-stepper-many` |

## Do's

- Say the month and the due date in the title and the description.
- Offer the RSSB template and the rows with errors as downloads.
- Skip the Fix errors step's list when every row is correct, with a status line that says so.
- Show a month that is already declared, with Ask for a correction, instead of a second upload.
- Keep the file and the step when the person leaves with Save and exit.

## Anatomy

1. **FormWizard**: The title with the month, the due date, the Stepper (Upload payroll, Fix errors, Review and submit), Save and exit.
2. **FileUpload (step 1)**: The payroll file: the template, types and size in the hint; the uploaded file as a FileUploadItem.
3. **ProgressBar**: While the file is checked: the rows checked, measured.
4. **ErrorSummary (step 2)**: How many rows need fixing, what the employer can do, and one link to the Table. The rows are listed only in the Table.
5. **Table (step 2)**: Row, employee and what to fix; every row in it is an error, so no Status column.
6. **Buttons (step 2)**: Upload corrected file (secondary) and Download rows with errors (outline).
7. **SummaryTotal (step 3)**: Employees, gross salaries, each scheme and the contributions to pay.
8. **ActionFooter (sticky)**: Back (outline) and Continue, or Submit declaration on the last step.
9. **Modal, then Confirmation**: What is declared and what submitting means; then the reference, the amount and Pay contributions.

## States

| State | What the screen shows |
|---|---|
| Loading | Checking the file: the uploaded file and a ProgressBar with the rows checked. |
| Empty | No employees registered: an EmptyState with NoEmployeesIllustration and Add employees. |
| No results | Not on this flow: the file has no search. Every row is correct: a status line replaces the error list. |
| Error | The file is not the template: the FileUploadItem in error with the missing columns, Try again and Remove. |
| Permission denied | Someone without the Accountant role: an EmptyState with NoAccessIllustration naming who can give it. |
| Already declared | An Alert with who submitted it and when, the reference and Ask for a correction. |

## Breakpoints

| Width | What changes |
|---|---|
| From 1024 | The Stepper beside or above the step as FormWizard draws it; the rows Table at full width. |
| 640 to 1023 | The Stepper above the step; the Table scrolls sideways if the reasons are long. |
| Below 640 | The Stepper shows the step count; the Table keeps its three columns and scrolls sideways if it must; Back and Continue stay in the sticky footer. |

## Writing

- The title names the month: "November 2026 declaration".
- Row errors name the row, the person and the fix: "Row 19, Habimana Eric: the salary is empty".
- The ErrorSummary title counts: "2 rows need fixing".
- Amounts carry the currency and the rate: "Pension, 6%", "RWF 873,600".
- French and Kinyarwanda column names in the template stay as the template prints them; never translate a column heading the file must match.

## Accessibility

- The ErrorSummary takes focus when the Fix errors step opens, so its count is read first.
- The ProgressBar is measured and says the rows checked in words.
- Each FormWizard step title takes focus on Continue and Back.
- The ErrorSummary's one link moves focus to the Table, whose caption names it: "Rows with errors".

## Prompts this pattern answers

| Prompt | What to build |
|---|---|
| "employer monthly declaration form" | Monthly declaration: FormWizard with Upload payroll, Fix errors, Review and submit, then the Confirmation with Pay contributions. |
| "upload payroll CSV with errors" | Monthly declaration, Fix errors step: ErrorSummary and the rows Table, Upload corrected file. A short list from a Modal is the Modal's bulk upload. |
| "register employees in bulk" | The same flow with an employee file: upload, fix the rows that failed, review the count, submit. |
| "correct last month's declaration" | The Already declared state: Ask for a correction opens the same flow with the month's file. |
| "bulk import with validation" | Monthly declaration: a measured check, the rows that failed with their numbers, never a rejection of the whole file. |

## Good examples

### Upload the payroll file

```tsx
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";

export function PayrollFile() {
  return (
    <FileUpload label="Payroll file" hint="CSV or XLSX from the RSSB template, up to 5 MB. One row per employee." required accept=".csv,.xlsx" maxSize={5 * 1024 * 1024}>
      <FileUploadItem name="payroll-nov-2026.xlsx" size={48230} fileType="spreadsheet" status="complete" onRemove={() => {}} />
    </FileUpload>
  );
}
```

### The rows that failed

```tsx
import { ErrorSummary } from "@/components/ui/error-summary";

export function RowErrors() {
  return (
    <ErrorSummary
      title="2 rows need fixing"
      description="Fix them in your file and upload it again, or declare the 22 correct rows now."
      errors={[{ message: "See the 2 rows and what to fix in each", target: "rows-with-errors" }]}
    />
  );
}
```

### Checking the file, measured

```tsx
import { ProgressBar } from "@/components/ui/progress-bar";

export function Checking() {
  return <ProgressBar label="Checking your file" value={62} valueText="15 of 24 rows checked" />;
}
```

### Submitted, with what to do next

```tsx
import { Button } from "@/components/ui/button";
import { Confirmation } from "@/components/ui/confirmation";

export function Submitted() {
  return (
    <Confirmation
      title="November declaration submitted"
      description="Umucyo Builders Ltd declared 24 employees and RWF 2,184,000 in contributions."
      reference="DCL-2026-11-00418"
      nextSteps={["Pay RWF 2,184,000 by 15 December 2026 to avoid a penalty."]}
      actions={<Button asChild><a href="/payments/new">Pay contributions</a></Button>}
    />
  );
}
```

## Bad examples, with the fix

### The whole file rejected in a Toast, behind a spinner

```tsx bad unknown-prop
import { Spinner } from "@/components/ui/spinner";
import { Toast } from "@/components/ui/toast";

export function Wrong() {
  return (
    <>
      <Spinner label="Checking" percent={62} />
      <Toast variant="error" title="Invalid file" />
    </>
  );
}
```

Fix: a ProgressBar with the rows checked, then the count in the ErrorSummary and each row that failed in the Table; the correct rows can still be declared (`pattern/declaration-spinner-check`, `pattern/declaration-reject-whole-file`, `pattern/declaration-errors-toast`).

### A red Submit (review only)

```tsx bad
import { Button } from "@/components/ui/button";

export function RedSubmit() {
  return <Button variant="destructive">Submit declaration</Button>;
}
```

Fix: Submit declaration is primary in the Modal; it cannot be undone but destroys nothing (`pattern/declaration-destructive-submit`).
