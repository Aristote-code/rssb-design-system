// Self-test for scripts/lint-usage.mjs. Exit 1 on any failure.
// Usage: npm run test:lint-usage
//
// 1. Fixtures: good.tsx and good.css have 0 findings; bad.tsx and bad.css have exactly the
//    findings their `expect:` markers name (a marker names the findings on the next line),
//    and bad.tsx alone triggers every rule.
// 2. No false positives on real usage: every component docs page and fixtures page
//    (app/components/**/page.tsx) and the Icons page lint clean; the registry source is skipped
//    with a stated reason (tests/<id>.test.mjs checks its classes), and so is a product's
//    components/ui copy while it is byte-identical to the registry source (an edited copy is linted).
// 3. CLI: exit codes and the `file:line rule message (fix hint)` output format.
// 4. Docs examples: every ```tsx / ```css block in specs/*.md and DESIGN.md lints clean,
//    except blocks tagged `bad`, which must trigger the rules listed after `bad`
//    (```tsx bad raw-button colour-literal). DESIGN.md "Do:" snippets lint clean.
import { spawnSync } from "node:child_process";
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { RULES, excludedReason, format, lintText } from "./lint-usage.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(here, "..");
const ROOT = path.join(DOCS, "..");
const FIX = path.join(here, "__fixtures__", "lint-usage");
const relDocs = (p) => path.relative(DOCS, p);

let failures = 0;
const check = (ok, label, detail = []) => {
  if (!ok) failures++;
  console.log(`${ok ? "pass" : "FAIL"}  ${label}`);
  if (!ok) for (const d of detail) console.log(`        ${d}`);
};
const lintFile = (p) => lintText(readFileSync(p, "utf8"), relDocs(p));

