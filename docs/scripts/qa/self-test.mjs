// Self-test of the visual QA (npm run qa:self-test). No docs server needed: every rule runs on
// injected DOM (the real tokens.css, the preview frame markup the docs use) with a known-bad case
// it must flag and a known-good case it must not. Includes the two known misses the eye let
// through: a card footer link 12px in from the card's content edge (align-edge) and a badge taller
// than the references' maximum (reference parity, worker B's part: scripts/qa/parity-self-test.mjs,
// run from here when present). Exit 1 on any failed check.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DOCS, QA, RULES_JS, STILL_CSS, consoleFindings, focusWalk, loadPlaywright, tokenNames } from "./sweep-lib.mjs";

let failures = 0;
const check = (ok, label, detail) => {
  if (!ok) failures++;
  console.log(`${ok ? "pass" : "FAIL"}  ${label}`);
  if (!ok && detail !== undefined) console.log(`        ${typeof detail === "string" ? detail : JSON.stringify(detail).slice(0, 600)}`);
};
const TOKENS_CSS = readFileSync(path.join(DOCS, "app", "tokens.css"), "utf8");
const names = tokenNames();

/** One preview block per case, as ComponentPreview renders it: frame > tabpanel > example. */
const block = (id, inner, panelStyle = "") => `
<section aria-labelledby="${id}"><h3 id="${id}">${id}</h3>
  <div data-preview-block><div><button type="button" class="copy">Copy</button></div>
    <div data-preview-frame style="overflow:hidden;border:1px solid var(--rssb-border-default);border-radius:24px;background:var(--rssb-bg-surface)">
      <div role="tabpanel" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px;padding:40px;${panelStyle}">
        <div class="docs-example" data-example="${id}">${inner}</div>
      </div>
    </div>
  </div>
</section>`;
const doc = (blocks, extraCss = "") => `<!doctype html><html><head><meta charset="utf-8"><style>${TOKENS_CSS}
  * { box-sizing: border-box; } body { margin: 0; font-family: system-ui, sans-serif; background: var(--rssb-bg-page); color: var(--rssb-text-primary); }
  p, h3 { margin: 0; } h3 { font-size: 16px; line-height: 24px; font-weight: 700; }
  .copy { height: 36px; padding: 0 12px; font-size: 14px; line-height: 20px; font-weight: 700; }
  .t { font-size: 16px; line-height: 24px; font-weight: 400; color: var(--rssb-text-primary); }
  .c { font-size: 14px; line-height: 20px; font-weight: 400; color: var(--rssb-text-secondary); }
  .btn { display: inline-flex; align-items: center; justify-content: center; height: 40px; padding: 0 16px; border-radius: var(--rssb-radius-md); border: 0; background: var(--rssb-bg-primary); color: var(--rssb-text-on-primary); font: 700 14px/20px system-ui, sans-serif; }
  .ring:focus-visible { outline: 2px solid var(--rssb-border-focus); outline-offset: 2px; }
  ${STILL_CSS} ${extraCss}</style></head><body><main><article>${blocks}</article></main></body></html>`;

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
async function load(html, { width = 1440, theme = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const logs = [];
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && logs.push({ type: m.type(), text: m.text(), at: "" }));
  page.on("pageerror", (e) => logs.push({ type: "pageerror", text: String(e).split("\n")[0], at: "" }));
  await page.setContent(html, { waitUntil: "load" });
  await page.addScriptTag({ path: RULES_JS });
  return { ctx, page, logs };
}
async function runRules(html, rules, opts = {}) {
  const { ctx, page } = await load(html, opts);
  const out = await page.evaluate((o) => window.__qa.run(o), { rules, tokenNames: names, viewport: opts.width ?? 1440, chromeClasses: opts.chrome ?? [] });
  await ctx.close();
  return out;
}
const of = (list, rule, example) => list.filter((f) => f.rule === rule && f.example === example);
/** Expect the bad example flagged (optionally with a severity), the good one clean. */
function expect(list, rule, bad, good, label, severity) {
  for (const b of [].concat(bad)) {
    const hit = of(list, rule, b);
    check(hit.length > 0 && (!severity || hit.some((h) => h.severity === severity)), `${rule}: flags ${label.bad ?? label} [${b}]${severity ? ` (${severity})` : ""}`, list.filter((f) => f.example === b).map((f) => `${f.rule}/${f.severity}: ${f.message}`));
  }
  for (const g of [].concat(good)) {
    const hit = of(list, rule, g);
    check(hit.length === 0, `${rule}: passes ${label.good ?? label} [${g}]`, hit.map((h) => h.message));
  }
}

