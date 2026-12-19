import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@/components/docs/Callout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocPage } from "@/components/docs/DocPage";
import { DocTable } from "@/components/docs/DocTable";
import type { TocItem } from "@/components/docs/OnThisPage";
import { SourceBlock } from "@/components/docs/SourceBlock";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { SITE } from "@/lib/nav";

export const metadata: Metadata = { title: "Installation" };

/*
 * Every command on this page was run in a scratch product (Next.js 15, React 19, Tailwind CSS 3.4)
 * with the repository beside it, and seen to work. npm run check:docs keeps the rssb commands and
 * the MCP tool names here equal to the CLI (checker/bin/rssb.mjs) and the server (checker/src/mcp.mjs).
 */

const INSTALL_CHECKER = `# in the product folder, with the rb-design-system repository beside it
npm install --save-dev ../rb-design-system/checker
npx rssb init`;

const INIT_OUTPUT = `created        app/tokens.css
created        rssb-preset.cjs
created        rssb-preset.d.cts
created        lib/cn.ts
created        AGENTS.md`;

const GLOBALS = `@import "./tokens.css";

@tailwind base;
@tailwind components;
@tailwind utilities;`;

const TAILWIND = `import rssb from "./rssb-preset.cjs";

export default { presets: [rssb], content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"] };`;

const TSCONFIG = `{
  "compilerOptions": {
    "paths": { "@/*": ["./*"] }
  }
}`;

const FONT = `import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-dm-sans" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}`;

const BY_HAND = `# in the product folder, with the rb-design-system repository beside it
cp ../rb-design-system/docs/app/tokens.css app/tokens.css
cp ../rb-design-system/docs/registry/tailwind/rssb-preset.cjs ../rb-design-system/docs/registry/tailwind/rssb-preset.d.cts .
mkdir -p lib && cp ../rb-design-system/docs/lib/cn.ts lib/cn.ts
{ echo "<!-- rssb:start -->"; cat ../rb-design-system/checker/skill/AGENTS-block.md; echo "<!-- rssb:end -->"; } >> AGENTS.md`;

const ADD = `npx rssb add button
npm install @radix-ui/react-slot`;

const ADD_OUTPUT = `created        components/ui/button.tsx
created        components/ui/icon.tsx
created        components/ui/icon-data.ts

Install: npm install @radix-ui/react-slot`;

const ADD_BY_HAND = `mkdir -p components/ui
cp ../rb-design-system/docs/registry/ui/button.tsx ../rb-design-system/docs/registry/ui/icon.tsx ../rb-design-system/docs/registry/ui/icon-data.ts components/ui/
npm install @radix-ui/react-slot`;

const USE = `import { Button } from "@/components/ui/button";

<Button leadingIcon="add">Submit claim</Button>`;

const ICON = `npx rssb add icon`;

const ICON_USE = `import { Icon } from "@/components/ui/icon";

<Icon name="document-text" size={20} className="text-icon-default" />`;

const CLAUDE_CODE = `claude mcp add --scope project rssb -- npx rssb mcp`;

const MCP_JSON = `{
  "mcpServers": {
    "rssb": {
      "type": "stdio",
      "command": "npx",
      "args": ["rssb", "mcp"],
      "env": {}
    }
  }
}`;

const DESKTOP = `{
  "mcpServers": {
    "rssb": {
      "command": "node",
      "args": ["/path/to/rb-design-system/checker/bin/rssb.mjs", "mcp"]
    }
  }
}`;

const CURSOR = `{
  "mcpServers": {
    "rssb": {
      "command": "node",
      "args": ["/path/to/rb-design-system/checker/bin/rssb.mjs", "mcp"]
    }
  }
}`;

const VSCODE = `{
  "servers": {
    "rssb": {
      "type": "stdio",
      "command": "npx",
      "args": ["rssb", "mcp"]
    }
  }
}`;

const CODEX = `[mcp_servers.rssb]
command = "node"
args = ["/path/to/rb-design-system/checker/bin/rssb.mjs", "mcp"]`;

const GENERIC = `command:    node
arguments:  /path/to/rb-design-system/checker/bin/rssb.mjs mcp
transport:  stdio`;

