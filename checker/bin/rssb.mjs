#!/usr/bin/env node
// rssb: check a product's code and screens against the RSSB design system, fix what is certain,
// resolve a request to its layout, set a product up, copy components and see which copies are older
// than the repository, or serve the MCP tools.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { check, collectFiles, isUrl } from "../src/check.mjs";
import { annotation, formatText, score, scoreFiles, summary } from "../src/findings.mjs";
import { fixFiles } from "../src/fix.mjs";
import { findLayout } from "../src/layout.mjs";
import { add, init, status } from "../src/scaffold.mjs";
import { VERSION } from "../src/version.mjs";

const HELP = `rssb: the RSSB design system checker, RSSB design system v${VERSION}

  rssb check <path|url>...   lint rules on files; render rules on a URL, an .html file, or with --render
      --render               also render .tsx screens (or open URLs) and run the render rules
      --pattern <id>         the pattern the screen follows (list-page, dashboard ...); else detected
      --scope <selector>     render rules only inside this element (for example the docs previews)
      --theme light|dark     theme for the render rules (light)
      --json                 findings as JSON          --out <file>  also write the JSON there
      --ci                   GitHub annotations (on by itself in GitHub Actions)
      --fail-on error|warning|never   exit 1 when a finding of this severity or worse is found (error)
  rssb fix <path>...         apply the safe mechanical fixes in place (--dry-run prints them). A file in
                             stock Tailwind units (p-4 = 16px) is translated to the RSSB classes of the
                             same value (p-16); the scale found is printed
      --check-visual         render before and after, roll a file back if it got smaller than the RSSB
                             rule or than before by more than a step (on by default with Playwright;
                             --no-check-visual turns it off)
  rssb report <path|url>...  before and after rssb fix, with screenshots and a score (--out <dir>;
                             --rebuilt <dir> adds a third column: the skill's rebuild of each screen,
                             a file of the same name in that folder)
  rssb layout "<prompt>"     the intent, layout, pattern and components for a request (--json)
  rssb init [dir]            copy tokens.css, the preset, cn and the AGENTS.md block (--force)
  rssb add <component>...    copy registry components into components/ui (--dir <dir>, --force)
                             init and add start each copied file with a header line: the system
                             version and the file's path in the repository
  rssb status [dir]          the copied RSSB files, their version, and which are older than this
                             repository, with the command that updates them (--json)
  rssb version               the version of the RSSB design system in this repository
  rssb mcp                   the MCP server on stdio (for .mcp.json)

Exit codes: 0 clean (below --fail-on), 1 findings, 2 usage or runtime error.`;

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      if (["render", "json", "ci", "dry-run", "force", "fix", "no-fix", "help", "check-visual", "no-check-visual"].includes(k)) opts[k] = true;
      else opts[k] = argv[++i];
    } else opts._.push(a);
  }
  return opts;
}

const RANK = { warning: 1, error: 2 };
const failing = (findings, failOn) => (failOn === "never" ? [] : findings.filter((f) => (RANK[f.severity] ?? 2) >= (failOn === "warning" ? 1 : 2)));

async function cmdCheck(o) {
  if (!o._.length) throw usage("rssb check <path|url>...");
  const res = await check(o._, { render: o.render, pattern: o.pattern, scope: o.scope, theme: o.theme ?? "light" });
  if (!res.files.length && !res.urls.length) throw usage(`no files match ${o._.join(" ")}`);
  const ci = o.ci || process.env.GITHUB_ACTIONS === "true";
  const s = summary(res.findings);
  const sc = scoreFiles([...res.files.map((f) => path.relative(process.cwd(), f)), ...res.urls], res.findings);
  const payload = { score: sc, summary: s, findings: res.findings, files: res.files.length, urls: res.urls, skipped: res.skipped };
  if (o.out) writeFileSync(o.out, JSON.stringify(payload, null, 2));
  if (o.json) console.log(JSON.stringify(payload, null, 2));
  else {
    for (const f of res.findings) console.log(ci ? annotation(f) : formatText(f));
    const sk = new Map();
    for (const x of res.skipped) sk.set(x.reason, (sk.get(x.reason) ?? 0) + 1);
    for (const [r, n] of sk) console.log(`skipped ${n} file(s): ${r}`);
    console.log(`${s.total ? "FAIL" : "ok"}  rssb check: ${s.errors} error(s), ${s.warnings} warning(s), ${s.fixable} fixable, in ${res.files.length} file(s)${res.urls.length ? ` and ${res.urls.length} page(s)` : ""}; score ${sc}`);
  }
  return failing(res.findings, o["fail-on"] ?? "error").length ? 1 : 0;
}

