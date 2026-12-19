// Checks that every name the agent-facing rule files mention exists. Exit 1 on any error.
// Usage: npm run check:docs
//
// Files: ../DESIGN.md, ../AGENTS.md, ../specs/*.md
//   tokens       a backticked name with a token-family prefix (`bg-surface`, `space-16`,
//                `heading-3`) must be in tokens.json or be an RSSB preset class
//                (registry/tailwind/rssb-classes.json: `text-icon-default`, `text-content-regular`)
//   CSS vars     every --rssb-* name must be defined in app/tokens.css
//   props        in specs/<id>.md, backticked identifiers must be a prop, value, state or
//                attribute of that component's spec or of one of its parts; everywhere,
//                variant="x" / size="x" / type="x" / align="x" ... outside ```bad``` blocks must be
//                an allowed value of the element it is written on (<Input type="tel">: Input's
//                type; <DropdownMenuContent align="end">: that part's align). Native elements
//                (<input type="date">) and components without a spec are skipped; a value
//                outside any element is checked against the file's own component, else Button
//   icons        backticked icon names (and the aliases icon.spec.json keeps, and lint:usage rule
//                names) count as known names; name="x", leadingIcon="x" and
//                trailingIcon="x" outside ```bad``` blocks must be RSSB icon names (icon.spec.json)
//   links        relative markdown links must point at files that exist
//   commands     every `npm run <script>` must be a script in docs/package.json
//   install      every rssb command and option on the Installation page (docs/app/installation/page.tsx),
//                AGENTS.md, the AGENTS.md block and How rules are enforced is one the CLI has
//                (checker/bin/rssb.mjs); the MCP tool names there are the server's (checker/src/mcp.mjs),
//                and the Installation page lists every tool
//   budget       DESIGN.md rules stay under 265 lines (the generated Components table is not counted)
//   spacing      each DESIGN.md spacing-table row that names a component part (ROLE_PARTS) matches the
//                spacing class of that part in docs/registry/ui
import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RULES as LINT_RULES } from "./lint-usage.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const ROOT = path.join(DOCS, "..");
const MAX_DESIGN_LINES = 265; // 250, plus the Naming section (prop names and sizes)

const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
const tokenNames = new Set([
  ...tokens.color.tokens,
  ...tokens.spacing.tokens,
  ...tokens.radius.tokens,
  ...(tokens.border?.tokens ?? []),
  ...(tokens.motion?.tokens ?? []),
  ...(tokens.breakpoint?.tokens ?? []),
  ...(tokens.layer?.tokens ?? []),
  ...tokens.shadow.tokens,
].map((t) => t.name));
for (const g of tokens.type.groups) for (const s of g.styles) tokenNames.add(s.name);
for (const f of Object.keys(tokens.type.families)) tokenNames.add(`font-${f}`);
const presetClasses = new Set(JSON.parse(readFileSync(path.join(DOCS, "registry", "tailwind", "rssb-classes.json"), "utf8")).classes.map((c) => c.class));
const css = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
const cssVars = new Set([...css.matchAll(/(--rssb-[\w-]+)\s*:/g)].map((m) => m[1]));
const scripts = Object.keys(JSON.parse(readFileSync(path.join(DOCS, "package.json"), "utf8")).scripts);
const specs = new Map(
  globSync("*.spec.json", { cwd: path.join(ROOT, "specs") }).map((f) => {
    const s = JSON.parse(readFileSync(path.join(ROOT, "specs", f), "utf8"));
    return [s.id, s];
  }),
);
const button = specs.get("button");
// Every component and part by its JSX name: { spec, props, name }.
const byTag = new Map();
for (const sp of specs.values()) {
  if (sp.props) byTag.set(sp.propsOf ?? sp.name, { spec: sp, props: sp.props, name: sp.propsOf ?? sp.name });
  for (const part of sp.parts ?? []) byTag.set(part.name, { spec: sp, props: part.props, name: part.name });
}
/**
 * The JSX element an attribute at `index` is written on: "<Input ... type=" -> "Input". Null when the
 * attribute is not inside an opening tag (prose). Skips "=>" and ">" inside {...} and quotes.
 */
