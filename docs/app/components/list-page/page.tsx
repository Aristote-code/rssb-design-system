import type { Metadata } from "next";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code } from "@/components/docs/Typography";
import { ListEmpty, ListError, ListLoading, ListNoAccess, ListNoResults } from "./_examples/states";

export const metadata: Metadata = { title: "List page" };

const ID = "list-page";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "List page",
  purpose: "Many records of one kind to find, sort and open: a work queue, claims, contributions, employees.",
  layout: { code: "L2", name: "List or queue", anchor: "l2-list" },
  examples: [
    {
      id: "staff-queue",
      title: "Staff: pension applications",
      notes: [
        "Imisanzu's pension applications. The page starts with its figures: the menu already says where the person is, so the PageHeader's title is for screen readers only. The Table's title, search, two filters and the one filled button share one row.",
        "Each row opens by its reference link in the first cell: no actions column. Tick rows and the Selection bar offers Assign to me and Export at the bottom of the window. The status is a Badge word; the pages are under the rows.",
      ],
      code: src("desktop"),
    },
    {
      id: "member-phone",
      title: "Member: my claims at 390",
      notes: ["A member's own claims are a short list they manage: ListRowCards, one link each, not a Table. The Bottom navigation replaces the Side navigation below 1024."],
      code: src("phone"),
    },
  ],
  donts: [
    { rule: "pattern/list-no-pagination", check: "render", text: <>Don&apos;t end a list that can pass one page without Pagination (or load more) under the rows, with the summary of how many there are.</> },
    { rule: "pattern/list-no-empty-state", check: "render", text: <>Don&apos;t leave a header row over an empty body: nothing yet, no results and errors each show an EmptyState inside <Code>TableEmpty</Code>.</> },
    { rule: "pattern/list-status-colour-only", check: "lint", text: <>Don&apos;t mark status with colour alone (red text, a bare dot, a tinted row): the Status column is a Badge with its word and dot.</> },
    { rule: "pattern/list-clickable-row", check: "lint", text: <>Don&apos;t make the whole row clickable (<Code>onClick</Code> on a TableRow or a cell): the record&apos;s reference or name in the first cell is the link.</> },
    { rule: "pattern/list-one-primary", check: "lint", text: <>Don&apos;t put a second primary Button on the page: the one at the end of the Table&apos;s toolbar row is the one; other toolbar actions are outline, ghost or in a menu.</> },
    { rule: "pattern/list-cards-for-columns", check: "review", text: <>Don&apos;t draw records people compare by column as cards: that is a Table. ListRowCards are for a short list (up to about ten) a person manages.</> },
    { rule: "pattern/list-raw-table", check: "lint", text: <>Don&apos;t hand-build the list with <Code>{"<table>"}</Code>, <Code>{"<input>"}</Code> or a styled div grid: Table, TableToolbar, SearchField and FilterMenu.</> },
    { rule: "pattern/list-toolbar-size", check: "lint", text: <>Don&apos;t mix control sizes in the toolbar: the SearchField, FilterMenus and Buttons there are all <Code>sm</Code>.</> },
    { rule: "pattern/list-filters-outside-toolbar", check: "review", text: <>Don&apos;t put search or filters in the PageHeader or a side panel of their own: they sit in the Table&apos;s toolbar, two to four filters, the rest in FilterBarMore.</> },
    { rule: "pattern/list-no-caption", check: "lint", text: <>Don&apos;t leave the Table without a <Code>TableCaption</Code> (<Code>visuallyHidden</Code> when the toolbar title says it).</> },
    { rule: "pattern/list-icon-row-actions", check: "lint", text: <>Don&apos;t fill rows with eye, pencil and bin icons: rows hold no actions. The reference link opens the record, which holds them; ticked rows act through the <Code>SelectionBar</Code>, delete last, confirmed in an alertdialog.</> },
    { rule: "pattern/list-actions-column", check: "review", text: <>Don&apos;t add an actions column (a View or Review Button, a more menu) to the rows: a row opens its record by the link in its primary cell, and ticked rows act through the Selection bar at the bottom of the window.</> },
    { rule: "pattern/list-lost-query", check: "render", text: <>Don&apos;t clear or hide the search words and filters when nothing matches: they stay above the no-results state, with a way to clear them.</> },
    { rule: "pattern/list-grid-cols", check: "lint", text: <>Don&apos;t lay out the figures with your own <Code>grid-cols-3</Code>: a Grid of StatCard tiles goes to one column on phones.</> },
  ],
  dos: [
    "Name the page by the records, plural (\"Pension applications\"), the same words as the navigation item.",
    "Show figures only when they lead to a filtered list people act on; three at most, as StatCard tiles.",
    "Sort newest or most urgent first, and say so in the TableCaption.",
    "Use compact density for staff queues and logs, and comfortable (the default) for member and employer lists.",
    "Keep the search, filters and header on screen in every state.",
  ],
  anatomy: [
    { part: "PageHeader", what: "The records' name as the h1, for screen readers only (hideTitle): the page starts with its figures. The page's actions go at the end of the Table's toolbar row, one primary." },
    { part: "Grid of StatCard tiles (optional)", what: "Up to three counts that matter to this list (to review, due this week). Not on member lists." },
    { part: "Table with TableToolbar", what: "The toolbar's title and count, a SearchField sm, two to four FilterMenus and the columns menu. The reference link in the first column opens the record, which holds the row's actions: no actions column." },
    { part: "TableCaption, TableHeader", what: "A caption naming the list; headers of one or two words with the unit." },
    { part: "Rows", what: "The reference link in the primary cell, one fact per cell, the status Badge; with selection, a row Checkbox first." },
    { part: "Selection bar (with selection)", what: "After the Table, floating at the bottom of the window while rows are ticked: the count, Clear selection and the actions for them, a destructive one last." },
    { part: "Footer: PaginationSummary and Pagination", what: "How many there are and the pages. Load more (PaginationLoadMore) only on member phones." },
    { part: "TableLoading, TableEmpty with EmptyState", what: "The states, inside the Table so the frame stays." },
  ],
  states: [
    { state: "Loading", what: "TableLoading rows under the kept header and toolbar, after the Skeleton delay.", example: { id: "state-loading", title: "Loading", code: src("states", "ListLoading"), render: <ExampleWidth id="state-loading" width="full"><ListLoading /></ExampleWidth> } },
    { state: "Empty", what: "Nothing yet: EmptyState sm with the drawing for the records (NoClaimsIllustration, NoEmployeesIllustration) in TableEmpty, and the first action when the person can start.", example: { id: "state-empty", title: "Empty, with its illustration", code: src("states", "ListEmpty"), render: <ExampleWidth id="state-empty" width="full"><ListEmpty /></ExampleWidth> } },
    { state: "No results", what: "variant no-results, naming the search and filters, with Clear; the search words and filters stay. A status region announces the count.", example: { id: "state-no-results", title: "No results", code: src("states", "ListNoResults"), render: <ExampleWidth id="state-no-results" width="full"><ListNoResults /></ExampleWidth> } },
    { state: "Error", what: "variant error with CouldNotLoadIllustration and Try again; never \"No claims\" for a failed load.", example: { id: "state-error", title: "Error", code: src("states", "ListError"), render: <ExampleWidth id="state-error" width="full"><ListError /></ExampleWidth> } },
    { state: "Permission denied", what: "The whole list is not theirs: ErrorPage kind forbidden, inShell, with a way on. A row they cannot open stays listed without its link and says why.", example: { id: "state-no-access", title: "Permission denied", code: src("states", "ListNoAccess"), render: <ExampleWidth id="state-no-access" width="wide"><ListNoAccess /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "Side navigation beside the page; figures three across; the Table shows every column." },
    { width: "640 to 1023", what: "Side navigation in the drawer (staff, employer) or Bottom navigation (member); the toolbar wraps its filters under the search." },
    { width: "Below 640", what: "Figures in one column; the PageHeader action wraps under the title. The Table stacks its rows as cards below 768 (responsive stack, hideInStack for what does not matter on a phone) whenever its columns do not fit, staff queues and logs as well as member lists: scrolling sideways hides the columns people came for. The Selection bar spans the width at the bottom, above the Bottom navigation. Only a wide data grid people compare across columns keeps them and scrolls sideways (responsive scroll)." },
  ],
  writing: [
    "Title: the records, plural, sentence case: \"Pension applications\", not \"Applications Management\".",
    "Headers one or two words with the unit: \"Amount (RWF)\", \"Received\". Status words from the case statuses: \"In review\", \"Changes requested\".",
    "Count with the noun: \"128 applications\". Empty titles say what is not here: \"No claims yet\", never \"No data\".",
    "Kinyarwanda and French run about a third longer: headers and Badges wrap, never truncate or fix a width.",
  ],
  a11y: [
    "The Table has a caption; sortable headers announce the sort; the Selection bar announces the selected count, and Escape on a row Checkbox clears it.",
    "Each row's link is named by the record (its reference), so links read differently in a list of links.",
    "Selection checkboxes are named for their row (\"Select application PA-2026-1042\").",
    "After a search or filter, a polite status region says how many match; focus stays in the search.",
    "Pagination is a named navigation (\"Applications pages\"); the current page is marked aria-current.",
  ],
  prompts: [
    { prompt: "build the claims queue", build: "Staff list page: PageHeader (hideTitle), StatCard cards, Table with search, Status and Benefit filters, a Selection bar with Assign, Pagination." },
    { prompt: "show all pension applications", build: "The staff queue above. To work through them one by one with the details beside the list, use Master-detail." },
    { prompt: "list of employees for an employer", build: "Employer list page: PageHeader with Add employees, Table (comfortable) of employees with search and a Status filter." },
    { prompt: "contributions history table", build: "List page of contributions by month, amounts aligned to the end, with a Period filter. A printable statement is Print document." },
    { prompt: "show my claims", build: "Member list page on a phone: ListRowCards with status Badges; EmptyState with NoClaimsIllustration when there are none." },
    { prompt: "unassigned cases with filters", build: "Staff list page with selection and Assign in the Selection bar; the filters in the TableToolbar." },
  ],
};

export default function ListPagePage() {
  return <PatternDocPage pattern={pattern} />;
}
