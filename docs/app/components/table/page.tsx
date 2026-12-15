import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { MembersWithAvatars } from "./_examples/avatar-cells";
import { ContributionHistory } from "./_examples/basic";
import { ClaimsReviewQueue } from "./_examples/claims-review";
import { FacilitiesContextMenu } from "./_examples/context-menu";
import { ClaimsQueueCompact } from "./_examples/density-compact";
import { SurvivorBeneficiaries } from "./_examples/expandable";
import { ApplicationsWithFilters } from "./_examples/filters";
import { PensionApplications } from "./_examples/hero";
import { StatementMovements } from "./_examples/money-direction";
import { DependantsNoValue } from "./_examples/no-value";
import { ClaimRowActions } from "./_examples/row-actions";
import { EmployerPaymentsScroll } from "./_examples/scroll";
import { EmployeesSelection } from "./_examples/selection";
import { PensionPaymentsSortable } from "./_examples/sortable";
import { MemberClaimsStack } from "./_examples/stack";
import { BenefitsEmpty } from "./_examples/state-empty";
import { BenefitsError } from "./_examples/state-error";
import { BenefitsLoading } from "./_examples/state-loading";
import { BenefitsNoResults } from "./_examples/state-no-results";
import { ContributionsStickyHeader } from "./_examples/sticky-header";
import { DeclarationTotals } from "./_examples/totals";
import { ContributionsInFrench } from "./_examples/translated";
import { HealthFacilitiesPaged } from "./_examples/with-pagination";

