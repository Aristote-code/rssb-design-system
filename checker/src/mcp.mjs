// The MCP server: JSON-RPC 2.0 over stdio, one message per line (the MCP stdio transport), with no
// SDK dependency. Tools are the checker's lookups and checks; resources are DESIGN.md, AGENTS.md
// and every file in specs/.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { CHECKER, DOCS, ROOT, SPECS } from "./paths.mjs";

const pkg = JSON.parse(readFileSync(path.join(CHECKER, "package.json"), "utf8"));
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const str = (description) => ({ type: "string", description });
export const TOOLS = [
  { name: "rssb_find_layout", description: "Resolve a screen request to the closest intent of the RSSB catalogue: its layout (L1 to L12), its pattern, the components to build from and the pattern's Don'ts. Steps 1 and 2 of the resolution procedure. A weak match says to leave an RSSB-GAP marker.", inputSchema: { type: "object", properties: { prompt: str("What the screen is for, in the user's words") }, required: ["prompt"] } },
  { name: "rssb_check_code", description: "Static check of RSSB product code (React/Tailwind or CSS): the lint-usage rules plus the global/ and pattern/ rules that can be read from the source. Pass code (with a filename for its type) or paths. Returns findings { rule, severity, where, found, expected, fix } and a score.", inputSchema: { type: "object", properties: { code: str("Source text to check"), filename: str("Name of the code's file, e.g. app/claims/page.tsx (default screen.tsx)"), paths: { type: "array", items: { type: "string" }, description: "Files, folders or globs to check instead of code" }, pattern: str("The pattern the screen follows (list-page, dashboard ...); detected when left out") } } },
  { name: "rssb_check_url", description: "Render check of a running screen (a local dev server or a URL) in Chromium at 1440 and 390: computed colours against tokens, spacing, radius, type, control heights, contrast, focus, headings, main, skip link, overlays, and axe when AXE_PATH is set.", inputSchema: { type: "object", properties: { url: str("http(s) URL or a local .html file"), scope: str("CSS selector to limit the colour, spacing and focus rules to"), theme: { type: "string", enum: ["light", "dark"] }, pattern: str("The pattern the screen follows") }, required: ["url"] } },
  { name: "rssb_fix", description: "Apply the safe mechanical fixes. A file in stock Tailwind units (p-4 = 16px, text-sm, bg-white) is translated whole to the RSSB classes of the same value (p-16, text-caption-regular, bg-surface), never snapped; the scale found is returned. Also: colour literal to its token class, off-scale spacing to the nearest step, raw table to Table parts, raw button to Button, another icon library to Icon, truncate and uppercase removed, focus ring kept, z-index tokens). uppercase status words in sentence case, restyling classes removed from RSSB components. With paths, each file is rendered before and after and rolled back when it got smaller (rolledBack, with the reasons). It never rebuilds a screen: that is the skill's check-and-fix mode. Pass code (returns the fixed code) or paths (fixed in place unless write is false).", inputSchema: { type: "object", properties: { code: str("Source text to fix"), filename: str("Name of the code's file (default screen.tsx)"), paths: { type: "array", items: { type: "string" } }, write: { type: "boolean", description: "Write fixed paths back (default true)" } } } },
  { name: "rssb_get_component", description: "A component's machine spec (props, values, sizes, states, tokens, a11y), its rules and good and bad examples (specs/<id>.md), and the registry source to copy.", inputSchema: { type: "object", properties: { id: str("Component id or name: button, Button, date-picker"), source: { type: "boolean", description: "Include the registry source (default true)" } }, required: ["id"] } },
  { name: "rssb_get_pattern", description: "A pattern's page for agents (specs/<pattern>.md): its layout, components, Don'ts with rule ids, anatomy, states and examples. Without id: the list of patterns and the global rules.", inputSchema: { type: "object", properties: { id: str("Pattern id: list-page, review-and-decide, dashboard ...") } } },
  { name: "rssb_get_tokens", description: "RSSB tokens with their usage notes (tokens/tokens.json). Filter by group (color, spacing, radius, type, shadow, layer, motion, breakpoint, border) and by a word in the name or usage.", inputSchema: { type: "object", properties: { group: str("Token group"), query: str("A word to find in the name or usage note") } } },
];

