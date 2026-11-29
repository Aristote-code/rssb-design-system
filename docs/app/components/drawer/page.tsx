import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { Code } from "@/components/docs/Typography";
import { PaymentDetails } from "./_examples/basic";
import { EmployerContact } from "./_examples/busy";
import { EmployeeDetail } from "./_examples/employee";
import { ClaimFilters } from "./_examples/filters";
import { AddDependant } from "./_examples/form";
import { EmployeeRows } from "./_examples/from-row";
import { ClaimDetail } from "./_examples/hero";
import { NotificationSettings } from "./_examples/hide-close";
import { HowContributionsWork } from "./_examples/no-footer";
import { Notifications } from "./_examples/notifications";
import { ContributionHistory } from "./_examples/scrolling";
import { DrawerSizes } from "./_examples/sizes";
import { MemberDetailsTranslated } from "./_examples/translated";
import { EditContactDetails } from "./_examples/unsaved";
import { UploadDocuments } from "./_examples/upload";
import { ClaimStatus } from "./_examples/with-badge";

export const metadata: Metadata = { title: "Drawer" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "drawer", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The other parts' props, from the generated spec (specs/drawer.spec.json "parts"). */
type Part = { name: string; description: string; props: { name: string; type: string; default: unknown; required: boolean; description: string }[] };
const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "drawer.spec.json"), "utf8")) as { parts: Part[] };
const fmt = (v: unknown) => (v === null || v === undefined ? undefined : typeof v === "string" ? `"${v}"` : String(v));
const rowsOf = (p: Part): PropRow[] =>
  p.props.map((x) => ({ prop: x.name, type: x.type.split(" | "), ...(fmt(x.default) ? { default: fmt(x.default) } : {}), required: x.required, description: x.description }));

const usageCode = `import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerDetail,
  DrawerDetails,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export function ClaimDrawer({ claim }: { claim: Claim }) {
  return (
    <Drawer>
      <DrawerTrigger>
        <Button variant="ghost" size="sm" aria-label={\`View \${claim.id}\`}>View</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader icon="receipt-text">
          <DrawerTitle>Claim {claim.id}</DrawerTitle>
          <DrawerDescription>Check the claim before you decide on its page.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDetails>
            <DrawerDetail icon="user" label="Member">{claim.member}</DrawerDetail>
            <DrawerDetail icon="money" label="Amount">{claim.amount}</DrawerDetail>
            <DrawerDetail icon="status-info" label="Status">
              <Badge variant="warning">In review</Badge>
            </DrawerDetail>
          </DrawerDetails>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Close</Button>
          </DrawerClose>
          <Button asChild>
            <a href={\`/claims/\${claim.id}\`}>Open claim</a>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}`;

const fit = (id: string, node: ReactNode) => (
  <ExampleWidth id={id} width="fit">
    {node}
  </ExampleWidth>
);

