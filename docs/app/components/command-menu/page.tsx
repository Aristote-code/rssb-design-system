import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth } from "@/components/docs/ExampleWidth";
import { PropsTable, type PropRow } from "@/components/docs/PropsTable";
import { Code } from "@/components/docs/Typography";
import { SearchRssb } from "./_examples/hero";
import { SearchMembersServer } from "./_examples/loading";
import { NoResults } from "./_examples/no-results";
import { TranslatedSearch } from "./_examples/translated";

export const metadata: Metadata = { title: "Command menu" };

const EXAMPLES = path.join(process.cwd(), "app", "components", "command-menu", "_examples");
function source(file: string) {
  return readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/ui\//g, "@/components/ui/")
    .trimEnd();
}

type Part = { name: string; description: string; props: { name: string; type: string; default: unknown; required: boolean; description: string }[] };
const spec = JSON.parse(readFileSync(path.join(process.cwd(), "..", "specs", "command-menu.spec.json"), "utf8")) as { parts: Part[] };
const fmt = (v: unknown) => (v === null || v === undefined ? undefined : typeof v === "string" ? `"${v}"` : String(v));
const rowsOf = (p: Part): PropRow[] =>
  p.props.map((x) => ({ prop: x.name, type: x.type.split(" | "), ...(fmt(x.default) ? { default: fmt(x.default) } : {}), required: x.required, description: x.description }));

const usageCode = `import { useState } from "react";
import { useRouter } from "next/navigation";
import { CommandMenu, CommandMenuEmpty, CommandMenuGroup, CommandMenuItem } from "@/components/ui/command-menu";
import { TopBar, TopBarSearchTrigger } from "@/components/ui/top-bar";

const PAGES = [
  { href: "/contributions", label: "Contributions", icon: "money" },
  { href: "/claims", label: "Claims", icon: "receipt-text" },
] as const;

export function AppHeader() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pages = PAGES.filter((p) => p.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <TopBar search={<TopBarSearchTrigger label="Search members, claims and pages" onClick={() => setOpen(true)} />} />
      <CommandMenu
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        label="Search members, claims and pages"
        query={query}
        onQueryChange={setQuery}
      >
        <CommandMenuGroup heading="Pages">
          {pages.map((p) => (
            <CommandMenuItem key={p.href} icon={p.icon} onSelect={() => router.push(p.href)}>
              {p.label}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
        {pages.length === 0 && <CommandMenuEmpty query={query} />}
      </CommandMenu>
    </>
  );
}`;

const field = (id: string, node: ReactNode) => (
  <ExampleWidth id={id} width="field">
    {node}
  </ExampleWidth>
);
const fit = (id: string, node: ReactNode) => (
  <ExampleWidth id={id} width="fit">
    {node}
  </ExampleWidth>
);

export default function CommandMenuPage() {
  const examples: ComponentExample[] = [
    {
      id: "default",
      title: "From the Top bar search",
      notes: [
        "The Top bar's search button opens the menu on a click and with ⌘K / Ctrl K. With the box empty it shows recent searches, then the pages and actions people use most; typing narrows every group, and groups with nothing left are not drawn.",
        "Down and Up move the highlight and wrap; Enter opens the highlighted result and closes the menu; Escape or Close returns focus to the search button. Actions can show their shortcut keys at the end.",
      ],
      a11y: "The box is a combobox; the highlighted result is its aria-activedescendant, so focus never leaves the box. The number of results is announced after each change.",
      code: source("hero"),
      render: field("default", <SearchRssb shortcut={false} />),
    },
    {
      id: "loading",
      title: "Loading results",
      notes: (
        <>
          While results come from the server, set <Code>loading</Code>: a Spinner shows in the search row and Searching is announced. Keep the last results
          until the new ones arrive, so the list does not jump; show <Code>CommandMenuEmpty</Code> only once the answer is in.
        </>
      ),
      code: source("loading"),
      render: fit("loading", <SearchMembersServer />),
    },
    {
      id: "no-results",
      title: "No results",
      notes: "CommandMenuEmpty quotes what was typed and says what to try instead: an EmptyState sm in the list's place. Its description can name what the search never shows.",
      code: source("no-results"),
      render: fit("no-results", <NoResults />),
    },
    {
      id: "translated",
      title: "Translated",
      notes: (
        <>
          Every word the menu prints or announces comes from <Code>text</Code>; set <Code>lang</Code> when it differs from the page, since the dialog is drawn
          outside the page&apos;s tree. Long French labels and descriptions wrap.
        </>
      ),
      code: source("translated"),
      render: fit("translated", <TranslatedSearch />),
    },
  ];

  return (
    <ComponentDocPage
      id="command-menu"
      hero={{ code: source("hero"), render: field("hero", <SearchRssb />) }}
      usage={{
        path: "/app/components/app-header.tsx",
        code: usageCode,
        intro:
          "Use the command menu for the product-wide search and quick actions behind the Top bar's search button: jump to a page, open a member or a claim by name or number, start a common task. Search inside a page, such as a table's rows, stays a SearchField; choosing a value in a form is a Select.",
        guidance: [
          <>
            Open it from <Code>TopBarSearchTrigger</Code> (click and ⌘K / Ctrl K); it is controlled with <Code>open</Code> and <Code>onOpenChange</Code>. Clear
            the query when it closes.
          </>,
          <>
            The product filters: read the text from <Code>onQueryChange</Code> and render the matching <Code>CommandMenuGroup</Code> and{" "}
            <Code>CommandMenuItem</Code> elements. Groups in this order: Recent searches (box empty), Pages, Members, Claims, Actions.
          </>,
          "A result's label is what people search for (a name, a claim number); the description tells similar results apart (member ID, status). One icon per kind of result.",
          <>
            Nothing found: <Code>CommandMenuEmpty</Code>. Results from the server: <Code>loading</Code>.
          </>,
        ],
      }}
      examples={examples}
      api={
        <div className="flex flex-col gap-24">
          {spec.parts.map((p) => (
            <div key={p.name} className="flex flex-col gap-8">
              <p className="prose-p">
                <Code>{p.name}</Code>: {p.description}
              </p>
              {p.props.length > 0 && <PropsTable rows={rowsOf(p)} caption={`${p.name} props`} />}
            </div>
          ))}
        </div>
      }
    />
  );
}
