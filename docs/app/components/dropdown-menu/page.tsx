import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { Code } from "@/components/docs/Typography";
import {
  AccountMenuExample,
  CardOverflowExample,
  CheckboxExample,
  ColumnVisibilityExample,
  DescriptionExample,
  DestructiveExample,
  DisabledItemsExample,
  DisabledTriggerExample,
  EmployerRosterExample,
  GroupsExample,
  HeroExample,
  IconOnlyExample,
  LeadingIconsExample,
  LinkItemsExample,
  LongLabelsExample,
  LongMenuExample,
  PlacementExample,
  RadioExample,
  RowActionsExample,
  SeparatorsExample,
  SideTopExample,
  SimpleExample,
  StatementFormatExample,
  StatesExample,
  TrailingTextExample,
  TriggerSizesExample,
  TriggerVariantsExample,
} from "./examples";

export const metadata: Metadata = { title: "Dropdown menu" };

/* Facts (DropdownMenuItem props, variants, states, tokens, a11y) come from
   specs/dropdown-menu.spec.json; the other parts' props are listed under API reference. */

const heroCode = `import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ClaimActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="outline" trailingIcon="chevron-down">Claim actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem leadingIcon="eye">View claim</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="document-download" trailingText="PDF">Download receipt</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="edit">Edit claim</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" leadingIcon="trash">Delete claim</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`;

const usageCode = `"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";

export function ClaimRowActions({ claimId, onDelete }: { claimId: string; onDelete: () => void }) {
  const router = useRouter();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="sm" iconOnly aria-label={\`More actions for claim \${claimId}\`}>
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem leadingIcon="eye" onSelect={() => router.push(\`/claims/\${claimId}\`)}>View claim</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="document-download" trailingText="PDF">Download receipt</DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* Opens the "Delete claim?" confirmation; never deletes on one click. */}
        <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={onDelete}>Delete claim</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`;

/* Each example's code is the menu its live preview renders: same trigger, items, props and order.
   Handlers are named (onSelect={downloadReceipt}); the preview reports the choice in a status line. */

const simpleCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Statement</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onSelect={viewStatement}>View statement</DropdownMenuItem>
    <DropdownMenuItem onSelect={downloadStatement}>Download statement</DropdownMenuItem>
    <DropdownMenuItem onSelect={shareStatement}>Share statement</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const leadingIconsCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Statement</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="eye" onSelect={viewStatement}>View statement</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="document-download" onSelect={downloadStatement}>Download statement</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="export" onSelect={shareStatement}>Share statement</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="printer" onSelect={printStatement}>Print statement</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const descriptionCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="secondary" leadingIcon="add">Add</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="user-add" description="A child, spouse or parent you support" onSelect={addDependant}>
      Add dependant
    </DropdownMenuItem>
    <DropdownMenuItem leadingIcon="building" description="If you changed jobs, so your contributions are counted" onSelect={addEmployer}>
      Add employer
    </DropdownMenuItem>
    <DropdownMenuItem leadingIcon="card-add" description="For refunds and benefits" onSelect={addBankAccount}>
      Add bank account
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const trailingTextCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" leadingIcon="export" trailingIcon="chevron-down">Export contributions</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={exportPdf}>
      Export as a document
    </DropdownMenuItem>
    <DropdownMenuItem leadingIcon="document-text" trailingText="CSV" onSelect={exportCsv}>
      Export as a spreadsheet
    </DropdownMenuItem>
    <DropdownMenuItem leadingIcon="printer" trailingText="A4" onSelect={printContributions}>
      Print contributions
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const groupsCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Claim CLM-0142</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      <DropdownMenuLabel>Claim</DropdownMenuLabel>
      <DropdownMenuItem onSelect={viewClaim}>View claim</DropdownMenuItem>
      <DropdownMenuItem onSelect={editClaim}>Edit claim</DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuGroup>
      <DropdownMenuLabel>Receipt</DropdownMenuLabel>
      <DropdownMenuItem onSelect={downloadReceipt}>Download receipt</DropdownMenuItem>
      <DropdownMenuItem onSelect={emailReceipt}>Email receipt</DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>`;

const separatorsCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Payslip</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="eye" onSelect={viewPayslip}>View payslip</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="document-download" onSelect={downloadPayslip}>Download payslip</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem leadingIcon="export" onSelect={sharePayslip}>Share payslip</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="printer" onSelect={printPayslip}>Print payslip</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem leadingIcon="flag" onSelect={reportProblem}>Report a problem</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const destructiveCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Birth certificate</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="eye" onSelect={viewDocument}>View document</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="document-upload" onSelect={replaceDocument}>Replace document</DropdownMenuItem>
    <DropdownMenuSeparator />
    {/* Opens the "Delete document?" confirmation; never deletes on its own. */}
    <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={confirmDelete}>
      Delete document
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const linkItemsCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Go to</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem asChild>
      <Link href="/claims/CLM-0142">View claim</Link>
    </DropdownMenuItem>
    <DropdownMenuItem asChild>
      <Link href="/claims/CLM-0142/payments">View payments</Link>
    </DropdownMenuItem>
    <DropdownMenuItem asChild>
      <Link href="/claims/CLM-0142/employer">View employer</Link>
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const checkboxCode = `const [show, setShow] = React.useState({ paid: true, overdue: true, refunded: false });

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" size="sm" leadingIcon="filter">Show</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      <DropdownMenuLabel>Contributions</DropdownMenuLabel>
      <DropdownMenuCheckboxItem checked={show.paid} onCheckedChange={(paid) => setShow((s) => ({ ...s, paid }))}>
        Paid
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked={show.overdue} onCheckedChange={(overdue) => setShow((s) => ({ ...s, overdue }))}>
        Overdue
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked={show.refunded} onCheckedChange={(refunded) => setShow((s) => ({ ...s, refunded }))}>
        Refunded
      </DropdownMenuCheckboxItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>`;

const radioCode = `const [sort, setSort] = React.useState("newest");

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" size="sm" leadingIcon="sort">Sort</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
      <DropdownMenuLabel>Sort claims</DropdownMenuLabel>
      <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="amount">Highest amount first</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  </DropdownMenuContent>
