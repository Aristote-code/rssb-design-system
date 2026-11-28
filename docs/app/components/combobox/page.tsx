import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, loadSpec, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { PensionBank } from "./_examples/bank";
import { SectorBeforeDistrict } from "./_examples/disabled";
import { DistrictThenSector } from "./_examples/district-sector";
import { EmployerLookup } from "./_examples/employer";
import { Sector } from "./_examples/hero";
import { DistrictsCovered } from "./_examples/multiple";
import { SectorsServed } from "./_examples/multiple-many";
import { SectorOpenList } from "./_examples/open-list";
import { SecondBank } from "./_examples/optional";
import { SectorSizes } from "./_examples/sizes";
import { BankInFrench } from "./_examples/translated";
import { SectorAnyDistrict } from "./_examples/typing";
import { PaymentDetails } from "./_examples/validation";
import { SectorError } from "./_examples/with-error";
import { StatesGrid } from "./states-grid";
import "../select/states.css";

export const metadata: Metadata = { title: "Combobox" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "combobox", "_examples");
function source(...files: string[]) {
  return files
    .map((file) => {
      const name = file.includes(".") ? file : `${file}.tsx`;
      const code = readFileSync(path.join(EXAMPLES, name), "utf8").replace(/@\/registry\/ui\//g, "@/components/ui/").trimEnd();
      return files.length > 1 ? `// ${name}\n${code}` : code;
    })
    .join("\n\n");
}

const usageCode = `import { Combobox } from "@/components/ui/combobox";

const SECTORS = [
  { value: "gasabo/kacyiru", label: "Kacyiru" },
  { value: "gasabo/kimironko", label: "Kimironko" },
  { value: "gasabo/remera", label: "Remera" },
  /* … every sector of the district */
];

export function HomeSector({ error }: { error?: string }) {
  return (
    <Combobox
      label="Sector"
      hint="The sector in Gasabo where you live"
      required
      placeholder="Search sectors"
      name="sector"
      options={SECTORS}
      error={error}
    />
  );
}`;

const statesCode = `<Combobox label="Sector" required placeholder="Search sectors" options={sectors} />
<Combobox label="Sector" required placeholder="Search sectors" options={sectors} defaultValue="Huye/Tumba" />
<Combobox label="Sector" required placeholder="Search sectors" options={sectors} error="Select the sector you live in" />
<Combobox label="Sector" required placeholder="Search sectors" options={sectors} defaultValue="Huye/Tumba" disabled />`;

/* Which control for which list. */
const CHOICE: { options: string; use: string; why: string }[] = [
  { options: "2 to 7 options people compare", use: "RadioGroup", why: "Every choice shows at once." },
  { options: "8 to about 30 known options", use: "Select", why: "Months, banks, relationships: people scan the list and know the answer." },
  { options: "Hundreds of options, or a list on a server", use: "Combobox", why: "Sectors, health facilities, employers, members: people type a few letters to find theirs." },
  { options: "Several values from a long list", use: "ComboboxMultiple", why: "Districts an officer covers, sectors a facility serves: each choice becomes a Tag in the box." },
  { options: "Several values from a short list", use: "Checkbox group", why: "Up to about 7 options, all visible." },
  { options: "Free values, not from a list", use: "TagInput", why: "Email addresses or phone numbers to notify." },
];

const PARTS: { name: string; what: string }[] = [
  {
    name: "ComboboxMultiple",
    what: "Several values: the same props as Combobox, with value and defaultValue as string arrays and onValueChange(values). Each chosen option is a removable sm Tag in the box; the list stays open while people choose; Backspace in the empty box moves focus to the last Tag's remove button.",
  },
  {
    name: "ComboboxOption",
    what: "The type of one option: value (unique, sent with the form), label (shown and searched), description (a second line that tells similar options apart, searched too), group (a heading the option is listed under), disabled.",
  },
  {
    name: "defaultComboboxText",
    what: "The English words: loading, noResults(query), results(count), selected, remove(label), added(label), removed(label). Pass the translations in text.",
  },
];

function Parts() {
  return (
    <>
      <DocTable
        caption="Other parts of combobox.tsx"
        columns={[
          { label: "Part", width: "24%" },
          { label: "What it does", width: "76%" },
        ]}
        rows={PARTS.map((p) => ({ key: p.name, cells: [<Chip key="n">{p.name}</Chip>, <CellText key="w">{p.what}</CellText>] }))}
      />
      <div className="mt-24">
        <DocTable
          caption="Choosing between Combobox and the other controls"
          columns={[
            { label: "Options", width: "30%" },
            { label: "Use", width: "24%" },
            { label: "Why", width: "46%" },
          ]}
          rows={CHOICE.map((c) => ({ key: c.options, cells: [<CellText key="o">{c.options}</CellText>, <Chip key="u">{c.use}</Chip>, <CellText key="w">{c.why}</CellText>] }))}
        />
      </div>
    </>
  );
}

export default function ComboboxPage() {
  const spec = loadSpec("combobox");
  const examples: ComponentExample[] = [
    {
      id: "typing",
      title: "Type to narrow the list",
      notes: [
        "Typing opens the list under the box and keeps only the options whose label or second line holds the text, ignoring case and accents. The first match is highlighted, so Enter takes it.",
        "Here every sector of the sample districts is one list of 183, each with its district as the second line, so two sectors with one name (Remera in Gasabo and in Musanze) are told apart.",
      ],
      a11y: "The box is a combobox that controls the listbox; the highlighted option is its active descendant, so focus stays in the box. The number of results is announced after each change.",
      code: source("typing", "places.ts"),
      render: <ExampleWidth id="typing" width="field"><SectorAnyDistrict /></ExampleWidth>,
    },
    {
      id: "open-list",
      title: "Open list",
      notes: [
        "A press on the box, or Down, opens the whole list with the chosen option highlighted and ticked. It is the Select's panel: 4 below the box, as wide as it, bg-raised with a border-default edge, shadow-float and radius-md, rows 40 tall (48 on a touch screen), scrolling after menu-max-height.",
      ],
      a11y: "Down and Up move and wrap, skipping disabled options; Enter chooses; Escape closes and puts the chosen label back.",
      code: source("open-list", "places.ts"),
      render: <ExampleWidth id="open-list" width="field"><SectorOpenList /></ExampleWidth>,
    },
    {
      id: "required",
      title: "Required",
      notes: ["required sets aria-required and shows no mark. A combobox only accepts an option from the list: text that matches nothing goes back to the chosen label when focus leaves, and an emptied box clears the value."],
      code: source("hero", "places.ts"),
      render: <ExampleWidth id="required" width="field"><Sector /></ExampleWidth>,
    },
    {
      id: "optional",
      title: "Optional",
      notes: ['Leave required off and "(Optional)" follows the label. Nothing is sent while the box is empty.'],
      code: source("optional", "banks.ts"),
      render: <ExampleWidth id="optional" width="field"><SecondBank /></ExampleWidth>,
    },
    {
      id: "with-error",
      title: "With an error",
      notes: ['The error sits under the box in place of the hint, with the status-error icon and a red edge. It says what to choose: "Select the sector you live in".'],
      a11y: "The input gets aria-invalid, and aria-describedby names the error.",
      code: source("with-error", "places.ts"),
      render: <ExampleWidth id="with-error" width="field"><SectorError /></ExampleWidth>,
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: ["Only while the question does not apply yet, with the reason in the hint: here the sector waits for a district. The box turns bg-subtle, cannot be focused and sends nothing."],
      code: source("disabled"),
      render: <ExampleWidth id="disabled" width="field"><SectorBeforeDistrict /></ExampleWidth>,
    },
    {
      id: "focus",
      title: "Focus",
      notes: ["A focused combobox has a border-primary edge and the focus ring, and keeps them while its list is open. Drawn statically here."],
      code: source("hero", "places.ts"),
      render: <ExampleWidth id="focus" width="field" forceField="focus"><Sector /></ExampleWidth>,
    },
    {
      id: "states",
      title: "All states",
      notes: spec.states.map((s) => (
        <>
          <strong>{s.name}</strong>: {s.trigger} {s.behaviour}
        </>
      )),
      code: statesCode,
      render: <ExampleWidth id="states" width="wide"><StatesGrid /></ExampleWidth>,
    },

    /* ---- RSSB lookups ---- */
    {
      id: "district-sector",
      title: "District, then sector",
      notes: [
        "Two dependent comboboxes in one Fieldset. Choose a district and the sector list fills with that district's sectors; change the district and the sector empties, since the old one is not in the new list. Until then the sector is disabled and the legend's hint says why.",
        "Each district shows its province as the second line, so typing \"southern\" lists the districts of the Southern Province.",
      ],
      a11y: "The sector stays in place, so nothing moves under the person's focus; once enabled, Tab reaches it after the district.",
      code: source("district-sector", "places.ts"),
      render: <ExampleWidth id="district-sector" width="wide"><DistrictThenSector /></ExampleWidth>,
    },
    {
      id: "bank",
      title: "Bank, in groups",
      notes: [
        "Options with a group are listed under its heading, in caption-bold text-muted (the Select's group heading); a filtered list keeps the headings of the groups it still holds. A leading icon says what the box holds; it is decorative.",
      ],
      code: source("bank", "banks.ts"),
      render: <ExampleWidth id="bank" width="field"><PensionBank /></ExampleWidth>,
    },
    {
      id: "employer",
      title: "Employer, from the server",
      notes: [
        "A list on a server: filter={false}, onQueryChange fetches, the results come back as options and loading shows \"Searching\" with a Spinner in the list while they come. Only the answer to the latest text is kept.",
        "Before 2 letters (or 3 digits of a TIN) nothing is fetched and emptyMessage says what to type. The second line shows the TIN and the RSSB employer number, which tell two similar names apart. Try \"ubumwe\" or \"102\".",
      ],
      a11y: "While loading the input has aria-busy and \"Searching\" is announced; then the number of results.",
      code: source("employer", "employers.ts"),
      render: <ExampleWidth id="employer" width="field"><EmployerLookup /></ExampleWidth>,
    },

    /* ---- Several values ---- */
    {
      id: "multiple",
      title: "Several values, as Tags",
      notes: [
        "ComboboxMultiple puts each chosen option in the box as a removable sm Tag, before the text, and the box grows a row at a time. The list stays open while people choose: Enter or a press adds the highlighted option, or removes it when it is already ticked.",
      ],
      a11y: "The listbox is aria-multiselectable; each Tag's remove button is named \"Remove Gasabo\". Backspace in the empty box moves focus to the last Tag's remove button, where Backspace or Delete removes it; additions and removals are announced.",
      code: source("multiple", "places.ts"),
      render: <ExampleWidth id="multiple" width="field"><DistrictsCovered /></ExampleWidth>,
    },
    {
      id: "multiple-many",
      title: "Many values",
      notes: ["Six sectors take three rows in a 320 box: the Tags wrap, never truncate, and the text input keeps at least a third of the last row."],
      code: source("multiple-many", "places.ts"),
      render: <ExampleWidth id="multiple-many" width="field"><SectorsServed /></ExampleWidth>,
    },

    /* ---- Sizes and words ---- */
    {
      id: "sizes",
      title: "Sizes",
      notes: ["sm 36, md 40 (the default) and lg 48, the Button heights, with the Select's option text at each size. sm only in pointer-first desktop toolbars; lg for mobile forms."],
      code: source("sizes", "places.ts"),
      render: <ExampleWidth id="sizes" width="field"><SectorSizes /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Translated",
      notes: [
        "Label, hint, placeholder and options come from the translation files; the words the combobox shows and announces come from text, and \"(Optional)\" from FieldTextProvider. The list is drawn outside the page's tree, so it takes the lang of the field around it.",
      ],
      code: source("translated", "banks.ts", "places.ts"),
      render: <ExampleWidth id="translated" width="form"><BankInFrench /></ExampleWidth>,
    },
    {
      id: "validation",
      title: "Checked on submit",
      notes: ["Press Save with nothing chosen: both errors appear and focus moves to the first combobox in error. Choose an option and its error clears at once."],
      a11y: "Errors are read with their combobox when focus lands on it; the status line beside the button announces the save.",
      code: source("validation", "banks.ts", "places.ts"),
      render: <ExampleWidth id="validation" width="form"><PaymentDetails /></ExampleWidth>,
    },
  ];

  return (
    <ComponentDocPage
      id="combobox"
      hero={{ code: source("hero", "places.ts"), render: <ExampleWidth id="hero" width="field"><Sector /></ExampleWidth> }}
      usage={{
        path: "/app/profile/home-sector.tsx",
        code: usageCode,
        intro: (
          <>
            Combobox is the RSSB field box with a text input that narrows a list, positioned with <Code>@radix-ui/react-popover</Code>: install it, and copy{" "}
            <a href="/components/field">field.tsx</a>, <a href="/components/select">select.tsx</a>, <a href="/components/tag">tag.tsx</a> and spinner.tsx beside combobox.tsx (with
            icon.tsx and icon-data.ts). Give it a label, a placeholder that says &quot;Search&quot; and what, and the options as data.
          </>
        ),
        guidance: [
          "Use a Combobox when the list is too long to scan (sectors, health facilities, employers, members) or lives on a server. A list people scan and know is a Select; 2 to 7 options are radios.",
          "Label: the thing, as a noun phrase (\"Sector\"). Placeholder: \"Search\" and what (\"Search sectors\", \"Search employers\").",
          "Give options a second line (description) when two can look alike: the district of a sector, the TIN of an employer, the member ID of a person. It is searched too.",
          "Narrow long lists with a first question (district, then sector). A dependent combobox empties when its parent changes and stays disabled, with a hint, until then.",
          "Server search: filter={false}, fetch in onQueryChange, keep only the answer to the latest text, show loading, and say in emptyMessage how many letters start a search.",
          "Several values from a long list: ComboboxMultiple. From a short list, a checkbox group; free values that are not in a list, a TagInput.",
          "Mark only optional fields: without required the label ends with \"(Optional)\". Check on submit and say what to choose (\"Select the sector you live in\").",
          "Never build another searchable list: Combobox already has the combobox and listbox roles, the keyboard and the form value.",
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
