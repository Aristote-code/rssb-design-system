// Checks the agent-facing text files: every page's .md twin, /llms.txt,
// /llms-full.txt and /tokens.json. Exit 1 on any failure.
//
// Usage: npm run check:llms                      production build into .next-build, serve it, check
//        npm run check:llms -- --no-build        serve the existing .next-build, check
//        npm run check:llms -- --base http://localhost:3310   check a running server
//
// Fails when:
// 1. a nav page (lib/nav.ts, plus every component page in scripts/spec-meta/*.json) has no .md twin, or its HTML lacks
//    <link rel="alternate" type="text/markdown" href="{page}.md">;
// 2. a link in /llms.txt is broken, or a nav page is missing from it, or
//    /llms-full.txt does not hold every page's markdown;
// 3. any .md or llms file contains an HTML tag outside code;
// 4. a token value printed in the markdown differs from tokens/tokens.json
//    (table rows, "token · value" chips, and tokens.css excerpts in css code
//    blocks), or the Colour page leaves a colour token out.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const docs = path.join(here, "..");
const args = process.argv.slice(2);
const argVal = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const DIST = ".next-build";
const PORT = Number(argVal("--port") ?? 3317);

const failures = [];
const fail = (msg) => failures.push(msg);
let checkedValues = 0;

/* ---------- source data ---------- */

