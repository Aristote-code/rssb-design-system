import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { DisabledRow } from "./_examples/disabled-row";
import { EmptyQueue } from "./_examples/empty-queue";
import { ClaimsQueue } from "./_examples/hero";
import { MemberMessages } from "./_examples/messages";
import { NothingSelected } from "./_examples/nothing-selected";
import { Translated } from "./_examples/translated";

export const metadata: Metadata = { title: "Master-detail queue" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "master-detail", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = "import { Badge } from \"@/components/ui/badge\";\nimport { Button } from \"@/components/ui/button\";\nimport { MasterDetail, MasterDetailItem, MasterDetailList } from \"@/components/ui/master-detail\";\n\nexport function ClaimsQueue({ claims, selected, onSelect }: Props) {\n  const claim = claims.find((c) => c.id === selected);\n  return (\n    <MasterDetail\n      value={selected}\n      onValueChange={onSelect}\n      list={\n        <MasterDetailList aria-label=\"Claims to review\">\n          {claims.map((c) => (\n            <MasterDetailItem key={c.id} value={c.id} title={c.member} description={c.facility} meta={c.amount} badge={<Badge>{c.status}</Badge>} />\n          ))}\n        </MasterDetailList>\n      }\n      detailTitle={claim && `Claim ${claim.id}`}\n      detail={claim && <ClaimDetails claim={claim} />}\n      detailActions={<Button leadingIcon=\"tick-circle\">Approve claim</Button>}\n    />\n  );\n}";

export default function MasterDetailPage() {
  const examples: ComponentExample[] = [
    { id: "nothing-selected", title: "Nothing selected", notes: ["Before a row is chosen, the detail pane holds an EmptyState sm that says what to do."], code: source("nothing-selected"), render: block("nothing-selected", "full", <NothingSelected />) },
    { id: "empty-queue", title: "Empty queue", notes: ["No records: an EmptyState with the illustration in place of the list."], code: source("empty-queue"), render: block("empty-queue", "full", <EmptyQueue />) },
    { id: "disabled-row", title: "Disabled row", notes: ["A record someone else has open: disabled, in text-disabled, skipped by the arrow keys. Say why in its secondary line."], code: source("disabled-row"), render: block("disabled-row", "full", <DisabledRow />) },
    { id: "messages", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Member: messages", notes: ["The member's messages from RSSB and their employer: subject, sender and date in each row, the message beside it."], code: source("messages"), render: block("messages", "full", <MemberMessages />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Longer row text wraps; the amount and Badge keep their place at the end."], code: source("translated"), render: block("translated", "full", <Translated />) },
  ];

  return (
    <ComponentDocPage
      id="master-detail"
      hero={{ code: source("hero"), render: block("hero", "full", <ClaimsQueue />) }}
      usage={{
        path: "/app/claims/queue.tsx",
        code: usageCode,
        intro: "Use a master-detail queue when people work through records one by one and need the list in view: a claims officer's queue, an employer's declarations, a member's messages.",
        guidance: ["Rows hold text only (title, one secondary line, a value, a status Badge); the actions are in the detail.", "Name the list (aria-label) after what is in it: Claims to review.", "Show an EmptyState in the detail pane while nothing is selected, and in place of the list when the queue is empty.", "Below 1024 the details open in a Drawer; keep the same title, body and actions in both.", "For comparing many columns, use a Table instead."],
      }}
      examples={examples}
    />
  );
}