const icon = `<svg width="16" height="16" viewBox="0 0 16 16" style="flex:none"><rect width="16" height="16" fill="currentColor"/></svg>`;
const card = (footerPad) => `
  <div style="width:360px;padding:24px;border:1px solid var(--rssb-border-default);border-radius:var(--rssb-radius-lg);background:var(--rssb-bg-surface);display:flex;flex-direction:column;gap:16px">
    <div style="display:flex;flex-direction:column;gap:4px"><p class="t" style="font-weight:700">2025 contribution statement</p><p class="c">Every contribution your employers declared</p></div>
    <div><a href="#s" class="c" style="display:inline-flex;align-items:center;gap:4px;padding:0 ${footerPad}px;color:var(--rssb-text-link);font-weight:700">${icon}Download statement</a></div>
  </div>`;

console.log("\nALIGN-EDGE");
{
  const f = await runRules(
    doc(
      block("footer-12", card(12)) +
        block("footer-0", card(0)) +
        block(
          "hint-under-label",
          `<div style="display:flex;flex-direction:column;gap:4px;width:300px">
            <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:20px;height:20px;margin:0"><span class="t">Email me</span></label>
            <p class="c" style="padding-left:28px">A week before</p></div>`,
        ) +
        block(
          "cell-padding",
          `<table style="border-collapse:collapse;width:320px"><tbody><tr><th style="border:1px solid var(--rssb-border-default);padding:0;text-align:left"><div class="c" style="padding:12px 16px">Outline card</div></th></tr></tbody></table>`,
        ),
    ),
    ["align-edge"],
  );
  expect(f, "align-edge", "footer-12", ["footer-0", "hint-under-label", "cell-padding"], { bad: "a card footer link 12px in from the content edge (known miss 1)", good: "aligned footers, a hint under its label, table cell padding" });
  const hit = of(f, "align-edge", "footer-12")[0];
  check(hit && hit.measured === "+12px", "align-edge: measures the footer case as +12px", hit);
}

console.log("\nGRID-4");
{
  const f = await runRules(
    doc(
      block("pad-10", `<div style="padding:10px;background:var(--rssb-bg-subtle)"><p class="c">Off grid</p></div>`) +
        block("height-38", `<button class="btn" style="height:38px">Save</button>`) +
        block("gap-6", `<div style="display:flex;gap:6px"><span class="c">A</span><span class="c">B</span></div>`) +
        block("good-grid", `<div style="padding:12px;display:flex;gap:8px;background:var(--rssb-bg-subtle)"><button class="btn">Save</button><button class="btn" style="height:36px;padding:0 12px">Cancel</button></div>`) +
        block("border-1-pad-11", `<div style="padding:11px;border:1px solid var(--rssb-border-default)"><p class="c">11 + 1 border = 12</p></div>`),
    ),
    ["grid-4"],
  );
  expect(f, "grid-4", ["pad-10", "height-38", "gap-6"], ["good-grid", "border-1-pad-11"], { bad: "padding 10, a 38-tall button, gap 6", good: "12 / 8 / 40 / 36, and 11 padding inside a 1px border" }, "error");
}

