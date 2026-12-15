// Self-test of the RSSB checker. Exit 1 on any failure.
// Usage: node checker/test/run.mjs (or, from docs/: npm run test:checker)
//   RULES     the loader reads every source: 51 global rules (33 lint, 6 render, 12 review, as the page
//             states), 65 intents, 15 patterns with their Don'ts, 12 layouts, the lint-usage rules
//   CASES     every rule the static engine checks has a failing and a passing case
//   SPECS     every good example in specs/*.md has no static error; every bad example triggers the
//             automated global/ and pattern/ rules its "Fix:" line names
//   FIX       rssb fix on the IMISANZU claims queue: certain fixes applied, the result still parses,
//             no fixable finding left, the score goes up, a second run changes nothing; the scale of
//             each fixture is detected, a stock-Tailwind file is translated to the same values
//             (p-4 -> p-16, never snapped to 4px), status words in sentence case, a file on the RSSB
//             scale keeps its values; every IMISANZU fixture is fixed once and only once
//   GUARD     (Playwright) the visual guard passes the fixtures and rolls back a fix that shrinks a screen
//   CLI       exit codes 0 / 1 / 2, --fail-on, GitHub annotations, layout --json
//   MCP       stdio handshake, tools/list, one tool call, resources
//   LAYOUT    10 sample prompts resolve to the right intent; a prompt that fits nothing says RSSB-GAP
//   RENDER    (Playwright) the reference screen renders clean; the faulty one shows the render rules;
//             padding flush with a frame's edge, a list measured after it loads, a dashboard preview,
//             a modal's focus guard ahead of the skip link, a touch target widened by a ::before
//   DOCS      the docs examples and pages have no finding (test/docs-baseline.json is empty and stays so)
//   PAGE      the rule-enforcement page names every command and tool, and the numbers it states
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHECKER, DOCS, ROOT, SPECS, requireDocs } from "../src/paths.mjs";
import { loadRules } from "../src/rules.mjs";
import { AUTOMATED, checkText } from "../src/static.mjs";
import { score } from "../src/findings.mjs";
import { fixText } from "../src/fix.mjs";
import { findLayout } from "../src/layout.mjs";
import { CASES, wrap } from "./rule-cases.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.join(CHECKER, "bin", "rssb.mjs");
let failures = 0;
const check = (ok, label, detail = []) => {
  if (!ok) failures++;
  console.log(`${ok ? "pass" : "FAIL"}  ${label}`);
  if (!ok) for (const d of [].concat(detail).slice(0, 25)) console.log(`        ${d}`);
  return ok;
};
const section = (s) => console.log(`\n${s}`);
const only = process.argv.slice(2).map((s) => s.toUpperCase());
const run = (name) => !only.length || only.includes(name);

// ---- RULES ------------------------------------------------------------------------------------
const R = loadRules();
if (run("RULES")) {
  section("RULES");
  const kinds = { lint: 0, render: 0, review: 0 };
  for (const g of R.global) kinds[g.kind]++;
  const st = R.stated.global;
  check(R.global.length === 51 && st && st.total === R.global.length && st.lint === kinds.lint && st.render === kinds.render && st.review === kinds.review, `global rules: ${R.global.length} (${kinds.lint} lint, ${kinds.render} render, ${kinds.review} review), as patterns-overview.md states (${st?.total}, ${st?.lint}/${st?.render}/${st?.review})`);
  check(R.intents.length === 65 && R.intents.length === R.stated.intents, `intents: ${R.intents.length}, as prompt-to-layout.md states (${R.stated.intents})`);
  check(R.intents.every((i) => i.layout && /^L\d+$/.test(i.layout) && i.pattern && i.components.length), "every intent has a layout, a pattern and components");
  check(R.rewrites.length === 5 && R.steps.length === 5, `vague-prompt rewrites: ${R.rewrites.length}; resolution steps: ${R.steps.length}`);
  check(R.patterns.length === 15 && R.patterns.every((p) => p.rules.length >= 11 && p.layout), `patterns with Don'ts: ${R.patterns.length}; each has 11 or more rules and a layout (${R.patternRules.length} pattern rules)`);
  check(R.layouts.length === 12 && R.layouts.every((l) => l.donts.length >= 3 && l.parts.length), `layouts: ${R.layouts.length} (L1 to L12), each with Don'ts and parts (${R.layoutRules.length} layout review items)`);
  const lu = R.lintUsage.map((r) => r.id);
  check(lu.length === 23 && lu.every((id) => R.byId.has(id)), `lint-usage rules: ${lu.length}`);
  const unknown = [...AUTOMATED.static, ...Object.keys(AUTOMATED.coveredBy), ...Object.values(AUTOMATED.coveredBy)].filter((id) => !R.byId.has(id));
  check(!unknown.length, `every automated rule id exists in a rule source (${AUTOMATED.static.length} static)`, unknown);
  const dup = R.patternRules.map((r) => r.id).filter((id, i, a) => a.indexOf(id) !== i);
  check(!dup.length, "pattern rule ids are unique", dup);
}

