import type { Metadata } from "next";
import { DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PatternDocPage, patternSource, type Pattern } from "@/components/docs/PatternDocPage";
import { Code, P } from "@/components/docs/Typography";
import { Phone, Screen } from "../_patterns/shell";
import { MemberSettings } from "./_examples/member";
import { SettingsPhoneRw } from "./_examples/phone";
import { SettingsEmpty, SettingsLoading, SettingsNoAccess, SettingsSaveFailed, SettingsSaving } from "./_examples/states";

export const metadata: Metadata = { title: "Settings" };

const ID = "settings";
const src = (file: string, fn?: string) => patternSource(ID, file, fn);

const pattern: Pattern = {
  id: ID,
  title: "Settings",
  purpose: "A person's or an organisation's preferences: contact details, language, messages, consents, bank accounts.",
  layout: { code: "L7", name: "Settings", anchor: "l7-settings" },
  examples: [
    {
      id: "member",
      title: "Member: settings at 1280",
      notes: [
        "Tabs for the groups. Messages and Consents are switches that save the moment they change: no Save button, and a status line says it was saved. Contact details is a form of fields that ends with Save changes.",
      ],
      code: src("member"),
      render: (
        <ExampleWidth id="member" width="full">
          <Screen id="settings-desktop" variant="member" current="profile">
            <MemberSettings />
          </Screen>
        </ExampleWidth>
      ),
    },
    {
      id: "member-phone",
      title: "Member: messages at 390, in Kinyarwanda",
      notes: ["The Tabs scroll sideways; the longer Kinyarwanda labels wrap beside their switch and are never cut."],
      code: src("phone"),
      render: (
        <ExampleWidth id="member-phone" width="form">
          <Phone id="settings-phone" variant="member" current="profile">
            <SettingsPhoneRw />
          </Phone>
        </ExampleWidth>
      ),
    },
  ],
  donts: [
    { rule: "pattern/settings-mixed-save", check: "review", text: <>Don&apos;t mix the two ways of saving in one group: switches that save at once, or fields that wait for Save changes; never switches plus a Save button.</> },
    { rule: "pattern/settings-state-label", check: "lint", text: <>Don&apos;t name a switch by its state (&quot;On&quot;, &quot;Enable SMS&quot;, &quot;Turn off&quot;): name the setting (&quot;SMS reminders&quot;).</> },
    { rule: "pattern/settings-nested-tabs", check: "lint", text: <>Don&apos;t nest Tabs in Tabs: one level of groups; a long group splits into FormSections.</> },
    { rule: "pattern/settings-wrong-control", check: "review", text: <>Don&apos;t use a Switch for a choice that waits for Save, or a Checkbox for one that applies at once: Switch acts now, Checkbox and Radio wait for the form.</> },
    { rule: "pattern/settings-silent-save", check: "render", text: <>Don&apos;t save silently: a switch shows loading while it saves and a status region says &quot;Saved&quot;; a failure puts the switch back and says so.</> },
    { rule: "pattern/settings-in-modal", check: "review", text: <>Don&apos;t put a settings group in a Modal: it is a page. A Modal only for one sensitive change with a code (a new phone number).</> },
    { rule: "pattern/settings-destructive-beside-save", check: "review", text: <>Don&apos;t put Close account or Withdraw consent next to Save changes: it goes last, in its own section, and confirms in an alertdialog.</> },
    { rule: "pattern/settings-disabled-no-reason", check: "lint", text: <>Don&apos;t disable a setting without saying why and who can change it, in its <Code>description</Code>.</> },
    { rule: "pattern/settings-one-long-form", check: "review", text: <>Don&apos;t put every setting in one long form with one Save at the bottom: group them (Tabs, or a SectionNav past six groups) and save each group.</> },
    { rule: "pattern/settings-lost-changes", check: "render", text: <>Don&apos;t let someone leave a group with unsaved fields without asking: keep what they typed, or ask before they go.</> },
    { rule: "pattern/settings-switch-rebuilt", check: "lint", text: <>Don&apos;t draw switches from a checkbox or a raw button, or restyle them: the RSSB Switch, in a SwitchGroup with a legend.</> },
  ],
  dos: [
    "Group settings by what people look for: contact details, language, messages, consents, bank accounts.",
    "Give each SwitchGroup a legend and the hint \"Changes are saved as you make them.\"",
    "Keep the label the setting's name and the description what it does or why it is locked.",
    "Put lists people manage (bank accounts, contacts) as ListRowCards with one action each.",
    "Keep the language choice in the Top bar too; settings is not the only way to change it.",
  ],
  extra: [
    {
      id: "save-model",
      title: "Save at once or with a button",
      body: (
        <>
          <P>Every group uses one of the two. Choose by the control, and say which in the hint.</P>
          <DocTable
            caption="How a settings group saves"
            columns={[{ label: "Group of", width: "22%" }, { label: "Saves" }, { label: "Shows", width: "34%" }]}
            rows={[
              { key: "switches", cells: ["Switches", "The moment each one changes. No Save button.", "loading on the switch, then a status line \"Saved\"; on failure the switch goes back and an Alert says why."] },
              { key: "fields", cells: ["Fields (Input, Select, Radio, Checkbox)", "With Save changes in an ActionFooter at the end of the group.", "Save changes loading, then a Toast; on failure an Alert error above the fields, which keep their values."] },
            ]}
          />
        </>
      ),
    },
  ],
  anatomy: [
    { part: "PageHeader", what: "\"Settings\" as the h1, one sentence; divider off above the Tabs." },
    { part: "Tabs", what: "One tab per group, two to six. More groups: a SectionNav beside FormSections." },
    { part: "FormSection", what: "Title and one sentence per part, side layout from 1024." },
    { part: "SwitchGroup with Switches", what: "A legend, the hint on how changes save, one Switch per setting." },
    { part: "Fields", what: "Input, Select, Radio in a form; one field per row." },
    { part: "ActionFooter", what: "Cancel and Save changes, at the end of a group of fields only." },
    { part: "ListRowCard (lists)", what: "Bank accounts, contacts: one row each with one action; Add as a secondary Button." },
  ],
  states: [
    { state: "Loading", what: "A Skeleton of the rows, never empty fields that fill in later.", example: { id: "state-loading", title: "Loading", code: src("states", "SettingsLoading"), render: <ExampleWidth id="state-loading" width="form"><SettingsLoading /></ExampleWidth> } },
    { state: "Saving", what: "The switch moves at once and shows loading until the change is saved.", example: { id: "state-saving", title: "Saving a switch", code: src("states", "SettingsSaving"), render: <ExampleWidth id="state-saving" width="fit"><SettingsSaving /></ExampleWidth> } },
    { state: "Empty", what: "A list setting with nothing yet: an EmptyState sm with its drawing and the first action.", example: { id: "state-empty", title: "Empty list, with its illustration", code: src("states", "SettingsEmpty"), render: <ExampleWidth id="state-empty" width="form"><SettingsEmpty /></ExampleWidth> } },
    { state: "No results", what: "Settings have no search; a long list of contacts with a search follows the List page's no-results state." },
    { state: "Error", what: "Not saved: an Alert error (assertive) above the fields, which keep what was typed; a switch goes back to its old state.", example: { id: "state-error", title: "Not saved", code: src("states", "SettingsSaveFailed"), render: <ExampleWidth id="state-error" width="form"><SettingsSaveFailed /></ExampleWidth> } },
    { state: "Permission denied", what: "A setting someone else controls: disabled, with who can change it in the description.", example: { id: "state-no-access", title: "Someone else's setting", code: src("states", "SettingsNoAccess"), render: <ExampleWidth id="state-no-access" width="form"><SettingsNoAccess /></ExampleWidth> } },
  ],
  breakpoints: [
    { width: "From 1024", what: "FormSections side by side (words a third, fields two thirds); the Side navigation beside the page." },
    { width: "640 to 1023", what: "FormSections stack their words above the fields; the Tabs scroll sideways if they do not fit." },
    { width: "Below 640", what: "One column; switch rows wrap their labels beside the switch; the ActionFooter stacks, Save changes on top." },
  ],
  writing: [
    "Name the setting, not the state: \"SMS reminders\", never \"Enable SMS\".",
    "The hint says how saving works: \"Changes are saved as you make them.\"",
    "A locked setting says why and who can change it: \"Only Uwase Mutoni, your administrator, can change this.\"",
    "Group names are nouns: \"Contact details\", \"Messages\", \"Consents\".",
    "Kinyarwanda and French labels run longer: they wrap beside the switch; never truncate them.",
  ],
  a11y: [
    "Each SwitchGroup is a fieldset with its legend; each Switch is named by its label and described by its description.",
    "\"Saved\" is announced from a status region; a failure is an assertive Alert.",
    "Disabled settings keep their description readable, so the reason is heard.",
    "Tabs: one tab stop, arrow keys move between groups.",
    "Switch rows are at least 40 tall and the whole row is the target.",
  ],
  prompts: [
    { prompt: "consent and notification settings", build: "Settings with Tabs; Messages and Consents as SwitchGroups that save at once, with a status line." },
    { prompt: "profile settings page", build: "Settings with a Contact details tab: FormSections of fields and Save changes." },
    { prompt: "manage bank accounts", build: "A Bank accounts tab with ListRowCards, one action each, and Add bank account; an EmptyState when there are none." },
    { prompt: "employer company settings", build: "Employer settings: Company details, Contacts, Payments; settings only the administrator may change are disabled with the reason." },
    { prompt: "change my language", build: "A Language group with a Select and Save changes; the Top bar's language menu does the same at once." },
    { prompt: "notification preferences for officers", build: "Staff settings with SwitchGroups; sm switches only in a dense desktop settings table." },
  ],
};

export default function SettingsPage() {
  return <PatternDocPage pattern={pattern} />;
}