async function cmdFix(o) {
  if (!o._.length) throw usage("rssb fix <path>...");
  const { files } = await collectFiles(o._);
  const checkVisual = o["no-check-visual"] ? false : o["check-visual"] ? true : "auto";
  const res = await fixFiles(files.filter((f) => /\.(tsx|jsx)$/.test(f)), { dryRun: o["dry-run"], checkVisual });
  let n = 0;
  for (const r of res) {
    if (!r.applied.length && !r.rolledBack && !r.notes?.length) continue;
    console.log(`${path.relative(process.cwd(), r.file)}${o["dry-run"] ? " (dry run)" : ""}`);
    if (r.scale) console.log(`  scale: ${r.scale.scale === "stock" ? "stock Tailwind, translated to the RSSB classes of the same value" : "RSSB"} (${r.scale.reason})`);
    if (r.rolledBack) {
      console.log(`  ROLLED BACK: the fix made the screen smaller (visual guard), so the file is left as it was:`);
      for (const p of r.guard.problems) console.log(`    ${p.why}`);
      console.log(`  ${r.proposed.length} fix(es) not applied; run rssb check and fix by hand`);
    }
    for (const a of r.applied) console.log(`  ${a}`);
    for (const x of r.notes ?? []) console.log(`  note: ${x}`);
    if (r.guard?.skipped && r.applied.length) console.log(`  visual guard skipped: ${r.guard.skipped}`);
    n += r.applied.length;
  }
  const back = res.filter((r) => r.rolledBack).length;
  console.log(`${o["dry-run"] ? "would apply" : "applied"} ${n} fix(es) in ${res.filter((r) => r.applied.length).length} of ${res.length} file(s)${back ? `; ${back} file(s) rolled back by the visual guard` : ""}. Run rssb check for what is left.`);
  return 0;
}