// ---- 1. Fixtures ----------------------------------------------------------------------------
console.log("\nFIXTURES");
for (const f of ["good.tsx", "good.css"]) {
  const r = lintFile(path.join(FIX, f));
  check(r.length === 0, `${f}: 0 findings (got ${r.length})`, r.map(format));
}
function expected(text) {
  const out = new Set();
  text.split("\n").forEach((line, i) => {
    const m = /^\s*(?:\/\/|\/\*|\{\/\*)\s*expect:\s*([a-z-]+(?:\s*,\s*[a-z-]+)*)/.exec(line);
    if (m) for (const rule of m[1].split(",")) out.add(`${i + 2}|${rule.trim()}`);
  });
  return out;
}
const covered = new Set();
for (const f of ["bad.tsx", "bad.css"]) {
  const p = path.join(FIX, f);
  const r = lintFile(p);
  const want = expected(readFileSync(p, "utf8"));
  const got = new Set(r.map((x) => `${x.line}|${x.rule}`));
  const missing = [...want].filter((k) => !got.has(k)).map((k) => `missing  line ${k.replace("|", " ")}`);
  const extra = r.filter((x) => !want.has(`${x.line}|${x.rule}`)).map((x) => `unexpected  ${format(x)}`);
  check(!missing.length && !extra.length, `${f}: findings match the ${want.size} expect markers (${r.length} findings)`, [...missing, ...extra]);
  if (f === "bad.tsx") {
    r.forEach((x) => covered.add(x.rule));
    const notHit = RULES.filter((rule) => !covered.has(rule));
    check(!notHit.length, `bad.tsx triggers every rule (${RULES.length})`, notHit.map((x) => `never triggered: ${x}`));
  }
}

// ---- 2. Real usage --------------------------------------------------------------------------------
console.log("\nREAL USAGE");
{
  // Every component page and fixtures page (discovered) and the Icons page.
  const pages = [...globSync("app/components/**/page.tsx", { cwd: DOCS }).sort(), "app/foundations/icons/page.tsx"];
  for (const rel of pages) {
    const r = lintFile(path.join(DOCS, rel));
    check(r.length === 0, `${rel}: 0 findings (got ${r.length})`, r.map(format));
  }
  const reason = excludedReason("registry/ui/button.tsx");
  check(Boolean(reason), `registry/ui/button.tsx is skipped: ${reason}`);

  // A product's components/ui copy: skipped while byte-identical to the registry source, linted
  // once edited (compared against the registry, not trusted by its folder name).
  const product = mkdtempSync(path.join(os.tmpdir(), "rssb-lint-copy-"));
  try {
    mkdirSync(path.join(product, "components", "ui"), { recursive: true });
    const source = readFileSync(path.join(DOCS, "registry", "ui", "button.tsx"));
    const same = path.join(product, "components", "ui", "button.tsx");
    writeFileSync(same, source);
    const edited = path.join(product, "components", "ui", "top-bar.tsx");
    writeFileSync(edited, `${readFileSync(path.join(DOCS, "registry", "ui", "top-bar.tsx"), "utf8")}\n// edited\n`);
    const own = path.join(product, "components", "ui", "my-widget.tsx");
    writeFileSync(own, "export const W = () => <button className=\"p-16\">Go</button>;\n");
    check(Boolean(excludedReason(same)), `an unchanged components/ui copy is skipped: ${excludedReason(same)}`);
    check(excludedReason(edited) === null, "an edited components/ui copy is linted");
    check(excludedReason(own) === null && lintText(readFileSync(own, "utf8"), own).some((f) => f.rule === "raw-element"), "a components/ui file with no registry source is linted");
    const cli = spawnSync(process.execPath, [path.join(here, "lint-usage.mjs"), same, edited], { cwd: DOCS, encoding: "utf8" });
    check(/skipped 1 file\(s\): unchanged copy/.test(cli.stdout) && /in 1 file\(s\)/.test(cli.stdout), "the CLI skips the unchanged copy with its reason and lints the edited one", [cli.stdout.trim().split("\n").slice(-2).join(" / ")]);
  } finally {
    rmSync(product, { recursive: true, force: true });
  }
}

// ---- 3. CLI ------------------------------------------------------------------------------------------
console.log("\nCLI");
{
  const run = (file) => spawnSync(process.execPath, [path.join(here, "lint-usage.mjs"), file], { cwd: DOCS, encoding: "utf8" });
  const bad = run("scripts/__fixtures__/lint-usage/bad.tsx");
  const lines = bad.stdout.split("\n").filter((l) => l.startsWith("scripts/"));
  const LINE = /^\S+:\d+ [a-z-]+ .+ \(.+\)$/;
  check(bad.status === 1, `exit 1 when there are findings (got ${bad.status})`);
  check(lines.length > 0 && lines.every((l) => LINE.test(l)), `every finding reads "file:line rule message (fix hint)" (${lines.length} lines)`, lines.filter((l) => !LINE.test(l)));
  const good = run("scripts/__fixtures__/lint-usage/good.tsx");
  check(good.status === 0, `exit 0 when clean (got ${good.status})`, [good.stdout]);
}

// ---- 4. Docs examples ----------------------------------------------------------------------------------
console.log("\nDOCS EXAMPLES");
/** Turn a snippet into a lintable file: [text, extension, line offset]. */
function asFile(code, lang) {
  if (lang === "css") return /\{/.test(code) ? [code, "css", 0] : [`.snippet {\n${code}\n}`, "css", 1];
  if (/^\s*(import|export|function|const|let)\b/m.test(code)) return [code, "tsx", 0];
  return [`<>\n${code}\n</>`, "tsx", 1];
}
function lintSnippet(code, lang, where) {
  const [text, ext, offset] = asFile(code, lang);
  return lintText(text, `${where}.${ext}`).map((f) => ({ ...f, line: f.line - offset }));
}
const mdFiles = [path.join(ROOT, "DESIGN.md"), ...globSync("*.md", { cwd: path.join(ROOT, "specs") }).map((f) => path.join(ROOT, "specs", f))];
for (const md of mdFiles) {
  const name = path.relative(ROOT, md);
  const text = readFileSync(md, "utf8");
  let good = 0;
  let bad = 0;
  for (const m of text.matchAll(/^```(tsx|jsx|css)([^\n]*)\n([\s\S]*?)^```/gm)) {
    const [, lang, info, code] = m;
    const line = text.slice(0, m.index).split("\n").length;
    const where = `${name}:${line}`;
    const r = lintSnippet(code, lang === "css" ? "css" : "tsx", where);
    const words = info.trim().split(/\s+/).filter(Boolean);
    if (words[0] === "bad") {
      bad++;
      const want = words.slice(1);
      const unknown = want.filter((w) => !RULES.includes(w));
      const missing = want.filter((w) => !r.some((f) => f.rule === w));
      check(!unknown.length && !missing.length, `${where} bad example${want.length ? ` triggers ${want.join(", ")}` : " (review only: no rule can catch it)"}`, [...unknown.map((u) => `unknown rule ${u}`), ...missing.map((x) => `not triggered: ${x}`)]);
    } else {
      good++;
      check(r.length === 0, `${where} example lints clean`, r.map(format));
    }
  }
  // Inline "Do:" snippets (DESIGN.md do/don't pairs).
  let dos = 0;
  let donts = 0;
  let caught = 0;
  text.split("\n").forEach((lineText, i) => {
    const m = /^\s*(?:-\s*)?(Do|Don't):\s*(.*)$/.exec(lineText);
    if (!m) return;
    for (const span of m[2].matchAll(/`([^`]+)`/g)) {
      const s = span[1].trim();
      let code = null;
      let lang = "tsx";
      if (s.startsWith("<")) code = s;
      else if (/^[a-zA-Z-]+=/.test(s)) code = `<div ${s} />`;
      else if (/^[\w-]+\s*:\s*[^:]+;?$/.test(s) && !/-\[/.test(s)) [code, lang] = [s.endsWith(";") ? s : s + ";", "css"];
      if (!code) continue;
      const r = lintSnippet(code, lang, `${name}:${i + 1}`);
      if (m[1] === "Do") {
        dos++;
        check(r.length === 0, `${name}:${i + 1} Do snippet lints clean`, r.map(format));
      } else {
        donts++;
        if (r.length) caught++;
      }
    }
  });
  if (dos || donts) console.log(`info  ${name}: ${dos} Do snippets checked; linter catches ${caught} of ${donts} Don't snippets (the rest are review-only)`);
  if (name.startsWith("specs")) {
    check(good >= 4 && bad >= 2, `${name}: ${good} lintable good blocks (>= 4), ${bad} bad blocks (>= 2)`);
  }
}

console.log(failures ? `\n${failures} check(s) failed` : "\nAll lint:usage self-tests pass");
process.exit(failures ? 1 : 0);
