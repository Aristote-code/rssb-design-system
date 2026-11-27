// Self-test of the reference-parity checks (scripts/qa/parity*.mjs). Proves each part works on
// known-good and known-bad cases, with no docs server:
//   1. value parsing: px, rings, border width (CSS border or inset ring), radius capped at h/2
//   2. focus rings: outline switched on, outline coloured in only, gap + ring box-shadow, inset ring
//   3. comparison: pass / warn / error / info / n/a, the 2px size tolerance and type steps
//   4. reference extraction from a real anatomy file (Untitled badges: lg = 28, the maximum)
//   5. the browser half on injected DOM: a badge taller than the reference maximum is flagged as
//      an error (the known miss: a 32 badge where the references stop at 28), a 24 badge passes,
//      a decided departure is reported as info, focus rings are read from :focus-visible
// Run: node scripts/qa/parity-self-test.mjs, or npm run qa:parity -- --self-test.
// Exports run() -> number of failures, for scripts/qa/self-test.mjs.
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { borderWidth, compare, measure, px, radius, refSamples, refValues, rings, ringFromChanges, typeSteps, TYPE_SIZES } from "./parity-lib.mjs";
import { collectInPage, focusRing } from "./parity-page.mjs";

const DOCS = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const REF = path.join(DOCS, "..", "reference");
const TOL = { size: 2, hairline: 1, typeSteps: 1, weight: 100 };

