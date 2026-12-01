"use client";

import * as React from "react";
import { Avatar } from "@/registry/ui/avatar";
import { Button } from "@/registry/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuContextTrigger,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/ui/dropdown-menu";
import { Icon } from "@/registry/ui/icon";
import { cn } from "@/lib/cn";

/* Live examples for the Dropdown menu page. Each one renders exactly the menu its code block shows;
   where the code calls a handler (onSelect={downloadReceipt}), the demo reports the choice in a
   role="status" line instead, as a product would announce the result of an action. */

function useChoice() {
  const [choice, setChoice] = React.useState("");
  const status = (
    <p role="status" className="min-h-control-sm-height text-caption-regular text-secondary">
      {choice ? `Chosen: ${choice}` : ""}
    </p>
  );
  return { choose: (label: string) => () => setChoice(label), status };
}

/** A demo column: the trigger (or triggers) and the status line under it. */
function Demo({ children, align = "center" }: { children: React.ReactNode; align?: "center" | "start" | "end" | "stretch" }) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-8",
        align === "center" && "items-center",
        align === "start" && "items-start",
        align === "end" && "items-end",
        align === "stretch" && "items-stretch",
      )}
    >
      {children}
    </div>
  );
}

// ---- Hero ------------------------------------------------------------------------------------

export function HeroExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Claim actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={choose("View claim")}>
            View claim
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={choose("Download receipt")}>
            Download receipt
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="edit" onSelect={choose("Edit claim")}>
            Edit claim
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose("Delete claim (opens the Delete claim? confirmation)")}>
            Delete claim
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

// ---- Item content ----------------------------------------------------------------------------

export function SimpleExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Statement
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={choose("View statement")}>View statement</DropdownMenuItem>
          <DropdownMenuItem onSelect={choose("Download statement")}>Download statement</DropdownMenuItem>
          <DropdownMenuItem onSelect={choose("Share statement")}>Share statement</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function LeadingIconsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Statement
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={choose("View statement")}>
            View statement
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" onSelect={choose("Download statement")}>
            Download statement
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="export" onSelect={choose("Share statement")}>
            Share statement
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="printer" onSelect={choose("Print statement")}>
            Print statement
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function PeopleExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Assign
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Assign to</DropdownMenuLabel>
            <DropdownMenuItem avatar={{ name: "Mukamana Alice" }} description="Senior claims officer" onSelect={choose("Mukamana Alice")}>
              Mukamana Alice
            </DropdownMenuItem>
            <DropdownMenuItem avatar={{ name: "Habineza Patrick" }} description="Claims officer" onSelect={choose("Habineza Patrick")}>
              Habineza Patrick
            </DropdownMenuItem>
            <DropdownMenuItem avatar={{ name: "Uwera Claudine", src: "/modal/member-photo.jpg" }} description="uwera.claudine@rssb.rw" onSelect={choose("Uwera Claudine")}>
              Uwera Claudine
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function DescriptionExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="secondary" leadingIcon="add">
            Add
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="user-add" description="A child, spouse or parent you support" onSelect={choose("Add dependant")}>
            Add dependant
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="building" description="If you changed jobs, so your contributions are counted" onSelect={choose("Add employer")}>
            Add employer
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="card-add" description="For refunds and benefits" onSelect={choose("Add bank account")}>
            Add bank account
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function TrailingTextExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" leadingIcon="export" trailingIcon="chevron-down">
            Export contributions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={choose("Export as a document (PDF)")}>
            Export as a document
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-text" trailingText="CSV" onSelect={choose("Export as a spreadsheet (CSV)")}>
            Export as a spreadsheet
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="printer" trailingText="A4" onSelect={choose("Print contributions (A4)")}>
            Print contributions
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function GroupsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Claim CLM-0142
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Claim</DropdownMenuLabel>
            <DropdownMenuItem onSelect={choose("View claim")}>View claim</DropdownMenuItem>
            <DropdownMenuItem onSelect={choose("Edit claim")}>Edit claim</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Receipt</DropdownMenuLabel>
            <DropdownMenuItem onSelect={choose("Download receipt")}>Download receipt</DropdownMenuItem>
            <DropdownMenuItem onSelect={choose("Email receipt")}>Email receipt</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function SeparatorsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Payslip
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={choose("View payslip")}>
            View payslip
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" onSelect={choose("Download payslip")}>
            Download payslip
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="export" onSelect={choose("Share payslip")}>
            Share payslip
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="printer" onSelect={choose("Print payslip")}>
            Print payslip
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="flag" onSelect={choose("Report a problem")}>
            Report a problem
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function DestructiveExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Birth certificate
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={choose("View document")}>
            View document
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-upload" onSelect={choose("Replace document")}>
            Replace document
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose("Delete document (opens the Delete document? confirmation)")}>
            Delete document
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function LinkItemsExample() {
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Go to
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem asChild>
            <a href="#claim-clm-0142">View claim</a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href="#payments-clm-0142">View payments</a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href="#employer-clm-0142">View employer</a>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Demo>
  );
}

