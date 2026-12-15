# Prompt to layout guide: rules for agents

Not a component: how any request for an RSSB screen becomes one layout and one pattern. Every request maps to one of the twelve layouts in [Page layouts](../docs/app/components/page-layouts/page.tsx) and one pattern; the global rules are in [Patterns overview and rules](patterns-overview.md). Live page: `/components/prompt-to-layout`. The checker's layout lookup answers from the catalogue below.

## The resolution procedure

An agent, or a person, follows these steps for every screen it is asked for. The order matters.

1. **Find the closest intent** in the catalogue below: match what the person does on the screen (find, read, decide, enter, pay, book), not the words of the request.
2. **Take its layout and its pattern.** Read the pattern's page: its Don'ts first, then its anatomy and states.
3. **Build only from the components it lists,** in the pattern's order, each by its own spec. No other components, no hand-built look-alikes.
4. **If nothing fits,** take the closest intent anyway and put an `RSSB-GAP` marker where the screen needs more. Never a new layout.
5. **Run the checker** on the screen and fix every finding (see How rules are enforced).

## Rewrite a vague prompt

Before building, restate the request as: layout, pattern, the parts in order. These are the rewrites for requests that come up often.

| Asked | Layout | What to build |
|---|---|---|
| "make a nice dashboard for employers" | L6 Dashboard, employer variant | Dashboard pattern: PageHeader "Dashboard" with one sentence; one Alert warning for the declaration due, its action a link Button; a Grid of three StatCards (Employees declared, Contributions due (RWF) with Pay now, Last payment), never more than four; a Card with the contributions Chart (title and summary; CardTitle `size="lg"` beside the Table); the Recent declarations Table with View all. One primary at most. No greeting banner, no carousel. |
| "an admin page to manage claims" | L2 List or queue, staff | List page pattern: PageHeader with the count; StatCard tiles for what is waiting; the Table with its TableToolbar (title, SearchField sm, two to four FilterMenus); a Selection bar with Assign for ticked rows; Badge status with its icon; Pagination; EmptyState and no-results states. A claim opens its Record detail; deciding is Review and decide. |
| "let members update their info" | L7 Settings, member | Settings pattern: Tabs (Contact details, Messages, Consents); contact details are fields that end with Save changes; messages are a SwitchGroup that saves at once. A new bank account or ID is not a setting: it is a Form or wizard with a document check, opened from Settings. |
| "something to approve payments" | L4 Review and decide, maker-checker | Review and decide pattern: the payment's header and status; what the maker changed first; the documents in Drawers; the Timeline decision log; the sticky footer with Request changes and a work-gated Approve with its reason beside it; the decision in a Modal. |
| "a screen to upload stuff" | Ask what is uploaded, then L5 | A payroll or employee file: Monthly declaration. Documents for a claim: a FileUpload step of the Form wizard, or one task of a Task list hub. A photo of a face or an ID card: PhotoCapture in a Single-task flow. Never a page with a bare upload box. |

## Intent catalogue

