import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { Code } from "@/components/docs/Typography";
import { FocusedLook } from "./_examples/focused";
import { SkipToMain } from "./_examples/hero";
import { TranslatedSkipLinks } from "./_examples/translated";

export const metadata: Metadata = { title: "Skip link" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "skip-link", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

const usageCode = `import { SkipLink } from "@/components/ui/skip-link";

/* Only on a page without the App shell: the shell draws the skip link for you. */
export default function StatementPrintPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink href="#main" />
      <header className="border-0 border-b border-solid border-default bg-surface p-16">…</header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}`;

export default function SkipLinkPage() {
  const examples: ComponentExample[] = [
    {
      id: "focused",
      title: "Focused",
      notes: ["Once it has focus the link is a primary Button md, space-16 from the top and start edges, above the page. At rest it is hidden but still the first link in the page."],
      code: source("focused"),
      render: <ExampleWidth id="focused" width="wide"><FocusedLook /></ExampleWidth>,
    },
    {
      id: "translated",
      title: "Kinyarwanda and French",
      notes: ["The words come from the translation files. Keep the whole phrase; never \"Skip\" alone."],
      a11y: "Set lang on the link, or on the page, when its words are in another language.",
      code: source("translated"),
      render: <ExampleWidth id="translated" width="form"><TranslatedSkipLinks /></ExampleWidth>,
    },
  ];
  return (
    <ComponentDocPage
      id="skip-link"
      hero={{ code: source("hero"), render: <ExampleWidth id="hero" width="form"><SkipToMain /></ExampleWidth> }}
      usage={{
        path: "/app/statement/print/page.tsx",
        code: usageCode,
        intro: (
          <>
            The <Code>AppShell</Code> draws the skip link first on every page. Place <Code>SkipLink</Code> yourself only on a page without the shell, first in the page, pointing at its one{" "}
            <Code>main</Code>.
          </>
        ),
        guidance: [
          "One per page, first in the page, pointing at the one main region.",
          "The main region has the id and tabIndex={-1}, so focus moves there and the next Tab continues inside the page.",
          "Words from the translation files; the whole phrase, never \"Skip\" alone.",
          "Never show it at rest or restyle it.",
        ],
      }}
      examples={examples}
    />
  );
}