export default function DrawerPage() {
  const examples: ComponentExample[] = [
    /* ---- Basics ---- */
    {
      id: "basic",
      title: "Basic",
      notes: [
        "An icon, a title and one line saying what the drawer is for, over a line; the details in the body; the actions under a line at the bottom. The body scrolls between the two lines.",
        "From 640 wide the drawer floats 12 inside the screen edges with rounded corners and slides in from the end edge. On a phone it is a bottom sheet with a drag handle, as tall as its content and never taller than the screen minus 64.",
      ],
      code: source("basic"),
      render: fit("basic", <PaymentDetails />),
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: (
        <>
          <Code>size</Code> sets the width from 640 up: <Code>sm</Code> 400 for a short list or notifications, <Code>md</Code> 480 (the default) for details,
          filters and short forms, <Code>lg</Code> 560 for long values or an Avatar list. On a phone every size is the same bottom sheet.
        </>
      ),
      code: source("sizes"),
      render: fit("sizes", <DrawerSizes />),
    },
    {
      id: "with-badge",
      title: "Status in the header",
      notes: (
        <>
          The record&apos;s status <Code>Badge</Code> goes in DrawerHeader after the description, so it is read with the title.
        </>
      ),
      code: source("with-badge"),
      render: fit("with-badge", <ClaimStatus />),
    },
    {
      id: "no-footer",
      title: "Without footer",
      notes: "Reading only: leave out DrawerFooter. The close button, Escape and a click on the scrim close it.",
      code: source("no-footer"),
      render: fit("no-footer", <HowContributionsWork />),
    },
    {
      id: "hide-close",
      title: "Without close button",
      notes: (
        <>
          <Code>hideClose</Code> when the footer already has Done or Cancel, such as settings that save as they change. Escape still closes the drawer.
        </>
      ),
      code: source("hide-close"),
      render: fit("hide-close", <NotificationSettings />),
    },

    /* ---- Body ---- */
    {
      id: "filters",
      title: "Filters",
      notes: [
        "The filters of a list in DrawerSection groups, each a heading over a line: a switch at the top, date presets as selectable Tags with From and To date fields, status Tags, an officer list with checkboxes and View all, and a province Select.",
        <>
          <Code>layout=&quot;fill&quot;</Code> on DrawerFooter gives Clear all and Apply equal halves; Apply says how many filters are on. The calendar opens inside the drawer, and
          Escape closes the calendar before the drawer.
        </>,
      ],
      code: source("filters"),
      render: fit("filters", <ClaimFilters />),
    },
    {
      id: "form",
      title: "Form",
      notes: [
        "Wrap the header, body and footer in a form (className contents keeps the drawer's layout) so Enter submits. Focus opens on the first field.",
        "Errors go under their fields and the drawer stays open; it closes once the record is saved, and the page says what changed.",
      ],
      code: source("form"),
      render: fit("form", <AddDependant />),
    },
    {
      id: "upload",
      title: "Upload documents",
      notes: "A FileUpload in the body: each file shows its progress and can be cancelled or removed. Send documents closes the drawer.",
      code: source("upload"),
      render: fit("upload", <UploadDocuments />),
    },
    {
      id: "scrolling",
      title: "Long content",
      notes: [
        "DrawerBody takes the height left and scrolls on its own between the header and footer lines; the title and the footer stay in view.",
        "A scrolling body is a focusable region for keyboard users; give it an aria-label.",
      ],
      code: source("scrolling"),
      render: fit("scrolling", <ContributionHistory />),
    },

    /* ---- States ---- */
    {
      id: "busy",
      title: "Busy",
      notes: (
        <>
          While saving, the submit button shows <Code>loading</Code>, the fields and Cancel are disabled, and <Code>dismissible={"{false}"}</Code> stops
          Escape, scrim clicks and dragging the sheet down, and disables the close button. The drawer closes when the save is done.
        </>
      ),
      code: source("busy"),
      render: fit("busy", <EmployerContact />),
    },
    {
      id: "unsaved",
      title: "Unsaved changes",
      notes: (
        <>
          A controlled drawer checks every way of closing in <Code>onOpenChange</Code>: with changes, Escape, the close button, Cancel and dragging the sheet down
          show Discard your changes? in place of the form. Never open a modal on top of the drawer.
        </>
      ),
      code: source("unsaved"),
      render: fit("unsaved", <EditContactDetails />),
    },

    /* ---- In context ---- */
    {
      id: "from-row",
      title: "From a table row",
      notes: [
        <>
          One controlled drawer for the whole table (<Code>open</Code>, <Code>onOpenChange</Code>), filled with the row that was chosen. It has no DrawerTrigger;
          focus goes back to that row&apos;s View button when it closes.
        </>,
        "The row's View button is named for its row (View Habimana Jean), so the buttons can be told apart.",
      ],
      code: source("from-row"),
      render: <ExampleWidth id="from-row" width="form"><EmployeeRows /></ExampleWidth>,
    },
    {
      id: "employee",
      title: "Employee detail",
      notes: "An employer checks one of their employees without leaving the list: the key facts as icon, label and value rows, the contribution status as a Badge.",
      code: source("employee"),
      render: fit("employee", <EmployeeDetail />),
    },
    {
      id: "notifications",
      title: "Notifications",
      notes: "Recent notifications from the top bar, newest first, in a small drawer, with one action for all of them.",
      code: source("notifications"),
      render: fit("notifications", <Notifications />),
    },
    {
      id: "translated",
      title: "Translated",
      notes: [
        <>
          French and Kinyarwanda run longer: labels and values wrap in their columns, and footer buttons that do not fit side by side wrap onto a row each. Set{" "}
          <Code>lang</Code> on the content when it differs from the page, and translate the close button&apos;s name with <Code>closeLabel</Code>.
        </>,
      ],
      code: source("translated"),
      render: fit("translated", <MemberDetailsTranslated />),
    },
  ];

  return (
    <ComponentDocPage
      id="drawer"
      hero={{ code: source("hero"), render: fit("hero", <ClaimDetail />) }}
      usage={{
        path: "/app/claims/claim-drawer.tsx",
        code: usageCode,
        intro:
          "Use a drawer to show the details of a record, the filters of a list or a short form while the page behind stays in view: a claim from a table row, an employee, claim filters. For a decision that needs full attention use a Modal; for a long or multi-step task use a page.",
        guidance: [
          <>
            The trigger is an RSSB <Code>Button</Code> inside <Code>DrawerTrigger</Code>, or the drawer is controlled from a table row. The drawer holds
            DrawerHeader (an icon, DrawerTitle and DrawerDescription), DrawerBody, then an optional DrawerFooter.
          </>,
          "Every drawer has an icon, a title that names the record or the task, and one line saying what the drawer is for.",
          <>
            Details are <Code>DrawerDetails</Code> rows of icon, label and value; filters are <Code>DrawerSection</Code> groups with Clear all and Apply in a{" "}
            <Code>layout=&quot;fill&quot;</Code> footer.
          </>,
          "Footer order is reading order: the safe action first, the primary one last, at the end edge. One primary action per drawer.",
          "Never open a modal or a second drawer on top of a drawer: a confirmation replaces the drawer's content.",
        ],
      }}
      examples={examples}
      api={
        <div className="flex flex-col gap-24">
          {spec.parts.map((p) => (
            <div key={p.name} className="flex flex-col gap-8">
              <p className="prose-p">
                <Code>{p.name}</Code>: {p.description}
              </p>
              {p.props.length > 0 && <PropsTable rows={rowsOf(p)} caption={`${p.name} props`} />}
            </div>
          ))}
        </div>
      }
    />
  );
}
