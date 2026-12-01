import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FlagFallback } from "./_examples/fallback";
import { CountryLines } from "./_examples/hero";
import { PaleFlags } from "./_examples/pale";
import { FlagInPhoneInput } from "./_examples/phone";
import { FlagSizes } from "./_examples/sizes";
import { CountryInRecord } from "./_examples/table";

export const metadata: Metadata = { title: "Flag" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "flag", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Flag } from "@/components/ui/flag";

export function Residence() {
  return (
    <span className="inline-flex items-center gap-8">
      <Flag code="BE" />
      Belgium
    </span>
  );
}`;

export default function FlagPage() {
  const examples: ComponentExample[] = [
    {
      id: "sizes",
      title: "Sizes",
      notes: [<>20 beside body text and in controls (the default); 16 beside caption text. 8 between the flag and the words.</>],
      code: source("sizes"),
      render: (
        <ExampleWidth id="sizes">
          <FlagSizes />
        </ExampleWidth>
      ),
    },
    {
      id: "pale",
      title: "Pale flags",
      notes: [<>A hairline ring inside the edge (<Code>border-flag-ring</Code>) keeps a flag with white in it round on a white surface, and on a dark one.</>],
      code: source("pale"),
      render: (
        <ExampleWidth id="pale">
          <PaleFlags />
        </ExampleWidth>
      ),
    },
    {
      id: "fallback",
      title: "A country with no drawing",
      notes: ["Only the countries the product needs are in the set. Any other shows its two letters in the same round space, never an empty hole."],
      code: source("fallback"),
      render: (
        <ExampleWidth id="fallback">
          <FlagFallback />
        </ExampleWidth>
      ),
    },
    {
      id: "phone-input",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "In the Phone input",
      notes: ["The country button: the flag, the calling code and the chevron. The list reads flag, country name, code."],
      code: source("phone"),
      render: (
        <ExampleWidth id="phone-input" width="form">
          <FlagInPhoneInput />
        </ExampleWidth>
      ),
    },
    {
      id: "record",
      title: "A country in a record",
      notes: ["Country of residence and nationality on a member's record, at 16 beside caption text."],
      code: source("table"),
      render: (
        <ExampleWidth id="record" width="fit">
          <CountryInRecord />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="flag"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <CountryLines />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/profile/residence.tsx",
        code: usageCode,
        intro: <>Use Flag where a country is chosen or shown, always beside the country&apos;s name or calling code.</>,
        guidance: [
          "The country is always written beside the flag or named by the control: the flag is decorative.",
          "Never for a language: a language is not a country.",
          "Never an emoji flag: Windows shows them as two letters.",
          <>
            A country the product needs goes in <Code>docs/scripts/flag-list.json</Code>, then <Code>npm run flags</Code>.
          </>,
        ],
      }}
      examples={examples}
    />
  );
}