const text = (s) => ({ content: [{ type: "text", text: typeof s === "string" ? s : JSON.stringify(s, null, 2) }] });

async function callTool(name, args = {}) {
  switch (name) {
    case "rssb_find_layout": {
      const { findLayout } = await import("./layout.mjs");
      if (!args.prompt) throw new Error("prompt is required");
      return text(findLayout(args.prompt));
    }
    case "rssb_check_code": {
      const { checkText } = await import("./static.mjs");
      const { score, summary } = await import("./findings.mjs");
      let findings = [];
      if (args.paths?.length) {
        const { check } = await import("./check.mjs");
        findings = (await check(args.paths, { pattern: args.pattern })).findings;
      } else if (typeof args.code === "string") findings = await checkText(args.code, args.filename ?? "screen.tsx", { pattern: args.pattern });
      else throw new Error("pass code or paths");
      return text({ score: score(findings), summary: summary(findings), findings });
    }
    case "rssb_check_url": {
      const { checkPage } = await import("./render.mjs");
      const { score, summary } = await import("./findings.mjs");
      if (!args.url) throw new Error("url is required");
      const r = await checkPage(args.url, { scope: args.scope, theme: args.theme ?? "light", pattern: args.pattern ?? null, axe: process.env.AXE_PATH });
      return text({ score: score(r.findings), summary: summary(r.findings), findings: r.findings });
    }
    case "rssb_fix": {
      const { fixText, fixFiles } = await import("./fix.mjs");
      if (args.paths?.length) {
        const { collectFiles } = await import("./check.mjs");
        const { files } = await collectFiles(args.paths);
        const r = await fixFiles(files.filter((f) => /\.(tsx|jsx)$/.test(f)), { dryRun: args.write === false });
        return text(r.map(({ file, applied, changed, notes, scale, rolledBack, guard }) => ({ file, scale: scale?.scale, scaleReason: scale?.reason, applied, notes, changed, rolledBack, ...(rolledBack ? { why: guard.problems.map((p) => p.why) } : {}) })));
      }
      if (typeof args.code !== "string") throw new Error("pass code or paths");
      return text(await fixText(args.code, args.filename ?? "screen.tsx"));
    }
    case "rssb_get_component": {
      const id = resolveComponent(args.id);
      if (!id) throw new Error(`no component "${args.id}" (ids are the specs/*.spec.json names)`);
      const spec = JSON.parse(readFileSync(path.join(SPECS, `${id}.spec.json`), "utf8"));
      const md = existsSync(path.join(SPECS, `${id}.md`)) ? readFileSync(path.join(SPECS, `${id}.md`), "utf8") : null;
      const src = path.join(DOCS, "registry", "ui", `${id}.tsx`);
      return text({ id, spec, rules: md, registry: path.relative(ROOT, src), source: args.source === false || !existsSync(src) ? undefined : readFileSync(src, "utf8") });
    }
    case "rssb_get_pattern": {
      const { loadRules } = await import("./rules.mjs");
      const R = loadRules();
      if (!args.id) return text({ patterns: R.patterns.map((p) => ({ id: p.id, name: p.name, layout: p.layout, want: p.want })), layouts: R.layouts.map((l) => ({ code: l.code, name: l.name, use: l.use, parts: l.parts })), global: R.global });
      const p = R.patterns.find((x) => x.id === args.id) ?? null;
      const file = path.join(SPECS, `${args.id}.md`);
      if (!existsSync(file)) throw new Error(`no pattern "${args.id}"`);
      return text({ ...(p ?? { id: args.id }), donts: p ? p.rules.map((rid) => R.byId.get(rid)) : [], page: readFileSync(file, "utf8") });
    }
    case "rssb_get_tokens": {
      const tokens = JSON.parse(readFileSync(path.join(ROOT, "tokens", "tokens.json"), "utf8"));
      const groups = args.group ? [args.group] : Object.keys(tokens).filter((k) => tokens[k]?.tokens);
      const q = args.query?.toLowerCase();
      const out = {};
      for (const g of groups) {
        const list = tokens[g]?.tokens ?? [];
        out[g] = list.filter((t) => !q || t.name.includes(q) || String(t.usage ?? "").toLowerCase().includes(q)).map((t) => ({ name: t.name, value: t.value, usage: t.usage }));
      }
      return text(out);
    }
    default:
      throw Object.assign(new Error(`unknown tool ${name}`), { code: -32602 });
  }
}