</DropdownMenu>`;

const disabledItemsCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Claim actions</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="eye" onSelect={viewClaim}>View claim</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="edit" disabled>Edit claim</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="document-download" disabled>Download receipt</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
{/* Say why next to the trigger: a disabled item cannot explain itself. */}
<p className="text-caption-regular text-secondary">
  In review: you can edit it again if we ask for more documents. The receipt is ready once it is paid.
</p>`;

const statesCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Statement</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem leadingIcon="eye" onSelect={viewStatement}>View statement</DropdownMenuItem>
    <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={downloadStatement}>
      Download statement
    </DropdownMenuItem>
    <DropdownMenuItem leadingIcon="printer" disabled>Print statement</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={confirmDelete}>
      Delete saved statement
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const iconOnlyCode = `<section aria-label="Keza Uwase" className="flex items-center justify-between gap-16 rounded-lg border border-default bg-surface p-16">
  <div className="flex flex-col">
    <p className="text-content-bold text-primary">Keza Uwase</p>
    <p className="text-caption-regular text-secondary">Daughter · born 2019</p>
  </div>
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="outline" iconOnly aria-label="More actions for Keza Uwase">
        <Icon name="more" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={editDependant}>Edit dependant</DropdownMenuItem>
      <DropdownMenuItem onSelect={viewCover}>View cover</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onSelect={confirmRemove}>Remove Keza</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</section>`;

const triggerVariantsCode = `<div className="flex flex-wrap items-center gap-16">
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button trailingIcon="chevron-down">Pay contribution</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem leadingIcon="wallet" onSelect={payMobileMoney}>Pay with mobile money</DropdownMenuItem>
      <DropdownMenuItem leadingIcon="bank" onSelect={payBankTransfer}>Pay by bank transfer</DropdownMenuItem>
      <DropdownMenuItem leadingIcon="card" onSelect={payCard}>Pay by card</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="secondary" leadingIcon="add">Add</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem leadingIcon="user-add" onSelect={addDependant}>Add dependant</DropdownMenuItem>
      <DropdownMenuItem leadingIcon="building" onSelect={addEmployer}>Add employer</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="outline" trailingIcon="chevron-down">Export</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem trailingText="PDF" onSelect={exportPdf}>Export as a document</DropdownMenuItem>
      <DropdownMenuItem trailingText="CSV" onSelect={exportCsv}>Export as a spreadsheet</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="ghost" leadingIcon="message-question" trailingIcon="chevron-down">Help</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={openGuide}>Read the member guide</DropdownMenuItem>
      <DropdownMenuItem onSelect={contactRssb}>Contact RSSB</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</div>`;