// ---- CASES ------------------------------------------------------------------------------------
if (run("CASES")) {
  section("CASES");
  const have = new Set(CASES.map((c) => c.rule));
  const missing = AUTOMATED.static.filter((r) => !have.has(r));
  check(!missing.length, `every static rule has a case (${AUTOMATED.static.length})`, missing);
  const bad = [];
  for (const c of CASES) {
    const b = await checkText(wrap(c.bad), "case.tsx", { pattern: c.pattern });
    const g = await checkText(wrap(c.good), "case.tsx", { pattern: c.pattern });
    if (!b.some((f) => f.rule === c.rule)) bad.push(`${c.rule}: the failing case does not trigger it (got ${b.map((f) => f.rule).join(", ") || "nothing"})`);
    if (g.some((f) => f.rule === c.rule)) bad.push(`${c.rule}: the passing case triggers it`);
  }
  check(!bad.length, `${CASES.length} rules: the failing case triggers the rule, the passing case does not`, bad);
  // the false positives fixed in E5b stay fixed, and the rules still catch the real thing
  const REFINED = [
    ["global/two-primaries", false, `<><Button size="sm">Submit claim</Button><Button>Submit claim</Button><Button size="lg">Submit claim</Button></>`, "the same Button at three sizes is a size specimen"],
    ["global/two-primaries", true, `<><Button size="sm">Submit claim</Button><Button>Save draft</Button></>`, "two different primaries are still two"],
    ["global/two-primaries", false, `{[1, 2].map((n) => <div key={n} lang={n === 1 ? "rw" : "fr"}><Button>Ohereza</Button></div>)}`, "one action bar in several languages"],
    ["global/disabled-submit", false, `<Button disabled={state === "disabled"}>Save</Button>`, "a cell of a states table"],
    ["global/disabled-submit", true, `<Button disabled={!ready}>Save</Button>`, "a gate is still a gate"],
    ["global/status-colour-only", false, `<span aria-hidden="true"><span className="block size-12 rounded-full bg-primary" /></span>`, "a dot inside aria-hidden is decoration"],
    ["global/title-case", false, `<Link href="/h">Kibagabaga Hospital</Link>`, "a capital after a name is part of the name"],
    ["global/title-case", true, `<Link href="/h">Claim Details</Link>`, "Title Case is still Title Case"],
    ["pattern/review-document-in-modal", false, `<Modal open><ModalContent><DocumentViewer label="Statement" pages={[]} /></ModalContent></Modal>`, "reading a statement in a Modal is allowed (document-viewer.md)"],
    ["pattern/review-document-in-modal", true, `<Modal open><ModalContent><DocumentViewer label="ID card" pages={[]} /><Button>Approve</Button></ModalContent></Modal>`, "a decision on a document in a Modal"],
  ];
  const wrong = [];
  for (const [rule, fires, code, why] of REFINED) {
    const got = (await checkText(wrap(code), "case.tsx")).some((f) => f.rule === rule);
    if (got !== fires) wrong.push(`${rule}: ${why}: expected ${fires ? "a finding" : "none"}`);
  }
  const early = `import { Button } from "@/components/ui/button";\nexport function Steps({ done }: { done: boolean }) {\n  if (done) {\n    return <Button>Save password</Button>;\n  }\n  return <Button>Continue</Button>;\n}\n`;
  if ((await checkText(early, "case.tsx")).some((f) => f.rule === "global/two-primaries")) wrong.push("global/two-primaries: an early return is another screen");
  // Illustrations are aria-hidden decoration even where the Canvas that hides them is in another
  // component or file (a part like the Pointer, a helper row of a drawing): their dots are not a status.
  const dotPart = `export function Marker() {\n  return (\n    <span className="flex">\n      <span className="block size-4 rounded-full bg-primary" />\n    </span>\n  );\n}\n`;
  const statusDot = (file, code = dotPart) => checkText(code, file).then((fs) => fs.some((f) => f.rule === "global/status-colour-only"));
  const ILLUSTRATION = [
    ["docs/registry/illustrations/parts.tsx", false, "a part in the illustrations registry"],
    ["components/illustrations/no-activity.tsx", false, "an illustration copied into a product"],
    ["components/sms/marker.tsx", true, "the same bare dot on a screen is still colour alone"],
  ];
  for (const [file, fires, why] of ILLUSTRATION) if ((await statusDot(file)) !== fires) wrong.push(`global/status-colour-only: ${why} (${file}): expected ${fires ? "a finding" : "none"}`);
  const drawn = `import { Canvas } from "./parts";\nfunction Entry() {\n  return <span className="block size-8 rounded-full bg-surface" />;\n}\nexport function Drawing() {\n  return <Canvas name="x"><Entry /></Canvas>;\n}\n`;
  if (await statusDot("app/drawing.tsx", drawn)) wrong.push("global/status-colour-only: a file drawn on the illustrations' Canvas is decoration");
  if (await statusDot("case.tsx", wrap(`<Canvas name="x"><span className="block size-8 rounded-full bg-primary" /></Canvas>`))) wrong.push("global/status-colour-only: a dot inside a Canvas is decoration");
  check(!wrong.length, `${REFINED.length + ILLUSTRATION.length + 4} refined cases: specimens, translations, state cells, decoration (aria-hidden, illustrations), names and reading are not flagged; the real faults are`, wrong);
}

