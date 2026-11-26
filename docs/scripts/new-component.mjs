// Scaffolds a new RSSB component so it plugs into everything without editing a shared file.
// Usage (from docs/): npm run new:component -- <id> "<Name>" <group>
//   id     kebab-case, e.g. search-field (the file names and the URL)
//   Name   sentence case, e.g. "Search field" (the title in the docs)
//   group  actions | forms | display | feedback | overlay | navigation | layout
//
// Writes (all the component's own files):
//   registry/ui/<id>.tsx                  stub on the RSSB preset, with its colour-state table
//                                         (`const colours`): check:contrast reads it
//   app/components/<id>/page.tsx          the component page (ComponentDocPage: preview, install,
//                                         usage, examples, sizes, states, a11y, API)
//   app/components/<id>/fixtures/page.tsx every variant x size x state, for the tests
//   scripts/spec-meta/<id>.json           intent, guidance, a11y, group, page (status "draft")
//   specs/<id>.md                         rules and examples skeleton (4 good, 2 bad)
//   scripts/tests/<id>.test.mjs           test file, run by npm run test:components
// then runs npm run specs, which writes specs/<id>.spec.json and the DESIGN.md Components table.
// Discovered, not edited: the sidebar and search, llms.txt and the .md twins, DESIGN.md, the spec
// build, lint:usage prop rules, check:contrast, check:docs and test:components.
// Undo with: npm run remove:component -- <id>
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.join(DOCS, "..");
const GROUPS = ["actions", "forms", "display", "feedback", "overlay", "navigation", "layout"];
const [id, title, group] = process.argv.slice(2);
const fail = (m) => {
  console.error(`new:component: ${m}\nUsage: npm run new:component -- <id> "<Name>" <group>   (group: ${GROUPS.join(" | ")})`);
  process.exit(1);
};
if (!id || !title || !group) fail("id, name and group are required");
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) fail(`id "${id}" must be kebab-case (search-field)`);
if (!GROUPS.includes(group)) fail(`group "${group}" is not one of ${GROUPS.join(", ")}`);
const P = id.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase()); // SearchField
const lower = title.toLowerCase();

