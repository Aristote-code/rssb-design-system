import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { NovemberDeclaration } from "./_examples/desktop";
import { DeclarationFixPhone } from "./_examples/phone";
import { DeclarationAlreadySent, DeclarationChecking, DeclarationNoAccess, DeclarationNoEmployees, DeclarationWrongFile } from "./_examples/states";

export const metadata: Metadata = { title: "Monthly declaration" };

const ID = "monthly-declaration";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Monthly declaration",
  purpose: "An employer declares a month's salaries from a payroll file: upload, check, fix the rows that failed, review the totals, submit, then pay. The page-level version of a bulk upload.",
  layout: { code: "L5", name: "Form or wizard", anchor: "l5-form" },
  examples: [
    {
      id: "employer",
      title: "Employer: declaring November at 1280",
      notes: [
        "Three steps in a FormWizard: Upload payroll, Fix errors, Review and submit. The rows that failed are listed with their row number, the employee and what to fix, as text the employer can match to their file.",
        "Continue to Fix errors, press Upload corrected file, then review the totals. Submit declaration asks in a Modal; the result is the Confirmation with the amount to pay.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="employer" width="full">
          <Screen id="declaration-desktop" variant="employer" current="declarations">
            <NovemberDeclaration />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "fix-phone",
      title: "Employer: the Fix errors step at 390",
      notes: ["The Stepper shrinks to the step count; the errors and the corrected file share the step; Back and Continue stay in the sticky footer."],
      code: src("phone"),
      render: (
        <ExampleWidth id="fix-phone" width="form">
          <Phone id="declaration-phone" variant="employer" current="declarations">
            <DeclarationFixPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/declaration-in-modal", check: "review", text: <>Don&apos;t run the whole declaration in a Modal: it is a page with a FormWizard; the Modal upload is only for adding a few employees from a list.</> },
    { rule: "pattern/declaration-reject-whole-file", check: "review", text: <>Don&apos;t reject the whole file for a few bad rows: list the rows that failed and let the employer fix them or declare the correct rows now.</> },
    { rule: "pattern/declaration-error-without-row", check: "review", text: <>Don&apos;t report an error without its row number, the employee and what to fix (&quot;Row 7, Mukeshimana Aline: the National ID has 15 digits&quot;).</> },
    { rule: "pattern/declaration-errors-toast", check: "review", text: <>Don&apos;t show file errors in a Toast: they go in the ErrorSummary at the top of the step and in the Table of rows.</> },
    { rule: "pattern/declaration-spinner-check", check: "lint", text: <>Don&apos;t check a payroll file behind a Spinner: a ProgressBar with the rows checked (&quot;15 of 24 rows checked&quot;).</> },
    { rule: "pattern/declaration-no-template", check: "review", text: <>Don&apos;t accept any spreadsheet: the hint names the RSSB template, the types and the size, and a wrong file says which columns are missing.</> },
    { rule: "pattern/declaration-no-totals", check: "review", text: <>Don&apos;t submit without the totals: the review step shows the employees, the gross salaries and each scheme in a SummaryTotal.</> },
    { rule: "pattern/declaration-submit-unasked", check: "review", text: <>Don&apos;t submit on the first press: a Modal says what is declared and that changes then need a correction request.</> },
    { rule: "pattern/declaration-destructive-submit", check: "lint", text: <>Don&apos;t make Submit declaration red: it cannot be undone but destroys nothing; the confirm Button is <Code>primary</Code>.</> },
    { rule: "pattern/declaration-disabled-continue", check: "lint", text: <>Don&apos;t disable Continue while rows have errors: Continue shows the ErrorSummary, or goes on with the correct rows when the employer chose that.</> },
    { rule: "pattern/declaration-no-pay-next", check: "review", text: <>Don&apos;t end at &quot;Submitted&quot;: the Confirmation gives the reference, the amount, the due date and Pay contributions.</> },
    { rule: "pattern/declaration-stepper-many", check: "review", text: <>Don&apos;t split it into more steps than upload, fix and review: payment is its own flow, linked from the Confirmation.</> },
  ],
  dos: [
    "Say the month and the due date in the title and the description.",
    "Offer the RSSB template and the rows with errors as downloads.",
    "Skip the Fix errors step's list when every row is correct, with a status line that says so.",
    "Show a month that is already declared, with Ask for a correction, instead of a second upload.",
    "Keep the file and the step when the person leaves with Save and exit.",
  ],
  anatomy: [
    { part: "FormWizard", what: "The title with the month, the due date, the Stepper (Upload payroll, Fix errors, Review and submit), Save and exit." },
    { part: "FileUpload (step 1)", what: "The payroll file: the template, types and size in the hint; the uploaded file as a FileUploadItem." },
    { part: "ProgressBar", what: "While the file is checked: the rows checked, measured." },
    { part: "ErrorSummary (step 2)", what: "How many rows need fixing and what the employer can do; each row as a line without a link." },
    { part: "Table (step 2)", what: "Row, employee, what to fix, and a Badge Error with its icon." },
    { part: "Buttons (step 2)", what: "Upload corrected file (secondary) and Download rows with errors (outline)." },
    { part: "SummaryTotal (step 3)", what: "Employees, gross salaries, each scheme and the contributions to pay." },
    { part: "ActionFooter (sticky)", what: "Back (outline) and Continue, or Submit declaration on the last step." },
    { part: "Modal, then Confirmation", what: "What is declared and what submitting means; then the reference, the amount and Pay contributions." },
  ],
  states: [
    { state: "Loading", what: "Checking the file: the uploaded file and a ProgressBar with the rows checked.", example: { id: "state-loading", title: "Checking the file", code: src("states", "DeclarationChecking"), render: <ExampleWidth id="state-loading" width="form"><DeclarationChecking /></ExampleWidth> } },
    { state: "Empty", what: "No employees registered: an EmptyState with NoEmployeesIllustration and Add employees.", example: { id: "state-empty", title: "No employees yet", code: src("states", "DeclarationNoEmployees"), render: <ExampleWidth id="state-empty" width="form"><DeclarationNoEmployees /></ExampleWidth> } },
    { state: "No results", what: "Not on this flow: the file has no search. Every row is correct: a status line replaces the error list." },
    { state: "Error", what: "The file is not the template: the FileUploadItem in error with the missing columns, Try again and Remove.", example: { id: "state-error", title: "Not the template", code: src("states", "DeclarationWrongFile"), render: <ExampleWidth id="state-error" width="form"><DeclarationWrongFile /></ExampleWidth> } },
    { state: "Permission denied", what: "Someone without the Accountant role: an EmptyState with NoAccessIllustration naming who can give it.", example: { id: "state-no-access", title: "Not allowed to declare", code: src("states", "DeclarationNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><DeclarationNoAccess /></ExampleWidth> } },
    { state: "Already declared", what: "An Alert with who submitted it and when, the reference and Ask for a correction.", example: { id: "state-sent", title: "Already declared", code: src("states", "DeclarationAlreadySent"), render: <ExampleWidth id="state-sent" width="form"><DeclarationAlreadySent /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The Stepper beside or above the step as FormWizard draws it; the rows Table at full width." },
    { width: "640 to 1023", what: "The Stepper above the step; the Table scrolls sideways if the reasons are long." },
    { width: "Below 640", what: "The Stepper shows the step count; the ErrorSummary carries the rows; Back and Continue stay in the sticky footer." },
  ],
  writing: [
    "The title names the month: \"November 2026 declaration\".",
    "Row errors name the row, the person and the fix: \"Row 19, Habimana Eric: the salary is empty\".",
    "The ErrorSummary title counts: \"2 rows need fixing\".",
    "Amounts carry the currency and the rate: \"Pension, 6%\", \"RWF 873,600\".",
    "French and Kinyarwanda column names in the template stay as the template prints them; never translate a column heading the file must match.",
  ],
  a11y: [
    "The ErrorSummary takes focus when the Fix errors step opens, so its count is read first.",
    "The ProgressBar is measured and says the rows checked in words.",
    "Each FormWizard step title takes focus on Continue and Back.",
    "Error is a word in the Badge, with its icon, never colour alone.",
  ],
  prompts: [
    { prompt: "employer monthly declaration form", build: "Monthly declaration: FormWizard with Upload payroll, Fix errors, Review and submit, then the Confirmation with Pay contributions." },
    { prompt: "upload payroll CSV with errors", build: "Monthly declaration, Fix errors step: ErrorSummary and the rows Table, Upload corrected file. A short list from a Modal is the Modal's bulk upload." },
    { prompt: "register employees in bulk", build: "The same flow with an employee file: upload, fix the rows that failed, review the count, submit." },
    { prompt: "correct last month's declaration", build: "The Already declared state: Ask for a correction opens the same flow with the month's file." },
    { prompt: "bulk import with validation", build: "Monthly declaration: a measured check, the rows that failed with their numbers, never a rejection of the whole file." },
  ],
};

export default function MonthlyDeclarationPage() {
  return <PatternDocPage pattern={pattern} />;
}
