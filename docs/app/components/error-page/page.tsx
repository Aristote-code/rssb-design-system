import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { ComponentDocPage, type ComponentExample } from "@/components/docs/ComponentDocPage";
import { ExampleWidth, type ExampleWidthName } from "@/components/docs/ExampleWidth";
import { DeclarationMissing } from "./_examples/declaration-missing";
import { Forbidden } from "./_examples/forbidden";
import { ForbiddenInShell } from "./_examples/in-shell";
import { NotFound } from "./_examples/hero";
import { Maintenance } from "./_examples/maintenance";
import { ServerError } from "./_examples/server-error";
import { Translated } from "./_examples/translated";
import { TranslatedFrench } from "./_examples/translated-fr";

export const metadata: Metadata = { title: "Error pages" };

/* Every example is its own file in _examples: the preview renders it and the Code tab prints that
   same file, with the registry imports written as a product imports them (@/components/ui/...). */
const EXAMPLES = path.join(process.cwd(), "app", "components", "error-page", "_examples");
const source = (file: string) =>
  readFileSync(path.join(EXAMPLES, `${file}.tsx`), "utf8")
    .replace(/@\/registry\/(ui|illustrations)\//g, "@/components/$1/")
    .trimEnd();
const block = (id: string, width: ExampleWidthName, node: React.ReactNode) => (
  <ExampleWidth id={id} width={width}>
    {node}
  </ExampleWidth>
);

const usageCode = "import { Button } from \"@/components/ui/button\";\nimport { ErrorPage } from \"@/components/ui/error-page\";\n\nexport default function NotFoundPage() {\n  return (\n    <main>\n      <ErrorPage\n        kind=\"not-found\"\n        actions={\n          <>\n            <Button variant=\"outline\" leadingIcon=\"arrow-left\">Go back</Button>\n            <Button leadingIcon=\"home\" asChild><a href=\"/\">Go to dashboard</a></Button>\n          </>\n        }\n      />\n    </main>\n  );\n}";

export default function ErrorPagePage() {
  const examples: ComponentExample[] = [
    { id: "forbidden", title: "No access (403)", notes: ["Say who can open the page and how to get access; Request access is the main action."], code: source("forbidden"), render: block("forbidden", "full", <Forbidden />) },
    { id: "server-error", title: "Server error (500)", notes: ["Try again is the main action. Always give the reference from the server's log, and a help line to quote it on."], code: source("server-error"), render: block("server-error", "full", <ServerError />) },
    { id: "maintenance", title: "Maintenance", notes: ["No code. Say until when, what is not affected, and where to check; one action is enough."], code: source("maintenance"), render: block("maintenance", "full", <Maintenance />) },
    { id: "in-shell", title: "Inside the App shell", notes: ["In a signed-in product the shell stays and the error takes the main region. inShell gives the title the product page title's look (feature-bold), as a PageHeader title; heading-3 is for public pages."], code: source("in-shell"), render: block("in-shell", "full", <ForbiddenInShell />) },
    { id: "declaration-missing", section: { id: "rssb-screens", title: "RSSB screens" }, title: "Employer: a replaced declaration", notes: ["A specific title and description beat the default when you know why the page is gone."], code: source("declaration-missing"), render: block("declaration-missing", "full", <DeclarationMissing />) },
    { id: "translated", title: "Kinyarwanda", notes: ["Longer Button labels stack full width below 640, the main action on top."], code: source("translated"), render: block("translated", "full", <Translated />) },
    { id: "translated-fr", title: "French", notes: ["The code, title, description and the reference's label all come from the translation files."], code: source("translated-fr"), render: block("translated-fr", "full", <TranslatedFrench />) },
  ];

  return (
    <ComponentDocPage
      id="error-page"
      hero={{ code: source("hero"), render: block("hero", "full", <NotFound />) }}
      usage={{
        path: "/app/not-found.tsx",
        code: usageCode,
        intro: "Use an error page when a whole page cannot be shown: not found, no access, a server error or planned maintenance. For a part of a page that failed, use an EmptyState with variant error.",
        guidance: ["Say what happened and what to do, in plain words: no jokes, no blame, no technical detail.", "Two actions at most: a safe way back, then the main action.", "Server errors always show a reference to quote to RSSB support.", "Maintenance says until when and what is not affected.", "Send the matching HTTP status (404, 403, 500, 503) with the page."],
      }}
      examples={examples}
    />
  );
}
