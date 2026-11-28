// Progress circle checks, run by npm run test:components (or: --only progress-circle).
// Fixtures: /components/progress-circle/fixtures. Covers: sizes 48 / 80 / 160 with the value type;
// one role="progressbar" named by the label with valuemin, valuemax, valuenow (percent) and
// valuetext; the drawing and printed value hidden; the arc length per value (none at 0, clamped
// over max); track bg-muted and arc bg-progress; the label under, beside (end), inside (lg) and
// hidden; long French labels wrap at 390 with no overflow; light and dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/progress-circle/fixtures";
section("SOURCE");
await registryUsesPreset("progress-circle");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const colourOf = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const el = document.createElement("span");
      el.style[p] = `var(--rssb-${t})`;
      document.body.append(el);
      const c = getComputedStyle(el)[p];
      el.remove();
      return c;
    },
    [token, prop],
  );
const info = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="progress-circle"]`).evaluate((root) => {
    const bar = root.querySelector('[role="progressbar"]');
    const r = bar.getBoundingClientRect();
    const value = root.querySelector('[data-part="value"]');
    const arc = root.querySelector('[data-part="arc"]');
    const track = root.querySelector('[data-part="track"]');
    const label = document.getElementById(bar.getAttribute("aria-labelledby"));
    const vl = root.querySelector('[data-part="label"]');
    return {
      count: root.querySelectorAll('[role="progressbar"]').length,
      size: [Math.round(r.width), Math.round(r.height)],
      name: label?.textContent,
      min: bar.getAttribute("aria-valuemin"),
      max: bar.getAttribute("aria-valuemax"),
      now: bar.getAttribute("aria-valuenow"),
      text: bar.getAttribute("aria-valuetext"),
      svgHidden: bar.querySelector("svg").getAttribute("aria-hidden"),
      valueHidden: value.closest('[aria-hidden="true"]') !== null,
      value: value.textContent,
      valueSize: getComputedStyle(value).fontSize,
      valueWeight: getComputedStyle(value).fontWeight,
      offset: arc ? Number(arc.getAttribute("stroke-dashoffset")) : null,
      ring: track ? Number(track.getAttribute("stroke-width")) * (r.width / 100) : null,
      trackColour: track ? getComputedStyle(track).stroke : null,
      arcColour: arc ? getComputedStyle(arc).stroke : null,
      labelBox: vl ? (() => { const b = vl.getBoundingClientRect(); return { top: b.top - r.bottom, left: b.left - r.right, sr: vl.classList.contains("sr-only") }; })() : null,
    };
  });

for (const scheme of ["light", "dark"]) {
  section(`SIZES, VALUE AND COLOURS (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const want = { sm: [48, "12px", 4], md: [80, "14px", 8], lg: [160, "28px", 16] };
  for (const [k, [px, type, ring]] of Object.entries(want)) {
    const m = await info(page, k);
    check(m.size.join() === `${px},${px}`, `${k}: ${px} across (${m.size})`);
    check(m.valueSize === type && m.valueWeight === (k === "sm" ? "500" : "700"), `${k}: value ${type} (${m.valueSize}/${m.valueWeight})`);
    check(Math.abs(m.ring - ring) < 0.6, `${k}: ring about ${ring} (${m.ring.toFixed(1)})`);
    check(m.count === 1 && m.name === "Profile complete", `${k}: one progressbar named by its label`);
    check(m.min === "0" && m.max === "100" && m.now === "60" && m.text === "60%", `${k}: valuemin 0, valuemax 100, valuenow 60, valuetext "60%"`);
    check(m.svgHidden === "true" && m.valueHidden, `${k}: drawing and printed value hidden (read once as valuetext)`);
    check(m.offset === 40, `${k}: arc covers 60% (dashoffset ${m.offset})`);
  }
  const md = await info(page, "md");
  check(md.trackColour === (await colourOf(page, "bg-muted")) && md.arcColour === (await colourOf(page, "bg-progress")), "track bg-muted, arc bg-progress");
  check(md.labelBox && md.labelBox.top >= 7 && md.labelBox.top <= 9, `md: label 8 under the ring (${md.labelBox?.top})`);
  const lg = await info(page, "lg");
  check(lg.labelBox === null, "lg: the label is drawn inside the ring (no label under it)");
  const lgInside = await page.locator('[data-case="lg"] [data-part="gauge"]').innerText();
  check(lgInside.includes("Profile complete") && lgInside.includes("60%"), "lg: label and value inside the ring");
  await ctx.close();
}

section("VALUES AND LABELS");
{
  const { ctx, page } = await open(browser, FIX);
  const zero = await info(page, "zero");
  check(zero.offset === null && zero.now === "0", "0: track only, no arc dot");
  const full = await info(page, "full");
  check(full.offset === 0 && full.now === "100", "100: the whole ring");
  const over = await info(page, "over");
  check(over.offset === 0 && over.now === "100" && over.value === "100%", "over max: clamped to 100");
  const count = await info(page, "count");
  check(count.now === "78" && count.text === "7 of 9" && count.value === "7 of 9", `count: valuenow is the percent (${count.now}), valuetext and value "7 of 9"`);
  const end = await info(page, "end");
  check(end.labelBox && end.labelBox.left >= 11 && end.labelBox.left <= 13, `end: label 12 after the ring (${end.labelBox?.left})`);
  const hidden = await info(page, "hidden");
  check(hidden.labelBox?.sr && hidden.name === "Ejo Heza savings goal", "hideLabel: label kept for screen readers only");
  await ctx.close();
}

section("LONG TEXT (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const long = await page.locator('[data-case="long-lg"] [data-part="gauge"]').evaluate((g) => {
    const r = g.getBoundingClientRect();
    return [...g.querySelectorAll("span")].filter((s) => { const b = s.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1; }).length;
  });
  check(long === 0, `lg French label stays inside the ring (${long} outside)`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/progress-circle");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/progress-circle");
await axe(browser, FIX);

await browser.close();
done("Progress circle");