65 intents across every RSSB product, grouped by product. The layout links to Page layouts, the pattern to its page.

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "build the pension applications queue" | L2 List or queue | [List page](list-page.md) | PageHeader, StatCard tiles, TableToolbar, FilterMenu, Table, Badge, Pagination |
| "work through pension applications one by one" | L2 List or queue | [Master-detail queue](master-detail.md) | MasterDetail, Table, Drawer below 1024, ActionFooter |
| "apply for old age pension" | L5 Form or wizard | [Form wizard](form-wizard.md) | FormWizard, Stepper, IdNumberInput, review step with Cards, Confirmation |
| "apply on behalf of a member" | L5 Form or wizard | [Form wizard](form-wizard.md) | Lookup as the first step, FormWizard, ActionFooter |
| "approve a pension application" | L4 Review and decide | [Review and decide](review-and-decide.md) | PageHeader, SectionNav, DescriptionList, DocumentItem, Drawer, ActionFooter, Modal |
| "show the pension calculation" | L3 Record detail | [Record detail](record-detail.md) | PageHeader, SummaryTotal highlight, DescriptionList, Table of periods |
| "track my pension application" | L3 Record detail | [Record detail](record-detail.md) | PageHeader with Badge, Timeline, DescriptionList, DocumentItem |
| "life certificate for pensioners" | L5 Form or wizard | [Single-task flow](single-task.md) | Alert, PhotoCapture, Checkbox, ActionFooter, Confirmation |
| "print a pension certificate" | L11 Print | [Print layout](print-document.md) | PrintDocument, QrCode, PrintButton |
| "schedule a medical board appointment" | L5 Form or wizard | [Appointment booking](appointment-booking.md) | PageHeader, Select (where), SlotPicker, Textarea, ActionFooter, Confirmation |
| "invalidity assessment form" | L5 Form or wizard | [Long form](long-form.md) | SectionNav, FormSection, Textarea, ActionFooter with autosave status |
| "stop a benefit" | L4 Review and decide | [Review and decide](review-and-decide.md) | Decision Modal with a reason (Select and Textarea), destructive-confirm, Timeline |
| "survivors claim the same dependants" | L4 Review and decide | [Reconciliation](reconciliation.md) | Table (one column per applicant and the civil register), Badge, ActionFooter |
| "deceased member's file" | L3 Record detail | [Record detail](record-detail.md) | PageHeader, Alert warning, Tabs, DescriptionList |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "report a workplace injury" | L5 Form or wizard | [Form wizard](form-wizard.md) | FormWizard, DatePicker, TimeInput, Textarea, FileUpload |
| "investigation form for an injury" | L5 Form or wizard | [Long form](long-form.md) | SectionNav, FormSection, Textarea, ActionFooter sticky with autosave status |
| "check an occupational injury claim" | L4 Review and decide | [Review and decide](review-and-decide.md) | What changed Table, DocumentItem in Drawers, Timeline decision log, decision Modal |
| "book an inspector visit to an employer" | L5 Form or wizard | [Appointment booking](appointment-booking.md) | SlotPicker with min and max, ActionFooter, Confirmation |
| "injury claims waiting for me" | L2 List or queue | [List page](list-page.md) | TableToolbar, FilterMenu, Table, Badge, Pagination |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "check a patient's CBHI cover" | L1 App shell | [Lookup and confirm](lookup.md) | Lookup, LookupResult, DescriptionList, Button Confirm visit |
| "submit a health facility claim" | L5 Form or wizard | [Form wizard](form-wizard.md) | FormWizard, Table of lines, AmountInput, SummaryTotal |
| "health facility claims list" | L2 List or queue | [List page](list-page.md) | TableToolbar, SearchField, FilterMenu, Table, Badge, Pagination, EmptyState |
| "returned claims to fix" | L2 List or queue | [List page](list-page.md) | Table filtered to Returned, Badge, the claim link opening its Record detail with Fix |
| "medical claims paid report" | L2 List or queue | [Statements and reports](statements.md) | SegmentedControl period, Card with Chart, Table with TableToolbar, Export, Print |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "request maternity leave" | L5 Form or wizard | [Form wizard](form-wizard.md) | FormWizard, DatePicker, FileUpload, review step |
| "maternity claim status" | L3 Record detail | [Record detail](record-detail.md) | PageHeader with Badge, Alert for what to do, Timeline, DocumentItem |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "Ejo Heza balance home" | L6 Dashboard | [Dashboard](dashboard.md) | PageHeader, task Card, StatCards (at most four), ListRowCard |
| "save in Ejo Heza / top up" | L5 Form or wizard | [Payment flow](payment-flow.md) | AmountInput, PhoneInput, SummaryTotal, waiting Modal, Confirmation |
| "join Ejo Heza" | L5 Form or wizard | [Task list hub](task-list-hub.md) | TaskList with its summary, TaskListItem, translated status words |
| "Ejo Heza statement" | L2 List or queue | [Statements and reports](statements.md) | SegmentedControl year, DescriptionList totals, Table stacked, download Button |
| "choose who inherits my savings" | L5 Form or wizard | [Form wizard](form-wizard.md) | Fieldset, Input, DatePicker, PhoneInput, ActionFooter |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "register an employer" | L5 Form or wizard | [Task list hub](task-list-hub.md) | TaskListSummary, TaskList per group, help Card |
| "employer dashboard" | L6 Dashboard | [Dashboard](dashboard.md) | Alert (due), Grid of StatCards, Card with Chart, Table with View all |
| "employer monthly declaration" | L5 Form or wizard | [Monthly declaration](monthly-declaration.md) | FormWizard, FileUpload, ErrorSummary, Table of rows, SummaryTotal, Modal, Confirmation |
| "upload payroll CSV with errors" | L5 Form or wizard | [Monthly declaration](monthly-declaration.md) | ProgressBar, ErrorSummary, Table of rows that failed, Upload corrected file |
| "register employees in bulk" | L5 Form or wizard | [Monthly declaration](monthly-declaration.md) | FileUpload, ErrorSummary, Table preview, Confirmation |
| "employees list" | L2 List or queue | [List page](list-page.md) | TableToolbar, SearchField, Table, Pagination, EmptyState NoEmployees |
| "pay contributions or a penalty" | L5 Form or wizard | [Payment flow](payment-flow.md) | SummaryTotal, CardSelectable methods, PhoneInput, waiting Modal, Confirmation |
| "contribution history" | L2 List or queue | [Statements and reports](statements.md) | SegmentedControl period, Table with total, Export |
| "receipt after paying" | L12 Confirmation | [Confirmation](confirmation.md) | Confirmation with the amount, reference, Download receipt |
| "a new employer with no employees" | L8 First run or empty | [First run and empty](first-run.md) | EmptyState with NoEmployeesIllustration, one primary Button |
| "employer contacts and users" | L7 Settings | [Settings](settings.md) | Tabs, FormSection, ListRowCard, Modal to add a user |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "member dashboard" | L6 Dashboard | [Dashboard](dashboard.md) | PageHeader, task Card with the primary, two StatCards, ListRowCard, BottomNavigation on phones |
| "show my claims" | L2 List or queue | [List page](list-page.md) | ListRowCard (short list) or Table, Badge, EmptyState NoClaims |
| "claim details with timeline" | L3 Record detail | [Record detail](record-detail.md) | PageHeader with Badge, Timeline, DescriptionList, DocumentItem |
| "download my statement" | L2 List or queue | [Statements and reports](statements.md) | SegmentedControl year, totals, Table stacked, Download (PDF) |
| "manage bank accounts" | L7 Settings | [Settings](settings.md) | ListRowCard per account, Modal to add, Badge for the main one |
| "consent and notification settings" | L7 Settings | [Settings](settings.md) | Tabs, FormSection, SwitchGroup (switch first, label after) |
| "add a dependant" | L5 Form or wizard | [Form wizard](form-wizard.md) | Short form or Drawer: Fieldset, IdNumberInput, DatePicker, ActionFooter |
| "change my phone number" | L5 Form or wizard | [Single-task flow](single-task.md) | PhoneInput, OtpInput, one primary Button, Confirmation |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "staff dashboard / work overview" | L6 Dashboard | [Dashboard](dashboard.md) | StatCard banner, up to six StatCards with trend, ListRowCard shortcuts, one Chart |
| "maker-checker review" | L4 Review and decide | [Review and decide](review-and-decide.md) | What changed Table, DescriptionList, Timeline decision log, work-gated Approve |
| "review each uploaded document" | L4 Review and decide | [Review and decide](review-and-decide.md) | DocumentItem, Drawer with DocumentViewer and RadioGroup, reviewed count |
| "assign cases to officers" | L2 List or queue | [List page](list-page.md) | Table with row selection, Assign in the Selection bar, Modal with SearchField and CardSelectable |
| "resolve duplicate members" | L4 Review and decide | [Reconciliation](reconciliation.md) | Comparison Table, Badge Same or Differs, CardSelectable, Modal |
| "unassigned and overdue cases" | L2 List or queue | [List page](list-page.md) | StatCard tiles, FilterMenu, Table, Badge, Pagination |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "call-centre case with notes" | L3 Record detail | [Support record](support-record.md) | Lookup, PageHeader, Tabs, CommentThread beside the record |
| "find a member" | L3 Record detail | [Support record](support-record.md) | Lookup (ID, RSSB number or phone), LookupResult, record header |
| "log a phone call" | L3 Record detail | [Support record](support-record.md) | CommentThread with Internal, newest first |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "report page with filters and export" | L2 List or queue | [Statements and reports](statements.md) | PageHeader period, Card with Chart, Table with TableToolbar, Export menu, Print |
| "monthly analytics for managers" | L2 List or queue | [Statements and reports](statements.md) | SegmentedControl, Chart with summary, Table with TableFooter total |