function resolveComponent(idOrName) {
  if (!idOrName) return null;
  const kebab = String(idOrName).replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  if (existsSync(path.join(SPECS, `${kebab}.spec.json`))) return kebab;
  for (const f of readdirSync(SPECS).filter((x) => x.endsWith(".spec.json"))) {
    const s = JSON.parse(readFileSync(path.join(SPECS, f), "utf8"));
    if (s.name === idOrName || (s.parts ?? []).some((p) => (p.name ?? p) === idOrName)) return f.replace(".spec.json", "");
  }
  return null;
}

function resources() {
  const list = [
    { uri: "rssb://DESIGN.md", name: "DESIGN.md", description: "The rules: colour, type, spacing, size parity, radius, elevation, focus, writing", mimeType: "text/markdown", file: path.join(ROOT, "DESIGN.md") },
    { uri: "rssb://AGENTS.md", name: "AGENTS.md", description: "How to build with the RSSB design system (for agents)", mimeType: "text/markdown", file: path.join(ROOT, "AGENTS.md") },
  ];
  for (const f of readdirSync(SPECS).sort()) if (/\.(md|spec\.json)$/.test(f)) list.push({ uri: `rssb://specs/${f}`, name: `specs/${f}`, mimeType: f.endsWith(".json") ? "application/json" : "text/markdown", file: path.join(SPECS, f) });
  return list;
}

export async function handle(msg) {
  const { id, method, params } = msg;
  const reply = (result) => ({ jsonrpc: "2.0", id, result });
  switch (method) {
    case "initialize":
      return reply({ protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0], capabilities: { tools: { listChanged: false }, resources: { listChanged: false } }, serverInfo: { name: "rssb", version: pkg.version }, instructions: "RSSB design system. Before building a screen call rssb_find_layout; build only from the components it names (rssb_get_component); after each screen call rssb_check_code (and rssb_check_url when it runs), then rssb_fix, and fix the rest by hand." });
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call":
      try {
        return reply(await callTool(params?.name, params?.arguments));
      } catch (e) {
        if (e.code === -32602) return { jsonrpc: "2.0", id, error: { code: -32602, message: e.message } };
        return reply({ content: [{ type: "text", text: `Error: ${e.message}` }], isError: true });
      }
    case "resources/list":
      return reply({ resources: resources().map(({ file, ...r }) => r) });
    case "resources/read": {
      const r = resources().find((x) => x.uri === params?.uri);
      if (!r) return { jsonrpc: "2.0", id, error: { code: -32002, message: `resource not found: ${params?.uri}` } };
      return reply({ contents: [{ uri: r.uri, mimeType: r.mimeType, text: readFileSync(r.file, "utf8") }] });
    }
    default:
      if (id === undefined) return null; // a notification (notifications/initialized ...): no reply
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `method not found: ${method}` } };
  }
}

export async function serve() {
  // stdout carries only protocol messages
  console.log = (...a) => process.stderr.write(a.join(" ") + "\n");
  const rl = readline.createInterface({ input: process.stdin });
  const pending = new Set();
  rl.on("line", (line) => {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }) + "\n");
      return;
    }
    const p = handle(msg).then((res) => {
      if (res) process.stdout.write(JSON.stringify(res) + "\n");
    });
    pending.add(p);
    p.finally(() => pending.delete(p));
  });
  await new Promise((resolve) => rl.on("close", resolve));
  await Promise.all(pending);
}
