import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { Chords } from "./_examples/chord";
import { HelpText } from "./_examples/help-text";
import { ShortcutHints } from "./_examples/hero";
import { MenuFooter } from "./_examples/menu-footer";
import { OfficerShortcuts } from "./_examples/officer-shortcuts";
import { PlatformKeys } from "./_examples/platform";
import { KeysMedium } from "./_examples/size-md";
import { KeysSmall } from "./_examples/size-sm";
import { KeySymbols } from "./_examples/symbols";
import { FrenchKeys } from "./_examples/translated";

export const metadata: Metadata = { title: "Kbd" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "kbd", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { Kbd } from "@/components/ui/kbd";

export function CloseHint() {
  return (
    <p className="text-caption-regular text-secondary">
      Press <Kbd>Esc</Kbd> to close
    </p>
  );
}`;

export default function KbdPage() {
  const examples: ComponentExample[] = [
    {
      id: "size-md",
      title: "Medium",
      notes: [
        <>
          The default: 24 tall, the key in <Code>caption-medium</Code> (14/20) text-secondary, 4 across, on a border-default chip with radius-sm and no fill of
          its own. A one-letter chip is square.
        </>,
      ],
      code: source("size-md"),
      render: (
        <ExampleWidth id="size-md">
          <KeysMedium />
        </ExampleWidth>
      ),
    },
    {
      id: "size-sm",
      title: "Small",
      notes: [<>size=&quot;sm&quot;: 20 tall with the key in <Code>label-sm</Code> (12/16), for a dense row such as a menu item or a list of shortcuts.</>],
      code: source("size-sm"),
      render: (
        <ExampleWidth id="size-sm">
          <KeysSmall />
        </ExampleWidth>
      ),
    },
    {
      id: "chord",
      title: "One chip or one per key",
      notes: [
        "A chord the product always writes together can be one chip (⌘K, as in the search field). Otherwise every key is its own chip, 4 apart. Keys pressed one after the other are joined by \"then\".",
      ],
      code: source("chord"),
      render: (
        <ExampleWidth id="chord">
          <Chords />
        </ExampleWidth>
      ),
    },
    {
      id: "symbols",
      title: "Key symbols",
      notes: ["⌘ ⇧ ⌥ ⌃ ↵ ⌫ and the arrows show as symbols. Write letters and named keys as words: Ctrl, Esc, Enter, Tab."],
      a11y: 'A chip whose text is one symbol gives screen readers its word: "Command", "Shift", "Enter", "Up arrow".',
      code: source("symbols"),
      render: (
        <ExampleWidth id="symbols">
          <KeySymbols />
        </ExampleWidth>
      ),
    },
    {
      id: "help-text",
      title: "In a sentence",
      notes: ["Kbd sits in running text at md; the chip keeps to the line height, so the sentence does not jump."],
      code: source("help-text"),
      render: (
        <ExampleWidth id="help-text">
          <HelpText />
        </ExampleWidth>
      ),
    },
    {
      id: "platform",
      title: "Apple and other devices",
      notes: ["Show the key the person has: ⌘ on Apple devices, Ctrl elsewhere. The Top bar search works this out on the client and shows one or the other."],
      code: source("platform"),
      render: (
        <ExampleWidth id="platform">
          <PlatformKeys />
        </ExampleWidth>
      ),
    },
    {
      id: "translated",
      title: "Translated key names",
      notes: [
        <>
          <Code>text</Code> gives the words read for the symbols, from the translation files. Named keys are written as the keyboard prints them in the
          language: French &quot;Échap&quot; for Esc.
        </>,
      ],
      code: source("translated"),
      render: (
        <ExampleWidth id="translated">
          <FrenchKeys />
        </ExampleWidth>
      ),
    },
    {
      id: "menu-footer",
      section: { id: "rssb-screens", title: "RSSB screens" },
      title: "Results list footer",
      notes: ["The footer of a list of results, as the command menu draws it: sm chips and what each key does. It is hidden from screen readers, because the list follows the listbox keyboard pattern on its own."],
      code: source("menu-footer"),
      render: (
        <ExampleWidth id="menu-footer" width="form">
          <MenuFooter />
        </ExampleWidth>
      ),
    },
    {
      id: "officer-shortcuts",
      title: "Claims officer: keyboard shortcuts",
      notes: ["The list of shortcuts a claims officer opens with ?. Each shortcut also has a visible control on the page; the keys only make it faster."],
      code: source("officer-shortcuts"),
      render: (
        <ExampleWidth id="officer-shortcuts" width="form">
          <OfficerShortcuts />
        </ExampleWidth>
      ),
    },
  ];

  return (
    <ComponentDocPage
      id="kbd"
      hero={{
        code: source("hero"),
        render: (
          <ExampleWidth id="hero">
            <ShortcutHints />
          </ExampleWidth>
        ),
      }}
      usage={{
        path: "/app/statements/close-hint.tsx",
        code: usageCode,
        intro: (
          <>
            Use Kbd to name a key in a shortcut hint or in help text. The Top bar search and the command menu already draw their keys with it. A shortcut is
            always a second way to do something that has a visible control.
          </>
        ),
        guidance: [
          "One key per chip, 4 apart; a chord the product always writes together (⌘K) may be one chip.",
          "Write the key as the keyboard prints it: Ctrl, Esc, Enter, Tab, a letter in capitals. Use the symbols for ⌘ ⇧ ⌥ ⌃ ↵ ⌫ and the arrows.",
          "Show ⌘ on Apple devices and Ctrl elsewhere, never both.",
          "Inside a control that sets aria-keyshortcuts, hide the chips (aria-hidden) so the keys are not read twice.",
          "Never a Kbd as a button, a status or a tag.",
        ],
      }}
      examples={examples}
    />
  );
}
