import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { HorizontalDivider } from "./_examples/horizontal";
import { VerticalDivider } from "./_examples/vertical";
import { LabelledDivider } from "./_examples/label";
import { LongLabels } from "./_examples/label-long";
import { SemanticSeparator } from "./_examples/separator";
import { DividerSpacing } from "./_examples/spacing";
import { SignInOptions } from "./_examples/sign-in";
import { PensionSummaryCard } from "./_examples/pension-card";
import { StatementToolbar } from "./_examples/toolbar";
import { ContributionHistory } from "./_examples/history";
import { SettingsSections } from "./_examples/settings";
import { PaymentSummary } from "./_examples/payment-summary";
import { MemberDetails } from "./_examples/hero";

export const metadata: Metadata = { title: "Divider" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "divider", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

function example(id: string, title: string, file: string, node: ReactNode, notes: string[], opts: { width?: ExampleWidthName; a11y?: string } = {}): ComponentExample {
  return {
    id,
    title,
    notes,
    ...(opts.a11y ? { a11y: opts.a11y } : {}),
    code: source(file),
    render: (
      <ExampleWidth id={id} width={opts.width ?? "fit"}>
        {node}
      </ExampleWidth>
    ),
  };
}

const usageCode = `import { Divider } from "@/components/ui/divider";

export function SignInOptions() {
  return (
    <div className="grid gap-16">
      <PhoneSignIn />
      <Divider label="or" />
      <NationalIdSignIn />
    </div>
  );
}`;

export default function DividerPage() {
  const examples: ComponentExample[] = [
    example("horizontal", "Horizontal", "horizontal", <HorizontalDivider />, ["The default: a 1px border-default rule across the full width, between groups stacked on top of each other. The space around it comes from the layout."], { width: "fit" }),
    example("vertical", "Vertical", "vertical", <VerticalDivider />, ["orientation=\"vertical\": a rule as tall as its row, between items side by side. The row needs items-stretch (or a height) so the rule has something to fill."], { width: "fit" }),
    example("label", "With a label", "label", <LabelledDivider />, ["label centres a short word between two rules, 12 from each: caption-medium in text-secondary. One to three words."], { width: "field", a11y: "The label is read as text in its place (\"or\"); the two rules are hidden." }),
    example("label-long", "Long labels", "label-long", <LongLabels />, ["Labels come from the translation files. The rules shrink to fit; the label stays on one line, so keep it short."], { width: "form", a11y: "Set lang on a divider whose label is in another language than the page." }),
    example("separator", "Announced separator", "separator", <SemanticSeparator />, ["decorative={false} makes the rule a separator screen readers announce. Use it only for a break the reader should hear; headings usually do this job better."], { width: "fit", a11y: "role=\"separator\" with aria-orientation. A decorative divider (the default) is hidden." }),
    example("spacing", "Space around a divider", "spacing", <DividerSpacing />, ["The divider has no margin of its own: set it with className (my-16, my-24) or with the gap of the layout it sits in."], { width: "fit" }),
    example("sign-in", "Sign-in options", "sign-in", <SignInOptions />, ["\"or\" between two ways to sign in, each a full-width Button."], { width: "field" }),
    example("pension-card", "Pension summary card", "pension-card", <PensionSummaryCard />, ["Inside a card, dividers separate the facts of one pension; the card itself is the group."], { width: "form" }),
    example("toolbar", "Statement toolbar", "toolbar", <StatementToolbar />, ["A vertical divider splits a toolbar into its groups: file actions, then month navigation."], { width: "fit" }),
    example("history", "Contribution history", "history", <ContributionHistory />, ["A labelled divider marks where a new year starts in a long list of months."], { width: "form" }),
    example("settings", "Settings sections", "settings", <SettingsSections />, ["Page sections are headings and dividers, not cards inside cards."], { width: "fit" }),
    example("payment-summary", "Employer payment summary", "payment-summary", <PaymentSummary />, ["One rule above the total sets it apart from the lines that add up to it."], { width: "form" }),
  ];

  return (
    <ComponentDocPage
      id="divider"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <MemberDetails />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/sign-in/sign-in-options.tsx",
        code: usageCode,
        intro: (
          <>
            A <Code>Divider</Code> is a 1px rule between groups of content. Horizontal between stacked groups, <Code>orientation=&quot;vertical&quot;</Code> 
            between items in a row; a short <Code>label</Code> can sit in its centre.
          </>
        ),
        guidance: [
          "Use a divider where space alone does not separate two groups: facts in a card, a total under its lines, sections of a settings page.",
          "Never as the only thing telling groups apart: keep the space and the headings.",
          "Set the space around it with the layout's gap or className (my-16, my-24); never colour or thickness.",
          "Labels are one to three words (\"or\", \"2025\"), from the translation files, horizontal dividers only.",
          "Dividers are decorative by default. Use decorative={false} only for a break the reader should hear.",
          "Menus use DropdownMenuSeparator; tables draw their own row lines.",
        ],
      }}
      examples={examples}
    />
  );
}