export const metadata: Metadata = { title: "Table" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "table", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function ClaimsTable({ claims }: { claims: Claim[] }) {
  return (
    <Table>
      <TableCaption visuallyHidden>Your claims</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Claim</TableHead>
          <TableHead align="end">Amount (RWF)</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {claims.map((claim) => (
          <TableRow key={claim.id}>
            <TableCell primary>{claim.id}</TableCell>
            <TableCell align="end">{claim.amount.toLocaleString("en-US")}</TableCell>
            <TableCell>
              <Badge variant={claim.paid ? "success" : "primary"}>{claim.paid ? "Paid" : "In review"}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}`;

export default function TablePage() {
  const examples: ComponentExample[] = [
    /* ---- Anatomy and density ---- */
    {
      id: "basic",
      title: "Basic table",
      notes: [
        "A caption, a header row and body rows. Header labels are caption-bold text-secondary on bg-subtle; cells are caption-regular text-primary; rows are divided by border-default. The frame has a border-default edge and radius-lg.",
        "Status is a Badge at size sm, in words: Paid, Paid late. The colour only repeats what the word says.",
        'The caption names the table. Shown here; visuallyHidden when a heading or the toolbar above already says the same.',
      ],
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="full">
          <ContributionHistory />
        </ExampleWidth>
      ),
    },
    {
      id: "compact",
      title: "Compact density",
      notes: [
        'density="compact": rows at least 44 with 12 / 4 cell padding, for staff queues and logs read with a pointer. Controls in the cells are sm (36). The default, comfortable, has rows at least 56 with 16 / 8 padding, for member and employer lists.',
      ],
      code: source("density-compact"),
      render: (
        <ExampleWidth id="compact" width="full">
          <ClaimsQueueCompact />
        </ExampleWidth>
      ),
    },

    /* ---- Columns and cells ---- */
    {
      id: "sortable",
      title: "Sortable columns",
      notes: [
        "useTableSort sorts the rows and gives each sortable TableHead its props: {...sortProps(\"amount\")}. The label becomes a button with a sort icon; the sorted column shows arrow-up or arrow-down in icon-strong, the others the neutral sort icon. Press a header to sort by it; press again to reverse.",
        "Dates and amounts sort largest first on their first press (firstDirection). Text sorts in alphabetical order with numbers by size; empty values go last.",
      ],
      a11y: 'The sorted header carries aria-sort. After a press, the table\'s own status region says "Sorted by Amount (RWF), descending".',
      code: source("sortable"),
      render: (
        <ExampleWidth id="sortable" width="full">
          <PensionPaymentsSortable />
        </ExampleWidth>
      ),
    },
    {
      id: "amounts",
      title: "Amounts and totals",
      notes: [
        'Amounts sit in an align="end" column with tabular figures, so digits line up. The unit is in the header ("Amount (RWF)"), not in every cell. A totals row goes in TableFooter: caption-bold on bg-subtle.',
      ],
      code: source("totals"),
      render: (
        <ExampleWidth id="amounts" width="full">
          <DeclarationTotals />
        </ExampleWidth>
      ),
    },
    {
      id: "money-direction",
      title: "Money in and out",
      notes: ['A statement shows the direction with the sign: "+221,040" received, "−18,500" taken back. Never colour alone.'],
      code: source("money-direction"),
      render: (
        <ExampleWidth id="money-direction" width="full">
          <StatementMovements />
        </ExampleWidth>
      ),
    },
    {
      id: "avatars",
      title: "Avatar and secondary line",
      notes: [
        "A person cell: Avatar sm beside two lines, the name and a text-muted second line (the National ID). An organisation takes kind=\"organisation\" at xs beside one line. Avatars are decorative when the name is printed beside them.",
      ],
      code: source("avatar-cells"),
      render: (
        <ExampleWidth id="avatars" width="full">
          <MembersWithAvatars />
        </ExampleWidth>
      ),
    },
    {
      id: "no-value",
      title: "Empty cells",
      notes: ['A cell with nothing in it shows TableNoValue: "—" in text-muted, read as "None". Never leave it blank.'],
      code: source("no-value"),
      render: (
        <ExampleWidth id="no-value" width="full">
          <DependantsNoValue />
        </ExampleWidth>
      ),
    },

    /* ---- Actions ---- */
    {
      id: "row-actions",
      title: "Row actions",
      notes: [
        "The record link in the primary cell opens the record. TableRowActions at the end of the row holds at most one visible ghost Button (\"Add documents\") and a more Button that opens a Dropdown menu with the rest. Delete is the last menu item, after a separator, and confirms in a dialog.",
      ],
      a11y: 'The more Button is named for its row: "More actions for claim CLM-2026-0142". Rows themselves are not focusable; Tab reaches the link, then the buttons.',
      code: source("row-actions"),
      render: (
        <ExampleWidth id="row-actions" width="full">
          <ClaimRowActions />
        </ExampleWidth>
      ),
    },
    {
      id: "selection",
      title: "Row selection",
      notes: [
        "useTableSelection holds the selected keys. TableSelectAll in the first header ticks every row shown and shows the mixed state when some are ticked; TableSelectRow in each first cell is named for its row. A selected row turns bg-primary-subtle.",
        "Its count and clear go into TableToolbar: while rows are selected the toolbar becomes the bulk bar with the count, the bulk actions and Clear selection. Shift-click a second row Checkbox to tick every row between.",
      ],
      a11y: 'The toolbar\'s status region announces the count ("2 selected"). Row actions are turned off while rows are selected.',
      code: source("selection"),
      render: (
        <ExampleWidth id="selection" width="full">
          <EmployeesSelection />
        </ExampleWidth>
      ),
    },
    {
      id: "context-menu",
      title: "Row menu on right-click",
      notes: [
        "TableRowActions contextMenu: a right-click anywhere on the row opens the row's menu at the pointer, with the same items as the more Button. The row keeps its hover fill while the menu is open. For officer tables people work through all day; right-click a row to try it.",
        "A right-click on the facility link keeps the browser's menu, so Open in new tab still works. The more Button stays: it is the way on touch screens and for keyboards.",
      ],
      a11y: "Shift+F10 or the menu key on a focused control in the row opens the menu on its first item; Escape closes it and focus goes back. The menu is named like the more Button.",
      code: source("context-menu"),
      render: (
        <ExampleWidth id="context-menu" width="full">
          <FacilitiesContextMenu />
        </ExampleWidth>
      ),
    },
    {
      id: "expandable",
      title: "Expandable rows",
      notes: [
        "TableExpandButton in the first cell opens a TableExpandedRow under its row: one cell spanning every column on bg-subtle, holding a short description list. The chevron turns to point down while it is open. Several rows can be open at once.",
      ],
      a11y: 'The button is named "Show details of Ishimwe Gloria" and has aria-expanded and aria-controls pointing at the detail row. Enter or Space toggles it; Tab then moves into the detail.',
      code: source("expandable"),
      render: (
        <ExampleWidth id="expandable" width="full">
          <SurvivorBeneficiaries />
        </ExampleWidth>
      ),
    },

    /* ---- States ---- */
    {
      id: "loading",
      title: "Loading",
      notes: ["TableLoading in the body: Skeleton rows at the row height under the real header, five by default or the page size when it is known. Wait LOADING_DELAY_MS before showing it (useLoadingDelay), so a fast answer never flashes."],
      a11y: 'The body is aria-busy and the Skeleton rows are hidden from screen readers; the table\'s status region says "Loading benefits to review" once.',
      code: source("state-loading"),
      render: (
        <ExampleWidth id="loading" width="full">
          <BenefitsLoading />
        </ExampleWidth>
      ),
    },
    {
      id: "empty",
      title: "Empty",
      notes: ["Nothing yet: TableEmpty holds an EmptyState at size sm in one row spanning every column. The header stays, so the columns are still understood."],
      code: source("state-empty"),
      render: (
        <ExampleWidth id="empty" width="full">
          <BenefitsEmpty />
        </ExampleWidth>
      ),
    },
    {
      id: "no-results",
      title: "No results",
      notes: [
        'A search matched nothing. The search keeps its query in the toolbar, the EmptyState names it, and Clear search empties the field and puts focus back in it. Try clearing it, then type "Habimana".',
      ],
      code: source("state-no-results"),
      render: (
        <ExampleWidth id="no-results" width="full">
          <BenefitsNoResults />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["The rows could not load. EmptyState variant=\"error\" says what failed; Try again shows the Skeleton rows while it retries, then the rows."],
      code: source("state-error"),
      render: (
        <ExampleWidth id="error" width="full">
          <BenefitsError />
        </ExampleWidth>
      ),
    },

    /* ---- Layout ---- */
    {
      id: "sticky-header",
      title: "Sticky header",
      notes: ["stickyHeader keeps the header row in view while the rows scroll. The rows area is capped at about eight rows tall and scrolls inside the frame."],
      code: source("sticky-header"),
      render: (
        <ExampleWidth id="sticky-header" width="full">
          <ContributionsStickyHeader />
        </ExampleWidth>
      ),
    },
    {
      id: "scroll",
      title: "Scrolling sideways on phones",
      notes: [
        'responsive="scroll" (the default): when the columns do not fit, the rows scroll sideways inside their region and the page itself never scrolls sideways. Cells do not wrap. Keep it only for a wide data grid people compare across columns, such as these payments (due beside paid); any other list stacks. Narrow the window to see it.',
      ],
      a11y: "The scrolling region is focusable and named by the caption, so keyboard users can scroll it with the arrow keys.",
      code: source("scroll"),
      render: (
        <ExampleWidth id="scroll" width="full">
          <EmployerPaymentsScroll />
        </ExampleWidth>
      ),
    },
    {
      id: "stack",
      title: "Cards on phones",
      notes: [
        'responsive="stack": below 768 each row becomes a card. The primary cell is the title, the other columns are label / value lines with the header as the label, and the row actions take the last line, the first label lined up with the text above, with Buttons at full touch size (40, 48 on a touch screen). hideInStack leaves a column out of the cards. Use it for any list whose columns do not fit a phone: member lists, and staff queues and logs too, where scrolling sideways would hide the columns people came for.',
      ],
      a11y: "The header row stays for screen readers, and every value is read after its column's name.",
      code: source("stack"),
      render: (
        <ExampleWidth id="stack" width="full">
          <MemberClaimsStack />
        </ExampleWidth>
      ),
    },
    {
      id: "pagination",
      title: "With pagination",
      notes: [
        "The footer bar under the rows holds the summary at the start and Pagination at the end. Pages are links, so the page is in the URL.",
      ],
      code: source("with-pagination"),
      render: (
        <ExampleWidth id="pagination" width="full">
          <HealthFacilitiesPaged />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Words in French",
      notes: [
        "The table has few words of its own (the more Button's name, \"None\"); pass them in text, and the Pagination words in its own text. Headers, cells and badges come from the product's translation files. French runs longer: cells never truncate.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="full">
          <ContributionsInFrench />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB screens ---- */
    {
      id: "claims-review",
      title: "Claims review queue",
      notes: [
        "The claims officer's queue puts it together: compact rows, a sticky header, Member, Submitted and Amount sortable, selection with the bulk bar (Assign to me, Export selected), a detail panel with the billed items, and the row menu on the more Button and on a right-click.",
        "While claims are selected the row menus turn off, so one action never applies to a different set of claims than the person expects.",
      ],
      code: source("claims-review"),
      render: (
        <ExampleWidth id="claims-review" width="full">
          <ClaimsReviewQueue />
        </ExampleWidth>
      ),
    },
    {
      id: "filters",
      title: "Pension applications with filters",
      notes: [
        "The officer's applications list: a search and two Select filters above the table, all at md, labels visible. Filtering to nothing shows the no-results state with Clear filters.",
      ],
      code: source("filters"),
      render: (
        <ExampleWidth id="filters" width="full">
          <ApplicationsWithFilters />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="table"
      hero={{ code: source("hero"), render: (
        <ExampleWidth id="hero" width="full">
          <PensionApplications />
        </ExampleWidth>
      ) }}
      usage={{
        path: "/app/claims/claims-table.tsx",
        code: usageCode,
        intro: (
          <>
            Use a table for records people compare across columns and act on: claims, contributions, members, health facilities. Compose it from{" "}
            <Code>TableHeader</Code>, <Code>TableBody</Code>, <Code>TableRow</Code>, <Code>TableHead</Code> and <Code>TableCell</Code>; put Badges, Avatars,
            <Code>TableSelectRow</Code> and <Code>TableRowActions</Code> in the cells. For one record&apos;s details, use a description list instead.
          </>
        ),
        guidance: [
          "Give every table a TableCaption; visuallyHidden when a heading or the toolbar already names it.",
          'Headers: one or two words, sentence case, the unit in the label ("Amount (RWF)", "Paid on").',
          "One fact per cell. Amounts and counts align=\"end\". Empty cells show TableNoValue.",
          "Status is a Badge sm with a word. Never colour alone.",
          "The record's reference or name is a link in the primary cell; rows are never clickable as a whole.",
          "At most one visible row action (ghost Button sm) plus the more menu, always inside TableRowActions, also when there is no menu. Delete lives in the menu and confirms. contextMenu repeats that menu on a right-click of the row.",
          'Phones: responsive="stack" for any list whose columns do not fit, staff logs and queues included; the row actions take the card\'s last line. responsive="scroll" only for a wide data grid people compare across columns.',
          "Sorting with useTableSort, selection with useTableSelection, TableSelectAll and TableSelectRow; the selection's count and clear go into TableToolbar.",
          "comfortable (56) for member and employer lists; compact (44) for staff queues and logs, with sm controls.",
          "Loading: TableLoading. Nothing yet, no results or an error: TableEmpty with an EmptyState at size sm. Keep the header and the toolbar.",
          "The toolbar (title, search, filters, actions) and the footer (summary, rows per page, Pagination) go in the toolbar and footer props.",
          "className is layout only (margin, width) on Table; never colour, padding or type.",
        ],
      }}
      examples={examples}
    />
  );
}
