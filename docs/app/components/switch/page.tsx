import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { SizeSpecTable } from "@/components/docs/SizeSpecTable";
import { Code } from "@/components/docs/Typography";
import { VariantMatrix } from "@/components/docs/VariantMatrix";
import { Switch, type SwitchSize } from "@/registry/ui/switch";
import {
  AccessibilityExample,
  ControlledExample,
  DescriptionExample,
  DisabledOffExample,
  DisabledOnExample,
  DisplayExample,
  EmployerPortalExample,
  FrenchExample,
  HeroExample,
  KinyarwandaExample,
  LabelEndExample,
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
  const imports = [body.includes("React.") ? 'import * as React from "react";' : null, 'import { Switch } from "@/components/ui/switch";'];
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
        label="SMS reminders before each contribution is due"
        description="We text you 3 days before the due date"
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
const sizesCode = `<Switch size="sm" label="Statements" className="w-max" />
<Switch size="sm" label="Statements" defaultChecked className="w-max" />
<Switch size="md" label="Statements" className="w-max" />
<Switch size="md" label="Statements" defaultChecked className="w-max" />`;

const STATES = [
  { id: "default", label: "Default" },
  { id: "focus", label: "Focus-visible" },
  { id: "disabled", label: "Disabled" },
  { id: "loading", label: "Loading" },
] as const;
const statesCode = `// Default, off and on
<Switch label="SMS reminders" checked={false} className="w-max" />
<Switch label="SMS reminders" checked className="w-max" />

// Focus-visible follows the keyboard (Tab); hover and pressed follow the pointer over the whole row.
// The preview draws focus statically; in a product it shows only for keyboard focus.

// Disabled: faded, not focusable, ignores presses.
<Switch label="SMS reminders" checked={false} disabled className="w-max" />
<Switch label="SMS reminders" checked disabled className="w-max" />

// Loading, while the change is saved: aria-busy, stays focusable, keeps its position, ignores presses.
<Switch label="SMS reminders" checked={false} loading className="w-max" />
<Switch label="SMS reminders" checked loading className="w-max" />`;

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
      className="w-max"
    />
  );
}