const triggerSizesCode = `{(["sm", "md", "lg"] as const).map((size) => (
  <DropdownMenu key={size}>
    <DropdownMenuTrigger>
      <Button variant="outline" size={size} trailingIcon="chevron-down">Statement</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem onSelect={viewStatement}>View statement</DropdownMenuItem>
      <DropdownMenuItem onSelect={downloadStatement}>Download statement</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
))}`;

const disabledTriggerCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down" disabled aria-describedby="closed-claim-note">
      Claim actions
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>View claim</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
<p id="closed-claim-note" className="text-caption-regular text-secondary">
  This claim is closed, so there is nothing to change.
</p>`;

const placementCode = `<div className="flex flex-wrap items-start justify-between gap-16">
  {/* Under a left-aligned button: align="start" (the default). */}
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="outline" trailingIcon="chevron-down">Export</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start">
      <DropdownMenuItem trailingText="PDF" onSelect={exportPdf}>Export as a document</DropdownMenuItem>
      <DropdownMenuItem trailingText="CSV" onSelect={exportCsv}>Export as a spreadsheet</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>

  {/* At the right edge (table rows, cards, the account menu): align="end". */}
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="ghost" size="sm" iconOnly aria-label="More actions for this statement">
        <Icon name="more" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={shareStatement}>Share statement</DropdownMenuItem>
      <DropdownMenuItem onSelect={reportProblem}>Report a problem</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</div>`;

const sideTopCode = `<div className="flex flex-wrap items-center justify-between gap-16 rounded-lg border border-default bg-subtle px-16 py-12">
  <p className="text-caption-regular text-secondary">3 claims selected</p>
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="outline" size="sm" trailingIcon="chevron-up">Selected claims</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="end">
      <DropdownMenuItem leadingIcon="document-download" onSelect={downloadReceipts}>Download receipts</DropdownMenuItem>
      <DropdownMenuItem leadingIcon="printer" onSelect={printClaims}>Print claims</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</div>`;

const longCode = `const months = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Download a statement</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    {months.map((m) => (
      <DropdownMenuItem key={m} trailingText="2026" onSelect={() => download(m)}>{m}</DropdownMenuItem>
    ))}
  </DropdownMenuContent>
</DropdownMenu>`;

const longLabelsCode = `{/* The page is in French (lang="fr" on <html> in the product). */}
<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Actions sur le relevé</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem lang="fr" leadingIcon="document-download" trailingText="PDF" onSelect={downloadStatement}>
      Télécharger le relevé de cotisations
    </DropdownMenuItem>
    <DropdownMenuItem lang="fr" leadingIcon="eye" onSelect={viewEmployerPayments}>
      Voir l'historique des paiements de l'employeur
    </DropdownMenuItem>
    <DropdownMenuItem lang="fr" leadingIcon="flag" description="Si un mois manque ou si un montant est faux" onSelect={reportError}>
      Signaler une erreur dans le relevé
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const rowCode = `{claims.map((claim) => (
  <tr key={claim.id}>
    {/* … Claim, Status and Amount cells … */}
    <td className="px-16 py-8 text-right">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" size="sm" iconOnly aria-label={\`More actions for claim \${claim.id}\`}>
            <Icon name="more" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem leadingIcon="eye" asChild>
            <Link href={\`/claims/\${claim.id}\`}>View claim</Link>
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={() => downloadReceipt(claim.id)}>
            Download receipt
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={() => confirmDelete(claim.id)}>
            Delete claim
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </td>
  </tr>
))}`;