console.log("\nGAP-CONSISTENCY");
{
  const item = (mt = 0) => `<div class="c" style="margin-top:${mt}px;padding:8px;border:1px solid var(--rssb-border-default)">Option</div>`;
  const cell = `<span style="width:40px;height:40px;border:1px solid var(--rssb-border-strong);border-radius:8px"></span>`;
  const f = await runRules(
    doc(
      block("uneven", `<div style="display:flex;flex-direction:column;width:240px">${item()}${item(8)}${item(8)}${item(12)}</div>`) +
        block("even", `<div style="display:flex;flex-direction:column;gap:8px;width:240px">${item()}${item()}${item()}${item()}</div>`) +
        block("grouped-3-3", `<div style="display:flex">${[0, 8, 8, 16, 8, 8].map((m) => `<span style="margin-left:${m}px;width:40px;height:40px;border:1px solid var(--rssb-border-strong);border-radius:8px;display:block"></span>`).join("")}</div>`) +
        block("row-uneven", `<div style="display:flex">${[0, 8, 12].map((m) => `<span style="margin-left:${m}px;width:40px;height:40px;border:1px solid var(--rssb-border-strong);display:block"></span>`).join("")}${cell}</div>`),
    ),
    ["gap-consistency"],
  );
  expect(f, "gap-consistency", ["uneven", "row-uneven"], ["even", "grouped-3-3"], { bad: "gaps 8/8/12 in a list and in a row", good: "equal gaps, and a code in two equal groups (8 8 16 8 8)" });
}

console.log("\nTEXT-CLIP");
{
  const f = await runRules(
    doc(
      block("clipped", `<div class="t" style="width:120px;overflow:hidden;white-space:nowrap">Contribution statement for 2025</div>`) +
        block("ellipsis", `<div class="t" style="width:120px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Contribution statement for 2025</div>`) +
        block("overflows", `<div class="t" style="width:120px;white-space:nowrap;border:1px solid var(--rssb-border-default)">Contribution statement for 2025</div>`) +
        block("lone-word", `<button class="btn" style="width:150px;height:auto;padding:8px 16px">Download the statement</button>`) +
        block("fits", `<button class="btn">Download</button><p class="t" style="width:200px">Text that wraps inside its own box without trouble.</p>`) +
        block("text-on-text", `<div style="position:relative;width:200px;height:24px"><p class="t">Monthly amount</p><p class="t" style="margin-top:-20px">Overlapping words</p></div>`) +
        block("chip", `<button style="display:flex;gap:8px;align-items:center;height:48px;padding:0 8px;border:0;background:none"><span style="display:flex;width:32px;height:32px;align-items:center;justify-content:center" class="c">IC</span><span style="display:flex;flex-direction:column;text-align:left"><span class="c">Ingabire Claudine</span><span class="c">Claims officer</span></span></button>`) +
        block("scroller", `<div style="width:160px;overflow-x:auto"><p class="t" style="white-space:nowrap;width:max-content">A long table row that scrolls sideways on purpose</p></div>`),
    ),
    ["text-clip"],
  );
  expect(f, "text-clip", ["clipped", "overflows", "lone-word", "text-on-text"], ["ellipsis", "fits", "scroller", "chip"], { bad: "text cut off without an ellipsis, overflowing its box, a word alone in a button, text over text", good: "an ellipsis, text that fits, text in a scroller, a chip's initials beside its name" });
}

console.log("\nOVERLAP");
{
  const f = await runRules(
    doc(
      block("buttons", `<div style="display:flex"><button class="btn">Save</button><button class="btn" style="margin-left:-12px">Cancel</button></div>`) +
        block("text-under-button", `<div style="width:200px"><button class="btn">Save</button><p class="c" style="margin-top:-12px">Saved 2 minutes ago</p></div>`) +
        block("overlay", `<div style="position:relative;width:240px;height:40px;border:1px solid var(--rssb-border-strong);border-radius:8px"><input aria-label="Search" style="width:100%;height:38px;border:0;padding:0 40px 0 12px"><button aria-label="Clear" style="position:absolute;right:8px;top:8px;width:24px;height:24px">×</button></div>`) +
        block("apart", `<div style="display:flex;gap:8px"><button class="btn">Save</button><button class="btn">Cancel</button></div>`),
    ),
    ["overlap"],
  );
  expect(f, "overlap", ["buttons", "text-under-button"], ["overlay", "apart"], { bad: "two buttons over each other, text under a button", good: "a clear button laid over its field (absolute), buttons apart" });
}