export default function SwitchPage() {
  return (
    <ComponentDocPage
      id="switch"
      hero={{ code: exampleCode("HeroExample"), render: <HeroExample /> }}
      usage={{
        path: "/app/settings/sms-reminders.tsx",
        code: usageCode,
        intro: (
          <>
            Use a switch for one setting that takes effect the moment it changes, such as reminders, statements by email or
            how amounts are shown. Save the change straight away; while it saves, set <Code>loading</Code>, and if it fails,
            put the switch back and say so in a status message.
          </>
        ),
        guidance: [
          <>
            <strong>Switch or checkbox?</strong> If the choice waits for a Save, Submit or Continue button, it is a checkbox.
            A switch never sits in a form that is submitted: people expect it to act at once, and in a form it would not.
          </>,
          <>
            <strong>Label the setting, not the state.</strong> &ldquo;SMS reminders before each contribution is due&rdquo;,
            not &ldquo;Enable SMS&rdquo;, &ldquo;On&rdquo; or a question. The label stays the same when the switch changes;
            the switch shows whether it is on.
          </>,
          <>
            <strong>Settings rows:</strong> label and description at the start, switch at the end (the default{" "}
            <Code>labelPosition=&quot;start&quot;</Code>). Use <Code>labelPosition=&quot;end&quot;</Code> only for a single
            switch inline in content.
          </>,
          <>
            <strong>Two named options</strong> (Monthly or Quarterly) are radios, not a switch. An action that happens once
            (Download statement) is a button.
          </>,
          "No On or Off text beside the switch: it shows its state three ways (thumb position, filled track, tick) and screen readers read it from aria-checked. A word would be a second label to translate.",
          "Never start a label with Enable, Disable, Turn on or Allow. Put when, where and how often in the description.",
          "Saving: move the switch at once and set loading (focus kept, presses ignored). If the save fails, set checked back and say what happened in a role=\"status\" message, such as \"Could not turn on SMS reminders. Try again.\" No dialog, and no confirmation for a change that is easy to undo.",
          "With name, an on switch sends name=value in form data (value \"on\" unless you set one), like a checkbox: that suits forms that save each change on their own, never a form with a Submit button.",
          "A filled check circle is neither a switch nor a checkbox but a status mark: use <Icon name=\"tick-circle\" /> with a word beside it, such as \"Paid\".",
        ],
      }}
      examples={[
        {
          id: "off",
          title: "Off (default)",
          notes:
            "A switch starts off unless you pass defaultChecked or checked. Off is an empty track (bg-surface) with a border-strong edge and the thumb at the start. Give the row the width of its settings column: the label fills the start and the switch sits at the end.",
          code: exampleCode("OffExample"),
          render: <OffExample />,
        },
        {
          id: "on",
          title: "On",
          notes:
            "On fills the track with bg-primary, moves the thumb to the end and draws a tick in it, so the state shows by position, fill and mark, not by colour alone. The label does not change: it names the setting, and the switch shows whether it is on.",
          code: exampleCode("OnExample"),
          render: <OnExample />,
        },
        {
          id: "size-md",
          title: "Medium (default)",
          notes: (
            <>
              <Code>md</Code> is the default: a 40 x 20 track and a <Code>content-accent</Code> label. Use it on settings pages
              and on every touch screen. The row is at least 40 tall and the whole row, label included, is the target.
            </>
          ),
          code: exampleCode("MediumExample"),
          render: <MediumExample />,
        },
        {
          id: "size-sm",
          title: "Small",
          notes: (
            <>
              <Code>size=&quot;sm&quot;</Code> has a 32 x 16 track and a <Code>caption-medium</Code> label. Use it only in dense
              desktop settings tables used with a pointer, such as an employer or officer tool. The row is still at least 40
              tall.
            </>
          ),
          code: exampleCode("SmallExample"),
          render: <SmallExample />,
        },
        {
          id: "sizes",
          title: "Sizes compared",
          notes: "Both sizes off and on, and the track tokens each one reads.",
          code: sizesCode,
          render: (
            <div className="grid w-full gap-24">
              <VariantMatrix
                caption="Switch off and on by size"
                rowHeader="State"
                rows={[
                  { id: "off", label: "off" },
                  { id: "on", label: "on" },
                ]}
                columns={SIZES}
                cell={(state, size) => <Switch size={size as SwitchSize} label="Statements" defaultChecked={state === "on"} className="w-max" />}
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
          ),
        },
        {
          id: "with-description",
          title: "With a description",
          notes:
            "The label names the setting; the description says when, where or how often. It sits under the label in caption-regular text-secondary, and the switch stays level with the first line of the label.",
          a11y: "The description is linked to the switch with aria-describedby, so a screen reader reads it after the name and the state.",
          code: exampleCode("DescriptionExample"),
          render: <DescriptionExample />,
        },
        {
          id: "label-start",
          title: "Label at the start",
          notes: (
            <>
              The default, <Code>labelPosition=&quot;start&quot;</Code>, for settings rows: the words at the start and the switch
              at the end, so the switches of a list line up in one column however long each label is. Divide rows with a
              border-default rule.
            </>
          ),
          code: exampleCode("LabelStartExample"),
          render: <LabelStartExample />,
        },
        {
          id: "label-end",
          title: "Label at the end",
          notes: (
            <>
              <Code>labelPosition=&quot;end&quot;</Code> puts the switch first and the label after it. Use it only for a single
              switch inline in content, such as a view option above a table. In a list of settings, keep the label at the start.
            </>
          ),
          code: exampleCode("LabelEndExample"),
          render: <LabelEndExample />,
        },
        {
          id: "disabled-off",
          title: "Disabled, off",
          notes:
            "Disable a switch only when the setting cannot change here, and say why in the description: here, there is no phone number to send SMS to. The track, thumb and text fade, and the switch ignores presses.",
          a11y: "A disabled switch is skipped by Tab, so the reason must be visible text that is linked to it, as the description is.",
          code: exampleCode("DisabledOffExample"),
          render: <DisabledOffExample />,
        },
        {
          id: "disabled-on",
          title: "Disabled, on",
          notes:
            "A setting someone else controls. The on switch keeps its fill, its end position and its tick when faded, so off and on stay apart. When the reason sits outside the row, link it with aria-describedby.",
          code: exampleCode("DisabledOnExample"),
          render: <DisabledOnExample />,
        },
        {
          id: "loading",
          title: "Loading while it saves",
          notes: [
            <>
              Set <Code>loading</Code> while the change is saved. The switch moves at once and keeps its new position, stays
              focusable, ignores further presses and sets <Code>aria-busy</Code>. The status line under it says Saving… and
              then the result.
            </>,
            "Try it: this save takes 2 seconds.",
          ],
          a11y: (
            <>
              The switch announces only on or off. Say Saving… and the result in a <Code>role=&quot;status&quot;</Code> line,
              which is read out without moving focus.
            </>
          ),
          code: exampleCode("LoadingExample"),
          render: <LoadingExample />,
        },
        {
          id: "save-fails",
          title: "When the save fails",
          notes: [
            "If the save fails, set the switch back and say what happened and what to do, in the status line under it. No dialog, and nothing to dismiss.",
            "Try it: this save always fails, so the switch goes back to off.",
          ],
          a11y: "Keep focus on the switch. Never show the failure only by moving the switch back: the status message is what a screen reader hears.",
          code: exampleCode("SaveFailsExample"),
          render: <SaveFailsExample />,
        },
        {
          id: "long-kinyarwanda",
          title: "Long Kinyarwanda label",
          notes:
            "Labels come from the translation files and can be half as long again in Kinyarwanda. They wrap onto as many lines as they need; the switch keeps its size and stays level with the first line. Never fix the width of a label or cut it short.",
          a11y: (
            <>
              Wrap a label in another language than the page in a span with <Code>lang</Code>, so screen readers pronounce it
              correctly.
            </>
          ),
          code: exampleCode("KinyarwandaExample"),
          render: <KinyarwandaExample />,
        },
        {
          id: "long-french",
          title: "Long French label",
          notes: "The same rule in French: the label and description wrap at any width, down to 320 on a phone, and the switch stays at the end of the first line.",
          code: exampleCode("FrenchExample"),
          render: <FrenchExample />,
        },
        {
          id: "controlled",
          title: "Controlled",
          notes: [
            <>
              Pass <Code>checked</Code> and <Code>onCheckedChange</Code> when your code owns the state.{" "}
              <Code>onCheckedChange</Code> receives the new value, once per change. Here the second setting depends on the first:
              it is disabled, and says why, while monthly statements are off.
            </>,
            "Try it: turn off Email statements every month.",
          ],
          code: exampleCode("ControlledExample"),
          render: <ControlledExample />,
        },
        {
          id: "settings-list",
          title: "Settings card",
          notes: [
            "A card of related settings with no form and no Save button: each switch is saved the moment it changes. Rows are at least 40 tall and divided by border-default rules, and one status line under the list says what happened.",
            "Try it: the switch moves at once, shows loading while it saves, and the status line gives the result.",
          ],
          a11y: (
            <>
              Name the card with its heading (<Code>aria-labelledby</Code>). Announce results in one{" "}
              <Code>role=&quot;status&quot;</Code> region for the card.
            </>
          ),
          code: exampleCode("SettingsCardExample"),
          render: (
            <div data-saves="" className="contents">
              <SettingsCardExample />
            </div>
          ),
        },
        {
          id: "states",
          title: "States",
          notes: [
            "Every state, off and on. Hover and pressed follow the pointer over the whole row (try any switch on this page): off gets a border-primary edge, on darkens to bg-primary-hover. Focus-visible is drawn statically here and shows only for keyboard focus. Loading looks like the resting state and sets aria-busy.",
            <>
              In dark, the on track also gets a lighter <Code>border-selection-on</Code> edge, because <Code>bg-primary</Code> alone
              is under 3:1 against dark surfaces.
            </>,
          ],
          a11y: "The focus ring goes around the track: 2px border-focus, 2px away, at least 3:1 against the page in both themes. Never remove it.",
          code: statesCode,
          render: (
            <div className="grid w-full gap-24">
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
          ),
        },
        {
          id: "notification-settings",
          title: "Notification settings",
          notes:
            "A member's notifications, grouped by channel under small headings. Each label still names its channel (SMS, email), because a screen reader may read a switch without its group heading. Each one saves on change, as in Loading while it saves.",
          code: exampleCode("NotificationSettingsExample"),
          render: <NotificationSettingsExample />,
        },
        {
          id: "privacy",
          title: "Privacy settings",
          notes: [
            "Settings that hide amounts from people nearby. The effect shows at once on the page, which is why this is a switch and not a checkbox with a Save button.",
            "Try it: turn on Hide amounts on screen and watch the pension savings line.",
          ],
          a11y: "Hidden amounts are dots for sighted readers and the word Hidden for screen readers; the dots themselves are aria-hidden.",
          code: exampleCode("PrivacyExample"),
          render: <PrivacyExample />,
        },
        {
          id: "display",
          title: "Display: amounts in RWF",
          notes: [
            "A single view option inline above a list, so the switch comes first and the label after it. It changes the list straight away and is remembered for the next visit.",
            "Try it: turn off Show amounts in RWF.",
          ],
          code: exampleCode("DisplayExample"),
          render: <DisplayExample />,
        },
        {
          id: "security",
          title: "Security settings",
          notes:
            "Security settings in plain words: what happens and when. The description of two-step verification says where the code goes, with only the last digits of the phone number.",
          code: exampleCode("SecurityExample"),
          render: <SecurityExample />,
        },
        {
          id: "employer-portal",
          title: "Employer portal alerts",
          notes:
            "A dense desktop settings list in the employer portal, used with a pointer, so the switches are sm. The last setting is required for every employer account: it is on and disabled, and its description says why.",
          code: exampleCode("EmployerPortalExample"),
          render: <EmployerPortalExample />,
        },
        {
          id: "accessibility-settings",
          title: "Accessibility settings",
          notes: [
            "Settings that change how the whole site looks. Show the effect next to the switch, so people see what they turned on.",
            "Try it: turn on Larger text.",
          ],
          code: exampleCode("AccessibilityExample"),
          render: <AccessibilityExample />,
        },
      ]}
    />
  );
}