const SKILL = `mkdir -p .claude/skills/rssb
cp ../rb-design-system/checker/skill/SKILL.md .claude/skills/rssb/SKILL.md`;

const VERIFY = `claude mcp list
npx rssb layout "a page to list claims"`;

const VERIFY_OUTPUT = `rssb: npx rssb mcp - ✔ Connected

Request:     a page to list claims
Intent:      "health facility claims list" (confidence 1)
Layout:      L2 List or queue
Pattern:     List page (specs/list-page.md)
Components:  TableToolbar, SearchField, FilterMenu, Table, Badge, Pagination, EmptyState`;

const CHECK = `npx rssb check app                         # the lint rules on your screens
npx rssb check app/page.tsx --render       # also render the screen and measure it in a browser
npx rssb fix app                           # apply the safe mechanical fixes, in place
npx rssb layout "a page to list claims"    # the layout, pattern and components for a request`;

const RENDER_SETUP = `# once, in the repository beside the product
cd ../rb-design-system/docs
npm ci
npx playwright install chromium`;

const RENDER_CHECK = `npx rssb check app/claims/page.tsx --render   # render it, measure it, run axe
npx rssb check http://localhost:3000/claims    # a running screen`;

const AXE_INSTALL = `npm install --save-dev @playwright/test @axe-core/playwright
npx playwright install chromium`;

const AXE_TEST = `import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const WCAG_22_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const colorScheme of ["light", "dark"] as const) {
  test(\`claims page meets WCAG 2.2 AA (\${colorScheme})\`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/claims");
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
    expect(violations).toEqual([]);
  });
}`;

const VERSION_HEADER = `// RSSB design system ${SITE.version} · docs/registry/ui/button.tsx · copied by rssb add`;

const STATUS = `npx rssb version    # the version of the repository beside the product
npx rssb status     # every copied file, its version, and the ones that are older`;

const STATUS_OUTPUT = `RSSB design system ${SITE.version} (this repository)

up to date   ${SITE.version}   app/tokens.css                       docs/app/tokens.css
up to date   ${SITE.version}   components/ui/button.tsx             docs/registry/ui/button.tsx
up to date   ${SITE.version}   components/ui/icon-data.ts           docs/registry/ui/icon-data.ts
up to date   ${SITE.version}   components/ui/icon.tsx               docs/registry/ui/icon.tsx
up to date   ${SITE.version}   lib/cn.ts                            docs/lib/cn.ts
up to date   ${SITE.version}   rssb-preset.cjs                      docs/registry/tailwind/rssb-preset.cjs
up to date   ${SITE.version}   rssb-preset.d.cts                    docs/registry/tailwind/rssb-preset.d.cts

7 copied file(s): 7 up to date.`;

const UPDATE = `npx rssb init --force
npx rssb add button badge card --force`;

const toc: TocItem[] = [
  { id: "before-you-start", title: "Before you start", level: 2 },
  { id: "set-up-a-product", title: "Set up a product", level: 2 },
  { id: "with-the-cli", title: "With the CLI", level: 3 },
  { id: "by-hand", title: "By hand", level: 3 },
  { id: "add-a-component", title: "Add a component", level: 2 },
  { id: "icons", title: "Icons", level: 2 },
  { id: "ai-tools", title: "Set up your AI tools", level: 2 },
  { id: "mcp-server", title: "The MCP server", level: 3 },
  { id: "skill", title: "The skill", level: 3 },
  { id: "agents-md", title: "Editors without skills", level: 3 },
  { id: "check-it-worked", title: "Check it worked", level: 3 },
  { id: "check-your-work", title: "Check your work", level: 2 },
  { id: "testing", title: "Testing", level: 2 },
  { id: "keep-up-to-date", title: "Keep up to date", level: 2 },
  { id: "for-designers", title: "For designers", level: 2 },
];