| Prompt | Layout | Pattern | Key components |
|---|---|---|---|
| "sign in / forgot password / verify code" | L9 Auth | [Sign-in pages](auth-layout.md) | AuthLayout, Field, OtpInput, PasswordStrength |
| "404 / not allowed / system down" | L10 Error | [Error pages](error-page.md) | ErrorPage with its illustration and one way on |
| "first time here / nothing yet" | L8 First run or empty | [First run and empty](first-run.md) | EmptyState with illustration, one primary Button |
| "confirmation after submitting" | L12 Confirmation | [Confirmation](confirmation.md) | Confirmation with reference and Copy, next steps, one Button |

## Good examples

### "make a nice dashboard for employers", rewritten and built

```tsx
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Grid } from "@/components/ui/grid";
import { Link } from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";

export default function EmployerDashboard() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Dashboard" description="What Umucyo Builders Ltd owes, has paid and must send next." />
      <Alert variant="warning" title="November declaration is due in 4 days" actions={<Button size="sm" variant="link" trailingIcon="arrow-right">Start declaration</Button>}>
        Declare your employees&apos; salaries by 15 December 2026 to avoid a penalty.
      </Alert>
      <Grid as="ul" columns={3} aria-label="Your figures">
        <li className="grid">
          <StatCard icon="wallet-money" label="Contributions due (RWF)" value="2,184,000" changeContext="By 15 December 2026" action={<Link href="/payments" variant="standalone" size="sm">Pay now</Link>} />
        </li>
      </Grid>
    </div>
  );
}
```

