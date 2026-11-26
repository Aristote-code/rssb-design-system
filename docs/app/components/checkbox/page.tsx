import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, loadSpec, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable } from "@/components/docs/PropsTable";
import { Code, P } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Checkbox, type CheckboxSize } from "@/registry/ui/checkbox";
import { BenefitsApplication } from "./_examples/benefits";
import { NotificationChannels } from "./_examples/channels";
import { SmsReceipts } from "./_examples/checked";
import { ReasonsForLeaving } from "./_examples/conditional";
import { BenefitsSummary } from "./_examples/controlled";
import { ClaimDeclaration } from "./_examples/declaration";
import { VoluntaryTopUp } from "./_examples/description";
import { EmployerManaged } from "./_examples/disabled-checked";
import { PaymentMethods } from "./_examples/disabled-option";
import { SmsUnavailable } from "./_examples/disabled-unchecked";
import { MaternityDocuments } from "./_examples/documents";
import { EmployerRoster } from "./_examples/employer-roster";
import { OtherSchemes } from "./_examples/exclusive";
import { IncomeSources } from "./_examples/group";
import { DependantsCovered } from "./_examples/group-error";
import { ShareWithHospital } from "./_examples/health-consent";
import { BenefitsQuestion } from "./_examples/hero";
import { StatementFormats } from "./_examples/horizontal";
import { SelectStatements } from "./_examples/indeterminate";
import { DeclarationTranslated } from "./_examples/long-labels";
import { Declaration } from "./_examples/single-error";
import { DependantsOnCard } from "./_examples/size-md";
import { ContributionFilters } from "./_examples/size-sm";
import { StatementByEmail } from "./_examples/unchecked";

export const metadata: Metadata = { title: "Checkbox" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "checkbox", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

/* The colour table (the `colours` object in registry/ui/checkbox.tsx), read at build time so the
   docs show the tokens the component really uses; npm run check:contrast reads the same table. */
type PartColours = Partial<Record<"bg" | "fg" | "border" | "bgHover" | "fgHover" | "bgDisabled" | "fgDisabled" | "borderDisabled", string | null>>;
function checkboxColours(): Record<string, PartColours> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "checkbox.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, PartColours> = {};
  for (const [, part, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[part] = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , v]) => [k, v ?? null]));
  }
  return out;
}
const STATE_KEYS = [
  ["default", "bg", "fg", "border"],
  ["hover", "bgHover", "fgHover", "border"],
  ["disabled", "bgDisabled", "fgDisabled", "borderDisabled"],
] as const;
const PART_NAMES: Record<string, string> = {
  unchecked: "Unchecked: box",
  uncheckedHover: "Unchecked, hover: box",
  checked: "Checked or indeterminate: box, mark",
  checkedEdge: "Checked: box edge",
  error: "Error: box edge",
  label: "Label",
  description: "Description",
};
function colourRows() {
  return Object.entries(checkboxColours()).flatMap(([part, c]) =>
    STATE_KEYS.filter(([state, bg, fg, border]) => (state === "default" ? true : bg in c || fg in c || (state === "disabled" && border in c))).map(([state, bg, fg, border]) => {
      const chip = (t: string | null | undefined) => (t === undefined ? null : <Chip>{t ?? "transparent"}</Chip>);
      return {
        key: `${part}-${state}`,
        cells: [
          <CellText key="n">
            {PART_NAMES[part] ?? part} · {state}
          </CellText>,
          <span key="f">{chip(c[bg])}</span>,
          <span key="e">{chip(c[border])}</span>,
          <span key="p">{chip(c[fg])}</span>,
        ],
      };
    }),
  );
}

/* States and sizes, drawn statically. Focus-visible is drawn with the docs' static focus ring on the
   input, which lies exactly over the box. */
const STATE_ROWS = [
  { id: "unchecked", label: "unchecked" },
  { id: "checked", label: "checked" },
  { id: "indeterminate", label: "indeterminate" },
];
const STATE_COLUMNS = [
  { id: "default", label: "Default" },
  { id: "focus", label: "Focus-visible" },
  { id: "error", label: "Error" },
  { id: "disabled", label: "Disabled" },
];
const checkedOf = (row: string) => (row === "indeterminate" ? "indeterminate" : row === "checked");
function StateCell({ row, state }: { row: string; state: string }) {
  return (
    <Checkbox
      label="Pension"
      checked={checkedOf(row)}
      invalid={state === "error" || undefined}
      disabled={state === "disabled"}
      {...(state === "focus" ? { "data-force-state": "focus" } : {})}
    />
  );
}
const statesCode = `// Unchecked, checked and indeterminate
<Checkbox label="Pension" checked={false} />
<Checkbox label="Pension" checked />
<Checkbox label="Pension" checked="indeterminate" />

// Hover follows the pointer over the whole row; focus-visible follows the keyboard (Tab).
// The preview draws focus statically; in a product it shows only for keyboard focus.

// Error: on a single checkbox with its message, or on every option of a group in error.
<Checkbox label="Pension" error="Select Pension to continue" />

// Disabled: faded, not focusable, not sent with the form.
<Checkbox label="Pension" disabled />
<Checkbox label="Pension" checked disabled />`;

