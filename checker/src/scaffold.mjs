// rssb init (set up a product) and rssb add (copy a component, shadcn-style, unchanged).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHECKER, DOCS, SPECS } from "./paths.mjs";

const START = "<!-- rssb:start -->";
const END = "<!-- rssb:end -->";

function copy(from, to, { force, done }) {
  if (existsSync(to) && !force && readFileSync(to, "utf8") !== readFileSync(from, "utf8")) {
    done.push({ file: to, action: "kept (differs; --force to replace)" });
    return;
  }
  mkdirSync(path.dirname(to), { recursive: true });
  const existed = existsSync(to);
  copyFileSync(from, to);
  done.push({ file: to, action: existed ? "updated" : "created" });
}

/** Set up a product folder: tokens.css, the preset, cn and the AGENTS.md block. */
export function init(dir, { force = false } = {}) {
  const done = [];
  const app = ["app", "src/app", "src/styles", "styles"].map((d) => path.join(dir, d)).find(existsSync) ?? path.join(dir, "app");
  copy(path.join(DOCS, "app", "tokens.css"), path.join(app, "tokens.css"), { force, done });
  for (const f of ["rssb-preset.cjs", "rssb-preset.d.cts"]) copy(path.join(DOCS, "registry", "tailwind", f), path.join(dir, f), { force, done });
  const lib = existsSync(path.join(dir, "src")) ? path.join(dir, "src", "lib") : path.join(dir, "lib");
  copy(path.join(DOCS, "lib", "cn.ts"), path.join(lib, "cn.ts"), { force, done });
  const block = `${START}\n${readFileSync(path.join(CHECKER, "skill", "AGENTS-block.md"), "utf8").trim()}\n${END}`;
  const agents = path.join(dir, "AGENTS.md");
  const prev = existsSync(agents) ? readFileSync(agents, "utf8") : "";
  const next = prev.includes(START) ? prev.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block) : `${prev}${prev && !prev.endsWith("\n") ? "\n" : ""}${prev ? "\n" : ""}${block}\n`;
  if (next !== prev) {
    writeFileSync(agents, next);
    done.push({ file: agents, action: prev ? (prev.includes(START) ? "block updated" : "block added") : "created" });
  } else done.push({ file: agents, action: "block up to date" });
  const next_steps = [
    `Load the tokens once, before Tailwind: @import "./tokens.css"; at the top of ${path.relative(dir, path.join(app, "globals.css"))} (or your global CSS).`,
    'Use the preset as the only one: import rssb from "./rssb-preset.cjs"; export default { presets: [rssb], content: [...] } in tailwind.config.ts (Tailwind CSS 3.4).',
    'Map "@/" to the project root (or src/) in tsconfig paths, so "@/components/ui/<id>" and "@/lib/cn" resolve.',
    "Copy components with rssb add <component>; check with rssb check <path>.",
  ];
  return { done, next_steps };
}

/** The registry files a component needs: its own file and every ./sibling it imports, recursively. */
export function registryFiles(id) {
  const ui = path.join(DOCS, "registry", "ui");
  const seen = new Set();
  const walk = (name) => {
    const file = ["tsx", "ts"].map((x) => path.join(ui, `${name}.${x}`)).find(existsSync);
    if (!file || seen.has(file)) return;
    seen.add(file);
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/from "\.\/([\w-]+)"/g)) walk(m[1]);
    for (const m of src.matchAll(/from "@\/components\/ui\/([\w-]+)"/g)) walk(m[1]);
  };
  walk(id);
  return [...seen];
}

/** Copy a component (and the registry files it imports) to <dir>/components/ui, unchanged. */
export function add(ids, dir, { force = false } = {}) {
  const done = [];
  const deps = new Set();
  const missing = [];
  const target = existsSync(path.join(dir, "src")) ? path.join(dir, "src", "components", "ui") : path.join(dir, "components", "ui");
  for (const id of ids) {
    const files = registryFiles(id);
    if (!files.length) {
      missing.push(id);
      continue;
    }
    for (const f of files) copy(f, path.join(target, path.basename(f)), { force, done });
    for (const f of files) {
      const spec = path.join(SPECS, `${path.basename(f).replace(/\.tsx?$/, "")}.spec.json`);
      if (existsSync(spec)) for (const d of JSON.parse(readFileSync(spec, "utf8")).import?.dependencies ?? []) if (/^@?[\w-]+\/?[\w-]*$/.test(d) && !d.startsWith("@/")) deps.add(d);
      for (const m of readFileSync(f, "utf8").matchAll(/from "(@radix-ui\/[\w-]+|react-dom)"/g)) if (m[1] !== "react-dom") deps.add(m[1]);
    }
  }
  return { done, dependencies: [...deps].sort(), missing };
}