// ---- Checkbox and radio items ----------------------------------------------------------------

export function CheckboxExample() {
  const [show, setShow] = React.useState({ paid: true, overdue: true, refunded: false });
  const shown = Object.entries(show)
    .filter(([, on]) => on)
    .map(([k]) => k)
    .join(", ");
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" size="sm" leadingIcon="filter">
            Show
          </Button>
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
      </DropdownMenu>
      <p role="status" className="text-caption-regular text-secondary">
        Showing: {shown || "nothing"}
      </p>
    </Demo>
  );
}

const SORTABLE = [
  { id: "CLM-0142", date: "2026-03-04", label: "4 March 2026", amount: 412000 },
  { id: "CLM-0157", date: "2026-05-19", label: "19 May 2026", amount: 38500 },
  { id: "CLM-0163", date: "2026-08-02", label: "2 August 2026", amount: 126000 },
];
const SORT_LABEL: Record<string, string> = { newest: "Newest first", oldest: "Oldest first", amount: "Highest amount first" };

export function RadioExample() {
  const [sort, setSort] = React.useState("newest");
  const sorted = [...SORTABLE].sort((a, b) =>
    sort === "amount" ? b.amount - a.amount : sort === "oldest" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date),
  );
  return (
    <Demo align="stretch">
      <div className="flex">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm" leadingIcon="sort">
              Sort
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuLabel>Sort claims</DropdownMenuLabel>
              <DropdownMenuRadioItem value="newest">Newest first</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="oldest">Oldest first</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="amount">Highest amount first</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p role="status" className="text-caption-regular text-secondary">
        Sorted: {SORT_LABEL[sort]}
      </p>
      <ul aria-label="Your claims" className="flex flex-col rounded-lg border border-default">
        {sorted.map((c) => (
          <li key={c.id} className="flex flex-wrap justify-between gap-8 border-b border-default px-16 py-8 text-caption-regular text-primary last:border-b-0">
            <span>
              {c.id} · {c.label}
            </span>
            <span>RWF {c.amount.toLocaleString("en")}</span>
          </li>
        ))}
      </ul>
    </Demo>
  );
}

// ---- States ----------------------------------------------------------------------------------

export function DisabledItemsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Claim actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={choose("View claim")}>
            View claim
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="edit" disabled>
            Edit claim
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" disabled>
            Download receipt
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-caption-regular text-secondary">Unavailable while the claim is in review.</p>
      {status}
    </Demo>
  );
}

export function StatesExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Statement
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem leadingIcon="eye" onSelect={choose("View statement")}>
            View statement
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={choose("Download statement")}>
            Download statement
          </DropdownMenuItem>
          <DropdownMenuItem leadingIcon="printer" disabled>
            Print statement
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose("Delete saved statement (opens a confirmation)")}>
            Delete saved statement
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

// ---- Triggers --------------------------------------------------------------------------------

export function IconOnlyExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      <section aria-label="Keza Uwase" className="flex items-center justify-between gap-16 rounded-lg border border-default bg-surface p-16">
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
            <DropdownMenuItem onSelect={choose("Edit dependant")}>Edit dependant</DropdownMenuItem>
            <DropdownMenuItem onSelect={choose("View cover")}>View cover</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={choose("Remove Keza (opens the Remove dependant? confirmation)")}>
              Remove Keza
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </section>
      {status}
    </Demo>
  );
}

