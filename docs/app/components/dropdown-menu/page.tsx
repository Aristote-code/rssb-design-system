import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { Code } from "@/components/docs/Typography";
import {
  AccountMenuExample,
  CardOverflowExample,
  CheckboxExample,
  ColumnVisibilityExample,
  ContextMenuExample,
  DescriptionExample,
  PeopleExample,
  DestructiveExample,
  DisabledItemsExample,
  DisabledTriggerExample,
  EmployeeActionsExample,
  GroupsExample,
  HeroExample,
  IconOnlyExample,
  LeadingIconsExample,
  LinkItemsExample,
  LongLabelsExample,
  LongMenuExample,
  SearchPeopleExample,
  PlacementExample,
  RadioExample,
  ClaimActionsExample,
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

export function ClaimActions({ claimId, onDelete }: { claimId: string; onDelete: () => void }) {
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

const peopleCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" trailingIcon="chevron-down">Assign</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      <DropdownMenuLabel>Assign to</DropdownMenuLabel>
      <DropdownMenuItem avatar={{ name: "Mukamana Alice" }} description="Senior claims officer" onSelect={() => assign("alice")}>
        Mukamana Alice
      </DropdownMenuItem>
      <DropdownMenuItem avatar={{ name: "Habineza Patrick" }} description="Claims officer" onSelect={() => assign("patrick")}>
        Habineza Patrick
      </DropdownMenuItem>
      <DropdownMenuItem avatar={{ name: "Uwera Claudine", src: claudine.photo }} description="uwera.claudine@rssb.rw" onSelect={() => assign("claudine")}>
        Uwera Claudine
      </DropdownMenuItem>
    </DropdownMenuGroup>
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
  Unavailable while the claim is in review.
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

  {/* At the right edge (cards, a record's header, the account menu): align="end". */}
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
  {/* 12 items: the menu pins a search field at its top. */}
  <DropdownMenuContent text={{ search: "Search months" }}>
    {months.map((m) => (
      <DropdownMenuItem key={m} trailingText="2026" onSelect={() => download(m)}>{m}</DropdownMenuItem>
    ))}
  </DropdownMenuContent>
</DropdownMenu>`;

const searchPeopleCode = `const people = [
  { id: "alice", name: "Mukamana Alice", role: "Senior claims officer" },
  { id: "patrick", name: "Habineza Patrick", role: "Claims officer" },
  // ... 10 officers in all
];
const teams = [
  { id: "claims", name: "Claims review", members: "6 officers" },
  { id: "pensions", name: "Pension payments", members: "4 officers" },
  { id: "medical", name: "Medical board", members: "5 members" },
];

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" leadingIcon="user-add">Assign case</Button>
  </DropdownMenuTrigger>
  {/* More than 7 items: the search shows by itself. */}
  <DropdownMenuContent text={{ search: "Search people and teams" }}>
    <DropdownMenuGroup>
      <DropdownMenuLabel>People</DropdownMenuLabel>
      {people.map((p) => (
        <DropdownMenuItem key={p.id} avatar={{ name: p.name }} description={p.role} onSelect={() => assign(p.id)}>
          {p.name}
        </DropdownMenuItem>
      ))}
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuGroup>
      <DropdownMenuLabel>Teams</DropdownMenuLabel>
      {teams.map((t) => (
        <DropdownMenuItem key={t.id} avatar={{ name: t.name }} description={t.members} onSelect={() => assign(t.id)}>
          {t.name}
        </DropdownMenuItem>
      ))}
    </DropdownMenuGroup>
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

const rowCode = `<header className="flex items-start justify-between gap-16">
  <div className="grid gap-4">
    <h1 className="m-0 text-feature-bold text-primary">Claim {claim.id}</h1>
    <p className="m-0 text-caption-regular text-secondary">{claim.type} · {claim.status} · {claim.amount}</p>
  </div>
  <DropdownMenu>
    <DropdownMenuTrigger>
      <Button variant="outline" iconOnly aria-label={\`More actions for claim \${claim.id}\`}>
        <Icon name="more" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={() => downloadReceipt(claim.id)}>
        Download receipt
      </DropdownMenuItem>
      <DropdownMenuItem leadingIcon="copy" onSelect={() => copyReference(claim.id)}>Copy reference</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={() => confirmDelete(claim.id)}>
        Delete claim
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</header>`;

const accountCode = `const [language, setLanguage] = React.useState("en");

<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="ghost" trailingIcon="chevron-down">Uwase Mutoni</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuItem leadingIcon="profile-circle" asChild><Link href="/profile">Profile and settings</Link></DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
      <DropdownMenuLabel>Language</DropdownMenuLabel>
      <DropdownMenuRadioItem value="rw" lang="rw">Kinyarwanda</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="en" lang="en">English</DropdownMenuRadioItem>
      <DropdownMenuRadioItem value="fr" lang="fr">Français</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
    <DropdownMenuSeparator />
    {/* Sign out loses nothing: a default item, last. Never red. */}
    <DropdownMenuItem leadingIcon="logout" onSelect={signOut}>Sign out</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`;

const rosterCode = `<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="outline" iconOnly aria-label={\`More actions for \${employee.name}\`}>
      <Icon name="more" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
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
</DropdownMenu>`;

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
    <DropdownMenuItem leadingIcon="document-download" trailingText={format.toUpperCase()} onSelect={() => downloadStatement(format)}>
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

const contextCode = `{dependants.map((person) => (
  <DropdownMenu key={person.id}>
    {/* Right-click anywhere on the card opens the same menu as its more Button, at the pointer. */}
    <DropdownMenuContextTrigger label={\`More actions for \${person.name}\`}>
      <li className="flex min-w-0 items-center gap-12 rounded-lg border border-default bg-surface p-16 hover:bg-subtle data-[context-menu-open]:bg-subtle">
        <Avatar size="md" name={person.name} decorative />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <p className="text-content-bold text-primary">{person.name}</p>
          <p className="text-caption-regular text-secondary">{person.detail}</p>
        </div>
        <DropdownMenuTrigger>
          <Button variant="ghost" size="sm" iconOnly aria-label={\`More actions for \${person.name}\`}>
            <Icon name="more" />
          </Button>
        </DropdownMenuTrigger>
      </li>
    </DropdownMenuContextTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem leadingIcon="eye" onSelect={() => viewCover(person.id)}>View cover</DropdownMenuItem>
      <DropdownMenuItem leadingIcon="edit" onSelect={() => edit(person.id)}>Edit dependant</DropdownMenuItem>
      <DropdownMenuItem leadingIcon="document-download" onSelect={() => downloadCard(person.id)}>Download member card</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={() => confirmRemove(person.id)}>
        Remove dependant
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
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
    name: "DropdownMenuContextTrigger",
    summary:
      "Opens the same menu at the pointer when people right-click an area (or press Shift+F10 or the menu key on a focused element inside it). A shortcut beside the area's more Button, never instead of it. A right-click on a link, a text field or selected text keeps the browser's menu.",
    rows: [
      { prop: "children", type: ["ReactElement"], description: "The area: one element (a card, a list item). Leave out and pass targetRef for an element rendered elsewhere." },
      { prop: "targetRef", type: ["RefObject<HTMLElement>"], description: "The element to listen on instead of children: the row or card the menu belongs to." },
      { prop: "label", type: ["string"], required: true, description: "Names the menu, as the more Button's aria-label does: \"More actions for claim CLM-0142\"." },
      { prop: "disabled", type: ["boolean"], default: "false", description: "A right-click shows the browser's menu. Turn it off together with the more Button." },
    ],
  },
  {
    name: "DropdownMenuContent",
    summary: "The menu panel, in a portal at z-popover. Flips, shifts and scrolls to stay on screen. Past 7 items it pins a search field at its top and the items scroll under it.",
    rows: [
      { prop: "children", type: ["ReactNode"], required: true, description: "Items, separators, groups and labels." },
      { prop: "align", type: ['"start"', '"end"'], default: '"start"', description: "Edge of the trigger the menu lines up with: end for cards, a record's header and the account menu; start under a left-aligned button." },
      { prop: "side", type: ['"bottom"', '"top"'], default: '"bottom"', description: "Preferred side; flips when there is no room." },
      { prop: "search", type: ["boolean"], description: "The search field pinned at the top. Leave out to show it once the menu has more than 7 items; true or false forces it." },
      { prop: "text", type: ["Partial<DropdownMenuText>"], description: 'The search\'s words, from the translation files: search ("Search people", the placeholder and the field\'s name), noMatches ("No matches"), results(count) ("3 results"). English by default.' },
    ],
  },
  {
    name: "DropdownMenuCheckboxItem",
    summary: 'A setting the menu turns on and off at once (role="menuitemcheckbox"). Shows a tick-circle before the label while checked.',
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
    summary: 'One choice of a radio group (role="menuitemradio"); the chosen one shows a tick-circle before the label.',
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
      hero={{ code: heroCode, render: <ExampleWidth id="hero" width="fit"><HeroExample /></ExampleWidth> }}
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
        path: "/app/claims/claim-actions.tsx",
        code: usageCode,
        intro:
          "Use a dropdown menu for a short list of actions that do not each need a visible button: the actions of a card or a record, the account menu, a More actions button. A Table row has none: ticked rows act through the Selection bar. Not for picking a form value (Select) or for the main sections of a product (SideNav).",
        guidance: [
          <>
            The trigger is an RSSB <Code>Button</Code> inside <Code>DropdownMenuTrigger</Code>. An icon-only trigger uses the <Code>more</Code> icon and an{" "}
            <Code>aria-label</Code> that names the object: &quot;More actions for claim CLM-0142&quot;.
          </>,
          <>
            Red (<Code>variant=&quot;destructive&quot;</Code>) only for deleting or removing data: one per menu, last, after a separator, and it opens a
            confirmation. Sign out, Cancel and Close are default items.
          </>,
          "Give every item a leading icon, or none, so the labels line up. Keep menus to about eight items; past seven the menu pins a search field at its top by itself.",
          <>
            Use <Code>onSelect</Code>, not <Code>onClick</Code>. An item that opens a page renders a link with <Code>asChild</Code>.
          </>,
          <>
            <Code>align=&quot;end&quot;</Code> for a trigger at the right edge; the default <Code>start</Code> under a left-aligned button.
          </>,
          "No sub-menus: group items under a DropdownMenuLabel (a search hides a group with nothing left), or move a long set of choices onto the page.",
          <>
            A context menu (<Code>DropdownMenuContextTrigger</Code>) repeats the more Button&apos;s menu on a right-click; the more Button always stays, for touch and
            keyboards.
          </>,
        ],
      }}
      examples={[
        // ---- Item content ----
        {
          id: "simple",
          title: "Simple",
          notes: "Text items only. Each label is a verb and the thing it acts on, in sentence case.",
          code: simpleCode,
          render: <ExampleWidth id="simple" width="fit"><SimpleExample /></ExampleWidth>,
        },
        {
          id: "leading-icons",
          title: "With leading icons",
          notes: (
            <>
              <Code>leadingIcon</Code> draws a 16 linear icon 8 before the label. Put an icon on every item or on none.
            </>
          ),
          code: leadingIconsCode,
          render: <ExampleWidth id="leading-icons" width="fit"><LeadingIconsExample /></ExampleWidth>,
        },
        {
          id: "descriptions",
          title: "With descriptions",
          notes: "A second line in caption-regular text-muted, for a choice the label cannot explain alone. Read after the label.",
          code: descriptionCode,
          render: <ExampleWidth id="descriptions" width="fit"><DescriptionExample /></ExampleWidth>,
        },
        {
          id: "people",
          title: "Choosing a person",
          notes: (
            <>
              <Code>avatar</Code> (<Code>{"{ name, src }"}</Code>) puts a 24 Avatar in place of the icon, centred on the name and its second line (a
              role or an email in <Code>description</Code>). For choosing a person: assign to an officer, switch account. The label is the name, so the
              avatar is decorative. Give every item an avatar, or none.
            </>
          ),
          code: peopleCode,
          render: <ExampleWidth id="people" width="fit"><PeopleExample /></ExampleWidth>,
        },
        {
          id: "trailing-text",
          title: "With trailing text",
          notes: (
            <>
              <Code>trailingText</Code> is a few characters at the end of the row, such as a file type. For a keyboard shortcut, also set{" "}
              <Code>aria-keyshortcuts</Code>.
            </>
          ),
          code: trailingTextCode,
          render: <ExampleWidth id="trailing-text" width="fit"><TrailingTextExample /></ExampleWidth>,
        },
        {
          id: "groups-and-labels",
          title: "With groups and labels",
          notes: (
            <>
              A <Code>DropdownMenuLabel</Code> at the start of a <Code>DropdownMenuGroup</Code> heads the items under it and names the group for screen
              readers.
            </>
          ),
          code: groupsCode,
          render: <ExampleWidth id="groups-and-labels" width="fit"><GroupsExample /></ExampleWidth>,
        },
        {
          id: "separators",
          title: "With separators",
          notes: (
            <>
              <Code>DropdownMenuSeparator</Code> splits sets of actions that need no name. The arrow keys pass over it.
            </>
          ),
          code: separatorsCode,
          render: <ExampleWidth id="separators" width="fit"><SeparatorsExample /></ExampleWidth>,
        },
        {
          id: "destructive-item",
          title: "With a destructive item",
          notes: "Red text and the trash icon. One per menu, last, after a separator; it opens a confirmation and never deletes on its own.",
          a11y: "Colour is never the only cue: the label says what is deleted (Delete document, not Delete).",
          code: destructiveCode,
          render: <ExampleWidth id="destructive-item" width="fit"><DestructiveExample /></ExampleWidth>,
        },
        {
          id: "link-items",
          title: "Items that open a page",
          notes: (
            <>
              <Code>asChild</Code> renders the link itself, so it keeps its href and can open in a new tab. Keep a link item to a label.
            </>
          ),
          code: linkItemsCode,
          render: <ExampleWidth id="link-items" width="fit"><LinkItemsExample /></ExampleWidth>,
        },
        // ---- Checkbox and radio items ----
        {
          id: "checkbox-items",
          title: "Checkbox items",
          notes: "A view setting turned on and off at once. The tick sits before the label; unchecked items keep the space, so the labels line up.",
          code: checkboxCode,
          render: <ExampleWidth id="checkbox-items" width="fit"><CheckboxExample /></ExampleWidth>,
        },
        {
          id: "radio-items",
          title: "Radio items",
          notes: "One choice of several, applied at once. Name the group with a DropdownMenuLabel.",
          code: radioCode,
          render: <ExampleWidth id="radio-items" width="form"><RadioExample /></ExampleWidth>,
        },
        // ---- States ----
        {
          id: "disabled-items",
          title: "Disabled items",
          notes: "Faded, skipped by the arrow keys and announced as unavailable. Say why next to the trigger, or leave the action out.",
          code: disabledItemsCode,
          render: <ExampleWidth id="disabled-items" width="fit"><DisabledItemsExample /></ExampleWidth>,
        },
        {
          id: "item-states",
          title: "Item states",
          notes: [
            "Highlighted (pointer or arrow keys): bg-primary-subtle with a text-link label; destructive: bg-error-subtle. The keyboard adds the focus ring inside the item.",
            "Items are at least 40 tall with a mouse and 48 on touch screens; long labels wrap and the item grows.",
          ],
          code: statesCode,
          render: <ExampleWidth id="item-states" width="fit"><StatesExample /></ExampleWidth>,
        },
        // ---- Triggers ----
        {
          id: "icon-only-trigger",
          title: "Icon-only More actions trigger",
          notes: "An icon-only Button with the more icon. The menu is at least menu-min-width wide.",
          a11y: "The aria-label says what the menu is for and whose it is.",
          code: iconOnlyCode,
          render: <ExampleWidth id="icon-only-trigger" width="form"><IconOnlyExample /></ExampleWidth>,
        },
        {
          id: "trigger-variants",
          title: "Trigger variants",
          notes: (
            <>
              Any Button variant opens a menu; pick it by the weight of the action. A <Code>chevron-down</Code> says the button opens a list.
            </>
          ),
          code: triggerVariantsCode,
          render: <ExampleWidth id="trigger-variants" width="fit"><TriggerVariantsExample /></ExampleWidth>,
        },
        {
          id: "trigger-sizes",
          title: "Trigger sizes",
          notes: (
            <>
              The trigger takes the Button&apos;s <Code>size</Code>; the menu stays the same.
            </>
          ),
          code: triggerSizesCode,
          render: <ExampleWidth id="trigger-sizes" width="fit"><TriggerSizesExample /></ExampleWidth>,
        },
        {
          id: "disabled-trigger",
          title: "Disabled trigger",
          notes: "Only when every action is unavailable for a while; say why beside it.",
          code: disabledTriggerCode,
          render: <ExampleWidth id="disabled-trigger" width="fit"><DisabledTriggerExample /></ExampleWidth>,
        },
        // ---- Placement ----
        {
          id: "align",
          title: "Align start and end",
          notes: 'align="start" (the default) under a left-aligned button; align="end" at the right edge, so the menu grows inward.',
          code: placementCode,
          render: <ExampleWidth id="align" width="form"><PlacementExample /></ExampleWidth>,
        },
        {
          id: "side-top",
          title: "Opening above (side top)",
          notes: (
            <>
              <Code>side=&quot;top&quot;</Code> for a trigger at the bottom of the screen. Any menu flips above by itself when there is no room below.
            </>
          ),
          code: sideTopCode,
          render: <ExampleWidth id="side-top" width="form"><SideTopExample /></ExampleWidth>,
        },
        {
          id: "search-people",
          title: "Search in a long menu: people and teams",
          notes: (
            <>
              Past 7 items the menu pins a search field at its top, and the menu stays one comfortable height (<Code>menu-max-height</Code>) with the
              items scrolling under the field. Typing narrows the items by their name and second line; a group with nothing left hides, and
              &quot;No matches&quot; shows when nothing does. Its placeholder is &quot;Search&quot; and the thing, from <Code>text</Code>.{" "}
              <Code>search</Code> forces it on or off.
            </>
          ),
          a11y: (
            <>
              Focus starts in the field. ArrowDown moves to the first item shown, ArrowUp on the first item goes back to the field, Enter in the field
              chooses the first item shown, and a letter typed on an item goes on into the field. Escape clears the text first, then closes. The number
              found is announced politely. The field sits above the list, which is the menu, named by the trigger.
            </>
          ),
          code: searchPeopleCode,
          render: <ExampleWidth id="search-people" width="fit"><SearchPeopleExample /></ExampleWidth>,
        },
        {
          id: "long-menus",
          title: "Long menu with search",
          notes: "Twelve months: the search shows by itself, and the list scrolls under it; the arrow keys keep the highlighted item in view.",
          code: longCode,
          render: <ExampleWidth id="long-menus" width="fit"><LongMenuExample /></ExampleWidth>,
        },
        {
          id: "long-labels",
          title: "Long translated labels",
          notes: "The menu grows to menu-max-width, then labels wrap and the item grows. Never truncate a label.",
          a11y: (
            <>
              Set <Code>lang</Code> on an item in a language other than the page&apos;s.
            </>
          ),
          code: longLabelsCode,
          render: <ExampleWidth id="long-labels" width="fit"><LongLabelsExample /></ExampleWidth>,
        },
        // ---- RSSB scenarios ----
        {
          id: "claim-actions",
          title: "Claim record actions",
          notes: "The claim's own actions, in an icon-only outline Button at the end of its record's header. Delete claim is last, after a separator. A Table row has no menu: its link opens this record, and ticked rows act through the Selection bar.",
          a11y: (
            <>
              The trigger names its claim: <Code>aria-label=&quot;More actions for claim CLM-0142&quot;</Code>.
            </>
          ),
          code: rowCode,
          render: <ExampleWidth id="claim-actions" width="full"><ClaimActionsExample /></ExampleWidth>,
        },
        {
          id: "account-menu",
          title: "Account menu",
          notes: "Under the person's name, aligned to the end. The language is a radio group; Sign out is a default item, last, after a separator.",
          a11y: (
            <>
              Each language is written in its own language with <Code>lang</Code> on the item.
            </>
          ),
          code: accountCode,
          render: <ExampleWidth id="account-menu" width="fit"><AccountMenuExample /></ExampleWidth>,
        },
        {
          id: "employee-actions",
          title: "Employee actions that follow the state",
          notes: "Each employee's record shows only the action that fits it: Suspend or Resume, never both.",
          a11y: "Each trigger names the employee, so the triggers are told apart.",
          code: rosterCode,
          render: <ExampleWidth id="employee-actions" width="full"><EmployeeActionsExample /></ExampleWidth>,
        },
        {
          id: "statement-format",
          title: "Statement download format",
          notes: "A radio group picks the format and keeps the menu open; the last item downloads in that format.",
          code: formatCode,
          render: <ExampleWidth id="statement-format" width="fit"><StatementFormatExample /></ExampleWidth>,
        },
        {
          id: "column-visibility",
          title: "Table column visibility",
          notes: "Checkbox items show and hide columns at once and keep the menu open. Month is always shown: checked and disabled.",
          code: columnsCode,
          render: <ExampleWidth id="column-visibility" width="full"><ColumnVisibilityExample /></ExampleWidth>,
        },
        {
          id: "context-menu",
          title: "Context menu on right-click",
          notes: (
            <>
              Wrap the area in <Code>DropdownMenuContextTrigger</Code> inside the same <Code>DropdownMenu</Code> as its more Button: a right-click opens the
              same items at the pointer, to the end of it, flipping where there is no room. The card keeps its hover fill while its menu is open. Right-click
              a card to try it.
            </>
          ),
          a11y: "Shift+F10 or the menu key on the focused more Button opens it too, on the first item. Escape closes it and focus goes back to what had it. Touch and keyboard users use the more Button.",
          code: contextCode,
          render: <ExampleWidth id="context-menu" width="form"><ContextMenuExample /></ExampleWidth>,
        },
        {
          id: "card-overflow",
          title: "Card overflow menu",
          notes: "A ghost icon-only Button in each card's corner. An action that cannot apply is left out, not disabled.",
          a11y: "The aria-label names the account by its last four digits, as the card does.",
          code: cardCode,
          render: <ExampleWidth id="card-overflow" width="wide"><CardOverflowExample /></ExampleWidth>,
        },
      ]}
    />
  );
}
