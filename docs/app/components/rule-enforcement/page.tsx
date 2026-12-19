import type { Metadata } from "next";
import Link from "next/link";
import { Callout } from "@/components/docs/Callout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocTable } from "@/components/docs/DocTable";
import { DocPage } from "@/components/docs/DocPage";
import type { TocItem } from "@/components/docs/OnThisPage";
import { Code, H2, H3, P, PageHeader } from "@/components/docs/Typography";
import { GLOBAL_RULE_COUNT, GLOBAL_RULES } from "../_patterns/global-rules";

export const metadata: Metadata = { title: "How rules are enforced" };

const all = GLOBAL_RULES.flatMap((g) => g.rules);
const today = all.filter((r) => !r.rule.includes("/")).length;
const byKind = (k: string) => all.filter((r) => r.check === k).length;

// What the checker (checker/ in this repository) runs; checker/test/run.mjs keeps these numbers true.
const STATIC_RULES = 69; // global/ and pattern/ rules read from the source, each with a failing and a passing case
const PATTERN_LINT = { total: 64, automated: 47 };
const PATTERN_RENDER = { total: 24, automated: 3 };
const PATTERN_REVIEW = 94;

const CLI = `npx rssb layout "an admin page to manage claims"
npx rssb check app                     # lint rules on the code
npx rssb check http://localhost:3000/claims --scope main
npx rssb fix app                       # the safe mechanical fixes, in place
npx rssb report app/claims/page.tsx --out rssb-report`;

const CI = `# .github/workflows/rssb.yml
name: RSSB checks
on: [pull_request]
jobs:
  rssb:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/checkout@v4
        with:
          repository: \${{ vars.RSSB_DESIGN_SYSTEM_REPO }}
          path: rb-design-system
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci --prefix rb-design-system/docs
      - run: node rb-design-system/checker/bin/rssb.mjs check app`;

const FINDING = `{
  "rule": "pattern/list-clickable-row",
  "severity": "error",
  "where": "app/applications/page.tsx:96",
  "found": "<tr onClick>",
  "expected": "the reference in the first cell is the link",
  "fix": "remove onClick; make the reference a Link"
}`;

