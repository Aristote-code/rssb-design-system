// rssb init (set up a product), rssb add (copy a component, shadcn-style, unchanged) and rssb status
// (which copies are older than the repository). Every copied file starts with one header line that
// names the system version and the file's path in the repository (src/version.mjs).
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CHECKER, DOCS, ROOT, SPECS } from "./paths.mjs";
import { VERSION, compareVersions, header, readHeader, stripHeader } from "./version.mjs";

const START = "<!-- rssb:start -->";
const END = "<!-- rssb:end -->";

/**
 * Copy one repository file with its header line. A copy whose content (header aside) differs from the
 * repository is kept unless force; --force replaces the whole file, so the header is never doubled.
 */
function copy(from, to, { force, done, by }) {
  const src = readFileSync(from, "utf8");
  const next = header(to, from, by) + src;
  const existed = existsSync(to);
  if (existed) {
    const prev = readFileSync(to, "utf8");
    if (prev === next) {
      done.push({ file: to, action: "up to date" });
      return;
    }
    if (!force && stripHeader(prev) !== src) {
      done.push({ file: to, action: "kept (differs; --force to replace)" });
      return;
    }
  }
  mkdirSync(path.dirname(to), { recursive: true });
  writeFileSync(to, next);
  done.push({ file: to, action: existed ? "updated" : "created" });
}

/** Set up a product folder: tokens.css, the preset, cn and the AGENTS.md block. */
export function init(dir, { force = false } = {}) {
  const done = [];
  const app = ["app", "src/app", "src/styles", "styles"].map((d) => path.join(dir, d)).find(existsSync) ?? path.join(dir, "app");
  const by = "init";
  copy(path.join(DOCS, "app", "tokens.css"), path.join(app, "tokens.css"), { force, done, by });
  for (const f of ["rssb-preset.cjs", "rssb-preset.d.cts"]) copy(path.join(DOCS, "registry", "tailwind", f), path.join(dir, f), { force, done, by });
  const lib = existsSync(path.join(dir, "src")) ? path.join(dir, "src", "lib") : path.join(dir, "lib");
  copy(path.join(DOCS, "lib", "cn.ts"), path.join(lib, "cn.ts"), { force, done, by });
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

/** Copy a component (and the registry files it imports) to <dir>/components/ui, unchanged but for the header line. */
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
    for (const f of files) copy(f, path.join(target, path.basename(f)), { force, done, by: "add" });
    for (const f of files) {
      const spec = path.join(SPECS, `${path.basename(f).replace(/\.tsx?$/, "")}.spec.json`);
      if (existsSync(spec)) for (const d of JSON.parse(readFileSync(spec, "utf8")).import?.dependencies ?? []) if (/^@?[\w-]+\/?[\w-]*$/.test(d) && !d.startsWith("@/")) deps.add(d);
      for (const m of readFileSync(f, "utf8").matchAll(/from "(@radix-ui\/[\w-]+|react-dom)"/g)) if (m[1] !== "react-dom") deps.add(m[1]);
    }
  }
  return { done, dependencies: [...deps].sort(), missing };
}

const SKIP_DIRS = new Set(["node_modules", "out", "dist", "build", "coverage"]);
const CODE = /\.(tsx?|css|c?js|mjs|cts|mts)$/;

/** Files under dir that may be copies: code and CSS, outside dependencies, builds and dot folders. */
function productFiles(dir, out = [], depth = 0) {
  if (depth > 8) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) productFiles(p, out, depth + 1);
    else if (e.isFile() && CODE.test(e.name)) out.push(p);
  }
  return out;
}

/**
 * The RSSB files copied into a product, and how each compares with the repository:
 *   current    the repository's version and content
 *   older      copied from an earlier version
 *   differs    the repository's version, but the content is not the repository's (edited by hand,
 *              or the repository changed after it was copied)
 *   newer      copied from a later version than this repository (update the repository)
 *   no-source  the repository no longer has the file
 *   no-header  a component file with a registry name but no header: copied by hand or before v0.1.0
 * update: the commands that bring the older, differing and unversioned copies up to date.
 */
export function status(dir) {
  const files = [];
  const ui = new Set(readdirSync(path.join(DOCS, "registry", "ui")));
  for (const file of productFiles(dir)) {
    const text = readFileSync(file, "utf8");
    const h = readHeader(text);
    if (!h) {
      if (path.basename(path.dirname(file)) === "ui" && path.basename(path.dirname(path.dirname(file))) === "components" && ui.has(path.basename(file))) {
        files.push({ file, version: null, source: `docs/registry/ui/${path.basename(file)}`, by: "add", state: "no-header" });
      }
      continue;
    }
    const from = path.join(ROOT, ...h.source.split("/"));
    const cmp = compareVersions(h.version, VERSION);
    const state = !existsSync(from) ? "no-source" : cmp < 0 ? "older" : cmp > 0 ? "newer" : stripHeader(text) === readFileSync(from, "utf8") ? "current" : "differs";
    files.push({ file, ...h, state });
  }
  files.sort((a, b) => a.file.localeCompare(b.file));
  const stale = files.filter((f) => ["older", "differs", "no-header"].includes(f.state));
  const ids = [...new Set(stale.filter((f) => f.by === "add").map((f) => path.basename(f.source).replace(/\.tsx?$/, "")))];
  const update = [...(stale.some((f) => f.by === "init") ? ["npx rssb init --force"] : []), ...(ids.length ? [`npx rssb add ${ids.join(" ")} --force`] : [])];
  return { version: VERSION, files, update };
}