function enclosingTag(text, index) {
  const from = Math.max(0, index - 4000);
  const window = text.slice(from, index);
  const starts = [...window.matchAll(/<([A-Za-z][\w.]*)(?=[\s/>])/g)].reverse();
  for (const st of starts) {
    let depth = 0;
    let quote = null;
    let closed = false;
    for (let i = st.index + st[0].length; i < window.length; i++) {
      const ch = window[i];
      if (quote) {
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") quote = ch;
      else if (ch === "{") depth++;
      else if (ch === "}") depth--;
      else if (ch === ">" && depth === 0) {
        closed = true;
        break;
      }
    }
    if (!closed && depth === 0 && !quote) return st[1];
    if (!closed) return null; // inside an expression or string of that tag: not a plain attribute
  }
  return null;
}
const icon = specs.get("icon");
const iconNames = new Set(icon?.names ?? []);
// Prose may name the old icon names the spec keeps as aliases (to say "never danger") and the
// lint:usage rule names; markup (name="...") must still use a real name.
const proseNames = new Set([...iconNames, ...(icon?.aliases ?? []).map((a) => a.alias), ...LINT_RULES]);

const TOKEN_PREFIX = /^(text|bg|border|icon|space|radius|shadow|button|control|selection|switch|avatar|empty-state|measure|dialog|table-row|sidenav|progress|logo|breakpoint|z|duration|ease|focus-ring|primary|neutral|error|warning|success|disabled|brand|display|heading|hero|feature|highlight|content|caption|label|font)-/;

// Names the rule files mention on purpose as things NOT to use (docs-chrome classes).
const NAMED_AS_DONT = new Set(["text-text-muted", "text-sm", "rounded-docs-sm", "bg-white", "font-bold"]);
// CSS keywords that look like props.
const CSS_KEYWORDS = new Set(["currentColor"]);

const errors = [];
const files = [path.join(ROOT, "DESIGN.md"), path.join(ROOT, "AGENTS.md"), ...globSync("*.md", { cwd: path.join(ROOT, "specs") }).map((f) => path.join(ROOT, "specs", f))];
let counts = { tokens: 0, vars: 0, props: 0, values: 0, icons: 0, links: 0, commands: 0, spacing: 0 };

for (const file of files) {
  const name = path.relative(ROOT, file);
  const raw = readFileSync(file, "utf8");
  const lineOf = (i) => raw.slice(0, i).split("\n").length;
  const err = (i, msg) => errors.push(`${name}:${lineOf(i)} ${msg}`);
  // Bad examples are allowed to be wrong; blank them (keeping offsets) before the value checks.
  const text = raw.replace(/^```\w+ bad[^\n]*\n[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, " "));
  const spec = specs.get(path.basename(file).replace(/\.md$/, "")) ?? null;

  // Backticked spans outside fenced blocks.
  const prose = text.replace(/^```[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, " "));
  for (const m of prose.matchAll(/`([^`\n]+)`/g)) {
    const s = m[1].trim();
    if (proseNames.has(s) || CSS_KEYWORDS.has(s)) {
      counts.icons++;
      continue;
    }
    if (/^[a-z]+(-[a-z0-9]+)+$/.test(s) && TOKEN_PREFIX.test(s) && !s.startsWith("aria-")) {
      counts.tokens++;
      if (!tokenNames.has(s) && !presetClasses.has(s) && !NAMED_AS_DONT.has(s)) err(m.index, `\`${s}\` looks like a token but is not in tokens.json or the preset classes`);
    }
    if (spec) {
      const known = new Set([
        ...spec.props.map((p) => p.name),
        ...spec.props.flatMap((p) => p.values ?? []),
        ...spec.states.map((s) => s.name),
        ...(spec.htmlAttributes ?? []),
        ...(spec.setsAttributes ?? []),
        ...Object.keys(spec), // the spec's own fields (`names`, `categories`)
        // Props and values of the components it names as related (Icon mentions Button's `iconOnly`, `sm`).
        ...(spec.related ?? []).flatMap((r) => specs.get(r.id)?.props.flatMap((p) => [p.name, ...(p.values ?? [])]) ?? []),
        // Props and values of its parts (Field: Fieldset's `legend`; Dropdown menu: `align`, `onCheckedChange`).
        ...(spec.parts ?? []).flatMap((part) => part.props.flatMap((p) => [p.name, ...(p.values ?? [])])),
        // The translatable words of every form control (FieldText in field.spec.json: `or`, `clearSearch` ...).
        ...[...specs.values()].flatMap((sp) => (sp.words?.items ?? []).map((w) => w.name)),
      ]);
      if (/^[a-z][a-zA-Z]*$/.test(s) || /^aria-[a-z]+$/.test(s)) {
        counts.props++;
        if (!known.has(s)) err(m.index, `\`${s}\` is not a prop, value, state or attribute in ${spec.id}.spec.json`);
      }
    } else if (/^[a-z]+[A-Z]\w*$/.test(s) || /^aria-[a-z]+$/.test(s)) {
      counts.props++;
      if (button && !button.props.some((p) => p.name === s) && !button.htmlAttributes.includes(s)) err(m.index, `\`${s}\` is not a Button prop or attribute`);
    }
  }

  for (const m of text.matchAll(/--rssb-[a-z0-9-]*[a-z0-9](?![a-z0-9-]*[<*{])/g)) {
    counts.vars++;
    if (!cssVars.has(m[0])) err(m.index, `${m[0]} is not defined in docs/app/tokens.css`);
  }

  // Attribute values: checked against the element they are written on.
  // "…" is a placeholder (name="…"); Icon names are checked below with the icon rules.
  for (const m of text.matchAll(/(?<![\w-])([a-z][a-zA-Z]*)="([^"$…]+)"/g)) {
    const [, prop, value] = m;
    const tag = enclosingTag(text, m.index);
    let owner = null;
    if (tag) {
      if (/^[a-z]/.test(tag)) continue; // a native element: <input type="date">, <a href="...">
      owner = byTag.get(tag) ?? null; // a component without a spec (not built yet): nothing to check
    } else {
      if (!["variant", "size", "type"].includes(prop)) continue;
      // Prose (`size="sm"`): the file's own component when it has the prop, else Button.
      owner = [spec && byTag.get(spec.propsOf ?? spec.name), button && byTag.get(button.name)].find((o) => o?.props.some((p) => p.name === prop)) ?? null;
    }
    const p = owner?.props.find((x) => x.name === prop);
    if (!p?.values || (owner.spec.id === "icon" && prop === "name")) continue;
    counts.values++;
    if (!p.values.map(String).includes(value)) err(m.index, `${prop}="${value}" is not an allowed ${owner.name} ${prop} (${p.values.join(" | ")})`);
  }

  if (icon) {
    for (const m of text.matchAll(/\b(name|leadingIcon|trailingIcon)="([^"$…]+)"/g)) {
      if (m[1] === "name" && !/<Icon\b[^>]*$/.test(text.slice(Math.max(0, m.index - 200), m.index))) continue; // name= on another element
      counts.icons++;
      if (!iconNames.has(m[2])) err(m.index, `${m[1]}="${m[2]}" is not an RSSB icon name (specs/icon.spec.json)`);
    }
  }

  for (const m of raw.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
    if (/^[a-z]+:/.test(m[1])) continue;
    counts.links++;
    if (!existsSync(path.join(path.dirname(file), m[1]))) err(m.index, `link target ${m[1]} does not exist`);
  }

  for (const m of raw.matchAll(/npm run ([\w:-]+)/g)) {
    counts.commands++;
    if (!scripts.includes(m[1])) err(m.index, `npm run ${m[1]}: no such script in docs/package.json`);
  }

  if (name === "DESIGN.md") {
    // The budget is for the hand-written rules: the generated Components table grows by one row per component and is not counted.
    const rules = raw.replace(/<!-- components:start[\s\S]*?<!-- components:end -->/, "");
    const lines = rules.split("\n").length;
    if (lines > MAX_DESIGN_LINES) errors.push(`DESIGN.md has ${lines} lines of rules (the generated Components table not counted); the budget is ${MAX_DESIGN_LINES}. Cut a rule that does not change agent behaviour.`);
  }
}