export default function InstallationPage() {
  return (
    <DocPage href="/installation" toc={toc}>
      <PageHeader
        title="Installation"
        lead="How to set up an RSSB product, add components and connect your AI tools, in the order you do it. The design system is not an npm package: you copy its files into the product from the RSSB repository, by command or by hand."
      />

      <H2 id="before-you-start">Before you start</H2>
      <DocTable
        caption="What a product needs"
        columns={[{ label: "Need", width: "28%" }, { label: "Why" }]}
        rows={[
          { key: "repo", cells: ["The RSSB design system repository (rb-design-system), beside the product", "Everything comes from it: the tokens, the Tailwind preset, the components and the checker. It is not on the public npm registry, so there is nothing to npm install from a registry; ask the design system team for access to the repository."] },
          { key: "node", cells: ["Node.js 22 or later", <>The checker (<Code>rssb</Code>) needs it (<Code>engines</Code> in <Code>checker/package.json</Code>).</>] },
          { key: "react", cells: ["React 19", "The components are React components, built and tested with React 19. They need no framework of their own: Next.js is not required, though the examples here use it."] },
          { key: "tailwind", cells: ["Tailwind CSS 3.4", "The components are styled with the RSSB Tailwind preset, which replaces Tailwind's own scales."] },
          { key: "ts", cells: ["A build that compiles TypeScript", "The components are TypeScript (tsx) files. Your own code can be JavaScript; the build only has to compile the copied components, as Next.js does."] },
        ]}
      />

      <H2 id="set-up-a-product">Set up a product</H2>
      <P>Once per product: load the tokens, use the preset, and add the class helper and the agents&apos; instructions. The CLI and the hand route end with the same files.</P>

      <H3 id="with-the-cli">With the CLI</H3>
      <ol className="steps">
        <li>
          <h4 className="step-title">Install the checker from the repository and run init:</h4>
          <div className="mt-16"><CodeBlock code={INSTALL_CHECKER} lang="bash" lineNumbers={false} label="Install the checker and set up the product" /></div>
          <P>
            <Code>rssb init</Code> copies four files and writes one block (in <Code>src/</Code> when the product has one; an existing file that differs is kept unless you add <Code>--force</Code>):
          </P>
          <DocTable
            caption="What rssb init writes"
            columns={[{ label: "File", width: "34%" }, { label: "What it is" }]}
            rows={[
              { key: "tokens", cells: [<Code key="c">app/tokens.css</Code>, "Every token as a CSS variable, light and dark."] },
              { key: "preset", cells: [<Code key="c">rssb-preset.cjs</Code>, "The Tailwind preset: one class per token."] },
              { key: "dts", cells: [<Code key="c">rssb-preset.d.cts</Code>, "Its types, for a TypeScript Tailwind config."] },
              { key: "cn", cells: [<Code key="c">lib/cn.ts</Code>, "The class-joining helper every component imports."] },
              { key: "agents", cells: [<Code key="c">AGENTS.md</Code>, "The RSSB block for coding agents, between rssb:start and rssb:end (added to the file if it exists)."] },
            ]}
          />
          <div className="mt-16"><CodeBlock code={INIT_OUTPUT} lang="bash" lineNumbers={false} label="What rssb init prints" /></div>
        </li>
        <li>
          <h4 className="step-title">Load the tokens once, before Tailwind, at the top of the global CSS:</h4>
          <SourceBlock path="app/globals.css" code={GLOBALS} lang="css" />
        </li>
        <li>
          <h4 className="step-title">Use the preset as the only one:</h4>
          <SourceBlock path="tailwind.config.ts" code={TAILWIND} />
        </li>
        <li>
          <h4 className="step-title">Map @/ to the project folder, so @/components/ui and @/lib/cn resolve:</h4>
          <SourceBlock path="tsconfig.json" code={TSCONFIG} />
        </li>
        <li>
          <h4 className="step-title">Load DM Sans (400, 500 and 700) into --font-dm-sans. Without it the system font is used:</h4>
          <SourceBlock path="app/layout.tsx" code={FONT} />
        </li>
      </ol>

      <H3 id="by-hand">By hand</H3>
      <P>For a team that does not install the checker. These commands copy the same files <Code>rssb init</Code> copies; then do steps 2 to 5 above.</P>
      <div className="mt-16"><CodeBlock code={BY_HAND} lang="bash" lineNumbers={false} label="Set up a product by hand" /></div>

      <H2 id="add-a-component">Add a component</H2>
      <P>
        Components are copied into the product as source, not imported from a package. The product owns the code, people and agents can read it, and the checker can tell that it is unchanged:
        never edit a copied component (<a href="/AGENTS.md" className="prose-a">AGENTS.md</a>, &quot;How to build with it&quot;). To change one, ask the design system team.
      </P>
      <div className="mt-16"><CodeBlock code={ADD} lang="bash" lineNumbers={false} label="Add a component" /></div>
      <P>
        <Code>rssb add</Code> copies the component&apos;s file and every registry file it imports into <Code>components/ui</Code>, and prints the npm packages it needs. The id is the file name in{" "}
        <Code>docs/registry/ui</Code> (<Code>button</Code>, <Code>date-picker</Code>); several ids can follow one another.
      </P>
      <div className="mt-16"><CodeBlock code={ADD_OUTPUT} lang="bash" lineNumbers={false} label="What rssb add prints" /></div>
      <P>
        By hand, copy the same files. Each component page lists them under Installation, with the packages to install, as on{" "}
        <Link href="/components/button#installation" className="prose-a">
          Button
        </Link>
        :
      </P>
      <div className="mt-16"><CodeBlock code={ADD_BY_HAND} lang="bash" lineNumbers={false} label="Add a component by hand" /></div>
      <P>Then import it from the product:</P>
      <div className="mt-16"><CodeBlock code={USE} lang="tsx" lineNumbers={false} label="Use a component" /></div>
      <P>
        Its own words (Close, Previous, Next) are English until you pass your translations in its <Code>text</Code> prop:{" "}
        <Link href="/localisation" className="prose-a">
          Localisation
        </Link>
        .
      </P>

      <H2 id="icons">Icons</H2>
      <P>
        Every icon is the RSSB Icon component: <Code>icon.tsx</Code> and its drawings, <Code>icon-data.ts</Code>. Components that draw icons bring both with them; to use icons on their own:
      </P>
      <div className="mt-16"><CodeBlock code={ICON} lang="bash" lineNumbers={false} label="Add the Icon component" /></div>
      <div className="mt-16"><CodeBlock code={ICON_USE} lang="tsx" lineNumbers={false} label="Use an icon" /></div>
      <P>
        The icons are Iconsax free icons, licensed for use inside RSSB products only: never export them as files or hand them out as a set. The licence is <Code>ICONS-LICENSE.md</Code> in the repository; the
        names and the rules are on{" "}
        <Link href="/foundations/icons" className="prose-a">
          Icons
        </Link>
        .
      </P>

      <H2 id="ai-tools">Set up your AI tools</H2>
      <P>Three parts, each optional: the MCP server gives an agent the system&apos;s lookups and checks, the skill tells it how to use them, and the AGENTS.md block does the same for editors without skills.</P>

      <H3 id="mcp-server">The MCP server</H3>
      <P>
        <Code>rssb mcp</Code> is an MCP server on stdio. Its resources are DESIGN.md, AGENTS.md and every file in specs/; its tools:
      </P>
      <DocTable
        caption="MCP tools"
        columns={[{ label: "Tool", width: "30%" }, { label: "What it gives the agent" }]}
        rows={[
          { key: "find-layout", cells: [<Code key="c">rssb_find_layout</Code>, "The layout, pattern and components for a request, and the pattern's Don'ts."] },
          { key: "get-component", cells: [<Code key="c">rssb_get_component</Code>, "A component's spec, rules, examples and source."] },
          { key: "get-pattern", cells: [<Code key="c">rssb_get_pattern</Code>, "A pattern's page and Don'ts; without an id, every pattern, layout and global rule."] },
          { key: "get-tokens", cells: [<Code key="c">rssb_get_tokens</Code>, "Tokens with their usage notes."] },
          { key: "check-code", cells: [<Code key="c">rssb_check_code</Code>, "Lint findings and a score for code or files."] },
          { key: "check-url", cells: [<Code key="c">rssb_check_url</Code>, "Render findings for a running screen."] },
          { key: "fix", cells: [<Code key="c">rssb_fix</Code>, "The safe mechanical fixes, on code or files."] },
        ]}
      />
      <P>
        Add it to each tool your team uses. Where the tool starts the server in the product folder, the configuration runs <Code>npx rssb mcp</Code> from the checker you installed. Elsewhere it runs the
        checker from the repository: replace <Code>/path/to/rb-design-system</Code> with the full path of the repository on your computer.
      </P>
      <Callout tone="warning" title="Another package has the same name">
        An unrelated public npm package is also called rssb. Inside a product with the checker installed, <Code>npx rssb</Code> runs the checker; anywhere else npx offers to download the other package.
        Say no, and use the full path to <Code>checker/bin/rssb.mjs</Code> instead.
      </Callout>

      <h4 className="mb-8 mt-24 text-sm font-semibold tracking-label text-text-strong">Claude Code</h4>
      <P>From the product folder. This writes the shared <Code>.mcp.json</Code> below; the first time you start <Code>claude</Code> there, approve the rssb server.</P>
      <div className="mt-16"><CodeBlock code={CLAUDE_CODE} lang="bash" lineNumbers={false} label="Add the MCP server to Claude Code" /></div>
      <SourceBlock path=".mcp.json" code={MCP_JSON} />

      <h4 className="mb-8 mt-24 text-sm font-semibold tracking-label text-text-strong">Claude desktop app</h4>
      <P>Settings, Developer, Edit Config opens <Code>claude_desktop_config.json</Code>. Add the server, then quit and reopen the app.</P>
      <SourceBlock path="claude_desktop_config.json" code={DESKTOP} />

      <h4 className="mb-8 mt-24 text-sm font-semibold tracking-label text-text-strong">Cursor</h4>
      <P>In the product, or in <Code>~/.cursor/mcp.json</Code> for every project.</P>
      <SourceBlock path=".cursor/mcp.json" code={CURSOR} />

      <h4 className="mb-8 mt-24 text-sm font-semibold tracking-label text-text-strong">VS Code</h4>
      <P>In the product. VS Code starts the server in the workspace folder.</P>
      <SourceBlock path=".vscode/mcp.json" code={VSCODE} />

      <h4 className="mb-8 mt-24 text-sm font-semibold tracking-label text-text-strong">Codex</h4>
      <P>In <Code>~/.codex/config.toml</Code>, or <Code>.codex/config.toml</Code> in a trusted project. The Codex CLI, IDE extension and desktop app share it.</P>
      <SourceBlock path="~/.codex/config.toml" code={CODEX} lang="css" />

      <h4 className="mb-8 mt-24 text-sm font-semibold tracking-label text-text-strong">Any other MCP client</h4>
      <P>A local (stdio) server with this command:</P>
      <div className="mt-16"><CodeBlock code={GENERIC} lang="bash" lineNumbers={false} label="Any MCP client" /></div>

      <H3 id="skill">The skill</H3>
      <P>
        The skill (<Code>checker/skill/SKILL.md</Code>) tells an agent how to work with the system in two modes: build a screen from the pattern a request resolves to, or check and fix an existing one, checking
        after every screen. It works with the MCP tools when they are connected and with the CLI otherwise. For Claude Code, copy it into the product (or into <Code>~/.claude/skills/rssb/</Code> for all
        your projects):
      </P>
      <div className="mt-16"><CodeBlock code={SKILL} lang="bash" lineNumbers={false} label="Add the skill" /></div>

      <H3 id="agents-md">Editors without skills</H3>
      <P>
        Cursor, Codex and other agents read <Code>AGENTS.md</Code>. <Code>rssb init</Code> already wrote the RSSB block into it (the text is <Code>checker/skill/AGENTS-block.md</Code>): the same steps as the skill, for a
        new screen and for an existing one. Run <Code>npx rssb init</Code> again to bring it up to date; your own text outside the block stays.
      </P>

      <H3 id="check-it-worked">Check it worked</H3>
      <P>In the product folder:</P>
      <div className="mt-16"><CodeBlock code={VERIFY} lang="bash" lineNumbers={false} label="Check the setup" /></div>
      <div className="mt-16"><CodeBlock code={VERIFY_OUTPUT} lang="bash" lineNumbers={false} label="A good answer" /></div>
      <P>
        Then ask the agent: &quot;Which RSSB layout fits a page that lists claims?&quot; A connected agent calls <Code>rssb_find_layout</Code> and answers with the same layout (L2, List page) and components, not
        with a layout of its own.
      </P>

      <H2 id="check-your-work">Check your work</H2>
      <P>
        Check the screens you write; the copied components in <Code>components/ui</Code> are the system&apos;s own code and are not checked as yours.
      </P>
      <div className="mt-16"><CodeBlock code={CHECK} lang="bash" lineNumbers={false} label="Check, fix and look up" /></div>
      <P>
        Every finding names its rule and the fix. What each rule checks, the findings format and the check in CI:{" "}
        <Link href="/components/rule-enforcement" className="prose-a">
          How rules are enforced
        </Link>
        .
      </P>

      <H2 id="testing">Testing</H2>
      <P>
        Two checks keep your screens at WCAG 2.2 AA: <Code>rssb check</Code> on rendered screens, and axe in your own browser tests. What the system already checks, and what your
        team still checks by hand:{" "}
        <Link href="/foundations/accessibility" className="prose-a">
          Accessibility
        </Link>
        .
      </P>
      <P>Render checks open Chromium with the Playwright and axe-core of the repository beside the product. Install them once:</P>
      <div className="mt-16"><CodeBlock code={RENDER_SETUP} lang="bash" lineNumbers={false} label="Set up render checks" /></div>
      <div className="mt-16"><CodeBlock code={RENDER_CHECK} lang="bash" lineNumbers={false} label="Check rendered screens" /></div>
      <P>To run axe in your own Playwright tests, with the same rules the design system runs:</P>
      <div className="mt-16"><CodeBlock code={AXE_INSTALL} lang="bash" lineNumbers={false} label="Add axe to your tests" /></div>
      <SourceBlock path="tests/accessibility.spec.ts" code={AXE_TEST} lang="tsx" />
      <P>Run both on every pull request, beside your other tests.</P>

      <H2 id="keep-up-to-date">Keep up to date</H2>
      <P>
        Every file <Code>rssb init</Code> and <Code>rssb add</Code> copy starts with one comment line: the design system version it came from and its path in the repository. Below it, the file is the repository&apos;s, unchanged.
      </P>
      <SourceBlock path="components/ui/button.tsx" code={VERSION_HEADER} />
      <P>
        When the design system changes, update your copy of the repository and see which files are older than it. What changed in each version is on the{" "}
        <Link href="/changelog" className="prose-a">
          Changelog
        </Link>
        ; which components are approved is on{" "}
        <Link href="/status" className="prose-a">
          Status
        </Link>
        .
      </P>
      <div className="mt-16"><CodeBlock code={STATUS} lang="bash" lineNumbers={false} label="See which copied files are older" /></div>
      <div className="mt-16"><CodeBlock code={STATUS_OUTPUT} lang="bash" lineNumbers={false} label="What rssb status prints" /></div>
      <DocTable
        caption="What rssb status says of a copied file"
        columns={[{ label: "State", width: "24%" }, { label: "What it means" }]}
        rows={[
          { key: "current", cells: ["up to date", "The repository's version and content."] },
          { key: "older", cells: ["older", "Copied from an earlier version. Copy it again."] },
          { key: "differs", cells: ["differs", "The repository's version, but not its content: edited in the product, or the repository changed after the copy. Copy it again; never edit a copied file."] },
          { key: "no-header", cells: ["no version", "A component file with no header: copied by hand or before v0.1.0."] },
          { key: "newer", cells: ["newer", "Copied from a later version than the repository beside the product. Update the repository."] },
        ]}
      />
      <P>
        Then copy them again, with the command it prints under Update. <Code>rssb init</Code> and <Code>rssb add</Code> keep a file whose content differs from the repository and say so; <Code>--force</Code> replaces the whole file, header included.
      </P>
      <div className="mt-16"><CodeBlock code={UPDATE} lang="bash" lineNumbers={false} label="Copy the latest files" /></div>
      <P>By hand, copy the same files again; a file copied by hand has no header, and <Code>rssb status</Code> lists it as having no version. The checker reads the repository each time it runs, so it needs nothing.</P>

      <H2 id="for-designers">For designers</H2>
      <P>
        Nothing to install. This site is the reference: the foundations, and every component with its variants, sizes and states drawn live in light and dark, with the rules for using it. Start with the{" "}
        <Link href="/introduction" className="prose-a">
          Introduction
        </Link>{" "}
        and{" "}
        <Link href="/foundations/colour" className="prose-a">
          Colour
        </Link>
        .
      </P>
    </DocPage>
  );
}
