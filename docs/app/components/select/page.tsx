import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, loadSpec, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Select, SelectItem } from "@/registry/ui/select";
import { ClaimDocument } from "./_examples/claim-document";
import { ContributionPeriod } from "./_examples/contribution-period";
import { AddDependant } from "./_examples/dependant";
import { BankWhenMobileMoney } from "./_examples/disabled";
import { EmployerRegistration } from "./_examples/employer-sector";
import { DistrictFilled } from "./_examples/filled";
import { DocumentType } from "./_examples/groups";
import { District as HeroDistrict } from "./_examples/hero";
import { ContributionMonth } from "./_examples/hint";
import { NearestBranch } from "./_examples/leading-icon";
import { BenefitClaimed } from "./_examples/long-options";
import { Education } from "./_examples/optional";
import { PensionBankAccount } from "./_examples/pension-bank";
import { DISTRICTS } from "./_examples/places";
import { BirthMonth } from "./_examples/placeholder";
import { ProvinceAndDistrict } from "./_examples/province-district";
import { SectorFromRegistration } from "./_examples/fixed-value";
import { ReasonForLeaving } from "./_examples/required";
import { ContributionsByYear } from "./_examples/size-md";
import { FindBranch } from "./_examples/size-lg";
import { StatementToolbar } from "./_examples/size-sm";
import { PensionBankInFrench } from "./_examples/translated";
import { EmployerStep } from "./_examples/validation";
import { ReasonForLeavingError } from "./_examples/with-error";
import "./states.css";