// ---- The Installation page and the CLI and MCP server it sets up --------------------------------------
// Every rssb command and flag the page (and the setup text agents read) names must be one the CLI
// really has (checker/bin/rssb.mjs), and the MCP tool names on the page must be exactly the server's
// tools (checker/src/mcp.mjs): none missing, none invented.
{
  const cliSrc = readFileSync(path.join(ROOT, "checker", "bin", "rssb.mjs"), "utf8");
  const table = /const commands = \{([^}]+)\}/.exec(cliSrc)?.[1] ?? "";
  const cliCommands = new Set([...table.matchAll(/(\w+):/g)].map((m) => m[1]));
  if (/cmd === "mcp"/.test(cliSrc)) cliCommands.add("mcp");
  const help = /const HELP = `([\s\S]*?)`;/.exec(cliSrc)?.[1] ?? "";
  const cliFlags = new Set([...help.matchAll(/--[a-z][a-z-]*/g)].map((m) => m[0]));
  const mcpSrc = readFileSync(path.join(ROOT, "checker", "src", "mcp.mjs"), "utf8");
  const tools = new Set([...mcpSrc.matchAll(/\{ name: "(rssb_[a-z_]+)"/g)].map((m) => m[1]));
  if (cliCommands.size < 5 || !tools.size) errors.push(`check:docs could not read the CLI commands (${[...cliCommands]}) or the MCP tools (${[...tools]}); update the reader`);
  const INSTALL = path.join(DOCS, "app", "installation", "page.tsx");
  const sources = [INSTALL, path.join(ROOT, "AGENTS.md"), path.join(ROOT, "checker", "skill", "AGENTS-block.md"), path.join(DOCS, "app", "components", "rule-enforcement", "page.tsx")].filter(existsSync);
  let n = 0;
  for (const file of sources) {
    const raw = readFileSync(file, "utf8");
    const name = path.relative(ROOT, file);
    const lineOf = (i) => raw.slice(0, i).split("\n").length;
    for (const m of raw.matchAll(/(?:npx (?:--no )?rssb|rssb\.mjs|<Code>rssb|`rssb) ([a-z][\w-]*)([^\n`<]*)/g)) {
      n++;
      if (!cliCommands.has(m[1])) errors.push(`${name}:${lineOf(m.index)} rssb ${m[1]}: no such command in checker/bin/rssb.mjs (${[...cliCommands].join(", ")})`);
      for (const f of m[2].replace(/#.*$/, "").matchAll(/(?<![\w-])--[a-z][a-z-]*/g)) if (!cliFlags.has(f[0])) errors.push(`${name}:${lineOf(m.index)} rssb ${m[1]} ${f[0]}: no such option in the CLI's help`);
    }
    for (const m of raw.matchAll(/\brssb_[a-z_]+/g)) if (!tools.has(m[0])) errors.push(`${name}:${lineOf(m.index)} ${m[0]} is not a tool of the MCP server (checker/src/mcp.mjs)`);
  }
  if (!existsSync(INSTALL)) errors.push("docs/app/installation/page.tsx is missing");
  else {
    const page = readFileSync(INSTALL, "utf8");
    for (const t of tools) if (!page.includes(t)) errors.push(`docs/app/installation/page.tsx does not list the MCP tool ${t}`);
    for (const c of ["init", "add", "status", "version", "mcp", "check", "fix", "layout"]) if (!new RegExp(`npx rssb ${c}\\b`).test(page)) errors.push(`docs/app/installation/page.tsx does not show npx rssb ${c}`);
  }
  counts.commands += n;
  counts.tools = tools.size;
}

// ---- DESIGN.md spacing roles against the components ---------------------------------------------
// Each row of the DESIGN.md spacing table that names a component part must match that part's class in
// the registry source. ROLE_PARTS maps a phrase of the row's "Use" cell to a registry file and a
// pattern that captures the part's class string; the part must use the row's token, as a preset class
// (gap-4, px-12, sm:p-64) or as var(--rssb-space-N) where a calc() takes the border off.
// ButtonGroup is not mapped: its items are joined into one bar, with no space between them.
const ROLE_PARTS = [
  { use: "label to field", part: "Field (label, box, hint)", file: "field.tsx", re: /data-rssb="field" className=\{cn\("([^"]+)"/ },
  { use: "between buttons in a group", part: "TableToolbarActions", file: "table-toolbar.tsx", re: /data-part="actions" \{\.\.\.props\} className=\{cn\("([^"]+)"/ },
  { use: "between buttons in a group", part: "TopBar actions", file: "top-bar.tsx", re: /data-part="actions" className=\{cn\("([^"]+)"/ },
  { use: "input and menu item padding", part: "Input box (start)", file: "field.tsx", re: /const padStart = "([^"]+)"/ },
  { use: "input and menu item padding", part: "Input box (end)", file: "field.tsx", re: /const padEnd = "([^"]+)"/ },
  { use: "input and menu item padding", part: "DropdownMenuItem", file: "dropdown-menu.tsx", re: /"(group\/item relative flex[^"]+)"/ },
  { use: "card and field padding", part: 'Card padding="md"', file: "card.tsx", re: /const paddings[^{]*\{[\s\S]*?\n\s*md: "([^"]+)"/ },
  { use: "card and dialog padding", part: 'Card padding="responsive" (from sm)', file: "card.tsx", re: /const paddings[^{]*\{\s*responsive: "([^"]+)"/ },
  { use: "card and dialog padding", part: "Modal header, body and footer inset", file: "modal.tsx", re: /const inset = "([^"]+)"/ },
  { use: "empty state padding", part: 'EmptyState size="md" (from sm)', file: "empty-state.tsx", re: /\bmd: \{\s*root: "([^"]+)"/ },
];
{
  const design = readFileSync(path.join(ROOT, "DESIGN.md"), "utf8");
  const section = /## Spacing and layout\n([\s\S]*?)\n## /.exec(design)?.[1] ?? "";
  const rows = [...section.matchAll(/^\| ([^|]+?) \| `(space-\d+)`[^|]*\|$/gm)].map((m) => ({ use: m[1].trim(), token: m[2], line: design.slice(0, design.indexOf(m[0])).split("\n").length }));
  if (!rows.length) errors.push("DESIGN.md: could not read the spacing role table under ## Spacing and layout; update the reader in check-doc-names.mjs");
  let n = 0;
  for (const r of ROLE_PARTS) {
    const row = rows.find((x) => x.use.toLowerCase().split(/;\s*/).some((c) => c === r.use));
    if (!row) {
      errors.push(`DESIGN.md spacing table: no row whose Use cell names "${r.use}" (ROLE_PARTS in check-doc-names.mjs maps it to ${r.part})`);
      continue;
    }
    const rel = `docs/registry/ui/${r.file}`;
    const src = readFileSync(path.join(DOCS, "registry", "ui", r.file), "utf8");
    const found = r.re.exec(src)?.[1];
    if (!found) {
      errors.push(`DESIGN.md:${row.line} "${row.use}" = ${row.token}: ${rel} has no ${r.part} class string where check-doc-names.mjs looks for it; update ROLE_PARTS`);
      continue;
    }
    n++;
    const px = row.token.replace("space-", "");
    const uses = new RegExp(`(?:^|[\\s:])(?:p|px|py|ps|pe|pt|pb|gap|gap-x|gap-y)-${px}(?![\\w-])|var\\(--rssb-${row.token}\\)`).test(found);
    if (!uses) {
      const spacing = found.split(/\s+/).filter((c) => /(?:^|:)(?:p[xytbse]?|gap(?:-[xy])?)-/.test(c));
      errors.push(`DESIGN.md:${row.line} "${row.use}" = ${row.token}, but ${r.part} in ${rel} uses ${spacing.join(" ") || "no spacing class"} (looked for ${row.token.replace("space-", "gap-/p-")} or var(--rssb-${row.token}))`);
    }
  }
  counts.spacing = n;
}

if (errors.length) {
  console.log(errors.join("\n"));
  console.log(`\nFAIL  check:docs: ${errors.length} error(s)`);
  process.exit(1);
}
console.log(
  `ok    check:docs: ${files.length} files; ${counts.tokens} token names, ${counts.vars} CSS variables, ${counts.props} props/values, ${counts.values} attribute values, ${counts.icons} icon names, ${counts.links} links, ${counts.commands} commands and the ${counts.tools} MCP tools all exist; ${counts.spacing} component parts use their DESIGN.md spacing role`,
);