const accountCode = `const [language, setLanguage] = React.useState("en");

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="ghost" trailingIcon="chevron-down">Uwase Mutoni</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuItem asChild><Link href="/profile">Profile and settings</Link></DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
      <DropdownMenuLabel>Language</DropdownMenuLabel>
      <DropdownMenuRadioItem value="rw" lang="rw">Kinyarwanda</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="en" lang="en">English</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="fr" lang="fr">Français</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSeparator />
    {/* Sign out loses nothing: a default item, last. Never red. */}
    <DropdownMenuItem onSelect={signOut}>Sign out</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const rosterCode = `{employees.map((employee) => (
  <tr key={employee.id}>
    {/* … Employee and Contributions cells … */}
    <td className="px-16 py-8 text-right">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" size="sm" iconOnly aria-label={\`More actions for \${employee.name}\`}>
            <Icon name="more" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem leadingIcon="eye" asChild>
            <Link href={\`/employees/\${employee.id}\`}>View employee</Link>
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="user-edit" onSelect={() => editDetails(employee.id)}>Edit details</DropdownMenuItem>
          {/* One of the pair, by the employee's state: never both, never a disabled one. */}
          {employee.status === "Suspended" ? (
            <DropdownMenuItem leadingIcon="refresh" onSelect={() => confirmResume(employee.id)}>Resume contributions</DropdownMenuItem>
          ) : (
            <DropdownMenuItem leadingIcon="minus-circle" onSelect={() => confirmSuspend(employee.id)}>Suspend contributions</DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={() => confirmRemove(employee.id)}>
            Remove from roster
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </td>
  </tr>
))}`;

const formatCode = `const [format, setFormat] = React.useState("pdf");

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" leadingIcon="document-download" trailingIcon="chevron-down">Download statement</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuRadioGroup value={format} onValueChange={setFormat}>
      <DropdownMenuLabel>Format</DropdownMenuLabel>
      {/* preventDefault keeps the menu open, so the download is one more step away. */}
      <DropdownMenuRadioItem value="pdf" description="To read, print or share" onSelect={(event) => event.preventDefault()}>
        PDF
      </DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="csv" description="To open in a spreadsheet" onSelect={(event) => event.preventDefault()}>
        CSV
      </DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSeparator />
    <DropdownMenuItem trailingText={format.toUpperCase()} onSelect={() => downloadStatement(format)}>
      Download statement
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const columnsCode = `const [visible, setVisible] = React.useState({ month: true, employer: true, amount: true, status: true });
const keepOpen = (event: Event) => event.preventDefault();

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" size="sm" leadingIcon="setting-4">Columns</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuGroup>
      <DropdownMenuLabel>Show columns</DropdownMenuLabel>
      {/* The column that names the row always shows. */}
      <DropdownMenuCheckboxItem checked disabled>Month</DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={visible.employer}
        onCheckedChange={(employer) => setVisible((v) => ({ ...v, employer }))}
        onSelect={keepOpen}
      >
        Employer
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={visible.amount}
        onCheckedChange={(amount) => setVisible((v) => ({ ...v, amount }))}
        onSelect={keepOpen}
      >
        Contribution
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem
        checked={visible.status}
        onCheckedChange={(status) => setVisible((v) => ({ ...v, status }))}
        onSelect={keepOpen}
      >
        Status
      </DropdownMenuCheckboxItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>`;

const cardCode = `{accounts.map((account) => (
  <section
    key={account.last4}
    aria-label={\`Bank account ending \${account.last4}\`}
    className="flex min-w-0 items-start justify-between gap-16 rounded-lg border border-default bg-surface p-16"
  >
    {/* … account name, type and note … */}
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Button variant="ghost" size="sm" iconOnly aria-label={\`More actions for bank account ending \${account.last4}\`}>
          <Icon name="more" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {/* Leave out an action that is not possible: the default account has no Make default. */}
        {account.isDefault ? null : <DropdownMenuItem onSelect={() => makeDefault(account.id)}>Make default</DropdownMenuItem>}
        <DropdownMenuItem onSelect={() => editAccount(account.id)}>Edit account details</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => confirmRemove(account.id)}>
          Remove bank account
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </section>
))}`;

/* The parts other than DropdownMenuItem (whose props the API reference lists from the spec). */
const parts: { name: string; summary: string; rows: PropRow[] }[] = [
  {
    name: "DropdownMenu",
    summary: "The root. Holds the open state; one DropdownMenuTrigger and one DropdownMenuContent inside.",
    rows: [
      { prop: "children", type: ["ReactNode"], required: true, description: "DropdownMenuTrigger, then DropdownMenuContent." },
      { prop: "open", type: ["boolean"], description: "Controlled open state. Leave out to let the menu manage it." },
      { prop: "defaultOpen", type: ["boolean"], default: "false", description: "Open on first render (uncontrolled)." },
      { prop: "onOpenChange", type: ["(open: boolean) => void"], description: "Called with true when the menu opens and false when it closes." },
      { prop: "modal", type: ["boolean"], default: "true", description: "While open, the rest of the page is inert to the pointer and hidden from screen readers." },
    ],
  },
  {
    name: "DropdownMenuTrigger",
    summary: "Wraps the one RSSB Button that opens the menu and gives it aria-haspopup, aria-expanded and aria-controls. Adds no element.",
    rows: [
      { prop: "children", type: ["ReactElement"], required: true, description: "One RSSB Button: any variant and size, or iconOnly with an aria-label that names the menu and its object." },
      { prop: "asChild", type: ["boolean"], description: "Accepted for familiarity; the trigger always renders its child Button." },
    ],
  },
  {
    name: "DropdownMenuContent",
    summary: "The menu panel, in a portal at z-popover. Flips, shifts and scrolls to stay on screen.",
    rows: [
      { prop: "children", type: ["ReactNode"], required: true, description: "Items, separators, groups and labels." },
      { prop: "align", type: ['"start"', '"end"'], default: '"start"', description: "Edge of the trigger the menu lines up with: end for table rows, cards and the account menu; start under a left-aligned button." },
      { prop: "side", type: ['"bottom"', '"top"'], default: '"bottom"', description: "Preferred side; flips when there is no room." },
    ],
  },
  {
    name: "DropdownMenuCheckboxItem",
    summary: 'A setting the menu turns on and off at once (role="menuitemcheckbox"). Shows a tick-circle while checked.',
    rows: [
      { prop: "children", type: ["ReactNode"], required: true, description: "The label: the setting's name (Paid, Show archived claims)." },
      { prop: "checked", type: ["boolean"], description: "Whether the setting is on (aria-checked)." },
      { prop: "onCheckedChange", type: ["(checked: boolean) => void"], description: "Called with the new value when the item is chosen." },
      { prop: "description", type: ["string"], description: "A second line under the label." },
      { prop: "disabled", type: ["boolean"], description: "Skipped by the arrows, announced as unavailable." },
      { prop: "onSelect", type: ["(event: Event) => void"], description: "Runs when chosen; event.preventDefault() keeps the menu open." },
    ],
  },
  {
    name: "DropdownMenuRadioGroup",
    summary: "A set of DropdownMenuRadioItem of which one is chosen, such as the display language. Put a DropdownMenuLabel first: it names the group.",
    rows: [
      { prop: "value", type: ["string"], description: "The value of the chosen item." },
      { prop: "onValueChange", type: ["(value: string) => void"], description: "Called with the value of the item chosen." },
    ],
  },
  {
    name: "DropdownMenuRadioItem",
    summary: 'One choice of a radio group (role="menuitemradio"); the chosen one shows a tick-circle.',
    rows: [
      { prop: "value", type: ["string"], required: true, description: "The value this item stands for." },
      { prop: "children", type: ["ReactNode"], required: true, description: "The label. A language name in its own language, with lang." },
      { prop: "description", type: ["string"], description: "A second line under the label." },
      { prop: "disabled", type: ["boolean"], description: "Skipped by the arrows, announced as unavailable." },
    ],
  },
  {
    name: "DropdownMenuGroup",
    summary: 'Related items (role="group"). A DropdownMenuLabel as its first child names the group.',
    rows: [{ prop: "children", type: ["ReactNode"], required: true, description: "A DropdownMenuLabel, then items." }],
  },
  {
    name: "DropdownMenuLabel",
    summary: "A heading for the items under it (caption-bold, text-muted). Not focusable.",
    rows: [{ prop: "children", type: ["ReactNode"], required: true, description: "A noun in sentence case: Language, Statement." }],
  },
  {
    name: "DropdownMenuSeparator",
    summary: "A 1px rule across the menu between groups; always before a destructive item. No props.",
    rows: [],
  },
];

export default function DropdownMenuPage() {
  return (
    <ComponentDocPage
      id="dropdown-menu"
      hero={{ code: heroCode, render: <HeroExample /> }}
      api={<div className="flex flex-col gap-24">
              {parts.map((p) => (
                <div key={p.name} className="flex flex-col gap-8">
                  <p className="prose-p">
                    <Code>{p.name}</Code>: {p.summary}
                  </p>
                  {p.rows.length > 0 && <PropsTable rows={p.rows} caption={`${p.name} props`} />}
                </div>
              ))}
            </div>}
      usage={{
        path: "/app/claims/claim-row-actions.tsx",
        code: usageCode,
        intro:
          "Use a dropdown menu for a short list of actions that do not each need a visible button: the actions of a table row or a card, the account menu under a person's name, a More actions button. Every action in it starts with a verb and names its object. It is not for picking a value in a form (use Select) and not for the main sections of a product (use SideNav).",
        guidance: [
          <>
            The trigger is always an RSSB <Code>Button</Code> inside <Code>DropdownMenuTrigger</Code>. An icon-only trigger uses the <Code>more</Code> icon
            and an <Code>aria-label</Code> that names the object: &quot;More actions for claim CLM-0142&quot;.
          </>,
          <>
            Red (<Code>variant=&quot;destructive&quot;</Code>) only for an action that deletes or removes data: one per menu, last, after a{" "}
            <Code>DropdownMenuSeparator</Code>, naming the thing (&quot;Delete claim&quot;), and it opens a confirmation. Sign out is a default item.
          </>,
          <>Give every item a leading icon, or none, so the labels line up. Keep menus short: about eight items; group longer ones with labels.</>,
          <>
            Use <Code>onSelect</Code>, not <Code>onClick</Code>. An item that goes to another page renders a link with <Code>asChild</Code>, so it can open in
            a new tab.
          </>,
          <>
            Right-edge menus (table rows, cards, the account menu) use <Code>align=&quot;end&quot;</Code>; a menu under a left-aligned button keeps the
            default <Code>start</Code>.
          </>,
          "A menu runs an action (Download receipt, Delete claim); a Select picks a value a form submits (Province, Bank). If the choice is saved with the form, it is a Select.",
          "Sign out, Cancel and Close lose nothing, so they are default items, never red. Sign out goes last in the account menu, after a separator.",
          "The product's main sections belong in the SideNav, not in a menu.",
          "A destructive item's onSelect opens an alertdialog titled with the same words (Delete claim?) that says what will be lost, with an outline Keep claim and a destructive-confirm Delete claim Button. The item never deletes on its own.",
          "No sub-menus: they are hard to use on touch screens and with the keyboard. Group items under a DropdownMenuLabel, or move a long set of choices onto the page.",
          "A menu is one stop in the tab order: arrow keys move inside it, Tab closes it and moves on, Escape closes it and returns focus to the trigger.",
        ],
      }}
      examples={[
        // ---- Item content ----
        {
          id: "simple",
          title: "Simple",
          notes: [
            "Text items only: the plainest menu. Each label is a verb and the thing it acts on, in sentence case, with no full stop. With no icons on any item, the labels line up on the left edge.",
          ],
          code: simpleCode,
          render: <SimpleExample />,
        },
        {
          id: "leading-icons",
          title: "With leading icons",
          notes: [
            <>
              <Code>leadingIcon</Code> takes an RSSB icon name and draws it at 20 before the label. Put an icon on every item or on none: one item without an
              icon pushes its label out of line, and the component warns in development.
            </>,
          ],
          code: leadingIconsCode,
          render: <LeadingIconsExample />,
        },
        {
          id: "descriptions",
          title: "With descriptions",
          notes: [
            "A description explains a choice that is not obvious from its label. It is caption-regular, wraps at menu-max-width and is read after the label (aria-describedby). Leave it out when the label says enough.",
          ],
          code: descriptionCode,
          render: <DescriptionExample />,
        },
        {
          id: "trailing-text",
          title: "With trailing text",
          notes: [
            <>
              <Code>trailingText</Code> is a few characters at the end of the row: the file type an export makes (PDF, CSV) or a paper size. It is part of the
              item&apos;s name, so a screen reader reads &quot;Export as a document PDF&quot;. For a keyboard shortcut, also set{" "}
              <Code>aria-keyshortcuts</Code> and make the shortcut work on the page.
            </>,
          ],
          code: trailingTextCode,
          render: <TrailingTextExample />,
        },
        {
          id: "groups-and-labels",
          title: "With groups and labels",
          notes: [
            <>
              Wrap related items in <Code>DropdownMenuGroup</Code> and start it with a <Code>DropdownMenuLabel</Code>: the label names the group, so a screen
              reader says &quot;Receipt, group&quot; as focus enters it. A separator between groups.
            </>,
          ],
          code: groupsCode,
          render: <GroupsExample />,
        },
        {
          id: "separators",
          title: "With separators",
          notes: [
            <>
              <Code>DropdownMenuSeparator</Code> splits a menu into sets of related actions when the sets do not need a name. It is a rule, not a stop: the arrow
              keys pass over it.
            </>,
          ],
          code: separatorsCode,
          render: <SeparatorsExample />,
        },
        {
          id: "destructive-item",
          title: "With a destructive item",
          notes: [
            <>
              <Code>variant=&quot;destructive&quot;</Code> is red text with the <Code>trash</Code> icon, highlighted in bg-error-subtle. One per menu, last,
              after a separator, naming what it deletes. Its <Code>onSelect</Code> opens a &quot;Delete document?&quot; confirmation; the item never deletes on
              its own.
            </>,
          ],
          a11y: "Colour is never the only cue: the label says what is deleted (Delete document, not Delete).",
          code: destructiveCode,
          render: <DestructiveExample />,
        },
        {
          id: "link-items",
          title: "Items that open a page",
          notes: [
            <>
              An item that goes to another page renders the link itself with <Code>asChild</Code>: it keeps its href, so it can be opened in a new tab and
              read as a link. Keep a link item to a label (a <Code>leadingIcon</Code> and <Code>trailingText</Code> fit; a description does not).
            </>,
          ],
          code: linkItemsCode,
          render: <LinkItemsExample />,
        },
        // ---- Checkbox and radio items ----
        {
          id: "checkbox-items",
          title: "Checkbox items",
          notes: [
            "DropdownMenuCheckboxItem turns a view setting on and off at once and shows a tick-circle while on. For settings in a form that are saved with a button, use checkboxes in the form instead.",
          ],
          code: checkboxCode,
          render: <CheckboxExample />,
        },
        {
          id: "radio-items",
          title: "Radio items",
          notes: [
            "DropdownMenuRadioGroup holds choices of which exactly one is on, applied the moment it is chosen: here the order of the list below. The chosen item shows a tick-circle. Name the group with a DropdownMenuLabel.",
          ],
          code: radioCode,
          render: <RadioExample />,
        },
        // ---- States ----
        {
          id: "disabled-items",
          title: "Disabled items",
          notes: [
            "A disabled item stays in place in text-neutral-disabled, is skipped by the arrow keys and type-ahead, and is announced as unavailable. It cannot say why, so say it next to the trigger. If an action is never possible for this person, leave it out instead.",
          ],
          code: disabledItemsCode,
          render: <DisabledItemsExample />,
        },
        {
          id: "item-states",
          title: "Item states",
          notes: [
            "Open the menu and move through it with the pointer and the arrow keys. Highlighted (pointer or keys): bg-primary-subtle with text-link label, icon and trailing text; destructive highlighted: bg-error-subtle with text-error. With the keyboard the highlighted item also shows the focus ring inside its edge, because the tint alone is 1.20:1 against the menu.",
            "Items are 40 tall with a mouse and 48 on touch screens (pointer: coarse); labels wrap and the item grows.",
          ],
          code: statesCode,
          render: <StatesExample />,
        },
        // ---- Triggers ----
        {
          id: "icon-only-trigger",
          title: "Icon-only More actions trigger",
          notes: [
            <>
              On a card, an outline icon-only Button at md with the <Code>more</Code> icon. The menu is at least menu-min-width wide, so it never shrinks to the
              40px button. Remove Keza names the person, not just the action.
            </>,
          ],
          a11y: "The aria-label says what the menu is for and whose it is. The Button warns in development when an iconOnly button has no aria-label.",
          code: iconOnlyCode,
          render: <IconOnlyExample />,
        },
        {
          id: "trigger-variants",
          title: "Trigger variants",
          notes: [
            <>
              Any Button variant opens a menu; pick it by the weight of the action, as for any button. Primary for the one main step of the view (Pay
              contribution), secondary or outline beside it, ghost in a header. A <Code>chevron-down</Code> trailing icon says &quot;this opens a list&quot;;
              a leading icon such as <Code>add</Code> can stand in for it.
            </>,
          ],
          code: triggerVariantsCode,
          render: <TriggerVariantsExample />,
        },
        {
          id: "trigger-sizes",
          title: "Trigger sizes",
          notes: [
            <>
              The trigger takes the Button&apos;s <Code>size</Code>: <Code>sm</Code> in dense desktop tables and toolbars, <Code>md</Code> in pages and forms,{" "}
              <Code>lg</Code> on mobile forms. The menu does not change with it: items stay 40 tall (48 on touch screens).
            </>,
          ],
          code: triggerSizesCode,
          render: <TriggerSizesExample />,
        },
        {
          id: "disabled-trigger",
          title: "Disabled trigger",
          notes: [
            <>
              A <Code>disabled</Code> Button never opens its menu and is out of the tab order. Use it only when every
              action is unavailable for a while, and say why beside it. When the actions can never apply, leave the trigger out.
            </>,
          ],
          code: disabledTriggerCode,
          render: <DisabledTriggerExample />,
        },
        // ---- Placement ----
        {
          id: "align",
          title: "Align start and end",
          notes: [
            'align="start" (the default) under a left-aligned button; align="end" for a trigger at the right edge, so the menu grows inward. The menu opens 4px (space-4) below the trigger, shifts to stay 8px off the screen edge, and is at least as wide as its trigger.',
          ],
          code: placementCode,
          render: <PlacementExample />,
        },
        {
          id: "side-top",
          title: "Opening above (side top)",
          notes: [
            <>
              <Code>side=&quot;top&quot;</Code> for a trigger at the bottom of the screen, such as a bar of actions on selected rows. Any menu also flips above
              its trigger by itself when there is no room below, so set <Code>side</Code> only where above is the expected place.
            </>,
          ],
          code: sideTopCode,
          render: <SideTopExample />,
        },
        {
          id: "long-menus",
          title: "Long menu that scrolls",
          notes: [
            "Past menu-max-height the menu scrolls with the native scroll bar; arrow keys, Home, End and type-ahead (type J for January) scroll the highlighted item into view. Prefer fewer items: a list this long usually belongs on the page.",
          ],
          code: longCode,
          render: <LongMenuExample />,
        },
        {
          id: "long-labels",
          title: "Long translated labels",
          notes: [
            "The same Statement actions in French, where labels run about half as long again as in English. The menu grows to menu-max-width, then labels wrap onto more lines and the item grows; nothing is cut off. At 390 wide the menu also stops 8px from the screen edge and wraps sooner. Never fix the width of a menu or truncate a label.",
          ],
          a11y: (
            <>
              Set <Code>lang</Code> on any item in a language other than the page&apos;s, so a screen reader pronounces it correctly. In a product the whole page
              carries the language on <Code>&lt;html lang&gt;</Code>.
            </>
          ),
          code: longLabelsCode,
          render: <LongLabelsExample />,
        },
        // ---- RSSB scenarios ----
        {
          id: "claims-table",
          title: "Claims table row actions",
          notes: [
            "The claim link is the row's main action; the rest live in the menu behind an icon-only ghost Button at sm. The menu lines up with the end of the trigger. View claim is a link (asChild); Delete claim is red, last and after a separator, and opens a confirmation.",
          ],
          a11y: (
            <>
              Each row&apos;s trigger names its row: <Code>aria-label=&quot;More actions for claim CLM-0142&quot;</Code>. A bare &quot;More&quot; repeated down a
              table tells a screen reader user nothing.
            </>
          ),
          code: rowCode,
          render: <RowActionsExample />,
        },
        {
          id: "account-menu",
          title: "Account menu",
          notes: [
            "Under the person's name, aligned to the end. Profile and settings is a link. The menu fits within menu-max-height without scrolling, so Sign out is always in view. The language is a radio group named by its label; it applies at once. Sign out is a default item, last, after a separator: it loses nothing, so it is never red. No icons here, so none on any item.",
          ],
          a11y: (
            <>
              Each language is written in its own language with <Code>lang</Code> on the item (<Code>rw</Code>, <Code>en</Code>, <Code>fr</Code>) so a
              screen reader pronounces it correctly.
            </>
          ),
          code: accountCode,
          render: <AccountMenuExample />,
        },
        {
          id: "employer-roster",
          title: "Employer roster row actions",
          notes: [
            "An employer's list of employees. Each row's menu shows the action that fits the employee's state: Suspend contributions for someone contributing, Resume contributions for someone suspended, never both and never a disabled one. Both open a dialog that asks from which month. Remove from roster deletes the person from this employer's list, so it is the one red item.",
          ],
          a11y: "Each trigger names the employee (More actions for Aline Uwimana), so the triggers down the table are told apart.",
          code: rosterCode,
          render: <EmployerRosterExample />,
        },
        {
          id: "statement-format",
          title: "Statement download format",
          notes: [
            "A radio group picks the format and keeps the menu open (event.preventDefault() in onSelect); the last item downloads in the chosen format, which its trailing text repeats. Use this when the format is a preference; when each format is its own action, use one item per format instead (With trailing text).",
          ],
          code: formatCode,
          render: <StatementFormatExample />,
        },
        {
          id: "column-visibility",
          title: "Table column visibility",
          notes: [
            "Checkbox items show and hide the columns of the table at once; event.preventDefault() keeps the menu open so several can be changed in one go. Month names each row, so it is always shown: a checked, disabled item. Escape or a click outside closes the menu.",
          ],
          code: columnsCode,
          render: <ColumnVisibilityExample />,
        },
        {
          id: "card-overflow",
          title: "Card overflow menu",
          notes: [
            "Bank account cards, each with a ghost icon-only Button at sm in its top corner, aligned to the end. The default account has no Make default: an action that cannot apply is left out rather than disabled. Remove bank account is red, last, after a separator.",
          ],
          a11y: "The aria-label names the account by its last four digits, the same words the card shows.",
          code: cardCode,
          render: <CardOverflowExample />,
        },
      ]}
    />
  );
}