const navSrc = readFileSync(path.join(docs, "lib/nav.ts"), "utf8");
const metaDir = path.join(docs, "scripts", "spec-meta");
// Component pages in sidebar order (lib/nav.ts buildNav): by group (COMPONENT_GROUPS order, unknown
// groups after, by name), then by title.
const GROUP_ORDER = [...(/COMPONENT_GROUPS = \[([^\]]*)\]/.exec(navSrc)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const rank = (g) => (GROUP_ORDER.includes(g) ? GROUP_ORDER.indexOf(g) : GROUP_ORDER.length);
const componentPages = readdirSync(metaDir)
  .filter((f) => f.endsWith(".json") && !f.startsWith("_"))
  .map((f) => JSON.parse(readFileSync(path.join(metaDir, f), "utf8")))
  .filter((m) => typeof m.page === "string" && m.page.startsWith("/components/"))
  .map((m) => ({ page: m.page, group: m.group ?? "other", name: m.title ?? m.name }))
  .sort((a, b) => rank(a.group) - rank(b.group) || a.group.localeCompare(b.group) || a.name.localeCompare(b.name))
  .map((m) => m.page);
const NAV = [...[...navSrc.matchAll(/href: "(\/[^"]+)"/g)].map((m) => m[1]), ...componentPages];
const json = JSON.parse(readFileSync(path.join(docs, "../tokens/tokens.json"), "utf8"));

const colours = new Map(json.color.tokens.map((t) => [t.name, t.value]));
const resolve = (name, theme, guard = 0) => {
  const v = colours.get(name)?.[theme];
  const m = /^\{(.+)\}$/.exec(v ?? "");
  return m && guard < 10 ? resolve(m[1], theme, guard + 1) : v;
};
const aliasOf = (name, theme) => /^\{(.+)\}$/.exec(colours.get(name)?.[theme] ?? "")?.[1] ?? null;
/** name -> { light, dark } plain values for every non-colour token. */
const plain = new Map();
for (const group of ["spacing", "radius", "border", "motion", "shadow"]) {
  for (const t of json[group]?.tokens ?? []) {
    const v = typeof t.value === "string" ? { light: t.value, dark: t.value } : t.value;
    plain.set(t.name, v);
  }
}
const styles = new Map(json.type.groups.flatMap((g) => g.styles.map((s) => [s.name, s])));

const norm = (s) => s.replace(/`/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const same = (a, b) => norm(String(a)) === norm(String(b));

/* ---------- server ---------- */

let server;
async function waitFor(url, ms = 60000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(url);
      if (r.status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`server did not start at ${url}`);
}

async function startServer() {
  const env = { ...process.env, NEXT_DIST_DIR: DIST };
  const next = path.join(docs, "node_modules/.bin/next");
  if (!args.includes("--no-build")) {
    console.log(`Building into ${DIST} ...`);
    const b = spawnSync(next, ["build"], { cwd: docs, env, stdio: ["ignore", "ignore", "inherit"] });
    if (b.status !== 0) throw new Error("next build failed");
  } else if (!existsSync(path.join(docs, DIST, "BUILD_ID"))) {
    throw new Error(`${DIST} has no build; run without --no-build`);
  }
  server = spawn(next, ["start", "--port", String(PORT)], { cwd: docs, env, stdio: "ignore" });
  const base = `http://localhost:${PORT}`;
  await waitFor(`${base}/llms.txt`);
  return base;
}

/* ---------- markdown helpers ---------- */

/** Text with fenced code blocks and inline code spans removed. */
function prose(md) {
  return md
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "")
    .replace(/(`+)[\s\S]*?\1/g, "");
}

function htmlTags(name, md) {
  const lines = prose(md).split("\n");
  lines.forEach((line, i) => {
    const m = /<\/?[A-Za-z][\w-]*(\s[^<>]*)?\/?>|<!--/.exec(line);
    if (m) fail(`${name}: HTML outside code, line ~${i + 1}: ${m[0]}`);
  });
}

/** Pipe tables: [{ head: string[], rows: string[][] }]. */
function tables(md) {
  const out = [];
  // Tables never sit inside code blocks in these pages; drop the blocks anyway.
  const lines = md.replace(/^(`{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, "").split("\n");
  const split = (l) =>
    l
      .trim()
      .replace(/^\||\|$/g, "")
      .split(/(?<!\\)\|/)
      .map((c) => c.replace(/\\\|/g, "|").trim());
  for (let i = 0; i < lines.length - 1; i++) {
    if (/^\|.*\|$/.test(lines[i]) && /^\|( *-+ *\|)+$/.test(lines[i + 1])) {
      const head = split(lines[i]);
      const rows = [];
      let j = i + 2;
      for (; j < lines.length && /^\|.*\|$/.test(lines[j]); j++) rows.push(split(lines[j]));
      out.push({ head, rows });
      i = j;
    }
  }
  return out;
}

const firstCode = (cell) => /`([^`]+)`/.exec(cell)?.[1] ?? cell.trim();

/** "Light: x; Dark: y" -> { light, dark } */
function themedCell(cell) {
  const m = /Light:\s*(.+?);\s*Dark:\s*(.+)$/.exec(cell);
  return m ? { light: m[1], dark: m[2] } : null;
}

function checkTokenValues(name, md) {
  // 1. Table rows whose first cell names a token.
  for (const t of tables(md)) {
    const col = (label) => t.head.findIndex((h) => h === label);
    for (const row of t.rows) {
      const token = firstCode(row[0]);
      const where = `${name}: ${token}`;
      if (colours.has(token)) {
        for (const [label, theme] of [["Light", "light"], ["Dark", "dark"], ["Dark (proposed)", "dark"]]) {
          const c = col(label);
          if (c < 0) continue;
          const hex = /#[0-9a-fA-F]{3,8}\b/.exec(row[c])?.[0];
          if (!hex) {
            fail(`${where} ${label}: no hex value in "${row[c]}"`);
            continue;
          }
          checkedValues++;
          if (!same(hex, resolve(token, theme))) fail(`${where} ${label}: md ${hex}, tokens.json ${resolve(token, theme)}`);
          const alias = aliasOf(token, theme);
          const named = /`([a-z][\w-]*)`/.exec(row[c])?.[1];
          if (alias && named && named !== alias) fail(`${where} ${label}: md points at ${named}, tokens.json at ${alias}`);
        }
        const v = col("CSS variable");
        if (v >= 0 && !same(row[v], `var(--rssb-${token})`)) fail(`${where}: CSS variable ${row[v]}`);
      } else if (plain.has(token) && col("Value") >= 0) {
        const cellText = row[col("Value")];
        const themed = themedCell(cellText);
        const want = plain.get(token);
        checkedValues++;
        if (themed) {
          if (!same(themed.light, want.light) || !same(themed.dark, want.dark))
            fail(`${where}: md "${cellText}", tokens.json light "${want.light}" dark "${want.dark}"`);
        } else if (!same(cellText, want.light) || want.light !== want.dark) {
          fail(`${where}: md "${cellText}", tokens.json "${want.light}"${want.light !== want.dark ? ` / dark "${want.dark}"` : ""}`);
        }
      } else if (styles.has(token) && col("Size") >= 0) {
        const s = styles.get(token);
        checkedValues += 3;
        if (!same(row[col("Size")], s.fontSize)) fail(`${where}: size ${row[col("Size")]}, tokens.json ${s.fontSize}`);
        if (!same(row[col("Line height")], s.lineHeight)) fail(`${where}: line height ${row[col("Line height")]}, tokens.json ${s.lineHeight}`);
        if (!same(firstCode(row[col("Weight")]), s.fontWeight)) fail(`${where}: weight ${row[col("Weight")]}, tokens.json ${s.fontWeight}`);
      }
    }
  }
  // 2. Chips such as `space-40 · 40` or `radius-md · 8` (size spec).
  for (const m of md.matchAll(/`([a-z][\w-]*) · ([\d.]+)`/g)) {
    const want = plain.get(m[1]);
    if (!want) continue;
    checkedValues++;
    if (parseFloat(want.light) !== Number(m[2])) fail(`${name}: chip ${m[0]}, tokens.json ${m[1]} = ${want.light}`);
  }
  // 3. tokens.css excerpts in css code blocks.
  for (const block of md.matchAll(/```css\n([\s\S]*?)\n```/g)) {
    let theme = "light";
    for (const line of block[1].split("\n")) {
      if (/^\s*:root\s*\{/.test(line)) theme = "light";
      if (/data-theme="dark"/.test(line)) theme = "dark";
      const d = /^\s*--rssb-([\w-]+):\s*(.+?);\s*$/.exec(line);
      if (!d) continue;
      const [, token, value] = d;
      const alias = /^var\(--rssb-([\w-]+)\)$/.exec(value)?.[1];
      if (colours.has(token)) {
        checkedValues++;
        const want = colours.get(token)[theme];
        const ok = alias ? want === `{${alias}}` || resolve(alias, theme) === resolve(token, theme) : same(value, want);
        if (!ok) fail(`${name}: tokens.css excerpt --rssb-${token} (${theme}) is ${value}, tokens.json ${want}`);
      } else if (plain.has(token)) {
        checkedValues++;
        const want = plain.get(token)[theme];
        const got = alias ? plain.get(alias)?.[theme] : value;
        if (!same(got ?? value, want)) fail(`${name}: tokens.css excerpt --rssb-${token} (${theme}) is ${value}, tokens.json ${want}`);
      } else {
        const ty = /^type-(.+)-(size|line-height|weight)$/.exec(token);
        const s = ty && styles.get(ty[1]);
        if (s && !alias) {
          checkedValues++;
          const want = { size: s.fontSize, "line-height": s.lineHeight, weight: s.fontWeight }[ty[2]];
          if (!same(value, want)) fail(`${name}: tokens.css excerpt --rssb-${token} is ${value}, tokens.json ${want}`);
        }
      }
    }
  }
}

/* ---------- run ---------- */

async function get(base, p) {
  const r = await fetch(base + p);
  return { status: r.status, type: r.headers.get("content-type") ?? "", text: await r.text() };
}

async function main() {
  const base = argVal("--base") ?? process.env.LLMS_BASE ?? (await startServer());
  console.log(`Checking ${base}`);
  if (!NAV.length) fail("lib/nav.ts: no hrefs found");

  const pages = new Map();
  for (const href of NAV) {
    const html = await get(base, href);
    if (html.status !== 200) fail(`${href}: HTML page returned ${html.status}`);
    const head = /<head>([\s\S]*?)<\/head>/.exec(html.text)?.[1] ?? "";
    const alt = [...head.matchAll(/<link[^>]*>/g)].map((m) => m[0]).find((l) => /rel="alternate"/.test(l) && /type="text\/markdown"/.test(l));
    if (!alt) fail(`${href}: no <link rel="alternate" type="text/markdown"> in <head>`);
    else if (!alt.includes(`href="${href}.md"`)) fail(`${href}: alternate link points elsewhere: ${alt}`);

    const md = await get(base, `${href}.md`);
    if (md.status !== 200) {
      fail(`${href}.md: returned ${md.status} (nav page has no markdown twin)`);
      continue;
    }
    if (!md.type.startsWith("text/markdown")) fail(`${href}.md: content-type ${md.type}`);
    if (!/^# \S/.test(md.text)) fail(`${href}.md: does not start with an H1`);
    pages.set(href, md.text);
    htmlTags(`${href}.md`, md.text);
    checkTokenValues(`${href}.md`, md.text);
  }

  // Colour page: every colour token in tokens.json is named.
  const colourMd = pages.get("/foundations/colour");
  if (colourMd) {
    for (const name of colours.keys()) if (!colourMd.includes(`\`${name}\``)) fail(`/foundations/colour.md: colour token ${name} is missing`);
  }

  // llms.txt
  const llms = await get(base, "/llms.txt");
  if (llms.status !== 200) fail(`/llms.txt: returned ${llms.status}`);
  else {
    if (!llms.text.startsWith("# RSSB Design System\n")) fail("/llms.txt: must start with '# RSSB Design System'");
    if (!/^> \S/m.test(llms.text)) fail("/llms.txt: no '> ' summary");
    for (const s of ["Getting started", "Foundations", "Components", "Tokens"])
      if (!new RegExp(`^## ${s}$`, "m").test(llms.text)) fail(`/llms.txt: no "## ${s}" section`);
    htmlTags("/llms.txt", llms.text);
    const links = [...prose(llms.text).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
    for (const href of NAV) if (!links.includes(`${href}.md`)) fail(`/llms.txt: nav page ${href}.md is not linked`);
    if (!links.includes("/tokens.json")) fail("/llms.txt: /tokens.json is not linked");
    for (const l of new Set(links)) {
      if (/^https?:/.test(l)) continue;
      const r = await get(base, l);
      if (r.status !== 200 || !r.text.trim()) fail(`/llms.txt: broken link ${l} (${r.status})`);
    }
    console.log(`llms.txt: ${new Set(links).size} links, all checked`);
  }

  // tokens.json is the file itself.
  const tj = await get(base, "/tokens.json");
  if (tj.status !== 200 || tj.text !== readFileSync(path.join(docs, "../tokens/tokens.json"), "utf8")) fail("/tokens.json: does not serve tokens/tokens.json as it is");

  // llms-full.txt holds every page, in nav order.
  const full = await get(base, "/llms-full.txt");
  if (full.status !== 200) fail(`/llms-full.txt: returned ${full.status}`);
  else {
    htmlTags("/llms-full.txt", full.text);
    // Nav order is the order the sidebar draws (groups, guide order, then names), read from a page;
    // the order of the hrefs in lib/nav.ts is not it once guides sort into a component group.
    const intro = await get(base, NAV[0]);
    const sidebar = /<nav aria-label="Documentation"[\s\S]*?<\/nav>/.exec(intro.text)?.[0] ?? "";
    const order = [...new Set([...sidebar.matchAll(/href="(\/[^"#?]+)"/g)].map((m) => m[1]))].filter((h) => pages.has(h));
    if (order.length < pages.size) fail(`sidebar: lists ${order.length} of ${pages.size} pages`);
    let at = -1;
    for (const href of order) {
      const md = pages.get(href);
      const i = full.text.indexOf(md.trim());
      if (i < 0) fail(`/llms-full.txt: does not contain ${href}.md`);
      else if (i < at) fail(`/llms-full.txt: ${href}.md is out of nav order`);
      at = Math.max(at, i);
    }
  }

  // A route that is not served must 404, not fall through to a page.
  const missing = await get(base, "/no-such-page.md");
  if (missing.status !== 404) fail(`/no-such-page.md: returned ${missing.status}, expected 404`);

  if (checkedValues === 0) fail("no token values were checked; the table format may have changed");
  console.log(`Pages: ${pages.size}/${NAV.length} with a markdown twin; token values checked: ${checkedValues}`);
}

try {
  await main();
} catch (e) {
  fail(String(e?.message ?? e));
} finally {
  server?.kill();
}

if (failures.length) {
  console.error(`\ncheck:llms FAILED (${failures.length})`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("check:llms passed");