export function TriggerVariantsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <div className="flex flex-wrap items-center justify-center gap-16">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button trailingIcon="chevron-down">Pay contribution</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem leadingIcon="wallet" onSelect={choose("Pay with mobile money")}>
              Pay with mobile money
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="bank" onSelect={choose("Pay by bank transfer")}>
              Pay by bank transfer
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="card" onSelect={choose("Pay by card")}>
              Pay by card
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="secondary" leadingIcon="add">
              Add
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem leadingIcon="user-add" onSelect={choose("Add dependant")}>
              Add dependant
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="building" onSelect={choose("Add employer")}>
              Add employer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down">
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem trailingText="PDF" onSelect={choose("Export as a document")}>
              Export as a document
            </DropdownMenuItem>
            <DropdownMenuItem trailingText="CSV" onSelect={choose("Export as a spreadsheet")}>
              Export as a spreadsheet
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" leadingIcon="message-question" trailingIcon="chevron-down">
              Help
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={choose("Read the member guide")}>Read the member guide</DropdownMenuItem>
            <DropdownMenuItem onSelect={choose("Contact RSSB")}>Contact RSSB</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {status}
    </Demo>
  );
}

export function TriggerSizesExample() {
  const { choose, status } = useChoice();
  const sizes = ["sm", "md", "lg"] as const;
  return (
    <Demo>
      <div className="flex flex-wrap items-end justify-center gap-16">
        {sizes.map((size) => (
          <div key={size} className="flex flex-col items-center gap-4">
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button variant="outline" size={size} trailingIcon="chevron-down">
                  Statement
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={choose(`View statement (${size} trigger)`)}>View statement</DropdownMenuItem>
                <DropdownMenuItem onSelect={choose(`Download statement (${size} trigger)`)}>Download statement</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <span className="text-caption-regular text-muted">size=&quot;{size}&quot;</span>
          </div>
        ))}
      </div>
      {status}
    </Demo>
  );
}

export function DisabledTriggerExample() {
  return (
    <Demo>
      <DropdownMenu>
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
      </p>
    </Demo>
  );
}

// ---- Placement -------------------------------------------------------------------------------

export function PlacementExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      <div className="flex w-full flex-wrap items-start justify-between gap-16">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down">
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem trailingText="PDF" onSelect={choose("Export as a document (align start)")}>
              Export as a document
            </DropdownMenuItem>
            <DropdownMenuItem trailingText="CSV" onSelect={choose("Export as a spreadsheet (align start)")}>
              Export as a spreadsheet
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="sm" iconOnly aria-label="More actions for this statement">
              <Icon name="more" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={choose("Share statement (align end)")}>Share statement</DropdownMenuItem>
            <DropdownMenuItem onSelect={choose("Report a problem (align end)")}>Report a problem</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {status}
    </Demo>
  );
}

