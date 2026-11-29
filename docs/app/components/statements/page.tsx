import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { ClaimsPaidReport } from "./_examples/desktop";
import { MemberStatementPhone } from "./_examples/phone";
import { ReportLoading, ReportNoAccess, StatementEmpty, StatementPrinted } from "./_examples/states";

export const metadata: Metadata = { title: "Statements and reports" };

const ID = "statements";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Statements and reports",
  purpose: "Numbers over a period that people read, export and print: a member's pension statement, an employer's contribution history, a staff report.",
  layout: { code: "L2", name: "List or queue", anchor: "l2-list" },
  examples: [
    {
      id: "report",
      title: "Staff: a report at 1280",
      notes: [
        "The period is chosen once, in the header. The chart answers the question (is it rising?); the Table under it holds the same numbers with a total. Export and Print sit in the Table's toolbar.",
        "Switch to Last 6 months: the chart, its summary, the rows and the total change together.",
      ],
      code: src("desktop"),
      render: (
        <ExampleWidth id="report" width="full">
          <Screen id="statements-desktop" variant="staff" current="reports">
            <ClaimsPaidReport />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "statement-phone",
      title: "Member: pension statement at 390",
      notes: ["A year at a time in a full-width SegmentedControl, the totals first, the months as a stacked Table, the year's PDF at the end. No chart: the totals say it."],
      code: src("phone"),
      render: (
        <ExampleWidth id="statement-phone" width="form">
          <Phone id="statements-phone" variant="member" current="payments">
            <MemberStatementPhone />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/statement-paginated-periods", check: "lint", text: <>Don&apos;t page through months or years with Pagination: a period is a SegmentedControl (up to five choices) or a DateRangePicker; Pagination is for rows.</> },
    { rule: "pattern/statement-chart-only", check: "review", text: <>Don&apos;t show a chart without the numbers: the same figures are in a Table under it (and in the Chart&apos;s own table view).</> },
    { rule: "pattern/statement-chart-unnamed", check: "lint", text: <>Don&apos;t draw a Chart without <Code>title</Code> and <Code>summary</Code>: the summary says in one sentence what the chart shows for the period chosen.</> },
    { rule: "pattern/statement-no-total", check: "review", text: <>Don&apos;t leave the reader to add up: a TableFooter row (or a DescriptionList on a phone) gives the total for the period.</> },
    { rule: "pattern/statement-export-in-topbar", check: "review", text: <>Don&apos;t put Export or Print in the Top bar or the side navigation: they belong to the Table they export, in its toolbar.</> },
    { rule: "pattern/statement-export-formats-hidden", check: "review", text: <>Don&apos;t export without saying the format: the menu or the button names it (Spreadsheet (CSV), PDF).</> },
    { rule: "pattern/statement-print-screen", check: "review", text: <>Don&apos;t print the screen with its navigation: Print opens the Print document (RSSB header, reference, issued date, QR code).</> },
    { rule: "pattern/statement-amounts-left", check: "lint", text: <>Don&apos;t align amounts to the start: number columns use <Code>align=&quot;end&quot;</Code> on the TableHead and every TableCell, with the currency in the heading.</> },
    { rule: "pattern/statement-mixed-titles", check: "render", text: <>Don&apos;t mix title sizes in one view: when a TableToolbar title (feature-bold) sits beside a Card, the CardTitle is <Code>size=&quot;lg&quot;</Code> too.</> },
    { rule: "pattern/statement-period-unclear", check: "review", text: <>Don&apos;t leave the period out of the numbers: the caption, the chart summary and the download name say which period they are for.</> },
    { rule: "pattern/statement-chart-on-phone", check: "review", text: <>Don&apos;t give members a chart where one total says it: a DescriptionList of totals, then the months.</> },
    { rule: "pattern/statement-spinner-page", check: "render", text: <>Don&apos;t load the report behind one page spinner: the Chart shows its loading state and the Table its Skeleton rows.</> },
  ],
  dos: [
    "Default to the period people ask about most (this year for members, last month for staff).",
    "Keep the period when the person exports or prints: the file is what the screen shows.",
    "Name downloads with the period: \"Download 2026 statement (PDF)\".",
    "Put the reference and the issued date on a printed statement, so it can be checked.",
    "Explain a gap in the months (no employer that month) in the row, not with an empty cell.",
  ],
  anatomy: [
    { part: "PageHeader", what: "The title, what the numbers are, and the period as a SegmentedControl in actions (full width under it on a phone)." },
    { part: "Card with Chart (staff)", what: "CardTitle (lg when a TableToolbar title is in the view), the Chart with title, summary and unit." },
    { part: "DescriptionList (member)", what: "The totals for the period, first." },
    { part: "Table with TableToolbar", what: "The same numbers by row, amounts aligned to the end, a TableFooter total; Export (DropdownMenu of formats) and Print in the toolbar. Stacks on a phone." },
    { part: "Button (download)", what: "On a phone, the period's PDF at the end, full width." },
    { part: "PrintDocument", what: "What Print opens: the RSSB header, the reference, the issued date and the numbers." },
  ],
  states: [
    { state: "Loading", what: "The Chart's loading state with its name, and Skeleton rows in the Table.", example: { id: "state-loading", title: "Loading", code: src("states", "ReportLoading"), render: <ExampleWidth id="state-loading" width="wide"><ReportLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing in the period: an EmptyState with NoStatementsIllustration saying what will appear and when.", example: { id: "state-empty", title: "Nothing in the period", code: src("states", "StatementEmpty"), render: <ExampleWidth id="state-empty" width="form"><StatementEmpty /></ExampleWidth> } },
    { state: "No results", what: "A filter (an employer, a facility) that matches nothing: the Table's no-results row with the filter kept and Clear filters." },
    { state: "Error", what: "The numbers could not load: the Chart and the Table each say so with Try again; the rest of the page stays." },
    { state: "Permission denied", what: "A report someone may not see: an EmptyState with NoAccessIllustration and who to ask.", example: { id: "state-no-access", title: "No access to the report", code: src("states", "ReportNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><ReportNoAccess /></ExampleWidth> } },
    { state: "Printed", what: "The PrintDocument with the reference and the issued date.", example: { id: "state-printed", title: "The printed statement", code: src("states", "StatementPrinted"), render: <ExampleWidth id="state-printed" width="wide"><StatementPrinted /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "The period in the header's actions; the chart Card above the Table, both full width." },
    { width: "640 to 1023", what: "The period wraps under the title; the Table scrolls sideways if it has many columns." },
    { width: "Below 640", what: "The period full width; totals first; the Table stacks; Export becomes the download Button at the end." },
  ],
  writing: [
    "Titles say what the numbers are: \"Medical claims paid\", \"Your pension statement\".",
    "Period choices are the periods people say: \"Last 3 months\", \"2026\".",
    "Column headings carry the unit: \"Amount (RWF)\".",
    "The chart summary is a sentence with the trend: \"rising every month\".",
    "Kinyarwanda and French month names are longer: SegmentedControl items wrap to two lines rather than truncate.",
  ],
  a11y: [
    "The SegmentedControl has a name (Period, Year); a change of period is announced by the updated caption and summary.",
    "The Chart has a title and a summary, and a table view with the same numbers.",
    "The Table has a caption with the period; the total is in a TableFooter row.",
    "Export is a menu Button that says it opens a menu; each format is a menu item.",
  ],
  prompts: [
    { prompt: "download my statement", build: "Statements and reports: the year as a SegmentedControl, totals, the months, Download (PDF); Print opens the Print document." },
    { prompt: "report page with filters and export", build: "Statements and reports: the period in the header, Chart in a Card, the Table with Export and Print in its toolbar." },
    { prompt: "employer contribution history", build: "Statements and reports: months as rows with declared and paid amounts, a total, Export." },
    { prompt: "monthly claims analytics for managers", build: "Statements and reports with the chart that answers the question and the same numbers in the Table." },
    { prompt: "print a pension statement", build: "The Printed state: PrintDocument with the reference, the issued date and the QR code." },
  ],
};

export default function StatementsPage() {
  return <PatternDocPage pattern={pattern} />;
}