// ---- SPECS ------------------------------------------------------------------------------------
// Good examples in the rules that a checker rule flags: real conflicts for the design-system owner,
// listed so the test stays green while they are open. Each names the example and the rule.
// None is open: E5b fixed button.md (the empty state is an EmptyState) and scroll-area.md (the colour
// is on a wrapper). A new one fails the test.
const KNOWN_CONFLICTS = [];
if (run("SPECS")) {
  section("SPECS");
  const auto = new Set(AUTOMATED.static);
  const patterns = new Set(R.patterns.map((p) => p.id));
  let good = 0;
  let badBlocks = 0;
  const fp = [];
  const miss = [];
  const conflicts = [];
  for (const f of readdirSync(SPECS).filter((x) => x.endsWith(".md"))) {
    const t = readFileSync(path.join(SPECS, f), "utf8");
    const pattern = patterns.has(f.replace(".md", "")) ? f.replace(".md", "") : undefined;
    for (const m of t.matchAll(/```tsx( bad[^\n]*)?\n([\s\S]*?)```\n([\s\S]*?)(?=```|\n## |$)/g)) {
      const found = (await checkText(m[2], `${f}.tsx`, { pattern })).filter((x) => x.engine === "static");
      if (!m[1]) {
        good++;
        for (const x of found.filter((y) => y.severity === "error")) {
          const k = KNOWN_CONFLICTS.find(([file, rule]) => file === f && rule === x.rule);
          (k ? conflicts : fp).push(`${f}: ${x.rule} ${x.found}`);
        }
      } else {
        badBlocks++;
        const named = [...m[3].split("\n").filter((l) => l.startsWith("Fix:")).join(" ").matchAll(/`((?:global|pattern)\/[\w-]+)`/g)].map((x) => x[1]).filter((r) => auto.has(r));
        const got = new Set(found.map((x) => x.rule));
        for (const r of named) if (!got.has(r)) miss.push(`${f}: a bad example names ${r} but the checker does not report it (got ${[...got].join(", ") || "nothing"})`);
      }
    }
  }
  check(!fp.length, `${good} good examples in specs/*.md: no static error`, fp);
  check(conflicts.length === KNOWN_CONFLICTS.length, `known conflicts between a good example and a rule, for the design-system owner: ${conflicts.length}`, conflicts.length === KNOWN_CONFLICTS.length ? [] : ["a known conflict was fixed or changed: update KNOWN_CONFLICTS", ...conflicts]);
  for (const c of conflicts) console.log(`        open: ${c}`);
  check(!miss.length, `${badBlocks} bad examples: every automated rule their Fix line names is reported`, miss);
}

// ---- FIX --------------------------------------------------------------------------------------
if (run("FIX")) {
  section("FIX");
  const file = path.join(CHECKER, "fixtures", "imisanzu", "claims-queue.tsx");
  const before = readFileSync(file, "utf8");
  const fb = await checkText(before, "claims-queue.tsx");
  const { text: after, applied } = await fixText(before, file);
  const fa = await checkText(after, "claims-queue.tsx");
  const ts = requireDocs("typescript");
  const diag = ts.transpileModule(after, { fileName: "x.tsx", reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.ReactJSX } }).diagnostics ?? [];
  check(applied.length >= 30, `rssb fix applies the certain fixes to the claims queue (${applied.length})`);
  check(!diag.length, "the fixed file still parses", diag.map((d) => ts.flattenDiagnosticMessageText(d.messageText, " ")));
  check(fb.some((f) => f.autofix) && !fa.some((f) => f.autofix), `no fixable finding is left (${fb.filter((f) => f.autofix).length} before, ${fa.filter((f) => f.autofix).length} after)`, fa.filter((f) => f.autofix).map((f) => `${f.rule} ${f.found}`));
  check(score(fa) > score(fb) && fa.length < fb.length, `the score goes up: ${score(fb)} -> ${score(fa)} (${fb.length} -> ${fa.length} findings)`);
  const again = await fixText(after, file);
  check(again.text === after && !again.applied.length, "a second rssb fix changes nothing", again.applied);
  const refs = ["Users", "Clock", "CheckCircle"].every((n) => after.includes(`${n}`) && new RegExp(`import \\{[^}]*\\b${n}\\b`).test(after));
  check(refs, "icon imports still used as values (icon: Users) are kept");
  // scale
  const { detectScale } = await import("../src/scale.mjs");
  const { loadContext } = await (await import("../src/static.mjs")).lintUsage();
  const lctx = loadContext();
  const fx = (n) => path.join(CHECKER, "fixtures", "imisanzu", n);
  const scales = { "claims-queue.tsx": "stock", "member-dashboard.tsx": "stock", "add-beneficiary-modal.tsx": "stock", "case-review.tsx": "rssb", "reference/claims-queue.tsx": "rssb" };
  const sw = Object.entries(scales).filter(([n, want]) => detectScale(readFileSync(fx(n), "utf8"), fx(n), lctx).scale !== want);
  check(!sw.length, "the scale of each fixture is detected (stock Tailwind or RSSB)", sw.map(([n, w]) => `${n}: expected ${w}`));
  const snippet = `export function S() {\n  return (\n    <div className="p-4 gap-3">\n      <div className="rounded-lg bg-white p-6 shadow-sm">\n        <h1 className="text-2xl font-bold text-gray-900">Applications</h1>\n        <p className="text-sm font-semibold">Total</p>\n        <div className="h-10 w-10 py-1.5" />\n        <span className="rounded bg-orange-100 px-2 text-xs uppercase">{r.status}</span>\n      </div>\n    </div>\n  );\n}\nconst r = { status: "TO BE REVIEWED" };\n`;
  const tr = await fixText(snippet, "snippet.tsx");
  const want = ["p-16 gap-12", "rounded-md bg-surface p-24 shadow-subtle", "text-feature-bold text-primary", "text-caption-bold", "h-40 w-40 py-8", "status: \"To be reviewed\""];
  check(tr.scale.scale === "stock" && want.every((w) => tr.text.includes(w)) && !/\buppercase\b/.test(tr.text), "a stock-Tailwind file is translated to the same values: p-4 -> p-16, gap-3 -> gap-12, p-6 -> p-24, rounded-lg (8px) -> rounded-md, text-2xl font-bold -> text-feature-bold, h-10 -> h-40, py-1.5 -> py-8, uppercase status -> sentence case", want.filter((w) => !tr.text.includes(w)).concat(tr.text.split("\n").slice(2, 9)));
  const rssbSnippet = `export function S() {\n  return <div className="flex gap-16 p-24 bg-surface text-content-regular"><span className="p-4 text-secondary">x</span></div>;\n}\n`;
  const rt = await fixText(rssbSnippet, "snippet.tsx");
  check(rt.scale.scale === "rssb" && rt.text === rssbSnippet, "a file on the RSSB scale keeps its values (p-4 stays 4px, p-24 stays p-24)", [rt.text]);
  check(after.includes(`className="absolute right-12 top-12 text-muted"`), "an icon moved to the RSSB Icon keeps its position classes (the search icon stays in its field)");
  check(/status: "To be reviewed"/.test(after) && !/"TO BE REVIEWED"/.test(after), "UPPERCASE status words given to a status pill are written in sentence case");
  const once = [];
  for (const n of ["claims-queue.tsx", "member-dashboard.tsx", "case-review.tsx", "add-beneficiary-modal.tsx"]) {
    const t1 = await fixText(readFileSync(fx(n), "utf8"), fx(n));
    const t2 = await fixText(t1.text, fx(n));
    if (t2.text !== t1.text) once.push(`${n}: a second run changed ${t2.applied.slice(0, 3).join("; ")}`);
    if (!t1.applied.length) once.push(`${n}: nothing applied`);
  }
  check(!once.length, "each IMISANZU fixture gets fixes, and a second rssb fix changes nothing", once);
}

// ---- CLI --------------------------------------------------------------------------------------
if (run("CLI")) {
  section("CLI");
  const tmp = mkdtempSync(path.join(os.tmpdir(), "rssb-test-"));
  const clean = path.join(tmp, "clean.tsx");
  const dirty = path.join(tmp, "dirty.tsx");
  writeFileSync(clean, wrap(`<Button>Send claim</Button>`).replace("export function", 'import { Button } from "@/components/ui/button";\n\nexport function'));
  writeFileSync(dirty, wrap(`<div className="bg-[#ffffff] p-6" onClick={() => {}}>SUBMIT</div>`));
  const cli = (...args) => spawnSync(process.execPath, [BIN, ...args], { encoding: "utf8", env: { ...process.env, GITHUB_ACTIONS: "" } });
  let r = cli("check", clean);
  check(r.status === 0, `check on a clean file exits 0 (${r.status})`, r.stdout.split("\n").slice(-3));
  r = cli("check", dirty);
  check(r.status === 1 && /colour-literal|global\/clickable-div/.test(r.stdout), `check on a faulty file exits 1 (${r.status})`);
  r = cli("check", dirty, "--fail-on", "never");
  check(r.status === 0, `--fail-on never exits 0 (${r.status})`);
  r = cli("check", dirty, "--ci");
  check(/^::error file=.*,line=\d+,title=/m.test(r.stdout), "--ci writes GitHub annotations");
  r = cli("check", dirty, "--json");
  let json = null;
  try {
    json = JSON.parse(r.stdout);
  } catch {}
  check(json && json.findings.length && json.findings.every((f) => f.rule && f.severity && f.where && f.found && "expected" in f && "fix" in f), "--json findings have rule, severity, where, found, expected, fix");
  r = cli();
  check(r.status === 2, `no command exits 2 (${r.status})`);
  r = cli("check");
  check(r.status === 2, `check without a path exits 2 (${r.status})`);
  r = cli("nonsense");
  check(r.status === 2, `an unknown command exits 2 (${r.status})`);
  r = cli("check", path.join(tmp, "nothing-here-*.tsx"));
  check(r.status === 2, `a path that matches nothing exits 2 (${r.status})`);
  r = cli("layout", "something to approve payments", "--json");
  try {
    json = JSON.parse(r.stdout);
  } catch {
    json = null;
  }
  check(r.status === 0 && json?.match?.pattern === "review-and-decide", `layout --json answers (${json?.match?.pattern})`);
  r = cli("fix", dirty);
  check(r.status === 0 && /applied \d+ fix/.test(r.stdout) && readFileSync(dirty, "utf8").includes("p-24") && /scale: stock Tailwind/.test(r.stdout), "fix writes the certain fixes (p-6 -> p-24) and says which scale it found");
  writeFileSync(dirty, wrap(`<div className="p-6 text-sm">Claims</div>`));
  r = cli("fix", dirty, "--no-check-visual");
  check(r.status === 0 && readFileSync(dirty, "utf8").includes("p-24 text-caption-regular") && !/visual guard/.test(r.stdout), "fix --no-check-visual translates without rendering");
  const product = path.join(tmp, "product");
  r = cli("init", product);
  check(r.status === 0 && ["app/tokens.css", "rssb-preset.cjs", "lib/cn.ts", "AGENTS.md"].every((f) => existsSync(path.join(product, f))) && readFileSync(path.join(product, "AGENTS.md"), "utf8").includes("<!-- rssb:start -->"), "init copies tokens.css, the preset, cn and the AGENTS.md block");
  r = cli("init", product);
  check(r.status === 0 && (readFileSync(path.join(product, "AGENTS.md"), "utf8").match(/rssb:start/g) ?? []).length === 1, "init again keeps one AGENTS.md block");
  r = cli("add", "button", "--dir", product);
  check(r.status === 0 && ["button.tsx", "icon.tsx", "icon-data.ts"].every((f) => existsSync(path.join(product, "components", "ui", f))) && /@radix-ui\/react-slot/.test(r.stdout), "add button copies button.tsx with icon.tsx and icon-data.ts, and names its npm dependency");
  r = cli("add", "no-such-thing", "--dir", product);
  check(r.status === 2, `add of an unknown component exits 2 (${r.status})`);
  rmSync(tmp, { recursive: true, force: true });
}

// ---- MCP --------------------------------------------------------------------------------------
if (run("MCP")) {
  section("MCP");
  const child = spawn(process.execPath, [BIN, "mcp"], { stdio: ["pipe", "pipe", "pipe"] });
  const replies = new Map();
  let buf = "";
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i);
      buf = buf.slice(i + 1);
      if (line.trim()) {
        const m = JSON.parse(line);
        replies.set(m.id, m);
      }
    }
  });
  const send = (m) => child.stdin.write(JSON.stringify(m) + "\n");
  const wait = async (id, ms = 30000) => {
    const t0 = Date.now();
    while (!replies.has(id) && Date.now() - t0 < ms) await new Promise((r) => setTimeout(r, 25));
    return replies.get(id);
  };
  send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "rssb-test", version: "1" } } });
  const init = await wait(1);
  check(init?.result?.protocolVersion === "2025-06-18" && init.result.serverInfo?.name === "rssb" && init.result.capabilities?.tools, "initialize: protocol version, server info, tools capability");
  send({ jsonrpc: "2.0", method: "notifications/initialized" });
  send({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  const list = await wait(2);
  const names = list?.result?.tools?.map((t) => t.name) ?? [];
  const want = ["rssb_find_layout", "rssb_check_code", "rssb_check_url", "rssb_fix", "rssb_get_component", "rssb_get_pattern", "rssb_get_tokens"];
  check(want.every((n) => names.includes(n)) && list.result.tools.every((t) => t.inputSchema?.type === "object"), `tools/list: ${names.join(", ")}`);
  send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "rssb_find_layout", arguments: { prompt: "build the pension applications queue" } } });
  const call = await wait(3);
  let payload = null;
  try {
    payload = JSON.parse(call?.result?.content?.[0]?.text ?? "null");
  } catch {}
  check(payload?.match?.pattern === "list-page" && payload.match.layout.startsWith("L2"), `tools/call rssb_find_layout: ${payload?.match?.intent} -> ${payload?.match?.layout}`);
  send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "rssb_check_code", arguments: { code: wrap(`<button>OK</button>`), filename: "x.tsx" } } });
  const cc = await wait(4);
  check(/raw-element/.test(cc?.result?.content?.[0]?.text ?? "") && /global\/title-case/.test(cc.result.content[0].text), "tools/call rssb_check_code returns findings");
  send({ jsonrpc: "2.0", id: 5, method: "resources/list" });
  const res = await wait(5);
  const uris = res?.result?.resources?.map((x) => x.uri) ?? [];
  check(uris.includes("rssb://DESIGN.md") && uris.includes("rssb://AGENTS.md") && uris.includes("rssb://specs/button.spec.json"), `resources/list: DESIGN.md, AGENTS.md and ${uris.length - 2} spec files`);
  send({ jsonrpc: "2.0", id: 6, method: "resources/read", params: { uri: "rssb://DESIGN.md" } });
  const rd = await wait(6);
  check((rd?.result?.contents?.[0]?.text ?? "").includes("## Size parity"), "resources/read DESIGN.md");
  send({ jsonrpc: "2.0", id: 7, method: "no/such" });
  check((await wait(7))?.error?.code === -32601, "an unknown method answers -32601");
  child.stdin.end();
  await new Promise((r) => child.on("close", r));
}

// ---- LAYOUT -----------------------------------------------------------------------------------
if (run("LAYOUT")) {
  section("LAYOUT");
  const prompts = JSON.parse(readFileSync(path.join(here, "layout-prompts.json"), "utf8"));
  const wrong = [];
  for (const p of prompts) {
    const r = findLayout(p.prompt);
    if (r.match.pattern !== p.pattern || !r.match.layout.startsWith(`${p.layout} `) || r.gap) wrong.push(`"${p.prompt}" -> ${r.match.intent} (${r.match.pattern}, ${r.match.layout}${r.gap ? ", gap" : ""}); expected ${p.pattern} ${p.layout}`);
  }
  check(!wrong.length, `${prompts.length - wrong.length} of ${prompts.length} sample prompts resolve to the right layout and pattern`, wrong);
  const gap = findLayout("a map of districts showing where inspectors went");
  check(gap.gap && /RSSB-GAP/.test(gap.gapRule), `a prompt that fits nothing still answers the closest intent and says RSSB-GAP (${gap.match.intent})`);
  const rw = R.rewrites.map((x) => [x, findLayout(x.prompt)]).filter(([x, r]) => !r.match.layout.startsWith(`${x.layout} `));
  check(!rw.length, "each vague prompt the guide rewrites resolves to the rewrite's layout", rw.map(([x, r]) => `"${x.prompt}" -> ${r.match.layout}, the guide says ${x.layout}`));
}

// ---- RENDER -----------------------------------------------------------------------------------
if (run("RENDER")) {
  section("RENDER");
  let pw = null;
  try {
    pw = await (await import("../src/render.mjs")).loadPlaywright();
  } catch (e) {
    console.log(`skip  render checks: ${e.message}`);
  }
  if (pw) {
    const { check: runCheck } = await import("../src/check.mjs");
    const ref = await runCheck([path.join(CHECKER, "fixtures", "imisanzu", "reference", "claims-queue.tsx")], { render: true });
    const refRender = ref.findings.filter((f) => f.engine === "render");
    check(ref.findings.length === 0, `the reference claims queue renders and checks clean (${ref.findings.length} findings)`, ref.findings.map((f) => `${f.rule} ${f.found}`));
    const bad = await runCheck([path.join(CHECKER, "fixtures", "imisanzu", "claims-queue.tsx")], { render: true });
    const got = new Set(bad.findings.filter((f) => f.engine === "render").map((f) => f.rule));
    const want = ["render/off-token-colour", "render/control-height", "global/low-contrast", "global/heading-outline", "global/skip-link", "global/small-touch-targets", "pattern/list-no-pagination"];
    check(want.every((w) => got.has(w)), `the faulty claims queue shows the render rules: ${want.filter((w) => got.has(w)).join(", ")}`, want.filter((w) => !got.has(w)).map((w) => `missing ${w}`));
    const tmp = mkdtempSync(path.join(os.tmpdir(), "rssb-render-"));
    const page = path.join(tmp, "page.html");
    writeFileSync(page, `<!doctype html><html><head><style>body{margin:0;font:16px/24px sans-serif}.a{color:#9a9a9a;background:#ffffff;padding:13px}button{height:31px}</style></head><body><h1>One</h1><h1>Two</h1><h4>Skipped</h4><p class="a">Grey text</p><button>Go</button></body></html>`);
    const pr = await runCheck([page], {});
    const pg = new Set(pr.findings.map((f) => f.rule));
    const wantP = ["global/low-contrast", "global/heading-outline", "global/missing-lang", "render/off-scale-spacing", "render/control-height", "render/off-token-colour", "global/skip-link"];
    check(wantP.every((w) => pg.has(w)), `an HTML page with grey text, two h1s, a skipped level, no lang, 13px padding and a 31px button: ${wantP.filter((w) => pg.has(w)).join(", ")}`, wantP.filter((w) => !pg.has(w)).map((w) => `missing ${w}`));
    // White text on a gradient (an Avatar's letter) is not measured against the page behind it: the
    // gradient's token pairs are checked by npm run check:contrast. White on plain white still is.
    const gradPage = path.join(tmp, "gradient.html");
    writeFileSync(gradPage, `<!doctype html><html lang="en"><head><style>body{margin:0;font:16px/24px sans-serif}</style></head><body><main><h1>Title</h1><p><span id="grad" style="color:#fff;background-image:linear-gradient(135deg,#39b4dd,#348dcf)">U</span> <span id="flat" style="color:#fff">Gone</span></p></main></body></html>`);
    const gr = (await runCheck([gradPage], {})).findings.filter((f) => f.rule === "global/low-contrast");
    check(gr.length === 1 && gr[0].found.includes("Gone"), `text on a gradient is left to check:contrast; white on white is flagged (${gr.map((f) => f.found).join("; ") || "none"})`);
    // Padding flush with a bordered frame is the step minus the edge (a Table's first and last cells
    // pad 23 inside its 1px frame): not off the scale. The same 23 away from any edge still is.
    // A list still loading (aria-busy) is measured once it has loaded, not while it shows its
    // skeleton rows. A table of five rows with View all in its toolbar on a page that is not a
    // dashboard still needs Pagination.
    const rows = (n) => Array.from({ length: n }, (_, i) => `<tr><td>Row ${i + 1}</td></tr>`).join("");
    const listPage = path.join(tmp, "list.html");
    writeFileSync(
      listPage,
      `<!doctype html><html lang="en"><head><style>body{margin:0;font:16px/24px sans-serif}table{border-collapse:collapse;width:100%}button{height:36px;border:1px solid #d9d9d9;background:#fff;font:14px/20px sans-serif}#chip{position:relative}#chip::before{content:"";position:absolute;left:0;right:0;top:-3px;bottom:-3px}</style></head><body><main>` +
        `<button id="chip">Overdue</button> <button id="plain">Overdue</button>` +
        `<div style="border:1px solid #d9d9d9"><table id="edge"><tbody><tr><td style="padding:0 23px">Flush cell</td></tr></tbody></table></div>` +
        `<div style="border:1px solid #d9d9d9;padding:16px"><p id="loose" style="margin:0;padding-left:23px">Loose text</p></div>` +
        `<div id="list" aria-busy="true"><table id="busy"><tbody>${rows(8)}</tbody></table></div>` +
        `<div data-rssb="table"><div data-part="toolbar"><a href="#all">View all</a></div><table id="notdash"><tbody>${rows(5)}</tbody></table></div>` +
        `<script>setTimeout(()=>{const l=document.getElementById("list");l.innerHTML='<table id="busy"><tbody>${rows(3)}</tbody></table>';l.removeAttribute("aria-busy")},1500)</script>` +
        `</main></body></html>`,
    );
    const lr = (await runCheck([listPage], {})).findings;
    const spacing23 = lr.filter((f) => f.rule === "render/off-scale-spacing" && f.found.startsWith("23px"));
    check(spacing23.length === 1 && spacing23[0].found.includes("on 1 element") && spacing23[0].selector.includes("loose"), `23px flush with a 1px frame passes; 23px away from the edge is flagged (${spacing23.map((f) => `${f.selector}: ${f.found}`).join("; ") || "none"})`);
    const small = lr.filter((f) => f.rule === "global/small-touch-targets").map((f) => f.selector);
    check(small.some((s) => s.includes("plain")) && !small.some((s) => s.includes("chip")), `a 36 control is a small target on a phone unless a transparent ::before makes it 40 (${small.join(", ") || "none"})`);
    const pag = (fs) => fs.filter((f) => f.rule === "pattern/list-no-pagination").map((f) => f.selector);
    check(!pag(lr).some((s) => s.includes("busy")), `a list is measured after it loads (aria-busy gone), not on its 8 skeleton rows (${pag(lr).join(", ") || "none"})`);
    check(pag(lr).some((s) => s.includes("notdash")), "five rows with View all on a page that is not a dashboard still need Pagination");
    const dashPage = path.join(tmp, "dashboard.html");
    writeFileSync(
      dashPage,
      `<!doctype html><html lang="en"><head><style>body{margin:0;font:16px/24px sans-serif}</style></head><body><span data-radix-focus-guard tabindex="0" style="position:fixed;outline:none"></span><a href="#main">Skip to content</a><main id="main" tabindex="-1"><div data-rssb="stat-card">Sent 182,400</div>` +
        `<div data-rssb="table"><div data-part="toolbar"><h2>Recent failed</h2><a href="#all">View all failed messages</a></div><table id="preview"><tbody>${rows(5)}</tbody></table></div>` +
        `<div data-rssb="table"><div data-part="toolbar"><h2>Recent sent</h2></div><table id="noviewall"><tbody>${rows(5)}</tbody></table></div>` +
        `<div data-rssb="table"><div data-part="toolbar"><h2>Recent batches</h2><a href="#all">View all</a></div><table id="long"><tbody>${rows(6)}</tbody></table></div>` +
        `</main></body></html>`,
    );
    const dr = (await runCheck([dashPage], {})).findings;
    const dp = pag(dr);
    check(!dr.some((f) => f.rule === "global/skip-link"), `an open Drawer's Radix focus guard before the skip link is not the page's first stop (${dr.filter((f) => f.rule === "global/skip-link").map((f) => f.found).join("; ") || "no skip-link finding"})`);
    check(!dp.some((s) => s.includes("preview")), `a dashboard's five recent rows with View all in the toolbar need no Pagination (${dp.join(", ")})`);
    check(dp.some((s) => s.includes("noviewall")) && dp.some((s) => s.includes("long")), "on a dashboard, five rows without View all, or six rows with it, still need Pagination");
    rmSync(tmp, { recursive: true, force: true });
    void refRender;
  }
}

// ---- GUARD ------------------------------------------------------------------------------------
if (run("GUARD")) {
  section("GUARD");
  const { visualAvailable, guardFix } = await import("../src/visual.mjs");
  if (!(await visualAvailable())) console.log("skip  visual guard: Playwright not found");
  else {
    const { fixFiles } = await import("../src/fix.mjs");
    const tmp = mkdtempSync(path.join(os.tmpdir(), "rssb-guard-test-"));
    const bad = [];
    for (const n of ["claims-queue.tsx", "member-dashboard.tsx", "add-beneficiary-modal.tsx"]) {
      const copy = path.join(tmp, n);
      writeFileSync(copy, readFileSync(path.join(CHECKER, "fixtures", "imisanzu", n), "utf8"));
      const [r] = await fixFiles([copy]);
      if (r.rolledBack || !r.guard || r.guard.skipped || !r.changed) bad.push(`${n}: ${r.rolledBack ? r.guard.problems.map((p) => p.why).join("; ") : r.guard?.skipped ?? "not changed"}`);
    }
    check(!bad.length, "the visual guard passes rssb fix on the three stock-Tailwind fixtures: nothing got smaller", bad);
    // the E5 regression: stock classes snapped to the RSSB scale (p-6 read as 6px, text-2xl dropped)
    const before = `export default function S() {\n  return (\n    <div className="p-6">\n      <h1 className="text-2xl font-bold">Applications</h1>\n      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6"><p className="text-sm">1,046 applications</p><button className="h-10 rounded-lg bg-white px-4 text-sm">Export</button></div>\n    </div>\n  );\n}\n`;
    const snapped = `export default function S() {\n  return (\n    <div className="p-4">\n      <h1 className="text-caption-bold">Applications</h1>\n      <div className="mt-4 rounded-lg border border-default bg-surface p-4"><p className="text-caption-regular">1,046 applications</p><button className="h-24 rounded-md bg-surface px-4 text-caption-regular">Export</button></div>\n    </div>\n  );\n}\n`;
    const file = path.join(tmp, "snapped.tsx");
    writeFileSync(file, before);
    const g = await guardFix(file, before, snapped);
    const caught = new Set((g.problems ?? []).map((p) => p.measure));
    check(!g.ok && ["title", "controls", "cardPadding"].every((m) => caught.has(m)), `a fix that shrinks the screen is caught: ${(g.problems ?? []).map((p) => p.why).join("; ") || g.skipped || "nothing caught"}`);
    const translated = (await fixText(before, file)).text;
    const g2 = await guardFix(file, before, translated);
    check(g2.ok, `the translated fix of the same screen passes: ${(g2.problems ?? []).map((p) => p.why).join("; ") || "nothing smaller"}`);
    rmSync(tmp, { recursive: true, force: true });
  }
}

// ---- DOCS -------------------------------------------------------------------------------------
if (run("DOCS")) {
  section("DOCS");
  const { check: runCheck } = await import("../src/check.mjs");
  const t0 = Date.now();
  const cwd = process.cwd();
  process.chdir(DOCS);
  const res = await runCheck(["app/components/*/_examples/*.tsx", "app/components/*/page.tsx"], {});
  process.chdir(cwd);
  const key = (f) => `${f.file}|${f.rule}|${f.found}`;
  const basePath = path.join(here, "docs-baseline.json");
  const base = existsSync(basePath) ? JSON.parse(readFileSync(basePath, "utf8")) : { findings: [] };
  const known = new Set(base.findings.map((f) => `${f.file}|${f.rule}|${f.found}`));
  const now = new Set(res.findings.map(key));
  const fresh = res.findings.filter((f) => !known.has(key(f)));
  const fixed = [...known].filter((k) => !now.has(k));
  const withFindings = new Set(res.findings.map((f) => f.file)).size;
  check(!fresh.length, `${res.files.length} docs files in ${((Date.now() - t0) / 1000).toFixed(1)}s: no finding beyond the ${known.size} in the baseline (${withFindings} files have one)`, fresh.map((f) => `${f.where} ${f.rule} ${f.found}`));
  check(known.size === 0, `the baseline is empty (${known.size}): the docs pass their own checker, and a new finding fails this test`);
  void fixed;
}

// ---- PAGE -------------------------------------------------------------------------------------
if (run("PAGE")) {
  section("PAGE");
  const page = readFileSync(path.join(DOCS, "app", "components", "rule-enforcement", "page.tsx"), "utf8");
  const { TOOLS } = await import("../src/mcp.mjs");
  const cmds = ["rssb check", "rssb fix", "rssb report", "rssb layout", "rssb init", "rssb add", "rssb mcp"];
  const miss = [...cmds.filter((c) => !page.includes(c)), ...TOOLS.map((t) => t.name).filter((n) => !page.includes(n))];
  check(!miss.length, "the page names every CLI command and MCP tool", miss);
  const named = [...page.matchAll(/\brssb_[a-z_]+/g)].map((m) => m[0]).filter((n) => !TOOLS.some((t) => t.name === n));
  check(!named.length, "the page names no MCP tool the server does not have", [...new Set(named)]);
  const auto = AUTOMATED.static.filter((id) => id.startsWith("global/") || id.startsWith("pattern/"));
  const m = /STATIC_RULES = (\d+)/.exec(page);
  check(m && Number(m[1]) === auto.length, `the page's count of static global and pattern rules (${m?.[1]}) is the checker's (${auto.length})`);
  const RENDERED = new Set(["pattern/list-no-pagination", "pattern/list-no-empty-state"]);
  const isAuto = (r) => AUTOMATED.static.includes(r.id) || RENDERED.has(r.id);
  const pl = R.patternRules.filter((r) => r.kind === "lint");
  const pr = R.patternRules.filter((r) => r.kind === "render");
  const pv = R.patternRules.filter((r) => r.kind === "review");
  const lintM = /PATTERN_LINT = \{ total: (\d+), automated: (\d+) \}/.exec(page);
  const renderM = /PATTERN_RENDER = \{ total: (\d+), automated: (\d+) \}/.exec(page);
  const reviewM = /PATTERN_REVIEW = (\d+)/.exec(page);
  const want = [pl.length, pl.filter(isAuto).length, pr.length, pr.filter(isAuto).length, pv.length].join("/");
  const got = [lintM?.[1], lintM?.[2], renderM?.[1], renderM?.[2], reviewM?.[1]].join("/");
  check(want === got, `the page's pattern rule counts (lint total/automated, render total/automated, review: ${got}) are the checker's (${want})`);
  const pageGlobal = R.global.filter((r) => r.kind === "review" && AUTOMATED.static.includes(r.id)).map((r) => r.id);
  check(pageGlobal.length === 1 && pageGlobal[0] === "global/red-for-emphasis" && /the red Cancel, Close and Sign out/.test(page), "the page names the one global review rule checked in part (global/red-for-emphasis)");
}

console.log(failures ? `\nFAIL  test:checker: ${failures} failure(s)` : "\nok    test:checker");
process.exit(failures ? 1 : 0);