export function SideTopExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      {status}
      <div className="flex flex-wrap items-center justify-between gap-16 rounded-lg border border-default bg-subtle px-16 py-12">
        <p className="text-caption-regular text-secondary">3 claims selected</p>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm" trailingIcon="chevron-up">
              Selected claims
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end">
            <DropdownMenuItem leadingIcon="document-download" onSelect={choose("Download receipts for 3 claims")}>
              Download receipts
            </DropdownMenuItem>
            <DropdownMenuItem leadingIcon="printer" onSelect={choose("Print 3 claims")}>
              Print claims
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Demo>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function LongMenuExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" trailingIcon="chevron-down">
            Download a statement
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {MONTHS.map((m) => (
            <DropdownMenuItem key={m} trailingText="2026" onSelect={choose(`${m} 2026 statement`)}>
              {m}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

export function LongLabelsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo>
      <div lang="fr">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" trailingIcon="chevron-down">
              Actions sur le relevé
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem lang="fr" leadingIcon="document-download" trailingText="PDF" onSelect={choose("Télécharger le relevé de cotisations")}>
              Télécharger le relevé de cotisations
            </DropdownMenuItem>
            <DropdownMenuItem lang="fr" leadingIcon="eye" onSelect={choose("Voir l'historique des paiements de l'employeur")}>
              Voir l&apos;historique des paiements de l&apos;employeur
            </DropdownMenuItem>
            <DropdownMenuItem
              lang="fr"
              leadingIcon="flag"
              description="Si un mois manque ou si un montant est faux"
              onSelect={choose("Signaler une erreur dans le relevé")}
            >
              Signaler une erreur dans le relevé
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {status}
    </Demo>
  );
}

// ---- RSSB scenarios --------------------------------------------------------------------------

const CLAIMS = [
  { id: "CLM-0142", type: "Maternity leave", status: "Paid", amount: "RWF 412,000" },
  { id: "CLM-0157", type: "Medical", status: "In review", amount: "RWF 38,500" },
];

export function RowActionsExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      {/* Scrolls sideways when the screen is narrower than the table. */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="pb-8 text-left text-caption-bold text-secondary">Your claims</caption>
          <thead>
            <tr className="border-b border-default bg-subtle">
              <th scope="col" className="px-16 py-8 text-caption-bold text-secondary">
                Claim
              </th>
              <th scope="col" className="px-16 py-8 text-caption-bold text-secondary">
                Status
              </th>
              <th scope="col" className="px-16 py-8 text-right text-caption-bold text-secondary">
                Amount
              </th>
              <th scope="col" className="px-16 py-8 text-right text-caption-bold text-secondary">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {CLAIMS.map((c) => (
              <tr key={c.id} className="border-b border-default">
                <td className="px-16 py-8 text-caption-regular text-primary">
                  {c.id}
                  <span className="block text-caption-regular text-muted">{c.type}</span>
                </td>
                <td className="px-16 py-8 text-caption-regular text-primary">{c.status}</td>
                <td className="px-16 py-8 text-right text-caption-regular text-primary">{c.amount}</td>
                <td className="px-16 py-8 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for claim ${c.id}`}>
                        <Icon name="more" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem leadingIcon="eye" asChild>
                        <a href={`#claim-${c.id.toLowerCase()}`}>View claim</a>
                      </DropdownMenuItem>
                      <DropdownMenuItem leadingIcon="document-download" trailingText="PDF" onSelect={choose(`Download receipt for ${c.id}`)}>
                        Download receipt
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose(`Delete claim ${c.id} (opens the Delete claim? confirmation)`)}>
                        Delete claim
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {status}
    </Demo>
  );
}

const LANGUAGES: Record<string, string> = { rw: "Kinyarwanda", en: "English", fr: "Français" };

export function AccountMenuExample() {
  const [language, setLanguage] = React.useState("en");
  const { choose, status } = useChoice();
  return (
    <Demo align="end">
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" trailingIcon="chevron-down">
            Uwase Mutoni
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem leadingIcon="profile-circle" asChild>
            <a href="#profile">Profile and settings</a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
            <DropdownMenuLabel>Language</DropdownMenuLabel>
            <DropdownMenuRadioItem value="rw" lang="rw">
              Kinyarwanda
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="en" lang="en">
              English
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="fr" lang="fr">
              Français
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="logout" onSelect={choose("Sign out")}>
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-caption-regular text-secondary">Language: {LANGUAGES[language]}</p>
      {status}
    </Demo>
  );
}

const EMPLOYEES = [
  { id: "EMP-2041", name: "Jean Bosco Habimana", role: "Accountant", status: "Contributing" },
  { id: "EMP-2057", name: "Aline Uwimana", role: "Driver", status: "Contributing" },
  { id: "EMP-2063", name: "Eric Nshimiyimana", role: "Cashier", status: "Suspended" },
];

export function EmployerRosterExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      {/* Scrolls sideways when the screen is narrower than the table. */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="pb-8 text-left text-caption-bold text-secondary">Employees on your roster</caption>
          <thead>
            <tr className="border-b border-default bg-subtle">
              <th scope="col" className="px-16 py-8 text-caption-bold text-secondary">
                Employee
              </th>
              <th scope="col" className="px-16 py-8 text-caption-bold text-secondary">
                Contributions
              </th>
              <th scope="col" className="px-16 py-8 text-right text-caption-bold text-secondary">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {EMPLOYEES.map((e) => (
              <tr key={e.id} className="border-b border-default">
                <td className="px-16 py-8 text-caption-regular text-primary">
                  {e.name}
                  <span className="block text-caption-regular text-muted">
                    {e.id} · {e.role}
                  </span>
                </td>
                <td className="px-16 py-8 text-caption-regular text-primary">{e.status}</td>
                <td className="px-16 py-8 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${e.name}`}>
                        <Icon name="more" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem leadingIcon="eye" asChild>
                        <a href={`#employee-${e.id.toLowerCase()}`}>View employee</a>
                      </DropdownMenuItem>
                      <DropdownMenuItem leadingIcon="user-edit" onSelect={choose(`Edit details of ${e.name}`)}>
                        Edit details
                      </DropdownMenuItem>
                      {e.status === "Suspended" ? (
                        <DropdownMenuItem leadingIcon="refresh" onSelect={choose(`Resume contributions for ${e.name} (opens a confirmation)`)}>
                          Resume contributions
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem leadingIcon="minus-circle" onSelect={choose(`Suspend contributions for ${e.name} (opens the Suspend contributions? dialog)`)}>
                          Suspend contributions
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose(`Remove ${e.name} from the roster (opens a confirmation)`)}>
                        Remove from roster
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {status}
    </Demo>
  );
}

const FORMAT_LABEL: Record<string, string> = { pdf: "PDF", csv: "CSV" };

export function StatementFormatExample() {
  const [format, setFormat] = React.useState("pdf");
  const { choose, status } = useChoice();
  return (
    <Demo>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="outline" leadingIcon="document-download" trailingIcon="chevron-down">
            Download statement
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={format} onValueChange={setFormat}>
            <DropdownMenuLabel>Format</DropdownMenuLabel>
            <DropdownMenuRadioItem value="pdf" description="To read, print or share" onSelect={(event) => event.preventDefault()}>
              PDF
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="csv" description="To open in a spreadsheet" onSelect={(event) => event.preventDefault()}>
              CSV
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem leadingIcon="document-download" trailingText={FORMAT_LABEL[format]} onSelect={choose(`Download statement (2026, ${FORMAT_LABEL[format]})`)}>
            Download statement
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </Demo>
  );
}

const COLUMNS = [
  { id: "month", label: "Month" },
  { id: "employer", label: "Employer" },
  { id: "amount", label: "Contribution" },
  { id: "status", label: "Status" },
] as const;
type ColumnId = (typeof COLUMNS)[number]["id"];
const CONTRIBUTIONS: Record<ColumnId, string>[] = [
  { month: "September 2026", employer: "Kigali Bus Services", amount: "RWF 24,600", status: "Paid" },
  { month: "October 2026", employer: "Kigali Bus Services", amount: "RWF 24,600", status: "Overdue" },
];

export function ColumnVisibilityExample() {
  const [visible, setVisible] = React.useState<Record<ColumnId, boolean>>({ month: true, employer: true, amount: true, status: true });
  const shown = COLUMNS.filter((c) => visible[c.id]);
  return (
    <Demo align="stretch">
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm" leadingIcon="setting-4">
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Show columns</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked disabled>
                Month
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visible.employer}
                onCheckedChange={(employer) => setVisible((v) => ({ ...v, employer }))}
                onSelect={(event) => event.preventDefault()}
              >
                Employer
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visible.amount}
                onCheckedChange={(amount) => setVisible((v) => ({ ...v, amount }))}
                onSelect={(event) => event.preventDefault()}
              >
                Contribution
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={visible.status}
                onCheckedChange={(status) => setVisible((v) => ({ ...v, status }))}
                onSelect={(event) => event.preventDefault()}
              >
                Status
              </DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {/* Scrolls sideways when the screen is narrower than the table. Nothing in it takes focus, so the
          region itself does, and the arrow keys scroll it. */}
      <div role="region" aria-label="Contributions table" tabIndex={0} className="overflow-x-auto rounded-sm focus-visible:focus-ring">
        <table className="w-full border-collapse text-left">
          <caption className="pb-8 text-left text-caption-bold text-secondary">Contributions</caption>
          <thead>
            <tr className="border-b border-default bg-subtle">
              {shown.map((c) => (
                <th key={c.id} scope="col" className="px-16 py-8 text-caption-bold text-secondary">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONTRIBUTIONS.map((row) => (
              <tr key={row.month} className="border-b border-default">
                {shown.map((c) => (
                  <td key={c.id} className="px-16 py-8 text-caption-regular text-primary">
                    {row[c.id]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p role="status" className="text-caption-regular text-secondary">
        Showing {shown.length} of {COLUMNS.length} columns
      </p>
    </Demo>
  );
}

const ACCOUNTS = [
  { last4: "4521", bank: "Savings account", note: "Refunds and benefits are paid here", isDefault: true },
  { last4: "0917", bank: "Current account", note: "Added on 12 June 2026", isDefault: false },
];

export function CardOverflowExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      <div className="grid gap-16 sm:grid-cols-2">
        {ACCOUNTS.map((a) => (
          <section
            key={a.last4}
            aria-label={`Bank account ending ${a.last4}`}
            className="flex min-w-0 items-start justify-between gap-16 rounded-lg border border-default bg-surface p-16"
          >
            <div className="flex min-w-0 flex-col gap-4">
              <p className="text-content-bold text-primary">Bank account ending {a.last4}</p>
              <p className="text-caption-regular text-secondary">
                {a.bank}
                {a.isDefault ? " · Default" : ""}
              </p>
              <p className="text-caption-regular text-muted">{a.note}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for bank account ending ${a.last4}`}>
                  <Icon name="more" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {a.isDefault ? null : <DropdownMenuItem onSelect={choose(`Make account ending ${a.last4} the default`)}>Make default</DropdownMenuItem>}
                <DropdownMenuItem onSelect={choose(`Edit account ending ${a.last4}`)}>Edit account details</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={choose(`Remove account ending ${a.last4} (opens the Remove bank account? confirmation)`)}>
                  Remove bank account
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </section>
        ))}
      </div>
      {status}
    </Demo>
  );
}

// ---- Context menu -----------------------------------------------------------------------------

const DEPENDANTS = [
  { id: "DEP-1", name: "Keza Uwase", detail: "Child · Born 4 Mar 2015 · Covered" },
  { id: "DEP-2", name: "Uwimana Claudine", detail: "Spouse · Covered" },
];

export function ContextMenuExample() {
  const { choose, status } = useChoice();
  return (
    <Demo align="stretch">
      <ul className="grid gap-12">
        {DEPENDANTS.map((d) => (
          <DropdownMenu key={d.id}>
            {/* Right-click anywhere on the card opens the same menu as its more Button, at the pointer. */}
            <DropdownMenuContextTrigger label={`More actions for ${d.name}`}>
              <li className="flex min-w-0 items-center gap-12 rounded-lg border border-default bg-surface p-16 transition-colors duration-fast ease-standard hover:bg-subtle data-[context-menu-open]:bg-subtle motion-reduce:transition-none">
                <Avatar size="md" name={d.name} decorative />
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                  <p className="text-content-bold text-primary">{d.name}</p>
                  <p className="text-caption-regular text-secondary">{d.detail}</p>
                </div>
                <DropdownMenuTrigger>
                  <Button variant="ghost" size="sm" iconOnly aria-label={`More actions for ${d.name}`}>
                    <Icon name="more" />
                  </Button>
                </DropdownMenuTrigger>
              </li>
            </DropdownMenuContextTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem leadingIcon="eye" onSelect={choose(`View the cover of ${d.name}`)}>
                View cover
              </DropdownMenuItem>
              <DropdownMenuItem leadingIcon="edit" onSelect={choose(`Edit ${d.name}`)}>
                Edit dependant
              </DropdownMenuItem>
              <DropdownMenuItem leadingIcon="document-download" onSelect={choose(`Download the card of ${d.name}`)}>
                Download member card
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" leadingIcon="trash" onSelect={choose(`Remove ${d.name} (opens the Remove dependant? confirmation)`)}>
                Remove dependant
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ))}
      </ul>
      {status}
    </Demo>
  );
}