### "an admin page to manage claims": the List page's table

```tsx
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TableToolbar } from "@/components/ui/table-toolbar";

export function ClaimsQueue({ children }: { children: React.ReactNode }) {
  return (
    <Table toolbar={<TableToolbar label="Medical claims" title="Medical claims" count="128 claims" />}>
      <TableCaption visuallyHidden>Medical claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>{children}</TableBody>
    </Table>
  );
}
```

### "let members update their info": Settings, switches that save at once

```tsx
import { Switch, SwitchGroup } from "@/components/ui/switch";

export function Messages() {
  return (
    <SwitchGroup legend="Messages by SMS" hint="Changes are saved as you make them.">
      <Switch label="Reminder before each contribution is due" defaultChecked />
      <Switch label="When a claim changes status" />
    </SwitchGroup>
  );
}
```

### A request that fits nothing: the closest pattern and a gap

```tsx
import { PageHeader } from "@/components/ui/page-header";

export default function InspectionMap() {
  return (
    <div className="flex flex-col gap-24">
      <PageHeader title="Inspections this week" description="Employers to visit, by district." />
      {/* RSSB-GAP: component · map of districts · used the List page (L2) without the map · no map component in the system */}
    </div>
  );
}
```

## Bad examples, with the fix

### A layout of its own: a hand-made grid of panels

```tsx bad colour-literal arbitrary-length
export function Wrong() {
  return (
    <div className="grid grid-cols-[280px_1fr_320px]" style={{ color: "#1f2937" }}>
      <aside>Filters</aside>
      <main>Claims</main>
      <aside>Details</aside>
    </div>
  );
}
```

Fix: find the intent ("work through claims one by one"), take L2 and the Master-detail queue, build from MasterDetail (`global/new-layout`).

### Two patterns on one screen (review only)

```tsx bad
import { StatCard } from "@/components/ui/stat-card";
import { TaskList, TaskListItem } from "@/components/ui/task-list";

export function Mixed() {
  return (
    <>
      <StatCard label="Contributions due (RWF)" value="2,184,000" />
      <TaskList title="Register your company">
        <TaskListItem href="/register/company" title="Company details" status="completed" />
      </TaskList>
    </>
  );
}
```

Fix: one screen, one pattern. Registration is the Task list hub; the dashboard links to it from its task Card or Alert.
