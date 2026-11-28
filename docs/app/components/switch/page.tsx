import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { SizeSpecTable } from "@/components/docs/SizeSpecTable";
import { Code } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Switch, type SwitchSize } from "@/registry/ui/switch";
import {
  AccessibilityExample,
  ConsentExample,
  ConsentKinyarwandaExample,
  ControlledExample,
  DescriptionExample,
  DisabledOffExample,
  DisabledOnExample,
  DisplayExample,
  EmployerPortalExample,
  FrenchExample,
  GroupExample,
  HeroExample,
  KinyarwandaExample,
  LabelStartExample,
  LoadingExample,
  MediumExample,
  NotificationSettingsExample,
  OffExample,
  OnExample,
  PrivacyExample,
  SaveFailsExample,
  SecurityExample,
  SettingsCardExample,
  SmallExample,
  SwitchGroupExample,
  SwitchGroupStartExample,
} from "./examples";

export const metadata: Metadata = { title: "Switch" };

/* The Switch's colour table (the `colours` object in registry/ui/switch.tsx), read at build time so
   the docs show the tokens the component really uses; npm run check:contrast reads the same table. */
type PartColours = Partial<Record<"bg" | "fg" | "border" | "bgHover" | "fgHover" | "bgDisabled" | "fgDisabled" | "borderDisabled", string | null>>;
function switchColours(): Record<string, PartColours> {
  const src = readFileSync(path.join(process.cwd(), "registry", "ui", "switch.tsx"), "utf8");
  const table = /const colours[^=]*= \{\n([\s\S]*?)\n\};/.exec(src)?.[1] ?? "";
  const out: Record<string, PartColours> = {};
  for (const [, part, body] of table.matchAll(/^ {2}"?([\w-]+)"?: \{\n([\s\S]*?)\n {2}\},?$/gm)) {
    out[part] = Object.fromEntries([...body.matchAll(/(\w+): (null|"([^"]+)")/g)].map(([, k, , v]) => [k, v ?? null]));
  }
  return out;
}

/* Each example's code is its own source in examples.tsx, so the Code tab is exactly what the
   Preview runs: the named top-level function, plus saveSetting when the example saves, with the
   imports a product would write. */
const EXAMPLES_SOURCE = readFileSync(path.join(process.cwd(), "app", "components", "switch", "examples.tsx"), "utf8");

function topLevel(name: string) {
  const start = EXAMPLES_SOURCE.search(new RegExp(`^(export )?function ${name}\\(`, "m"));
  if (start < 0) throw new Error(`app/components/switch/examples.tsx has no function ${name}`);
  const end = EXAMPLES_SOURCE.indexOf("\n}\n", start);
  return EXAMPLES_SOURCE.slice(start, end + 2);
}

function exampleCode(name: string) {
  const main = topLevel(name);
  const body = main.includes("saveSetting(") ? `${topLevel("saveSetting")}\n\n${main}` : main;
  const names = body.includes("<SwitchGroup") ? "Switch, SwitchGroup" : "Switch";
  const imports = [body.includes("React.") ? 'import * as React from "react";' : null, `import { ${names} } from "@/components/ui/switch";`];
  return `${imports.filter(Boolean).join("\n")}\n\n${body}\n`;
}

const usageCode = `import * as React from "react";
import { Switch } from "@/components/ui/switch";

export function SmsReminders({ initial }: { initial: boolean }) {
  const [on, setOn] = React.useState(initial);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");

  async function change(next: boolean) {
    setOn(next); // the switch moves at once
    setSaving(true);
    try {
      await saveSetting("sms-reminders", next);
      setMessage(next ? "SMS reminders are on." : "SMS reminders are off.");
    } catch {
      setOn(!next); // put it back and say why
      setMessage(\`Could not turn \${next ? "on" : "off"} SMS reminders. Try again.\`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Switch
        label="SMS reminders"
        description="We text you 3 days before each due date"
        checked={on}
        loading={saving}
        onCheckedChange={change}
      />
      <p role="status">{message}</p>
    </>
  );
}`;

const SIZES: { id: SwitchSize; label: string }[] = [
  { id: "sm", label: "sm" },
  { id: "md", label: "md (default)" },
];
const sizesCode = `<Switch size="sm" label="Statements" />
<Switch size="sm" label="Statements" defaultChecked />
<Switch size="md" label="Statements" />
<Switch size="md" label="Statements" defaultChecked />`;

const STATES = [
  { id: "default", label: "Default" },
  { id: "focus", label: "Focus-visible" },
  { id: "disabled", label: "Disabled" },
  { id: "loading", label: "Loading" },
] as const;
const statesCode = `// Off and on
<Switch label="SMS reminders" checked={false} />
<Switch label="SMS reminders" checked />

// Focus-visible shows for keyboard focus only; hover follows the pointer over the whole row.

// Disabled: faded, not focusable, ignores presses.
<Switch label="SMS reminders" checked={false} disabled />
<Switch label="SMS reminders" checked disabled />

// Loading while the change saves: aria-busy, stays focusable, ignores presses.
<Switch label="SMS reminders" checked={false} loading />
<Switch label="SMS reminders" checked loading />`;

const STATE_KEYS = [
  ["default", "bg", "fg", "border"],
  ["hover", "bgHover", "fgHover", "border"],
  ["disabled", "bgDisabled", "fgDisabled", "borderDisabled"],
] as const;
/* Part names: what bg and fg draw for each table entry. */
const PART_NAMES: Record<string, string> = {
  off: "Off: track, thumb",
  offHover: "Off, hover: track, thumb",
  on: "On: track, thumb",
  onEdge: "On: track edge",
  mark: "Tick: thumb, tick",
  label: "Label",
  description: "Description",
};

function colourRows() {
  const table = switchColours();
  return Object.entries(table).flatMap(([part, c]) =>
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

function StateCell({ state, on }: { state: (typeof STATES)[number]["id"]; on: boolean }) {
  return (
    <Switch
      label="SMS reminders"
      checked={on}
      disabled={state === "disabled"}
      loading={state === "loading"}
      {...(state === "focus" ? { "data-force-state": "focus" } : {})}
    />
  );
}

export default function SwitchPage() {
  return (
    <ComponentDocPage
      id="switch"
      hero={{ code: exampleCode("HeroExample"), render: <ExampleWidth id="hero" width="fit"><HeroExample /></ExampleWidth> }}
      usage={{
        path: "/app/settings/sms-reminders.tsx",
        code: usageCode,
        intro: (
          <>
            Use a switch for one setting that takes effect the moment it changes. Save the change straight away; while it
            saves, set <Code>loading</Code>, and if it fails, put the switch back and say so in a status message.
          </>
        ),
        guidance: [
          <>
            <strong>Switch or checkbox?</strong> A choice that waits for a Save, Submit or Continue button is a checkbox.
          </>,
          <>
            <strong>Name the setting, not the state:</strong> &ldquo;SMS reminders&rdquo;, not &ldquo;Enable SMS&rdquo; or
            &ldquo;On&rdquo;. The label stays the same when the switch changes.
          </>,
          <>
            Switch first, label after it (the default). <Code>labelPosition=&quot;start&quot;</Code> puts the switch at the end
            of a full-width settings row.
          </>,
          "No On or Off text beside the switch: the thumb, the fill and the tick show the state, and screen readers read it from aria-checked.",
          "Two named options (Monthly or Quarterly) are radios; a one-off action (Download statement) is a button.",
        ],
      }}
      examples={[
        {
          id: "off",
          title: "Off (default)",
          notes: "A switch starts off: an empty track with a border-soft edge, the thumb at the start.",
          code: exampleCode("OffExample"),
          render: <ExampleWidth id="off" width="fit"><OffExample /></ExampleWidth>,
        },
        {
          id: "on",
          title: "On",
          notes: "On fills the track with bg-primary, moves the thumb to the end and draws a tick in it.",
          code: exampleCode("OnExample"),
          render: <ExampleWidth id="on" width="fit"><OnExample /></ExampleWidth>,
        },
        {
          id: "size-md",
          title: "Medium (default)",
          notes: (
            <>
              A 40 x 20 track, 12 from a <Code>content-accent</Code> label. For settings pages and every touch screen.
            </>
          ),
          code: exampleCode("MediumExample"),
          render: <ExampleWidth id="size-md" width="fit"><MediumExample /></ExampleWidth>,
        },
        {
          id: "size-sm",
          title: "Small",
          notes: (
            <>
              A 32 x 16 track, 8 from a <Code>caption-medium</Code> label. For dense desktop tools used with a pointer.
            </>
          ),
          code: exampleCode("SmallExample"),
          render: <ExampleWidth id="size-sm" width="fit"><SmallExample /></ExampleWidth>,
        },
        {
          id: "sizes",
          title: "Sizes compared",
          notes: "Both sizes off and on. Each row is at least 40 tall, so the whole row is the target.",
          code: sizesCode,
          render: (
            <ExampleWidth id="sizes" width="full">
              <div className="grid gap-24">
                <VariantMatrix
                  caption="Switch off and on by size"
                  rowHeader="State"
                  rows={[
                    { id: "off", label: "off" },
                    { id: "on", label: "on" },
                  ]}
                  columns={SIZES}
                  cell={(state, size) => <Switch size={size as SwitchSize} label="Statements" defaultChecked={state === "on"} />}
                />
                <SizeSpecTable
                  component="rssb-switch"
                  caption="Switch track size"
                  sizes={SIZES}
                  rows={[
                    { label: "Track width", prop: "width" },
                    { label: "Track height", prop: "height" },
                  ]}
                />
              </div>
            </ExampleWidth>
          ),
        },
        {
          id: "with-description",
          title: "With a description",
          notes: "One line right under the label, in caption-regular text-muted: when, where or how often.",
          a11y: "The description is linked with aria-describedby, so it is read after the name and the state.",
          code: exampleCode("DescriptionExample"),
          render: <ExampleWidth id="with-description" width="fit"><DescriptionExample /></ExampleWidth>,
        },
        {
          id: "group",
          title: "A group of switches",
          notes: "Stack related switches with no rule between them. Each row is at least 40 tall, so the labels sit 16 apart.",
          code: exampleCode("GroupExample"),
          render: <ExampleWidth id="group" width="fit"><GroupExample /></ExampleWidth>,
        },
        {
          id: "switch-group",
          title: "Settings list (SwitchGroup)",
          notes: [
            <>
              <Code>SwitchGroup</Code> names a list of related settings with a legend and an optional hint, and stacks its switches with no rule between
              rows. It sets the size and label position of every switch in it, and never shows &quot;(Optional)&quot;.
            </>,
          ],
          a11y: "The group is a fieldset: a screen reader reads the legend and the hint when focus enters the first switch.",
          code: exampleCode("SwitchGroupExample"),
          render: <ExampleWidth id="switch-group" width="fit"><SwitchGroupExample /></ExampleWidth>,
        },
        {
          id: "switch-group-start",
          title: "Settings list, label first",
          notes: (
            <>
              <Code>labelPosition=&quot;start&quot;</Code> on the group lines every switch up at the end of a full-width row, for a wide settings panel.
            </>
          ),
          code: exampleCode("SwitchGroupStartExample"),
          render: <ExampleWidth id="switch-group-start" width="form"><SwitchGroupStartExample /></ExampleWidth>,
        },
        {
          id: "label-start",
          title: "Label first",
          notes: (
            <>
              <Code>labelPosition=&quot;start&quot;</Code> puts the label first and the switch at the end of a full-width row,
              so the switches of a settings list line up in one column.
            </>
          ),
          code: exampleCode("LabelStartExample"),
          render: <ExampleWidth id="label-start" width="form"><LabelStartExample /></ExampleWidth>,
        },
        {
          id: "disabled-off",
          title: "Disabled, off",
          notes: "Disable a switch only when the setting cannot change here, and say why in the description.",
          a11y: "A disabled switch is skipped by Tab, so the reason must be visible text linked to it, as the description is.",
          code: exampleCode("DisabledOffExample"),
          render: <ExampleWidth id="disabled-off" width="fit"><DisabledOffExample /></ExampleWidth>,
        },
        {
          id: "disabled-on",
          title: "Disabled, on",
          notes: "A setting someone else controls. Faded, it keeps its fill, position and tick, so off and on stay apart.",
          code: exampleCode("DisabledOnExample"),
          render: <ExampleWidth id="disabled-on" width="fit"><DisabledOnExample /></ExampleWidth>,
        },
        {
          id: "loading",
          title: "Loading while it saves",
          notes: [
            <>
              The switch moves at once, sets <Code>aria-busy</Code> and ignores presses until the save ends. The status line
              says Saving… and then the result.
            </>,
            "Try it: this save takes 2 seconds.",
          ],
          a11y: (
            <>
              Say Saving… and the result in a <Code>role=&quot;status&quot;</Code> line, which is read out without moving focus.
            </>
          ),
          code: exampleCode("LoadingExample"),
          render: <ExampleWidth id="loading" width="fit"><LoadingExample /></ExampleWidth>,
        },
        {
          id: "save-fails",
          title: "When the save fails",
          notes: ["Set the switch back and say what happened in the status line. No dialog.", "Try it: this save always fails."],
          a11y: "Keep focus on the switch. The status message, not the switch moving back, is what a screen reader hears.",
          code: exampleCode("SaveFailsExample"),
          render: <ExampleWidth id="save-fails" width="fit"><SaveFailsExample /></ExampleWidth>,
        },
        {
          id: "long-kinyarwanda",
          title: "Long Kinyarwanda label",
          notes: "Labels wrap onto as many lines as they need; the switch keeps its size and stays level with the first line.",
          a11y: (
            <>
              Wrap a label in another language than the page in a span with <Code>lang</Code>.
            </>
          ),
          code: exampleCode("KinyarwandaExample"),
          render: <ExampleWidth id="long-kinyarwanda" width="form"><KinyarwandaExample /></ExampleWidth>,
        },
        {
          id: "long-french",
          title: "Long French label",
          notes: "The same in French, down to 320 wide.",
          code: exampleCode("FrenchExample"),
          render: <ExampleWidth id="long-french" width="form"><FrenchExample /></ExampleWidth>,
        },
        {
          id: "controlled",
          title: "Controlled",
          notes: [
            <>
              Pass <Code>checked</Code> and <Code>onCheckedChange</Code> when your code owns the state. Here the second setting
              is disabled while the first is off.
            </>,
            "Try it: turn off Email statements.",
          ],
          code: exampleCode("ControlledExample"),
          render: <ExampleWidth id="controlled" width="fit"><ControlledExample /></ExampleWidth>,
        },
        {
          id: "settings-list",
          title: "Settings card",
          notes: ["Each switch saves the moment it changes; one status line under the list gives the result.", "Try it: turn on Email statements every month."],
          a11y: (
            <>
              Name the card with its heading (<Code>aria-labelledby</Code>) and announce results in one{" "}
              <Code>role=&quot;status&quot;</Code> region.
            </>
          ),
          code: exampleCode("SettingsCardExample"),
          render: (
            <ExampleWidth id="settings-list" width="form">
              <div data-saves="" className="contents">
                <SettingsCardExample />
              </div>
            </ExampleWidth>
          ),
        },
        {
          id: "states",
          title: "States",
          notes: [
            "Every state, off and on. Hover follows the pointer over the whole row: off gets a border-primary edge, on darkens to bg-primary-hover. Loading looks like the resting state and sets aria-busy.",
            <>
              In dark, the on track also gets a lighter <Code>border-selection-on</Code> edge, because <Code>bg-primary</Code> alone
              is under 3:1 against dark surfaces.
            </>,
          ],
          a11y: "The focus ring goes around the track: 2px border-focus, 2px away. Never remove it.",
          code: statesCode,
          render: (
            <ExampleWidth id="states" width="full">
              <div className="grid gap-24">
                <VariantMatrix
                  caption="Switch states, off and on"
                  rowHeader="State"
                  rows={[
                    { id: "off", label: "off" },
                    { id: "on", label: "on" },
                  ]}
                  columns={STATES.map((s) => ({ id: s.id, label: s.label }))}
                  cell={(row, state) => <StateCell on={row === "on"} state={state as (typeof STATES)[number]["id"]} />}
                />
                <DocTable
                  caption="Switch colour tokens by part and state"
                  columns={[{ label: "Part · state", width: "28%" }, { label: "Fill (track, thumb or behind)", width: "26%" }, { label: "Edge", width: "22%" }, { label: "Drawn on it (thumb, tick or text)", width: "24%" }]}
                  rows={colourRows()}
                />
              </div>
            </ExampleWidth>
          ),
        },
        {
          id: "notification-settings",
          title: "Notification settings",
          notes: "Grouped by channel, one SwitchGroup each. Each label still names its channel, so it reads well on its own.",
          code: exampleCode("NotificationSettingsExample"),
          render: <ExampleWidth id="notification-settings" width="form"><NotificationSettingsExample /></ExampleWidth>,
        },
        {
          id: "consent",
          title: "Consent management",
          notes: [
            "A member decides who may use their information. Each consent saves the moment it changes, with Saving… and the result in one status line. The consent the account cannot run without is on and disabled, and its description says why.",
            "Try it: turn on Use my information for research.",
          ],
          a11y: "The legend names the list; the disabled switch is skipped by Tab, so its reason is visible text linked to it.",
          code: exampleCode("ConsentExample"),
          render: (
            <ExampleWidth id="consent" width="form">
              <ConsentExample />
            </ExampleWidth>
          ),
        },
        {
          id: "consent-kinyarwanda",
          title: "Consent in Kinyarwanda",
          notes: "Long labels and descriptions wrap; each switch stays level with the first line of its label.",
          code: exampleCode("ConsentKinyarwandaExample"),
          render: <ExampleWidth id="consent-kinyarwanda" width="form"><ConsentKinyarwandaExample /></ExampleWidth>,
        },
        {
          id: "privacy",
          title: "Privacy settings",
          notes: ["The effect shows at once on the page.", "Try it: turn on Hide amounts on screen."],
          a11y: "Hidden amounts are dots for sighted readers and the word Hidden for screen readers.",
          code: exampleCode("PrivacyExample"),
          render: <ExampleWidth id="privacy" width="form"><PrivacyExample /></ExampleWidth>,
        },
        {
          id: "display",
          title: "Display option above a list",
          notes: ["One switch beside a heading changes the list below straight away.", "Try it: turn off Show amounts in RWF."],
          code: exampleCode("DisplayExample"),
          render: <ExampleWidth id="display" width="form"><DisplayExample /></ExampleWidth>,
        },
        {
          id: "security",
          title: "Security settings",
          notes: "Plain words for what happens and when; the phone number shows only its last digits.",
          code: exampleCode("SecurityExample"),
          render: <ExampleWidth id="security" width="form"><SecurityExample /></ExampleWidth>,
        },
        {
          id: "employer-portal",
          title: "Employer portal alerts",
          notes: "A dense desktop list used with a pointer, so the switches are sm. The required setting is on and disabled, and says why.",
          code: exampleCode("EmployerPortalExample"),
          render: <ExampleWidth id="employer-portal" width="form"><EmployerPortalExample /></ExampleWidth>,
        },
        {
          id: "accessibility-settings",
          title: "Accessibility settings",
          notes: ["Show the effect next to the switch.", "Try it: turn on Larger text."],
          code: exampleCode("AccessibilityExample"),
          render: <ExampleWidth id="accessibility-settings" width="form"><AccessibilityExample /></ExampleWidth>,
        },
      ]}
    />
  );
}