export default function RuleEnforcementPage() {
  const toc: TocItem[] = [
    { id: "three-kinds", title: "Three kinds of rule", level: 2 },
    { id: "where-rules-live", title: "Where the rules live", level: 2 },
    { id: "checker", title: "The checker", level: 2 },
    { id: "cli", title: "CLI", level: 3 },
    { id: "mcp", title: "MCP server", level: 3 },
    { id: "skill", title: "Skill", level: 3 },
    { id: "findings", title: "Findings", level: 2 },
    { id: "ci", title: "In CI", level: 2 },
    { id: "today", title: "What runs today", level: 2 },
  ];
  return (
    <DocPage href="/components/rule-enforcement" toc={toc}>
      <PageHeader
        eyebrow="Patterns"
        title="How rules are enforced"
        lead="Every Don't on the pattern pages has a rule id and says who catches it. The checker (a CLI, an MCP server and a skill) runs those rules on a product's code and screens, and fixes what it can."
      />

      <H2 id="three-kinds">Three kinds of rule</H2>
      <DocTable
        caption="Kinds of rule"
        columns={[{ label: "Kind", width: "14%" }, { label: "What reads it", width: "40%" }, { label: "For example" }]}
        rows={[
          { key: "lint", cells: ["lint", "The source code, without running it: class names, props and values against the specs, imports, raw elements, literals, the structure of a page.", "colour-literal, raw-element, pattern/booking-no-min, global/two-primaries"] },
          { key: "render", cells: ["render", "The running screen in a browser at 1440 and 390: computed colours, spacing, radius and type against the tokens, control heights, contrast, focus, headings and landmarks, overlays, and axe.", "global/low-contrast, global/stacked-overlays, pattern/list-no-pagination"] },
          { key: "review", cells: ["review", "A person or an agent reading the screen against the pattern's Don'ts, as a checklist the checker prints with each screen.", "pattern/payment-toast-receipt, global/error-once"] },
        ]}
      />
      <P>
        The {GLOBAL_RULE_COUNT} rules on{" "}
        <a href="/components/patterns-overview" className="prose-a">
          Patterns overview and rules
        </a>{" "}
        apply to every screen; each pattern page adds its own. A lint or render rule is reported by the tool; a review rule is reported by whoever reads the screen, under the same id.
      </P>

      <H2 id="where-rules-live">Where the rules live</H2>
      <P>The rules are the files in this repository; the checker reads them, nothing is copied by hand.</P>
      <DocTable
        caption="Rule sources"
        columns={[{ label: "File", width: "34%" }, { label: "What the checker takes from it" }]}
        rows={[
          { key: "lint", cells: [<Code key="c">docs/scripts/lint-usage.mjs</Code>, "The lint rules that run in lint:usage (the ids without a slash), used as they are."] },
          { key: "spec", cells: [<Code key="c">specs/&lt;component&gt;.spec.json</Code>, "Every component's props, allowed values, parts and className note: unknown-prop, unknown-value, and which classes restyle a component."] },
          { key: "md", cells: [<Code key="c">specs/&lt;id&gt;.md</Code>, "For patterns, the Don'ts table (text, kind, rule id) and the components the pattern is built from. Every good example must check clean; every bad one must trigger the rules its fix names."] },
          { key: "overview", cells: [<Code key="c">specs/patterns-overview.md</Code>, "The global Don'ts, the Choose-a-pattern table and RSSB-GAP."] },
          { key: "layouts", cells: [<Code key="c">docs/app/components/page-layouts/page.tsx</Code>, "The twelve layouts, their parts and their Don'ts, printed as review items."] },
          { key: "prompt", cells: [<Code key="c">specs/prompt-to-layout.md</Code>, "The intent catalogue, the vague-prompt rewrites and the resolution procedure: what rssb layout and rssb_find_layout answer from."] },
          { key: "tokens", cells: [<Code key="c">tokens/tokens.json</Code>, "Every token: the colours, spacing, radius, type sizes and control heights a running screen is measured against, and the one class a colour literal becomes."] },
        ]}
      />

      <H2 id="checker">The checker</H2>
      <P>
        One engine, three ways in, in <Code>checker/</Code>. It checks code (React and Tailwind, or CSS) and running screens (a local server, a URL, or a .tsx screen it renders itself). It needs Node 22 and this repository; render checks use
        the Playwright and axe-core in <Code>docs/node_modules</Code> (<Code>npm ci</Code> in <Code>docs/</Code>), and axe runs its WCAG 2.2 A and AA rules on every render check.
      </P>
      <P>
        To install it in a product and connect it to your AI tools, see{" "}
        <Link href="/installation" className="prose-a">
          Installation
        </Link>
        .
      </P>

      <H3 id="cli">CLI</H3>
      <DocTable
        caption="CLI commands"
        columns={[{ label: "Command", width: "30%" }, { label: "What it does" }]}
        rows={[
          { key: "layout", cells: [<Code key="c">rssb layout &quot;&lt;request&gt;&quot;</Code>, "The closest intent for a request: its layout, pattern, components and the pattern's Don'ts. A weak match still answers, and says to leave an RSSB-GAP marker."] },
          { key: "check", cells: [<Code key="c">rssb check &lt;path|url&gt;</Code>, "The lint rules on files, the render rules on a URL or an .html file, both on a .tsx screen with --render. Prints each finding with its rule id and the score. Exits 1 on an error (--fail-on warning or never), 2 on a usage error; in GitHub Actions it writes annotations."] },
          { key: "fix", cells: [<Code key="c">rssb fix &lt;path&gt;</Code>, "Applies the safe mechanical fixes, in place. A screen written in stock Tailwind units (p-4 is 16px, text-sm, grey and white palette colours) is translated whole to the RSSB classes of the same value (p-16, text-caption-regular, the nearest colour role), never snapped to the RSSB scale; it prints which scale it found. Also: a colour literal to its token class, a raw table to the Table parts, a raw button to Button, another icon library to Icon, uppercase status words in sentence case, restyling classes removed from RSSB components, the focus ring kept. It renders each screen before and after and rolls a file back when the page title, text, controls, card padding or content width got smaller than the RSSB rule allows or than before by more than a step (--no-check-visual turns this off). It never rebuilds a screen; everything else stays a finding."] },
          { key: "report", cells: [<Code key="c">rssb report &lt;path|url&gt;</Code>, "An HTML report: each screen before and after rssb fix, with screenshots at 1440 and 390, the scale found, the visual guard's measures, the findings, the fixes applied, the review checklist and the score. --rebuilt <dir> adds a third column: the skill's rebuild of each screen."] },
          { key: "init", cells: [<Code key="c">rssb init</Code>, "Sets up a product: tokens.css, the preset, cn and the AGENTS.md block."] },
          { key: "add", cells: [<Code key="c">rssb add &lt;component&gt;</Code>, "Copies a component's registry file, and the registry files it imports, into components/ui unchanged, and names the npm packages it needs."] },
          { key: "mcp", cells: [<Code key="c">rssb mcp</Code>, "Starts the MCP server on stdio."] },
        ]}
      />
      <div className="mt-16"><CodeBlock code={CLI} lang="bash" lineNumbers={false} label="Examples" /></div>
      <P>
        The score is 100 for a clean screen and falls as findings add up: 10 errors give 50, 30 give 25 (a warning counts a third of an error).
      </P>

      <H3 id="mcp">MCP server</H3>
      <P>For agents in an editor. Its tools are the lookups an agent needs before it writes code, and the CLI&apos;s checks and fixes.</P>
      <DocTable
        caption="MCP tools"
        columns={[{ label: "Tool", width: "30%" }, { label: "What it returns" }]}
        rows={[
          { key: "find-layout", cells: [<Code key="c">rssb_find_layout</Code>, "For a request, the closest intent: its layout, pattern and components, and the pattern's Don'ts. Steps 1 and 2 of the resolution procedure."] },
          { key: "get-component", cells: [<Code key="c">rssb_get_component</Code>, "A component's spec, its rules and examples, and its registry source."] },
          { key: "get-pattern", cells: [<Code key="c">rssb_get_pattern</Code>, "A pattern's page and Don'ts; without an id, every pattern, layout and global rule."] },
          { key: "get-tokens", cells: [<Code key="c">rssb_get_tokens</Code>, "Tokens with their usage notes, by group or by a word."] },
          { key: "check-code", cells: [<Code key="c">rssb_check_code</Code>, "Lint findings and the score for code the agent wrote, or for files."] },
          { key: "check-url", cells: [<Code key="c">rssb_check_url</Code>, "Render findings for a running screen."] },
          { key: "fix", cells: [<Code key="c">rssb_fix</Code>, "The CLI's fixes, on code or on files."] },
        ]}
      />
      <P>Its resources are DESIGN.md, AGENTS.md and every file in specs/.</P>
      <P>
        The configuration for Claude Code, the Claude desktop app, Cursor, VS Code, Codex and any other MCP client is on{" "}
        <Link href="/installation#mcp-server" className="prose-a">
          Installation
        </Link>
        .
      </P>

      <H3 id="skill">Skill</H3>
      <P>
        The skill (<Code>checker/skill/SKILL.md</Code>; where to copy it:{" "}
        <Link href="/installation#skill" className="prose-a">
          Installation
        </Link>
        ) tells an agent how to use the tools, in two modes.
      </P>
      <ul className="prose-ul">
        <li>
          <strong>Prototype:</strong> resolve the request (<Code>rssb_find_layout</Code>), build from the pattern&apos;s components only, run the checker after each screen, fix, repeat. Never invent; leave
          an RSSB-GAP marker where the system has nothing.
        </li>
        <li>
          <strong>Check and fix:</strong> screenshot the screen, run the checker, apply rssb fix, then fix the rest in this order: tokens and colour, spacing and size, raw elements to components, icons, type,
          writing, accessibility, the pattern&apos;s Don&apos;ts. Render again and compare; report the before and after.
        </li>
      </ul>
      <P>
        The two do different work. <Code>rssb fix</Code> makes the safe mechanical changes, so a screen keeps its look and loses its off-system classes. The skill&apos;s check-and-fix mode does the
        structural rebuild: the right components, the layout and the pattern. On the IMISANZU applications queue, rssb fix takes the score from 7 to 31 and the rebuild to 100.
      </P>
      <P>
        For editors without skills (Cursor, Codex), the same steps are a block in the product&apos;s <Code>AGENTS.md</Code>, written by <Code>rssb init</Code>.
      </P>

      <H2 id="findings">Findings</H2>
      <P>
        Every tool reports a finding the same way, so a person, an agent and CI read the same thing. A fix the fix command applies starts with &quot;rssb fix:&quot;. Rule ids are the lint:usage ids, <Code>global/</Code>, <Code>pattern/</Code>,{" "}
        <Code>render/</Code> for what is measured against the tokens in a browser (off-token colour, off-scale spacing, radius and type, control height), and <Code>axe/</Code> for axe-core&apos;s.
      </P>
      <div className="mt-16"><CodeBlock code={FINDING} lang="bash" lineNumbers={false} label="A finding" /></div>

      <H2 id="ci">In CI</H2>
      <P>
        Run the check on every pull request, with the design-system repository checked out beside the product. Lint rules need only the code; render rules need the app running, so they go in the job that
        already starts it for end-to-end tests (<Code>rssb check &lt;url&gt;</Code>, with Playwright installed).
      </P>
      <div className="mt-16"><CodeBlock code={CI} lang="bash" lineNumbers={false} label="GitHub Actions workflow" /></div>

      <H2 id="today">What runs today</H2>
      <DocTable
        caption="Rules the checker runs"
        columns={[{ label: "Rules", width: "34%" }, { label: "Checked by the tool" }]}
        rows={[
          { key: "global", cells: [`${GLOBAL_RULE_COUNT} global rules`, `All ${byKind("lint")} lint and all ${byKind("render")} render rules; of the ${byKind("review")} review rules, the red Cancel, Close and Sign out. The rest are on the checklist.`] },
          { key: "pattern", cells: [`${PATTERN_LINT.total + PATTERN_RENDER.total + PATTERN_REVIEW} pattern rules`, `${PATTERN_LINT.automated} of the ${PATTERN_LINT.total} lint rules and ${PATTERN_RENDER.automated} of the ${PATTERN_RENDER.total} render rules; the other ${PATTERN_LINT.total - PATTERN_LINT.automated + PATTERN_RENDER.total - PATTERN_RENDER.automated} and the ${PATTERN_REVIEW} review rules are on the checklist.`] },
          { key: "static", cells: ["Static rules", `${STATIC_RULES} global and pattern rules read from the source, besides the lint:usage rules; each has a failing and a passing case in the checker's tests.`] },
        ]}
      />
      <Callout title="In this repository">
        <Code>npm run test:checker</Code> (part of <Code>npm run verify</Code>) tests the checker against the rule files, and checks the examples on these pages. {today} of the {GLOBAL_RULE_COUNT} global rules (the ids without a slash) also run in{" "}
        <Code>npm run lint:usage -- &lt;files&gt;</Code>, from <Code>docs/</Code>.
      </Callout>
    </DocPage>
  );
}