async function cmdReport(o) {
  if (!o._.length) throw usage("rssb report <path|url>... --out <dir>");
  const out = path.resolve(o.out ?? "rssb-report");
  const { renderTsx } = await import("../src/render-tsx.mjs");
  const { checkText } = await import("../src/static.mjs");
  const { checkPage, loadPlaywright } = await import("../src/render.mjs");
  const { writeReport } = await import("../src/report.mjs");
  const { detectPattern } = await import("../src/static.mjs");
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  const screens = [];
  const { files } = await collectFiles(o._.filter((t) => !isUrl(t)));
  const theme = o.theme ?? "light";
  try {
    for (const f of files.filter((x) => /\.(tsx|jsx)$/.test(x))) {
      let name = path.basename(f).replace(/\.(tsx|jsx)$/, "");
      if (screens.some((x) => x.name === name)) name = `${path.basename(path.dirname(f))}-${name}`;
      const label = path.relative(process.cwd(), f);
      const text = readFileSync(f, "utf8");
      const pattern = o.pattern ?? detectPattern(text, new Set(), undefined)?.id ?? null;
      const one = async (file, tag, shown = label) => {
        const findings = await checkText(readFileSync(file, "utf8"), shown, { pattern: o.pattern });
        const html = path.join(out, "html", `${name}-${tag}.html`);
        let shots = [];
        try {
          await renderTsx(file, { out: html, theme, title: `${name} (${tag})` });
          const r = await checkPage(html, { shots: path.join(out, "shots"), label: `${name}-${tag}`, browser, theme, pattern });
          findings.push(...r.findings.map((x) => ({ ...x, where: `${shown} ${x.selector}`, file: shown })));
          shots = r.shots;
        } catch (e) {
          findings.push({ rule: "render/not-rendered", severity: "warning", where: shown, found: String(e.message).split("\n")[0], expected: "a default export that renders", fix: "check the running app with rssb check <url>", file: shown, engine: "render", kind: "render", autofix: false });
        }
        return { findings, shots };
      };
      const before = await one(f, "before");
      let after = null;
      let applied = [];
      let fx = null;
      if (!o["no-fix"]) {
        const copy = path.join(out, "after", path.basename(f));
        mkdirSync(path.dirname(copy), { recursive: true });
        copyFileSync(f, copy);
        [fx] = await fixFiles([copy], { browser, checkVisual: o["no-check-visual"] ? false : "auto" });
        applied = fx.applied;
        after = await one(copy, "after");
      }
      let rebuild = null;
      const rb = o.rebuilt ? path.resolve(o.rebuilt, path.basename(f)) : null;
      if (rb && existsSync(rb)) rebuild = { ...(await one(rb, "rebuild", path.relative(process.cwd(), rb))), file: path.relative(process.cwd(), rb) };
      screens.push({ name, file: label, pattern, before, after, applied, rebuild, notes: fx?.notes ?? [], scale: fx?.scale ?? null, guard: fx?.guard ?? null, rolledBack: !!fx?.rolledBack, proposed: fx?.proposed ?? [] });
      console.log(`${label}: ${score(before.findings)}${after ? ` -> ${score(after.findings)}` : ""}${rebuild ? ` -> rebuild ${score(rebuild.findings)}` : ""} (${before.findings.length}${after ? ` -> ${after.findings.length}` : ""} findings, ${applied.length} fixes${fx?.rolledBack ? ", ROLLED BACK by the visual guard" : ""}; scale ${fx?.scale?.scale ?? "?"})`);
    }
    for (const u of o._.filter(isUrl)) {
      const r = await checkPage(u, { shots: path.join(out, "shots"), label: u.replace(/\W+/g, "_"), browser, theme, scope: o.scope, pattern: o.pattern ?? null });
      screens.push({ name: u, file: u, pattern: o.pattern ?? null, before: r, after: null, applied: [] });
      console.log(`${u}: ${score(r.findings)} (${r.findings.length} findings)`);
    }
  } finally {
    await browser.close();
  }
  const file = writeReport(out, screens, { title: o.title ?? "RSSB check", note: o.note ?? `${screens.length} screen(s), ${new Date().toISOString().slice(0, 10)}` });
  console.log(`report: ${path.relative(process.cwd(), file)}`);
  return 0;
}

function cmdLayout(o) {
  const prompt = o._.join(" ").trim();
  if (!prompt) throw usage('rssb layout "<prompt>"');
  const r = findLayout(prompt);
  if (o.json) return console.log(JSON.stringify(r, null, 2)), 0;
  console.log(`Request:     ${r.prompt}`);
  console.log(`Intent:      "${r.match.intent}" (confidence ${r.confidence})`);
  console.log(`Layout:      ${r.match.layout}`);
  console.log(`Pattern:     ${r.match.patternName} (specs/${r.match.pattern}.md)`);
  console.log(`Components:  ${r.match.components.join(", ")}`);
  if (r.rewrite) console.log(`Rewrite:     ${r.rewrite.build}`);
  if (r.gap) console.log(`RSSB-GAP:    ${r.gapRule}`);
  if (r.pattern?.donts.length) {
    console.log(`Don'ts:`);
    for (const d of r.pattern.donts) console.log(`  ${d.id} (${d.kind}) ${d.text}`);
  }
  if (r.alternatives.length) console.log(`Also close:  ${r.alternatives.map((a) => `"${a.intent}" (${a.pattern})`).join("; ")}`);
  return 0;
}