const files = {
  [`registry/ui/${id}.tsx`]: `/**
 * RSSB ${title}. DRAFT: scaffolded by npm run new:component. Replace this stub with the real
 * component; keep the shape the tools read (see AGENTS.md, "Adding a component").
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Style with RSSB preset classes only: every colour, size and space is a token.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

export type ${P}Variant = "default";

/**
 * Colour classes per variant and state, read by npm run check:contrast and npm run specs. Each class
 * is a semantic token of the same name; add hover:, active: and data-[disabled]: entries (keys
 * bgHover, fgHover, bgPressed, fgPressed, bgDisabled, fgDisabled, borderDisabled) when the
 * component has those states. bg-transparent and border-transparent mean none.
 */
const colours: Record<${P}Variant, { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-strong",
  },
};

const base = "inline-flex items-center gap-8 rounded-md border px-12 py-8 font-sans text-content-regular focus-visible:focus-ring";

export type ${P}Props = React.HTMLAttributes<HTMLDivElement> & {
  /** Visual style. Only "default" until the component is built. */
  variant?: ${P}Variant;
};

export const ${P} = React.forwardRef<HTMLDivElement, ${P}Props>(function ${P}({ variant = "default", className, ...props }, ref) {
  const c = colours[variant];
  return <div ref={ref} data-rssb="${id}" className={cn(base, c.bg, c.fg, c.border, className)} {...props} />;
});
`,

  [`app/components/${id}/page.tsx`]: `import type { Metadata } from "next";
import { ComponentDocPage } from "@/components/docs/ComponentDocPage";
import { ${P}, type ${P}Variant } from "@/registry/ui/${id}";

export const metadata: Metadata = { title: "${title}" };

/* DRAFT: scaffolded by npm run new:component. Facts (props, variants, sizes, states, tokens, a11y)
   come from specs/${id}.spec.json; write the examples and the usage with its rules here. */
const heroCode = \`import { ${P} } from "@/components/ui/${id}";

export function ${P}Demo() {
  return <${P}>Contribution received</${P}>;
}\`;

export default function ${P}Page() {
  return (
    <ComponentDocPage
      id="${id}"
      hero={{ code: heroCode, render: <${P}>Contribution received</${P}> }}
      usage={{ path: "/app/example.tsx", code: heroCode, intro: "DRAFT: when to use the ${lower}, and when not to." }}
      examples={[
        {
          id: "default",
          title: "Default",
          notes: "DRAFT: what this example shows.",
          code: \`<${P}>Contribution received</${P}>\`,
          render: <${P}>Contribution received</${P}>,
        },
      ]}
      cell={({ variant, forced }) => (
        <${P} variant={variant as ${P}Variant} {...forced}>
          Label
        </${P}>
      )}
    />
  );
}
`,

  [`app/components/${id}/fixtures/page.tsx`]: `import type { Metadata } from "next";
import { ${P} } from "@/registry/ui/${id}";

/** Test fixture (not in the nav, not indexed): every variant x size x state, one per [data-case] cell. */
export const metadata: Metadata = { title: "${title} fixtures", robots: { index: false } };

export default function ${P}Fixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 py-24">
      <h1>${title} fixtures</h1>
      <div data-case="default">
        <${P}>Contribution received</${P}>
      </div>
    </main>
  );
}
`,

  [`scripts/spec-meta/${id}.json`]:
    JSON.stringify(
      {
        $comment: `Hand-written input to scripts/build-specs.mjs for specs/${id}.spec.json (scaffolded by npm run new:component). Only judgement lives here; props, values, defaults, tokens and sizes are read from registry/ui/${id}.tsx and tokens/tokens.json. Set status to "approved" when the component is reviewed.`,
        name: P,
        title,
        status: "draft",
        summary: `DRAFT: one sentence on what the ${lower} is for.`,
        group,
        page: `/components/${id}`,
        keywords: [],
        element: "div",
        importPath: `@/components/ui/${id}`,
        dependencies: ["@/lib/cn (docs/lib/cn.ts)", "tokens.css (docs/app/tokens.css) and the RSSB Tailwind preset (docs/registry/tailwind/rssb-preset.cjs)"],
        variants: { default: { intent: "DRAFT: what the default variant is for.", use: "DRAFT: examples of use.", avoid: "DRAFT: when not to use it." } },
        sizes: {},
        states: { default: { trigger: "At rest.", behaviour: "Default colours." } },
        slots: {},
        inheritedProps: {
          className: { description: "Layout only (margin, width, flex). Never colour, height, padding or radius." },
        },
        accessibility: [`DRAFT: the role, name and keyboard rules of the ${lower}.`],
        related: [],
        propAliases: {},
        valueAliases: {},
      },
      null,
      2,
    ) + "\n",

  [`../specs/${id}.md`]: `# ${title}: rules for agents

DRAFT: scaffolded by npm run new:component. Facts (props, values, tokens) are in [${id}.spec.json](${id}.spec.json), generated from the code; this file says how to choose. Copy \`docs/registry/ui/${id}.tsx\` to \`components/ui/${id}.tsx\` unchanged, then:

\`\`\`tsx
import { ${P} } from "@/components/ui/${id}";

export function Example() {
  return <${P}>Contribution received</${P}>;
}
\`\`\`

## Rules

1. DRAFT: when to use the ${lower}, and what to use instead.
2. **Never restyle.** \`className\` is for layout only (margin, width, flex); colours, sizes and radius come from the component.
3. **Labels:** sentence case, from the translation files; never fix the width of text.

## Good examples

### In a card

\`\`\`tsx
import { ${P} } from "@/components/ui/${id}";

export function PaymentSummary() {
  return (
    <section className="grid gap-16 rounded-lg bg-surface p-24">
      <h2 className="text-feature-bold text-primary">November contribution</h2>
      <${P}>Contribution received</${P}>
    </section>
  );
}
\`\`\`

### In a row with other content

\`\`\`tsx
import { ${P} } from "@/components/ui/${id}";

export function StatusRow() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <p className="text-content-regular text-secondary">Status</p>
      <${P}>Contribution received</${P}>
    </div>
  );
}
\`\`\`

### Layout through className

\`\`\`tsx
import { ${P} } from "@/components/ui/${id}";

export function FullWidth() {
  return <${P} className="w-full">Contribution received</${P}>;
}
\`\`\`

### With an accessible description

\`\`\`tsx
import { ${P} } from "@/components/ui/${id}";

export function Described() {
  return (
    <div className="grid gap-4">
      <${P} aria-describedby="payment-note">Contribution received</${P}>
      <p id="payment-note" className="text-caption-regular text-muted">
        Received on 1 December.
      </p>
    </div>
  );
}
\`\`\`

## Bad examples, with the fix

### Restyled with a literal colour

\`\`\`tsx bad colour-literal
import { ${P} } from "@/components/ui/${id}";

export function Restyled() {
  return <${P} className="bg-[#3725c7]">Contribution received</${P}>;
}
\`\`\`

Fix: leave the colours to the component.

### A prop the component does not have

\`\`\`tsx bad unknown-prop
import { ${P} } from "@/components/ui/${id}";

export function Large() {
  return <${P} size="large">Contribution received</${P}>;
}
\`\`\`

Fix: use only the props in [${id}.spec.json](${id}.spec.json).
`,

  [`scripts/tests/${id}.test.mjs`]: `// ${title} checks, run by npm run test:components (scaffolded by npm run new:component).
// Add the component's own behaviour: keyboard, pointer, sizes and states on its fixtures page.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("${id}");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIXTURES");
{
  const { ctx, page } = await open(browser, "/components/${id}/fixtures");
  const n = await page.locator('[data-rssb="${id}"]').count();
  check(n > 0, \`the fixtures page renders \${n} ${title} element(s)\`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/${id}");
await noConsoleErrors(browser, "/components/${id}/fixtures");
section("AXE");
await axe(browser, "/components/${id}");

await browser.close();
done("${title}");
`,
};

for (const rel of Object.keys(files)) if (existsSync(path.join(DOCS, rel))) fail(`${path.relative(ROOT, path.join(DOCS, rel))} already exists`);
if (existsSync(path.join(ROOT, "specs", `${id}.spec.json`))) fail(`specs/${id}.spec.json already exists`);
for (const [rel, text] of Object.entries(files)) {
  const file = path.join(DOCS, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
  console.log(`created ${path.relative(ROOT, file)}`);
}
const r = spawnSync("npm", ["run", "--silent", "specs"], { cwd: DOCS, stdio: "inherit" });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`\n${title} scaffolded as a draft. Next: build registry/ui/${id}.tsx, fill the meta file, specs/${id}.md, the page and the test, then run npm run verify. Undo: npm run remove:component -- ${id}`);