const SIZES: { id: CheckboxSize; label: string }[] = [
  { id: "sm", label: "sm" },
  { id: "md", label: "md (default)" },
];
const sizesCode = `<Checkbox size="sm" label="Paid" />
<Checkbox size="sm" label="Paid" defaultChecked />
<Checkbox size="md" label="Paid" />
<Checkbox size="md" label="Paid" defaultChecked />`;

const usageCode = `import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox";

export function BenefitsQuestion({ error }: { error?: string }) {
  return (
    <CheckboxGroup legend="Which benefits are you applying for?" hint="Select all that apply" name="benefits" required error={error}>
      <Checkbox value="pension" label="Old-age pension" description="Paid each month from the age of 60" />
      <Checkbox value="maternity" label="Maternity leave benefit" />
      <Checkbox value="none" label="I am not applying for a benefit" exclusive />
    </CheckboxGroup>
  );
}`;

/* CheckboxGroup: its props from the generated spec (a part of checkbox.tsx). */
function GroupProps() {
  const spec = loadSpec("checkbox") as unknown as { parts: { name: string; props: { name: string; type: string; default: unknown; required: boolean; description: string }[] }[] };
  const group = spec.parts.find((p) => p.name === "CheckboxGroup");
  const fmt = (v: unknown) => (v === null || v === undefined ? undefined : typeof v === "string" ? `"${v}"` : String(v));
  return (
    <>
      <P>
        Based on the <Code>{"<fieldset>"}</Code> element (the RSSB <Code>Fieldset</Code>): it also takes the fieldset attributes, such as{" "}
        <Code>id</Code>, <Code>form</Code> and <Code>aria-describedby</Code>. The ref is the fieldset.
      </P>
      <PropsTable
        caption="CheckboxGroup props"
        rows={(group?.props ?? []).map((p) => ({
          prop: p.name,
          type: p.type.split(" | "),
          ...(fmt(p.default) ? { default: fmt(p.default) } : {}),
          required: p.required,
          description: p.description,
        }))}
      />
    </>
  );
}

