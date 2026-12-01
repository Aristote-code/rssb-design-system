import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { CellText, Chip, DocTable } from "@/components/docs/DocTable";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { BasicPhone } from "./_examples/basic";
import { EacPhone } from "./_examples/countries";
import { AbroadPhone } from "./_examples/default-country";
import { LongListPhone } from "./_examples/search";
import { NextOfKinPhone } from "./_examples/country";
import { DisabledPhone } from "./_examples/disabled";
import { EmployerContact } from "./_examples/employer";
import { FilledPhone } from "./_examples/filled";
import { FrenchPhone } from "./_examples/french";
import { MobileNumber } from "./_examples/hero";
import { KinyarwandaPhone } from "./_examples/kinyarwanda";
import { MobileMoneyNumber } from "./_examples/mobile-money";
import { PhoneError } from "./_examples/product-error";
import { ReadOnlyPhone } from "./_examples/read-only";
import { PhoneSizes } from "./_examples/sizes";
import { PhoneValidation } from "./_examples/validation";

export const metadata: Metadata = { title: "Phone input" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "phone-input", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const PARTS: { name: string; kind: string; what: string }[] = [
  {
    "name": "PhoneCountry",
    "kind": "type",
    "what": "code (\"RW\"), name, dial (\"250\"), length ([9, 9]) and groups ([3, 3, 3])."
  },
  {
    "name": "defaultPhoneCountries",
    "kind": "const",
    "what": "Rwanda, Burundi, DR Congo, Kenya, Tanzania, Uganda, South Africa, Belgium, France, Germany, United Kingdom, United States."
  },
  {
    "name": "PhoneInputText",
    "kind": "type",
    "what": "countryCode, countries, errorLength. defaultPhoneInputText is the English."
  }
];

function Parts() {
  return (
    <DocTable
      caption="Other exports of phone-input.tsx"
      columns={[
        { label: "Export", width: "28%" },
        { label: "Kind", width: "14%" },
        { label: "What it is", width: "58%" },
      ]}
      rows={PARTS.map((p) => ({
        key: p.name,
        cells: [<Chip key="n">{p.name}</Chip>, <CellText key="k">{p.kind}</CellText>, <CellText key="w">{p.what}</CellText>],
      }))}
    />
  );
}

const usageCode = "import { PhoneInput } from \"@/components/ui/phone-input\";\n\nexport function ProfilePhone() {\n  return <PhoneInput label=\"Mobile number\" required name=\"phone\" />;\n}";

export default function PhoneInputPage() {
  const examples: ComponentExample[] = [
    {
      id: "basic",
      title: "Basic",
      notes: ["+250 (Rwanda) is chosen at first. The number is grouped as people type, and a leading 0 is dropped: 0788 123 456 becomes 788 123 456."],
      a11y: "The country code button is named \"Country code: Rwanda +250\"; the number field has its own label.",
      code: source("basic"),
      render: (
        <ExampleWidth id="basic" width="field">
          <BasicPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "filled",
      title: "With a number",
      notes: ["value and defaultValue are the whole number in international form, \"+250788123456\"; its calling code picks the country."],
      code: source("filled"),
      render: (
        <ExampleWidth id="filled" width="field">
          <FilledPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "sizes",
      title: "Sizes",
      notes: ["sm 36, md 40 (default) and lg 48, the Button heights."],
      code: source("sizes"),
      render: (
        <ExampleWidth id="sizes" width="field">
          <PhoneSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "country",
      title: "Another country",
      notes: ["The country button shows the flag, the code and a chevron. A pasted international number (+254 712 345 678, or 00254...) picks its country too."],
      code: source("country"),
      render: (
        <ExampleWidth id="country" width="field">
          <NextOfKinPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "default-country",
      title: "Another default country",
      notes: [<>defaultCountry starts the box on another country: a form for members who live abroad.</>],
      code: source("default-country"),
      render: (
        <ExampleWidth id="default-country" width="field">
          <AbroadPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "search",
      title: "A long list, with search",
      notes: ["With more than 10 countries the list opens with a search box at its top: type a name, an ISO code or a calling code; the arrows move, Enter chooses. Each row reads flag, country name, then the code. With 10 or fewer, typed letters jump to a country instead."],
      code: source("search"),
      render: (
        <ExampleWidth id="search" width="field">
          <LongListPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "validation",
      title: "Length checked on blur",
      notes: ["A filled number is checked against the country's length when focus leaves the box; once in error it is checked on every change."],
      code: source("validation"),
      render: (
        <ExampleWidth id="validation" width="field">
          <PhoneValidation />
        </ExampleWidth>
      ),
    },
    {
      id: "error",
      title: "Error",
      notes: ["The product's own error, such as a required number left empty on submit, replaces the field's message."],
      code: source("product-error"),
      render: (
        <ExampleWidth id="error" width="field">
          <PhoneError />
        </ExampleWidth>
      ),
    },
    {
      id: "disabled",
      title: "Disabled",
      notes: ["Faded; the country code and the number cannot be changed. Say why nearby."],
      code: source("disabled"),
      render: (
        <ExampleWidth id="disabled" width="field">
          <DisabledPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "read-only",
      title: "Read-only",
      notes: ["Shown but not editable: the code is plain text, the number has no fill."],
      code: source("read-only"),
      render: (
        <ExampleWidth id="read-only" width="field">
          <ReadOnlyPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "countries",
      title: "Your own list of countries",
      notes: ["countries replaces the list: here Rwanda and five East African neighbours. With 10 or fewer there is no search box; typed letters jump to a country."],
      code: source("countries"),
      render: (
        <ExampleWidth id="countries" width="field">
          <EacPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "employer",
      title: "Employer: contact person",
      section: {"id": "in-screens", "title": "In RSSB screens"},
      notes: ["An employer registers the person RSSB should call about declarations."],
      code: source("employer"),
      render: (
        <ExampleWidth id="employer" width="form">
          <EmployerContact />
        </ExampleWidth>
      ),
    },
    {
      id: "mobile-money",
      title: "Member: mobile money number",
      notes: ["The number that pays a contribution, at lg on a phone. The value goes to the payment provider as +250..."],
      code: source("mobile-money"),
      render: (
        <ExampleWidth id="mobile-money" width="field">
          <MobileMoneyNumber />
        </ExampleWidth>
      ),
    },
    {
      id: "french",
      title: "French",
      notes: ["text translates the button's name, the list's name and the message; country names come with countries."],
      code: source("french"),
      render: (
        <ExampleWidth id="french" width="field">
          <FrenchPhone />
        </ExampleWidth>
      ),
    },
    {
      id: "kinyarwanda",
      title: "Kinyarwanda",
      notes: ["A long label wraps; the box keeps its size."],
      code: source("kinyarwanda"),
      render: (
        <ExampleWidth id="kinyarwanda" width="field">
          <KinyarwandaPhone />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="phone-input"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero" width="field">
            <MobileNumber />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/profile/phone.tsx",
        code: usageCode,
        intro: <>A phone number with its country code: +250 by default, any other from the list. The value is the whole number in international form, <Code>"+250788123456"</Code>.</>,
        guidance: [
          "Use PhoneInput for every phone number; never an Input with a fixed +250 in front (people abroad cannot enter theirs).",
          "Say what the number is for in the hint (\"We send payment updates by SMS\"), never the format: the box groups the digits itself.",
          "Keep the value in international form and send it as is; never strip the code.",
          "Put Rwanda and the countries your users live in first. Pass countries for another list, with names from the translation files.",
          "lg on mobile screens, md elsewhere, sm only in dense desktop toolbars.",
          "Errors say what to do: \"Enter your mobile number\", never \"Invalid phone\"."
        ],
      }}
      examples={examples}
      api={<Parts />}
    />
  );
}