export const metadata: Metadata = { title: "Select" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "select", "_examples");
function source(...files: string[]) {
  return files
    .map((file) => {
      const code = readFileSync(path.join(EXAMPLES, file.includes(".") ? file : `${file}.tsx`), "utf8")
        .replace(/@\/registry\/ui\//g, "@/components/ui/")
        .trimEnd();
      return files.length > 1 ? `// ${file.includes(".") ? file : `${file}.tsx`}\n${code}` : code;
    })
    .join("\n\n");
}

const usageCode = `import { Select, SelectItem } from "@/components/ui/select";

const DISTRICTS = ["Bugesera", "Burera", "Gakenke", "Gasabo" /* … all 30 */];

export function HomeDistrict({ error }: { error?: string }) {
  return (
    <Select
      label="District"
      hint="Where you live now"
      required
      placeholder="Select a district"
      name="district"
      autoComplete="address-level2"
      error={error}
    >
      {DISTRICTS.map((district) => (
        <SelectItem key={district} value={district}>
          {district}
        </SelectItem>
      ))}
    </Select>
  );
}`;

const STATE_LABEL: Record<string, string> = {
  default: "Default (placeholder)",
  filled: "Filled",
  hover: "Hover",
  focus: "Focus",
  error: "Error",
  disabled: "Disabled",
};

function StateCell({ state }: { state: string }) {
  const force = state === "hover" || state === "focus" ? { "data-force-field": state } : {};
  return (
    <div {...force} data-state={state} className="grid min-w-0 content-start gap-8">
      <p className="text-caption-bold text-muted">{STATE_LABEL[state] ?? state}</p>
      <Select
        label="District"
        hint="Where you live now"
        required
        placeholder="Select a district"
        defaultValue={state === "default" || state === "error" ? undefined : "Huye"}
        error={state === "error" ? "Select the district you live in" : undefined}
        disabled={state === "disabled"}
      >
        {DISTRICTS.map((d) => (
          <SelectItem key={d} value={d}>
            {d}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

const statesCode = `// Hover and focus follow the pointer and keyboard; the picture draws them statically.
<Select label="District" hint="Where you live now" required placeholder="Select a district">{districts}</Select>
<Select label="District" hint="Where you live now" required placeholder="Select a district" defaultValue="Huye">{districts}</Select>
<Select label="District" hint="Where you live now" required placeholder="Select a district"
  error="Select the district you live in">{districts}</Select>
<Select label="District" hint="Where you live now" required placeholder="Select a district" defaultValue="Huye" disabled>{districts}</Select>`;

/* When to use a Select, and what to use instead: the rule in the spec, as a table. */
const CHOICE: { options: string; use: string; why: string }[] = [
  { options: "2 options", use: "RadioGroup", why: "Both choices are visible at once and take one tap." },
  { options: "3 to 7 options people compare", use: "RadioGroup", why: "People read and compare them without opening anything." },
  { options: "8 or more known, scannable options", use: "Select", why: "Districts, months, years, banks, document types: people know the answer and find it in the list." },
  { options: "Hundreds of options, or options people search for", use: "Combobox (not in the system yet)", why: "Administrative sectors, health facilities, member names. Ask a first question that narrows the list, and report the gap." },
  { options: "Several choices", use: "Checkbox group", why: "A select takes one value." },
];

function WhenToUse() {
  return (
    <DocTable
      caption="Choosing between Select and the other controls"
      columns={[
        { label: "Options", width: "30%" },
        { label: "Use", width: "24%" },
        { label: "Why", width: "46%" },
      ]}
      rows={CHOICE.map((c) => ({
        key: c.options,
        cells: [<CellText key="o">{c.options}</CellText>, <Chip key="u">{c.use}</Chip>, <CellText key="w">{c.why}</CellText>],
      }))}
    />
  );
}

const PARTS: { name: string; what: string }[] = [
  {
    name: "SelectItem",
    what: "One option, a native <option>. value (required, never empty: the empty value is the placeholder), children (the text, a string), disabled, plus option attributes. Text only: no icon, no second line.",
  },
  {
    name: "SelectGroup",
    what: "A labelled group of options, a native <optgroup>. label (required, shown in the list, not selectable), disabled, children (SelectItems). One level only; no separators.",
  },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other parts of select.tsx"
        columns={[
          { label: "Part", width: "24%" },
          { label: "What it does", width: "76%" },
        ]}
        rows={PARTS.map((p) => ({
          key: p.name,
          cells: [<Chip key="n">{p.name}</Chip>, <CellText key="w">{p.what}</CellText>],
        }))}
      />
      <div className="mt-24">
        <WhenToUse />
      </div>
    </>
  );
}

export default function SelectPage() {
  const spec = loadSpec("select");
  const examples: ComponentExample[] = [
    /* ---- One select ---- */
    {
      id: "placeholder",
      title: "Placeholder",
      notes: [
        'A question starts with nothing chosen: the box shows the placeholder, "Select a" and the noun, in text-muted. It is a first, disabled option with an empty value, so it is never a valid answer, a required select on it fails validation, and it is not sent with the form.',
        "Without a placeholder the browser chooses the first option for the person, who may never notice. Leave it out only for a setting or filter that starts on a sensible value.",
      ],
      code: source("placeholder"),
      render: <ExampleWidth id="placeholder" width="field"><BirthMonth /></ExampleWidth>,
    },
    {
      id: "filled",
      title: "Filled",
      notes: ["Once an option is chosen its text shows in text-primary, like a typed value. The chevron stays: the choice can always be changed."],
      code: source("filled"),
      render: <ExampleWidth id="filled" width="field"><DistrictFilled /></ExampleWidth>,
    },
    {
      id: "required",
      title: "Required",
      notes: [
        'required shows no mark and sets required and aria-required on the select. With a placeholder, the browser and your own check both treat "nothing chosen" as missing.',
      ],
      a11y: 'Screen readers announce "required" from the attribute.',
      code: source("required"),
      render: <ExampleWidth id="required" width="field"><ReasonForLeaving /></ExampleWidth>,
    },
    {
      id: "optional",
      title: "Optional",
      notes: ['Leave required off and "(Optional)" follows the label. The person can leave the placeholder; nothing is sent for the field.'],
      a11y: '"(Optional)" is read as part of the label: "Highest level of education (Optional)".',
      code: source("optional"),
      render: <ExampleWidth id="optional" width="field"><Education /></ExampleWidth>,
    },
    {
      id: "with-hint",
      title: "With a hint",
      notes: [
        "One short sentence under the box, 4 below it: what the choice means or where to find it. Here it heads off the most common mistake, choosing the month of payment instead of the month worked.",
      ],
      code: source("hint"),
      render: <ExampleWidth id="with-hint" width="field"><ContributionMonth /></ExampleWidth>,
    },
    {
      id: "with-error",
      title: "With an error",
      notes: [
        "The error sits under the box in place of the hint: the status-error icon, the message in text-error, and a red edge on the box. A choice is never in the wrong format, so the message says what to choose: \"Select why the employee left\", never \"Invalid selection\" or \"This field is required\".",
      ],
      a11y: 'The select gets aria-invalid, and aria-describedby names the error: "Error: Select why the employee left"',
      code: source("with-error"),
      render: <ExampleWidth id="with-error" width="field"><ReasonForLeavingError /></ExampleWidth>,
    },
    {
      id: "hover",
      title: "Hover",
      notes: ["Pointing at the box turns its edge border-primary; nothing else changes. Drawn statically here; every select on the page does it under the pointer. No hover change on a select in error or disabled."],
      code: source("filled"),
      render: <ExampleWidth id="hover" width="field" forceField="hover"><DistrictFilled /></ExampleWidth>,
    },
    {
      id: "focus",
      title: "Focus",
      notes: [
        "A focused select has a border-primary edge and the focus ring, 2px of border-focus 2px away, from the keyboard or a click. Drawn statically here; tab to any select on the page to see it live. A select in error keeps its red edge inside the ring.",
      ],
      a11y: "The keyboard is the platform's own, as on any native select: Space (and Alt + Down arrow on Windows) opens the list, the arrow keys move through it, typed letters jump to a matching option, Enter chooses and Escape closes without a change. On a phone, a tap opens the system picker.",
      code: source("filled"),
      render: <ExampleWidth id="focus" width="field" forceField="focus"><DistrictFilled /></ExampleWidth>,
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: [
        "Only for a choice that does not apply yet, with the reason in the hint. The box turns bg-subtle, the value and chevron fade, and the select can be neither focused nor sent. Often it is better to show the select only when it applies.",
      ],
      code: source("disabled", "banks.ts"),
      render: <ExampleWidth id="disabled" width="field"><BankWhenMobileMoney /></ExampleWidth>,
    },
    {
      id: "value-cannot-change",
      title: "When the value can't be changed",
      notes: [
        "A select cannot be read-only, so Select has no readOnly. When a value comes from a record and cannot be changed here, show the chosen option's label in a read-only Input (no fill, a light edge, the value at full contrast, still focusable) and send the option's value in a hidden input. Its label shows neither \"(required)\" nor \"(optional)\", and the hint says how to change it.",
        "On a page that only shows information, or to let people check their answers before sending, show the value as text in a summary of labels and values instead.",
      ],
      a11y: "The read-only Input stays in the tab order, so a screen reader reaches the label, the value and the hint.",
      code: source("fixed-value", "sectors.ts"),
      render: <ExampleWidth id="value-cannot-change" width="field"><SectorFromRegistration /></ExampleWidth>,
    },
    {
      id: "states",
      title: "All states",
      notes: spec.states.map((s) => (
        <>
          <strong>{STATE_LABEL[s.name] ?? s.name}</strong>: {s.trigger} {s.behaviour}
        </>
      )),
      code: statesCode,
      render: (
        <ExampleWidth id="states" width="wide">
          <div className="grid gap-24 sm:grid-cols-2">
            {spec.states.map((s) => (
              <StateCell key={s.name} state={s.name} />
            ))}
          </div>
        </ExampleWidth>
      ),
    },

    /* ---- Slots ---- */
    {
      id: "leading-icon",
      title: "Leading icon",
      notes: ["An RSSB icon name in leadingIcon, drawn at 16 (sm) or 20 (md, lg) in icon-default before the value. It is decorative; the label carries the meaning. Most selects need none."],
      code: source("leading-icon"),
      render: <ExampleWidth id="leading-icon" width="field"><NearestBranch /></ExampleWidth>,
    },
    {
      id: "groups",
      title: "Groups of options",
      notes: [
        "SelectGroup puts options under a heading in the list (a native optgroup): the heading cannot be chosen, and the browser or phone indents the options under it. Group when the list has natural kinds people look for first; one level only, no separators.",
      ],
      a11y: "The group heading is part of the native list, so screen readers can announce it with the options under it; never repeat it in each option's text.",
      code: source("groups"),
      render: <ExampleWidth id="groups" width="field"><DocumentType /></ExampleWidth>,
    },
    {
      id: "long-options",
      title: "Long option text",
      notes: [
        "The closed box shows one line and ends a long choice with an ellipsis; the list shows each option in full. Keep options short, and when one must be long, put the words that tell it apart first: the box shows the start. Drawn here 400 wide, about a phone's width.",
      ],
      a11y: "The whole option text is the select's value for screen readers, however much of it the box shows.",
      code: source("long-options"),
      render: (
        <ExampleWidth id="long-options" width="form">
          <BenefitClaimed />
        </ExampleWidth>
      ),
    },

    /* ---- Sizes ---- */
    {
      id: "size-sm",
      title: "Small, in a toolbar",
      notes: [
        "sm is 36 tall, the height of an sm Button, with 14px text and a 16 chevron. Only for dense desktop toolbars and tables used with a pointer; 14px text makes iOS zoom in. A filter starts on a sensible value, so it needs no placeholder, and hideNecessity drops \"(Optional)\".",
      ],
      code: source("size-sm"),
      render: <ExampleWidth id="size-sm" width="fit"><StatementToolbar /></ExampleWidth>,
    },
    {
      id: "size-md",
      title: "Medium, the default",
      notes: ["md is 40 tall, the height of an md Button, with 16px text and a 20 chevron: the size for forms, pages and dialogs. A select and the button beside it share one size and line up on the bottom edge."],
      code: source("size-md"),
      render: <ExampleWidth id="size-md" width="fit"><ContributionsByYear /></ExampleWidth>,
    },
    {
      id: "size-lg",
      title: "Large, on a phone",
      notes: ["lg is 48 tall, the height of an lg Button: the size for mobile product forms, where it is the easiest target. A tap opens the phone's own picker."],
      code: source("size-lg"),
      render: <ExampleWidth id="size-lg" width="fit"><FindBranch /></ExampleWidth>,
    },

    /* ---- Words ---- */
    {
      id: "translated",
      title: "Translated, with a long label",
      notes: [
        "Label, hint, error, placeholder and options come from the translation files; \"(Optional)\" and the hidden \"Error:\" come from FieldTextProvider. French and Kinyarwanda run up to half again as long as English: the label, hint and error wrap, and the box keeps its height. Set lang on the content.",
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated" width="form">
          <PensionBankInFrench />
        </ExampleWidth>
      ),
    },
    {
      id: "validation",
      title: "Checked on submit",
      notes: [
        "Press Continue with nothing chosen: both errors appear and focus moves to the first select in error. Choose a sector: its error clears at once. A choice cannot be in the wrong format, so there is nothing to check when focus leaves a select.",
      ],
      a11y: "Errors are not live regions: each is read with its select when focus lands on it. The status line under the button announces the save.",
      code: source("validation"),
      render: <ExampleWidth id="validation" width="form"><EmployerStep /></ExampleWidth>,
    },

    /* ---- RSSB forms ---- */
    {
      id: "employer-sector",
      title: "Employer sector",
      notes: [
        "Registering an employer: the sector of activity is a list of 20 that employers know from their RDB certificate, in the order of the classification, with the hint saying where to find it.",
      ],
      code: source("employer-sector", "sectors.ts"),
      render: <ExampleWidth id="employer-sector" width="form"><EmployerRegistration /></ExampleWidth>,
    },
    {
      id: "province-district",
      title: "Province, then district",
      notes: [
        "Two dependent selects in one Fieldset. Choose a province and the district list fills with that province's districts; change the province and the district goes back to its placeholder, since the old district is not in the new list. The district stays disabled until then, and the legend's hint says so.",
        "Five provinces on their own would be radios; here the province is the first question that narrows 30 districts to a short list.",
      ],
      a11y: "The district stays in the same place, so nothing moves under the person's focus; once enabled, Tab reaches it after the province.",
      code: source("province-district", "places.ts"),
      render: <ExampleWidth id="province-district" width="wide"><ProvinceAndDistrict /></ExampleWidth>,
    },
    {
      id: "pension-bank",
      title: "Bank for pension payments",
      notes: [
        "A bank account is one question in two parts: a Fieldset with the bank as a grouped Select and the account number as an Input, side by side from the sm breakpoint. The controls inside show no mark.",
      ],
      code: source("pension-bank", "banks.ts"),
      render: <ExampleWidth id="pension-bank" width="wide"><PensionBankAccount /></ExampleWidth>,
    },
    {
      id: "contribution-period",
      title: "Month and year of a contribution period",
      notes: [
        "An employer declaring contributions picks the period in two selects under one legend: 12 months in calendar order, and years newest first, since most declarations are for recent months. Two short selects sit side by side even on a phone.",
      ],
      code: source("contribution-period"),
      render: <ExampleWidth id="contribution-period" width="form"><ContributionPeriod /></ExampleWidth>,
    },
    {
      id: "dependant-relationship",
      title: "Relationship of a dependant",
      notes: [
        "Adding a dependant to medical cover: the relationships are listed closest first, the order people expect, not alphabetically. The hint says what proof RSSB may ask for.",
      ],
      code: source("dependant"),
      render: <ExampleWidth id="dependant-relationship" width="form"><AddDependant /></ExampleWidth>,
    },
    {
      id: "claim-document",
      title: "Document type for a claim",
      notes: [
        "Each document for an occupational hazard claim is uploaded with its type, so the claim team can find it. The list holds only the documents this claim accepts, the employer's accident report first.",
      ],
      code: source("claim-document"),
      render: <ExampleWidth id="claim-document" width="form"><ClaimDocument /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="select"
      hero={{
        code: source("hero"),
        render: <ExampleWidth id="hero" width="field"><HeroDistrict /></ExampleWidth>,
      }}
      usage={{
        path: "/app/profile/home-district.tsx",
        code: usageCode,
        intro: (
          <>
            Select is the browser&apos;s own <Code>select</Code> drawn in the RSSB field box: copy <a href="/components/field">field.tsx</a> beside select.tsx (with
            icon.tsx and icon-data.ts). Give it a label, a placeholder that says &quot;Select a&quot; and the noun, and one <Code>SelectItem</Code> per option.
            On a phone it opens the phone&apos;s own picker; on a computer, the browser&apos;s list.
          </>
        ),
        guidance: [
          "Use a Select for one choice from 8 or more known options people can scan: districts, months, years, banks, document types.",
          "2 options, or 3 to 7 that people compare: use a RadioGroup, so every choice shows at once. Several choices: a checkbox group.",
          "Hundreds of options, or options people search for (administrative sectors, health facilities, member names): a Combobox, which the system does not have yet. Report the gap, and meanwhile ask a first question that narrows the list (province, then district).",
          "Label: the thing, as a noun phrase in sentence case (\"District\"), not an instruction (\"Select district\").",
          "Placeholder: \"Select a\" and the noun (\"Select a district\"), from the translation files. Every question has one; never choose an answer for the person. A setting or filter may start on a sensible value instead.",
          "Order options the way people expect: closest relationship first, months in calendar order, recent years first; long neutral lists such as districts alphabetically.",
          "Options are short text. Put the words that tell options apart first; no icons, descriptions or separators in the list. Group long lists with SelectGroup.",
          "Mark only optional selects: without required the label ends with \"(Optional)\"; a required select shows no mark.",
          "Validate on submit with noValidate on the form; the error says what to choose (\"Select the district you live in\"). Once a select shows an error, clear it as soon as an option is chosen.",
          "Never disable the submit button to signal a missing choice.",
          "A dependent select (district after province) empties when its parent changes; a hint says why it is disabled until then.",
          "There is no read-only Select. For a value that cannot be changed, show it as text, or use a read-only Input with the chosen option's label. Disabled is for a choice that does not apply yet: grey, not focusable, not sent.",
          "Never build a custom dropdown list for a form value: the native list works with every phone, screen reader and keyboard. An actions menu is a DropdownMenu, not a Select.",
          "Size by context, and match the row: md for forms, lg for mobile forms, sm only in pointer-first toolbars; the Button beside it has the same size.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