export async function run() {
  let failures = 0;
  const check = (ok, label, detail) => {
    if (!ok) failures++;
    console.log(`${ok ? "pass" : "FAIL"}  ${label}${!ok && detail !== undefined ? `\n        got ${JSON.stringify(detail)}` : ""}`);
  };

  console.log("\nPARSING");
  check(px("12px") === 12 && px("normal") === null && px(undefined) === null, 'px("12px") = 12, "normal" and missing = null');
  const ring = rings("rgba(0, 0, 0, 0) 0px 0px 0px 0px, lab(84.92 0 -0.0000119209) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.05) 0px 1px 2px 0px");
  check(ring.length === 1 && ring[0].spread === 1 && ring[0].inset, "rings(): keeps the visible 1px inset ring, drops transparent and blurred shadows", ring);
  check(borderWidth({ box: {}, styles: { borderTopWidth: "1px" } }) === 1, "borderWidth(): a CSS border");
  check(borderWidth({ box: {}, styles: { boxShadow: "rgb(208, 213, 221) 0px 0px 0px 1px inset" } }) === 1, "borderWidth(): an inset ring (Untitled/AlignUI) counts as the border");
  check(borderWidth({ box: {}, styles: {} }) === 0, "borderWidth(): none = 0 (anatomy omits initial values)");
  check(radius({ box: { w: 60, h: 28 }, styles: { borderTopLeftRadius: "9999px" } }) === 14, "radius(): a 9999px pill reads as h/2");
  check(radius({ box: { w: 60, h: 24 }, styles: { borderTopLeftRadius: "4px" } }) === 4, "radius(): 4px stays 4");
  check(measure({ control: { box: { x: 0, y: 0, w: 80, h: 36 }, styles: { paddingLeft: "15px", borderLeftWidth: "1px" } } }, "padX") === 16, "padX without a content part = padding + border");
  check(measure({ control: { box: { x: 10, y: 0, w: 80, h: 36 }, styles: { paddingLeft: "12px" } }, content: { box: { x: 22, y: 8, w: 40, h: 20 }, styles: { paddingLeft: "2px" } } }, "padX") === 14, "padX with a content part = where its text starts (box + its own padding)");

  console.log("\nFOCUS RINGS (from :focus-visible changes)");
  const outline = ringFromChanges([
    { prop: "outlineStyle", from: "none", to: "solid" },
    { prop: "outlineFinal", to: { style: "solid", width: "2px", offset: "2px", color: "rgb(79, 70, 229)" } },
  ]);
  check(outline?.width === 2 && outline?.offset === 2, "an outline switched on: width 2, offset 2", outline);
  const colourOnly = ringFromChanges([
    { prop: "outlineColor", from: "rgba(0, 0, 0, 0)", to: "rgb(79, 70, 229)" },
    { prop: "outlineFinal", to: { style: "solid", width: "2px", offset: "2px", color: "rgb(79, 70, 229)" } },
  ]);
  check(colourOnly?.width === 2, "a transparent outline coloured in on focus is a ring", colourOnly);
  const hidden = ringFromChanges([{ prop: "outlineFinal", to: { style: "none", width: "1px", offset: "0px", color: "rgb(0, 95, 204)" } }]);
  check(hidden === null, "an outline colour change with outline-style none is not a ring", hidden);
  const gapRing = ringFromChanges([{ prop: "boxShadow", from: "none", to: "rgb(255, 255, 255) 0px 0px 0px 2px, rgba(71, 108, 255, 0.1) 0px 0px 0px 4px" }]);
  check(gapRing?.width === 2 && gapRing?.offset === 2, "box-shadow gap ring 2 + ring to 4: width 2, offset 2 (AlignUI)", gapRing);
  const inset = ringFromChanges([{ prop: "boxShadow", from: "rgb(200, 200, 200) 0px 0px 0px 1px inset", to: "rgb(158, 119, 237) 0px 0px 0px 2px inset" }]);
  check(inset?.width === 2 && inset?.offset === -2, "an inset ring that thickens: width 2, offset -2 (inside)", inset);
  check(ringFromChanges([]) === null, "no change: no ring");

  console.log("\nCOMPARISON");
  check(compare("size", 24, [20, 22, 24], TOL).verdict === "pass", "24 inside 20–24: pass");
  check(compare("size", 26, [20, 22, 24], TOL).verdict === "warn", "26 vs max 24 (+2, the tolerance): warn");
  const tall = compare("size", 32, [20, 22, 24, 28], TOL);
  check(tall.verdict === "error" && tall.delta === 4, "a 32 badge vs references up to 28 (+4): error", tall);
  check(compare("size", 32, [20, 28], TOL, true).verdict === "info", "the same with a decided departure: info (still reported)");
  check(compare("size", 24, [20, 28], TOL, true).verdict === "pass", "a decision does not turn an in-range value into a finding");
  check(compare("size", 24, [], TOL).verdict === "n/a" && compare("size", null, [20], TOL).verdict === "n/a", "no reference or no RSSB value: n/a");
  check(compare("hairline", 2, [1], TOL).verdict === "warn" && compare("hairline", 3, [1], TOL).verdict === "error", "hairlines: +1 warn, +2 error");
  check(typeSteps(16, 14, TYPE_SIZES) === 1 && typeSteps(18, 14, TYPE_SIZES) === 2 && typeSteps(14, 12, TYPE_SIZES) === 1, "type steps on the RSSB scale: 14→16 = 1, 14→18 = 2, 12→14 = 1");
  check(compare("font", 16, [12, 14], TOL).verdict === "warn" && compare("font", 18, [12, 14], TOL).verdict === "error", "font size: one step out warns, two error");
  check(compare("weight", 700, [500, 600], TOL).verdict === "warn" && compare("weight", 700, [400, 500], TOL).verdict === "error", "weight: +100 warns, +200 errors");

  console.log("\nREFERENCE EXTRACTION (real anatomy files)");
  const lg = refSamples(REF, { site: "untitled", file: "components-badges/catalogue/02-pill-color", control: { tag: "span", h: 28 } });
  check(lg.length === 1 && lg[0].parts.control.box.h === 28 && measure(lg[0].parts, "padX") === 12, "Untitled badge lg: 28 tall, 12 padding x", lg[0]?.parts.control.box);
  const sizes = refSamples(REF, { site: "alignui", file: "ui-button/catalogue/05-size", control: { tag: "button", text: "^Medium$" }, focus: true });
  check(sizes[0]?.parts.control.ring?.width === 2 && sizes[0]?.parts.control.ring?.offset === 2, "AlignUI button focus ring from its recorded :focus-visible states: 2 / 2", sizes[0]?.parts.control.ring);
  const svgBox = refSamples(REF, { site: "alignui", file: "ui-checkbox/catalogue/03-with-label", control: { class: "items-center gap-2", depth: 2 }, parts: { box: { tag: "svg", svg: true }, label: { tag: "label" } } });
  check(measure(svgBox[0].parts, "boxSize") === 16 && measure(svgBox[0].parts, "boxBorder") === 1.5 && measure(svgBox[0].parts, "gapControlLabel") === 10, "AlignUI checkbox drawn in svg: 16 box, 1.5 border, 10 to the label", svgBox[0]?.parts.box);
  const badgeMap = (await import(pathToFileURL(path.join(DOCS, "scripts", "qa", "parity-map.json")), { with: { type: "json" } })).default.entries.find((e) => e.id === "badge.md");
  const badgeRefs = refValues(REF, badgeMap);
  const heights = badgeRefs.values.height.map((v) => v.value);
  check(badgeRefs.problems.length === 0 && Math.max(...heights) === 28, "the map's badge.md references resolve, maximum height 28", { heights, problems: badgeRefs.problems });

  console.log("\nBROWSER (injected DOM, same collect + focus code as the real run)");
  const { loadPlaywright } = await import("../tests/_lib.mjs");
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
  await page.setContent(`<!doctype html><style>
    body { font-family: sans-serif; margin: 24px; }
    [data-rssb=badge] { box-sizing: border-box; display: inline-flex; align-items: center; font: 500 14px/20px sans-serif; border-radius: 4px; background: #eee; }
    button { font: 700 14px/20px sans-serif; height: 40px; padding: 0 15px; border: 1px solid #333; border-radius: 8px; background: #fff; }
    .ring:focus-visible { outline: 2px solid rgb(79, 70, 229); outline-offset: 2px; }
    .colour { outline: 2px solid transparent; outline-offset: 2px; }
    .colour:focus-visible { outline-color: rgb(79, 70, 229); }
    .shadow:focus-visible { outline: none; box-shadow: 0 0 0 2px #fff, 0 0 0 4px rgb(79, 70, 229); }
    .none:focus-visible { outline: none; }
  </style>
  <div data-case="badge-32"><span data-rssb="badge" style="height:32px;padding:6px 12px">Overdue</span></div>
  <div data-case="badge-24"><span data-rssb="badge" style="height:24px;padding:2px 8px">Overdue</span></div>
  <div data-case="ring"><button class="ring">Pay</button></div>
  <div data-case="colour"><button class="colour">Pay</button></div>
  <div data-case="shadow"><button class="shadow">Pay</button></div>
  <div data-case="none"><button class="none">Pay</button></div>`);
  const entry = (kase, extra = {}) => ({ case: kase, control: "[data-rssb=badge]", parts: {}, measures: ["height", "padX", "radius"], ...extra });
  const max = Math.max(...heights);
  for (const [kase, want] of [
    ["badge-32", "error"],
    ["badge-24", "pass"],
  ]) {
    const got = await page.evaluate(collectInPage, entry(kase));
    const h = measure(got.parts, "height");
    const v = compare("size", h, heights, TOL).verdict;
    check(v === want && h === Number(kase.slice(6)), `a ${h}px badge vs the reference heights (max ${max}): ${want}`, { h, v });
  }
  const decided = compare("size", measure((await page.evaluate(collectInPage, entry("badge-32"))).parts, "height"), heights, TOL, true).verdict;
  check(decided === "info", "the 32 badge with a decided departure is still reported, as info", decided);
  const missing = await page.evaluate(collectInPage, entry("no-such-case"));
  check(Boolean(missing.error), "a fixtures case that is gone is an error, not a silent pass", missing);
  for (const [kase, want] of [
    ["ring", { width: 2, offset: 2 }],
    ["colour", { width: 2, offset: 2 }],
    ["shadow", { width: 2, offset: 2 }],
    ["none", null],
  ]) {
    const f = await focusRing(page, { case: kase, control: "button", focus: "self" });
    const ok = want === null ? f.ring === null : f.ring?.width === want.width && f.ring?.offset === want.offset;
    check(ok, `focus ring (${kase}): ${want ? `${want.width} / ${want.offset}` : "none"}`, f.ring);
  }
  await browser.close();

  console.log(failures ? `\n${failures} parity self-test check(s) failed` : "\nAll parity self-test checks pass");
  return failures;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exit((await run()) ? 1 : 0);