export default function CheckboxPage() {
  const examples: ComponentExample[] = [
    /* ---- One checkbox: states ---- */
    {
      id: "unchecked",
      title: "Unchecked (default)",
      notes: [
        "A checkbox starts empty unless you pass checked or defaultChecked: a bg-surface box with a border-strong edge. The label says what ticking it means, in sentence case and without a full stop.",
      ],
      code: source("unchecked"),
      render: <ExampleWidth id="unchecked" width="fit"><StatementByEmail /></ExampleWidth>,
    },
    {
      id: "checked",
      title: "Checked",
      notes: [
        "Ticked, the box fills with bg-primary and shows a white tick: the same on look as a checked radio and an on switch. The state shows by fill and mark, not by colour alone.",
        "Only a preference in a settings form with a Save button may start ticked. Never pre-tick the answer to a question or a consent: the person has to choose it.",
      ],
      code: source("checked"),
      render: <ExampleWidth id="checked" width="fit"><SmsReceipts /></ExampleWidth>,
    },
    {
      id: "indeterminate",
      title: "Indeterminate",
      notes: [
        <>
          <Code>checked=&quot;indeterminate&quot;</Code> draws a white bar: some of the rows under a &ldquo;select all&rdquo; are ticked, not all. Ticking it ticks
          every row; clearing it clears them. Use it only for a parent over rows, never as a third answer.
        </>,
        "Try it: tick the last statement, then clear the first.",
      ],
      a11y: "The native indeterminate property is set, so screen readers announce the parent as mixed (partially checked).",
      code: source("indeterminate"),
      render: <ExampleWidth id="indeterminate" width="fit"><SelectStatements /></ExampleWidth>,
    },
    {
      id: "with-description",
      title: "With a description",
      notes: [
        "One line under the label that explains the option: caption-regular in text-muted, 2 under the label (directly under it at sm). The box stays level with the label's first line, and the description is part of the target.",
      ],
      a11y: "The description is linked to the checkbox with aria-describedby, so it is read after the name and the state.",
      code: source("description"),
      render: <ExampleWidth id="with-description" width="fit"><VoluntaryTopUp /></ExampleWidth>,
    },
    {
      id: "single-error",
      title: "Single checkbox with an error",
      notes: [
        'A declaration that must be ticked to continue: required sets required and aria-required, with no mark. Its error sits under the row, like every RSSB error, and the box edge turns border-error. Say what to do: "Confirm that the information is correct to continue", never "This field is required".',
      ],
      a11y: 'The input gets required, aria-required and aria-invalid; aria-describedby names the error, so it is read as "Error: Confirm that the information is correct to continue".',
      code: source("single-error"),
      render: <ExampleWidth id="single-error" width="fit"><Declaration /></ExampleWidth>,
    },
    {
      id: "disabled-unchecked",
      title: "Disabled, unchecked",
      notes: [
        "Disable a checkbox only when the option cannot apply here, and say why in the description. The box turns bg-subtle, the label fades to text-neutral-disabled (the description, which says why, stays text-muted), and it is not sent with the form. Often it is better to leave the option out.",
      ],
      a11y: "A disabled checkbox is skipped by Tab, so the reason must be visible text linked to it, as the description is.",
      code: source("disabled-unchecked"),
      render: <ExampleWidth id="disabled-unchecked" width="fit"><SmsUnavailable /></ExampleWidth>,
    },
    {
      id: "disabled-checked",
      title: "Disabled, checked",
      notes: [
        "An option someone else decides. The ticked box keeps its fill and its tick in faded colours (bg-primary-disabled, text-on-primary-disabled), so ticked and empty stay apart when disabled.",
      ],
      code: source("disabled-checked"),
      render: <ExampleWidth id="disabled-checked" width="fit"><EmployerManaged /></ExampleWidth>,
    },
    {
      id: "states",
      title: "States",
      notes: [
        "Every state, unchecked, checked and indeterminate. Hover follows the pointer over the whole row (try any checkbox on this page): an empty box gets a border-primary edge, a ticked box darkens to bg-primary-hover. Focus-visible is drawn statically here and shows only for keyboard focus.",
        <>
          In dark, a ticked box also gets a lighter <Code>border-selection-on</Code> edge (transparent in light, so no rim shows around the fill), because <Code>bg-primary</Code> alone is under 3:1 against dark surfaces.
        </>,
      ],
      a11y: "The focus ring goes around the box: 2px border-focus, 2px away, at least 3:1 against the page in both themes. Never remove it.",
      code: statesCode,
      render: (
        <ExampleWidth id="states" width="full">
          <div className="grid gap-24">
            <VariantMatrix caption="Checkbox states" rowHeader="State" rows={STATE_ROWS} columns={STATE_COLUMNS} cell={(row, state) => <StateCell row={row} state={state} />} />
            <DocTable
              caption="Checkbox colour tokens by part and state"
              columns={[
                { label: "Part · state", width: "30%" },
                { label: "Fill", width: "24%" },
                { label: "Edge", width: "24%" },
                { label: "Drawn on it (mark or text)", width: "22%" },
              ]}
              rows={colourRows()}
            />
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- Sizes ---- */
    {
      id: "size-md",
      title: "Medium (default)",
      notes: [
        <>
          <Code>md</Code> is the default: a 20 box and a <Code>content-accent</Code> label, 12 apart. Use it in forms, settings and on every touch screen. The row
          is at least 40 tall, the height of an md Button, and the whole row is the target.
        </>,
      ],
      code: source("size-md"),
      render: <ExampleWidth id="size-md" width="fit"><DependantsOnCard /></ExampleWidth>,
    },
    {
      id: "size-sm",
      title: "Small",
      notes: [
        <>
          <Code>size=&quot;sm&quot;</Code>: a 16 box and a <Code>caption-medium</Code> label, 8 apart. Only in dense desktop tables and filters used with a
          pointer, such as the contribution filters of the employer portal. Set it on the group and every option follows. The row is still at least 40 tall.
        </>,
      ],
      code: source("size-sm"),
      render: <ExampleWidth id="size-sm" width="fit"><ContributionFilters /></ExampleWidth>,
    },
    {
      id: "sizes",
      title: "Sizes compared",
      notes: ["Both sizes, empty and ticked. Each row is at least 40 tall at both sizes, so a list of options has no gaps between targets."],
      code: sizesCode,
      render: (
        <VariantMatrix
          caption="Checkbox by size"
          rowHeader="State"
          rows={[
            { id: "unchecked", label: "unchecked" },
            { id: "checked", label: "checked" },
          ]}
          columns={SIZES}
          cell={(row, size) => <Checkbox size={size as CheckboxSize} label="Paid" defaultChecked={row === "checked"} />}
        />
      ),
    },

    /* ---- Groups ---- */
    {
      id: "group",
      title: "Checkbox group",
      notes: [
        'Several answers to one question sit in a CheckboxGroup. The legend asks the question in the field label style, the hint sits right under it so it is read before the options, and an optional group\'s legend ends with "(Optional)". Each option has a value; the group sends name=value for every ticked one.',
        "Options stack one per row, 16 apart at md. That space is the rows' own padding, so the targets touch and there is no dead gap between them.",
      ],
      a11y: 'A native fieldset and legend: a screen reader reads "Where does your income come from? (Optional), group" on entering it. A required group shows no mark, but its legend ends with a visually hidden "(Required)", because no checkbox in it can carry required. Each checkbox is its own tab stop.',
      code: source("group"),
      render: <ExampleWidth id="group" width="fit"><IncomeSources /></ExampleWidth>,
    },
    {
      id: "group-error",
      title: "Group with an error",
      notes: [
        'The group has one error, 8 under the options; the hint stays under the legend, because it is still the instruction. Every empty box draws the border-error edge. Say what to do: "Select at least one person to cover".',
      ],
      a11y: "aria-describedby on the fieldset names the hint, then the error, read when focus enters the group; every option gets aria-invalid.",
      code: source("group-error"),
      render: <ExampleWidth id="group-error" width="fit"><DependantsCovered /></ExampleWidth>,
    },
    {
      id: "exclusive",
      title: "None of these",
      notes: [
        <>
          When &ldquo;none&rdquo; is a valid answer, make it the last option with <Code>exclusive</Code>. It looks like the other options; ticking it clears
          them, and ticking another option clears it.
        </>,
        "Try it: tick two schemes, then tick No, none of these.",
      ],
      code: source("exclusive"),
      render: <ExampleWidth id="exclusive" width="fit"><OtherSchemes /></ExampleWidth>,
    },
    {
      id: "horizontal",
      title: "Horizontal group",
      notes: [
        <>
          <Code>orientation=&quot;horizontal&quot;</Code> puts two or three short options side by side, 24 apart; they wrap onto the next line on a narrow screen.
          Keep long labels, descriptions and an exclusive option in a vertical group.
        </>,
      ],
      code: source("horizontal"),
      render: <ExampleWidth id="horizontal" width="fit"><StatementFormats /></ExampleWidth>,
    },
    {
      id: "disabled-option",
      title: "Disabled option in a group",
      notes: [
        "One option that cannot be chosen yet, with the reason as its description. The rest of the group works as usual. To disable the whole group, set disabled on the CheckboxGroup and say why in its hint.",
      ],
      code: source("disabled-option"),
      render: <ExampleWidth id="disabled-option" width="fit"><PaymentMethods /></ExampleWidth>,
    },
    {
      id: "follow-up",
      title: "Follow-up question",
      notes: [
        "An option can reveal one follow-up question under it, indented to the label. Use it only for a question that the option needs answered; never to reveal more options.",
        "Try it: tick Another reason.",
      ],
      a11y: "The checkbox sets aria-expanded and aria-controls, so a screen reader says the follow-up appeared. The follow-up comes straight after the option in the tab order.",
      code: source("conditional"),
      render: <ExampleWidth id="follow-up" width="fit"><ReasonsForLeaving /></ExampleWidth>,
    },
    {
      id: "controlled",
      title: "Controlled group",
      notes: [
        <>
          Pass <Code>value</Code> and <Code>onValueChange</Code> on the group when your code owns the answers. <Code>onValueChange</Code> receives the new list of
          ticked values on every change. A single checkbox takes <Code>checked</Code> and <Code>onCheckedChange</Code>.
        </>,
        "Try it: the status line follows the ticked options.",
      ],
      code: source("controlled"),
      render: <ExampleWidth id="controlled" width="fit"><BenefitsSummary /></ExampleWidth>,
    },
    {
      id: "long-labels",
      title: "Long Kinyarwanda and French labels",
      notes: [
        "Labels come from the translation files and can be half as long again in Kinyarwanda or French. They wrap under themselves, never under the box, and the box stays level with the first line. Never fix the width of a label or cut it short.",
      ],
      a11y: (
        <>
          Wrap content in another language than the page in an element with <Code>lang</Code>, so screen readers pronounce it correctly.
        </>
      ),
      code: source("long-labels"),
      render: (
        <ExampleWidth id="long-labels" width="form">
          <DeclarationTranslated />
        </ExampleWidth>
      ),
    },

    /* ---- RSSB scenarios ---- */
    {
      id: "declaration",
      title: "Declaration before sending a claim",
      notes: [
        "The last step of a claim: one required checkbox, then the Send claim button, which stays enabled. Press Send claim without ticking: the error shows under the checkbox and focus moves to it. Tick it and the error clears at once.",
      ],
      a11y: "Focus moves to the checkbox, which reads its label, its error and its description. The result is announced in a role=\"status\" line.",
      code: source("declaration"),
      render: <ExampleWidth id="declaration" width="fit"><ClaimDeclaration /></ExampleWidth>,
    },
    {
      id: "benefits",
      title: "Benefits applied for",
      notes: [
        'A required group with an exclusive answer: a member who is not applying now can say so. Press Continue with nothing ticked to see the group error; focus moves to the first option.',
      ],
      code: source("benefits"),
      render: <ExampleWidth id="benefits" width="fit"><BenefitsApplication /></ExampleWidth>,
    },
    {
      id: "documents",
      title: "Documents attached checklist",
      notes: [
        "A checklist in a claim card: the person ticks each document as they upload it. The hint says which ones are needed; hideNecessity drops \"(Optional)\", because the checklist is a record, not a question.",
      ],
      code: source("documents"),
      render: <ExampleWidth id="documents" width="fit"><MaternityDocuments /></ExampleWidth>,
    },
    {
      id: "notification-channels",
      title: "Notification channels",
      notes: [
        "Contact preferences in a settings form with a Save button: checkboxes, because the choice applies on Save. A preference may start ticked. Each description shows where the message goes, with the phone number partly hidden.",
      ],
      code: source("channels"),
      render: <ExampleWidth id="notification-channels" width="fit"><NotificationChannels /></ExampleWidth>,
    },
    {
      id: "employer-roster",
      title: "Select employees in a roster",
      notes: [
        'In the employer portal, a "select all" in the table header over one checkbox per row, sm because the table is dense and used with a pointer. The header is indeterminate while only some rows are ticked; ticked rows are bg-primary-subtle; the count above the table says how many are selected.',
        "Try it: tick the header to select every employee.",
      ],
      a11y: 'A row checkbox has no visible label: aria-label names the row ("Select Uwase Aline"). The checkbox without a label is a 40 x 40 target.',
      code: source("employer-roster"),
      render: <ExampleWidth id="employer-roster" width="full"><EmployerRoster /></ExampleWidth>,
    },
    {
      id: "health-consent",
      title: "Consent to share data with a health facility",
      notes: [
        "Consent is never pre-ticked. The text above the checkbox says what is shared, with whom, for how long and how to stop; the label repeats the essentials so it can be read on its own. Press Share records without ticking to see the error.",
      ],
      code: source("health-consent"),
      render: <ExampleWidth id="health-consent" width="fit"><ShareWithHospital /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="checkbox"
      hero={{ code: source("hero"), render: <ExampleWidth id="hero" width="fit"><BenefitsQuestion /></ExampleWidth> }}
      usage={{
        path: "/app/claims/benefits-question.tsx",
        code: usageCode,
        intro: (
          <>
            Use a checkbox for an answer that is sent with a form: on its own for a declaration, a consent or one preference, and in a{" "}
            <Code>CheckboxGroup</Code> when the person can pick any number of answers to one question. The group is the RSSB Fieldset: the legend asks the
            question, the hint sits under it, and the error under the options.
          </>
        ),
        guidance: [
          <>
            <strong>Checkbox, switch or radio?</strong> A setting that applies at once, with no Save or Submit, is a switch. One answer from several is a radio.
            Any number of answers, or one yes / no that waits for the form, is a checkbox.
          </>,
          'Never pre-tick a question or a consent. A preference in a settings form with a Save button may start ticked.',
          'Groups: the legend is the question ("Which benefits are you applying for?") and the hint is usually "Select all that apply". "(Optional)" goes on the legend only, on an optional group; required means at least one ticked, checked when the form is submitted.',
          "Put a group's error on the CheckboxGroup, not on each option. A single checkbox takes its own error.",
          'When "none" is a valid answer, add it last with exclusive ("None of these", "I am not applying for a benefit").',
          "Never disable the submit button to force a tick: keep it enabled, check on submit, show the error and move focus to the checkbox.",
          "Indeterminate is only for a select all over rows, never a third answer.",
          "A checkbox never triggers an action by itself. To act on ticked rows, put a Button beside the table.",
          "Labels come from the translation files and wrap; never fix their width. Use sm only in dense desktop tables and filters.",
        ],
      }}
      examples={examples}
      api={<GroupProps />}
    />
  );
}