function cmdInit(o) {
  const dir = path.resolve(o._[0] ?? ".");
  const r = init(dir, { force: o.force });
  for (const d of r.done) console.log(`${d.action.padEnd(14)} ${path.relative(process.cwd(), d.file) || d.file}`);
  console.log("\nNext:");
  r.next_steps.forEach((s, i) => console.log(`  ${i + 1}. ${s}`));
  return 0;
}

function cmdStatus(o) {
  const dir = path.resolve(o._[0] ?? ".");
  if (!existsSync(dir)) throw usage(`rssb status [dir]: no such folder ${o._[0]}`);
  const r = status(dir);
  if (o.json) return console.log(JSON.stringify({ ...r, files: r.files.map((f) => ({ ...f, file: path.relative(dir, f.file) })) }, null, 2)), 0;
  console.log(`RSSB design system v${r.version} (this repository)\n`);
  const LABEL = { current: "up to date", older: "older", differs: "differs", newer: "newer", "no-source": "not in repo", "no-header": "no version" };
  for (const f of r.files) console.log(`${LABEL[f.state].padEnd(12)} ${(f.version ? `v${f.version}` : "-").padEnd(8)} ${path.relative(process.cwd(), f.file).padEnd(36)} ${f.source}`);
  const count = (s) => r.files.filter((f) => f.state === s).length;
  const parts = Object.keys(LABEL).filter((s) => count(s)).map((s) => `${count(s)} ${LABEL[s]}`);
  console.log(`\n${r.files.length} copied file(s)${parts.length ? `: ${parts.join(", ")}` : ""}.`);
  if (count("differs")) console.log("differs: the content is not the repository's. Copy it again; never edit a copied file.");
  if (count("no-header")) console.log("no version: copied by hand or before v0.1.0, so its version is unknown.");
  if (r.update.length) console.log(`Update:\n${r.update.map((c) => `  ${c}`).join("\n")}`);
  return 0;
}

function cmdVersion() {
  console.log(`RSSB design system v${VERSION}`);
  return 0;
}

function cmdAdd(o) {
  if (!o._.length) throw usage("rssb add <component>...");
  const r = add(o._, path.resolve(o.dir ?? "."), { force: o.force });
  for (const d of r.done) console.log(`${d.action.padEnd(14)} ${path.relative(process.cwd(), d.file)}`);
  if (r.dependencies.length) console.log(`\nInstall: npm install ${r.dependencies.join(" ")}`);
  if (r.missing.length) {
    console.error(`no such component: ${r.missing.join(", ")} (the ids are the file names in docs/registry/ui)`);
    return 2;
  }
  return 0;
}

class Usage extends Error {}
const usage = (m) => new Usage(m);

const [cmd, ...rest] = process.argv.slice(2);
const o = parseArgs(rest);
const commands = { check: cmdCheck, fix: cmdFix, report: cmdReport, layout: cmdLayout, init: cmdInit, add: cmdAdd, status: cmdStatus, version: cmdVersion };
try {
  if (cmd === "--version") process.exit(cmdVersion());
  if (!cmd || cmd === "help" || cmd === "--help" || o.help) {
    console.log(HELP);
    process.exit(cmd ? 0 : 2);
  }
  if (cmd === "mcp") {
    const { serve } = await import("../src/mcp.mjs");
    await serve();
  } else if (!commands[cmd]) {
    console.error(`unknown command: ${cmd}\n\n${HELP}`);
    process.exit(2);
  } else process.exitCode = await commands[cmd](o);
} catch (e) {
  console.error(e instanceof Usage ? `usage: ${e.message}` : `rssb: ${e.stack ?? e}`);
  process.exit(2);
}