console.log("\nFOCUS-RING");
{
  const { ctx, page } = await load(
    doc(
      block("no-ring", `<button class="btn" style="outline:none">No ring</button>`) +
        block("thin-ring", `<button class="btn thin">Thin ring</button>`) +
        block("faint-ring", `<button class="btn faint">Faint ring</button>`) +
        block("clipped-ring", `<div style="overflow:hidden;padding:0"><button class="btn ring">Clipped</button></div>`) +
        block("good-ring", `<button class="btn ring">Good ring</button>`) +
        block("proxy-ring", `<label style="display:inline-flex;gap:8px;align-items:center;position:relative"><input type="checkbox" class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:-1px"><span class="box" style="width:20px;height:20px;border:1px solid var(--rssb-border-strong);border-radius:4px"></span><span class="t">Proxy box</span></label>`) +
        block("shadow-ring", `<button class="btn sh">Gap + ring shadow</button>`),
      `.btn:focus { outline: none; } .ring:focus-visible { outline: 2px solid var(--rssb-border-focus); outline-offset: 2px; }
       .thin:focus-visible { outline: 1px solid var(--rssb-border-focus); outline-offset: 2px; }
       .faint:focus-visible { outline: 2px solid var(--rssb-neutral-100); outline-offset: 2px; }
       .sr:focus-visible + .box { outline: 2px solid var(--rssb-border-focus); outline-offset: 2px; }
       .sh:focus-visible { box-shadow: var(--rssb-shadow-focus-ring); }`,
    ),
  );
  const f = [];
  await focusWalk(page, (x) => f.push(x));
  await ctx.close();
  expect(f, "focus-ring", ["no-ring", "thin-ring", "faint-ring", "clipped-ring"], ["good-ring", "proxy-ring", "shadow-ring"], { bad: "no ring, a 1px ring, a 1.1:1 ring, a ring cut off by overflow", good: "a 2px border-focus ring, a ring on a proxy box, a gap + ring box-shadow" });
}

console.log("\nTARGET-SIZE");
{
  const html = doc(
    block("tiny", `<button aria-label="Close" style="width:16px;height:16px;padding:0;border:0;background:var(--rssb-bg-subtle)"></button>`) +
      block("short", `<button class="btn" style="height:36px">Save</button>`) +
      block("inline-link", `<p class="t" style="width:300px">Read the <a href="#rules" style="color:var(--rssb-text-link)">contribution rules</a> before you pay.</p>`) +
      block("big", `<button class="btn">Save</button>`) +
      block("crowded", `<div style="display:flex;gap:2px"><button aria-label="A" style="width:20px;height:20px;padding:0;border:0"></button><button aria-label="B" style="width:20px;height:20px;padding:0;border:0"></button></div>`) +
      block("spaced", `<ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px"><li><a href="#a" class="c">Enter your first name</a></li><li><a href="#b" class="c">Enter your last name</a></li></ul>`) +
      block("label-target", `<label style="display:inline-flex;gap:8px;align-items:center;min-height:40px"><input type="checkbox" style="width:16px;height:16px;margin:0"><span class="t">Remember me</span></label>`),
  );
  const desk = await runRules(html, ["target-size"]);
  expect(desk, "target-size", "crowded", ["inline-link", "big", "label-target", "short"], { bad: "two 20×20 buttons 2px apart", good: "an inline link in a sentence, a 40 button, a checkbox with its label, a 36 button at 1440" }, "error");
  const tiny = of(desk, "target-size", "tiny");
  check(tiny.length === 1 && tiny[0].severity === "warn" && tiny[0].measured === "16×16px", "target-size: a lone 16×16 button is reported (warn: it passes 2.5.8 only by spacing)", tiny);
  const spaced = of(desk, "target-size", "spaced");
  check(spaced.length > 0 && spaced.every((x) => x.severity === "warn" && /spacing only/.test(x.message)), "target-size: 20-tall links 28px apart pass by spacing (WCAG 2.5.8 exception), reported as a warning", spaced.map((x) => `${x.severity} ${x.message}`));
  const phone = await runRules(html, ["target-size"], { width: 390 });
  expect(phone, "target-size", "short", ["big", "inline-link"], { bad: "a 36-tall button at 390", good: "a 40 button and an inline link at 390" }, "warn");
}

