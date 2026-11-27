// ProgressBar checks, run by npm run test:components (--only progress-bar).
// Fixtures: /components/progress-bar/fixtures, one [data-case] per size x status, plus no hint,
// steps, values out of range, a long French label and a status harness. Checks: progressbar role,
// values, name and description wiring; track heights 4/8; indicator width and colour; the
// outcome icon, colour and status region; the value read once; wrapping at 390; console; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/progress-bar/fixtures";
section("SOURCE");
await registryUsesPreset("progress-bar");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const read = (page, c) =>
  page.evaluate((c) => {
    const root = document.querySelector(`[data-case="${c}"] [data-rssb="progress-bar"]`);
    const bar = root.querySelector('[role="progressbar"]');
    const ind = bar.firstElementChild;
    const byId = (id) => (id ? document.getElementById(id) : null);
    const hint = root.querySelector("p");
    const status = root.querySelector('[role="status"]');
    const css = (el, p) => getComputedStyle(el)[p];
    return {
      label: byId(bar.getAttribute("aria-labelledby"))?.textContent,
      now: bar.getAttribute("aria-valuenow"),
      min: bar.getAttribute("aria-valuemin"),
      max: bar.getAttribute("aria-valuemax"),
      text: bar.getAttribute("aria-valuetext"),
      desc: byId(bar.getAttribute("aria-describedby"))?.textContent ?? null,
      trackH: bar.getBoundingClientRect().height,
      ratio: ind.getBoundingClientRect().width / bar.getBoundingClientRect().width,
      indBg: css(ind, "backgroundColor"),
      trackBg: css(bar, "backgroundColor"),
      radius: css(bar, "borderTopLeftRadius"),
      valueHidden: root.firstElementChild.lastElementChild.getAttribute("aria-hidden"),
      valueShown: root.firstElementChild.lastElementChild.textContent,
      hint: hint?.textContent ?? null,
      hintColour: hint ? css(hint, "color") : null,
      hintHidden: hint?.getAttribute("aria-hidden") ?? null,
      icon: hint?.querySelector("svg") ? hint.querySelector("svg").getBoundingClientRect().width : 0,
      status: status?.textContent,
    };
  }, c);
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const p = document.createElement("div");
    document.body.append(p);
    p.style.color = `var(--rssb-${t})`;
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  }, token);

section("STRUCTURE, SIZES AND STATUSES");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const progress = await tokenColour(page, "bg-progress");
  const muted = await tokenColour(page, "bg-muted");
  const tones = { active: await tokenColour(page, "text-muted"), success: await tokenColour(page, "text-success"), error: await tokenColour(page, "text-error") };
  for (const size of ["sm", "md"])
    for (const status of ["active", "success", "error"]) {
      const r = await read(page, `${size}-${status}`);
      const want = { active: 0.64, success: 1, error: 0.38 }[status];
      check(r.label === "payslip.pdf" && r.min === "0" && r.max === "100" && r.now === String(Math.round(want * 100)) && r.text === `${Math.round(want * 100)}%`, `${colorScheme} ${size} ${status}: progressbar named by the label, valuenow ${r.now}, valuetext "${r.text}"`);
      check(r.trackH === (size === "sm" ? 4 : 8) && r.radius !== "0px", `${colorScheme} ${size} ${status}: track ${r.trackH} tall, rounded`);
      check(Math.abs(r.ratio - want) < 0.01, `${colorScheme} ${size} ${status}: indicator ${(r.ratio * 100).toFixed(1)}% wide`);
      check(r.indBg === progress && r.trackBg === muted, `${colorScheme} ${size} ${status}: bg-progress indicator on a bg-muted track in every status`);
      check(r.valueHidden === "true", `${colorScheme} ${size} ${status}: the visible value is aria-hidden (read once, as valuetext)`);
      check(r.hintColour === tones[status], `${colorScheme} ${size} ${status}: hint colour ${status === "active" ? "text-muted" : `text-${status}`}`);
      if (status === "active") check(r.icon === 0 && r.desc === r.hint && r.status === "" && r.hintHidden === null, `${colorScheme} ${size} active: no icon; described by the hint; status region empty`);
      else check(r.icon === 16 && r.status === r.hint && r.desc === r.hint && r.hintHidden === "true", `${colorScheme} ${size} ${status}: 16 status icon; outcome in the status region, read once`);
    }
  await ctx.close();
}

section("SLOTS AND VALUES");
{
  const { ctx, page } = await open(browser, FIX);
  const none = await read(page, "no-hint");
  check(none.hint === null && none.desc === null && none.text === "20%", "no hint: no hint line, no description, default value text 20%");
  const steps = await read(page, "steps");
  check(steps.text === "2 of 3 files" && steps.valueShown === "2 of 3 files" && steps.now === "67", `steps: valuetext and shown value "2 of 3 files", valuenow ${steps.now}`);
  const low = await read(page, "clamp-low");
  const high = await read(page, "clamp-high");
  check(low.now === "0" && low.ratio === 0 && high.now === "100" && Math.abs(high.ratio - 1) < 0.01, "values are clamped to 0 and 100");
  await ctx.close();
}

section("OUTCOME ANNOUNCEMENT");
{
  const { ctx, page } = await open(browser, FIX);
  const region = page.locator('[data-case="harness"] [role="status"]');
  check((await region.count()) === 1 && (await region.textContent()) === "", "the status region is present and empty while active");
  await page.click('[data-case="harness"] [data-to="success"]');
  await page.waitForTimeout(100);
  check((await region.textContent()) === "Uploaded", "on success the region says the outcome");
  await page.click('[data-case="harness"] [data-to="error"]');
  await page.waitForTimeout(100);
  check((await region.textContent()) === "The connection was lost. Upload the file again", "on error the region says the reason");
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  const t = await page.evaluate(() => getComputedStyle(document.querySelector('[data-case="md-active"] [data-part="indicator"]')).transitionProperty);
  check(t === "none", `reduced motion: the indicator does not animate (transition ${t})`);
  await ctx.close();
}

section("390");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 844, colorScheme });
  const r = await page.evaluate(() => {
    const root = document.querySelector('[data-case="long"] [data-rssb="progress-bar"]');
    const label = root.querySelector("span").getBoundingClientRect();
    const value = root.firstElementChild.lastElementChild.getBoundingClientRect();
    return { overflow: document.documentElement.scrollWidth - innerWidth, h: label.height, right: value.right, top: value.top - label.top };
  });
  check(r.overflow <= 0 && r.h >= 40 && r.right <= 390 && r.top === 0, `390 ${colorScheme}: the long label wraps (${r.h} tall), the value stays on the first line and on screen`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/progress-bar");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/progress-bar");
await axe(browser, FIX);

await browser.close();
done("Progress bar");