console.log("\nH-SCROLL");
{
  const f = await runRules(
    doc(
      block("too-wide", `<div style="width:900px;height:20px;background:var(--rssb-bg-subtle)"></div>`, "max-width:600px") +
        block("scrolls", `<div style="max-width:300px;overflow-x:auto"><div style="width:900px;height:20px;background:var(--rssb-bg-subtle)"></div></div>`) +
        `<div class="page-wide" style="width:700px;height:4px;background:var(--rssb-bg-subtle)"></div>`,
    ),
    ["h-scroll"],
    { width: 390 },
  );
  expect(f, "h-scroll", "too-wide", "scrolls", { bad: "content wider than its frame", good: "a wide table inside a sideways scroller" });
  const pg = f.find((x) => x.rule === "h-scroll" && x.example === null && /page scrolls sideways/.test(x.message));
  check(pg && /page-wide|div/.test(pg.selector ?? "") && /div/.test(pg.message), "h-scroll: flags the page itself scrolling sideways at 390, naming the element that causes it", f.map((x) => `${x.message} ${x.selector}`));
  const ok = await runRules(doc(block("fits", `<p class="t">Fits</p>`)), ["h-scroll"], { width: 390 });
  check(ok.length === 0, "h-scroll: a page that fits at 390 passes", ok.map((x) => x.message));
}

console.log("\nTOKEN-ONLY");
{
  const f = await runRules(
    doc(
      block("literal-colour", `<p style="font-size:16px;line-height:24px;color:#123456">Literal colour</p>`) +
        block("odd-type", `<p style="font-size:15px;line-height:22px;color:var(--rssb-text-primary)">15/22 type</p>`) +
        block("odd-box", `<div style="padding:10px;border-radius:5px;background:var(--rssb-bg-subtle)"></div>`) +
        block("odd-shadow", `<div style="width:40px;height:40px;box-shadow:0 2px 6px rgba(0,0,0,.3)"></div>`) +
        block("all-tokens", `<div style="padding:var(--rssb-space-16);border-radius:var(--rssb-radius-lg);background:var(--rssb-bg-subtle);box-shadow:var(--rssb-shadow-subtle);display:flex;gap:var(--rssb-space-8)"><p style="font-size:var(--rssb-type-content-regular-size);line-height:var(--rssb-type-content-regular-line-height);font-weight:400;color:var(--rssb-text-secondary)">Tokens</p></div>`) +
        block("chrome", `<p class="docs-chip" style="font-size:12px;line-height:16px;color:var(--rssb-text-muted)">Docs chrome label</p>`),
    ),
    ["token-only"],
    { chrome: ["docs-chip"] },
  );
  expect(f, "token-only", ["literal-colour", "odd-type", "odd-box", "odd-shadow"], "all-tokens", { bad: "a literal colour, 15/22 type, padding 10 and radius 5, a non-token shadow", good: "every value from a token" }, "error");
  const chrome = of(f, "token-only", "chrome");
  check(chrome.length === 1 && chrome[0].severity === "warn" && /docs chrome/.test(chrome[0].message), "token-only: docs chrome inside a preview is reported as a warning, marked docs chrome", chrome);
  const dark = await runRules(doc(block("dark-tokens", `<p style="font-size:16px;line-height:24px;color:var(--rssb-text-primary);background:var(--rssb-bg-subtle)">Dark</p>`)), ["token-only"], { theme: "dark" });
  check(of(dark, "token-only", "dark-tokens").length === 0, "token-only: tokens resolve in the dark theme too", dark.map((x) => x.message));
}

console.log("\nCONTRAST-RENDERED");
{
  const f = await runRules(
    doc(
      block("grey", `<p class="t" style="color:#999999">Grey on white</p>`) +
        block("faded", `<p class="t" style="opacity:0.4">Faded by opacity</p>`) +
        block("alpha-bg", `<div style="background:var(--rssb-bg-primary)"><p class="t" style="color:rgba(255,255,255,0.4)">White at 40% on primary</p></div>`) +
        block("good", `<p class="t">Primary text</p><p class="c">Secondary text</p>`) +
        block("large", `<p style="font-size:24px;line-height:32px;font-weight:700;color:#7a7a7a">Large text at 4.3:1</p>`) +
        block("disabled-ok", `<button disabled style="height:40px;padding:0 16px;border:0;background:var(--rssb-bg-surface);font-size:14px;line-height:20px;color:#8a8a8a">Disabled 3.4:1</button>`) +
        block("disabled-low", `<button disabled style="height:40px;padding:0 16px;border:0;background:var(--rssb-bg-surface);font-size:14px;line-height:20px;color:#c8c8c8">Disabled 1.7:1</button>`),
    ),
    ["contrast-rendered"],
  );
  expect(f, "contrast-rendered", ["grey", "faded", "alpha-bg", "disabled-low"], ["good", "large", "disabled-ok"], { bad: "#999 on white, text at 40% opacity, translucent text on a fill, a disabled label under 3:1", good: "token text, large text at 4.3:1, a disabled label at 3.4:1 (documented 3:1)" });
}

console.log("\nCONSOLE");
{
  const { ctx, logs } = await load(doc(block("x", `<p class="t">x</p>`) + `<script>console.error("boom: failed to load"); console.warn("deprecated prop"); console.log("fine");</script>`));
  await ctx.close();
  const f = consoleFindings(logs);
  check(f.some((x) => x.severity === "error" && /boom/.test(x.message)) && f.some((x) => x.severity === "warn" && /deprecated/.test(x.message)) && f.length === 2, "console: an error and a warning become an error and a warn finding; console.log does not", f);
}

console.log("\nCROPS");
{
  const { ctx, page } = await load(doc(block("crop", `<button class="btn">Crop me</button>`)));
  const box = await page.evaluate(() => {
    const b = document.querySelector("[data-example=crop] .btn");
    window.__qa.els.push(b);
    window.__qa.cropBox(window.__qa.els.length - 1, null);
    const o = document.getElementById("__qa-crop").getBoundingClientRect();
    const r = b.getBoundingClientRect();
    return { dx: r.left - o.left, dy: r.top - o.top, w: o.width - r.width, h: o.height - r.height };
  });
  await ctx.close();
  check(box.dx === 24 && box.dy === 24 && box.w === 48 && box.h === 48, "crop: 24px of context round the element", box);
}

await browser.close();

// Worker B's reference-parity self-test (the badge taller than the references: known miss 2).
const parity = path.join(QA, "parity-self-test.mjs");
if (existsSync(parity)) {
  console.log("\nREFERENCE PARITY (scripts/qa/parity-self-test.mjs)");
  const { run } = await import(pathToFileURL(parity).href);
  const n = await run();
  check(n === 0, `reference parity self-test: ${n} failure(s)`);
} else check(false, "reference parity self-test present (scripts/qa/parity-self-test.mjs): the badge known miss is tested there");

console.log(failures ? `\n${failures} self-test check(s) failed` : "\nAll visual QA self-test checks pass");
process.exit(failures ? 1 : 0);
