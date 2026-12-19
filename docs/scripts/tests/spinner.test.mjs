// Spinner checks, run by npm run test:components (--only spinner).
// Fixtures: /components/spinner/fixtures, one [data-case] per variant x size x label state, a long
// Kinyarwanda label, and a timing harness. Checks: role="status" with the label as its text, the
// drawing hidden, sizes 16/20/24, the hidden label still in the accessible name, the primary arc
// colour, the delay (none before 1000 ms) and minimum time (500 ms), reduced motion, wrapping at
// 390, console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/spinner/fixtures";
section("SOURCE");
await registryUsesPreset("spinner");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("STRUCTURE AND SIZES");
{
  const { ctx, page } = await open(browser, FIX);
  for (const variant of ["primary", "current"])
    for (const size of [16, 20, 24]) {
      const r = await page.evaluate(([c]) => {
        const s = document.querySelector(`[data-case="${c}"] [data-rssb="spinner"]`);
        const svg = s.querySelector("svg");
        const box = { width: parseFloat(getComputedStyle(svg).width), height: parseFloat(getComputedStyle(svg).height) };
        const label = s.querySelector("span");
        const arc = getComputedStyle(svg.querySelector("path")).stroke;
        const text = getComputedStyle(s).color;
        return { role: s.getAttribute("role"), text: s.textContent, hidden: svg.getAttribute("aria-hidden"), w: box.width, h: box.height, labelVisible: label.getBoundingClientRect().width > 2, arc, textColour: text, progress: getComputedStyle(document.documentElement).getPropertyValue("--rssb-bg-progress").trim() };
      }, [`${variant}-${size}`]);
      check(r.role === "status" && r.text === "Loading contributions" && r.hidden === "true", `${variant} ${size}: role="status" holding the label, drawing aria-hidden`);
      check(r.w === size && r.h === size, `${variant} ${size}: drawing ${r.w}x${r.h}`);
      check(r.labelVisible, `${variant} ${size}: label shown by default`);
      if (variant === "current") check(r.arc === r.textColour, `current ${size}: arc takes the text colour (${r.arc})`);
      const hidden = await page.evaluate(([c]) => {
        const s = document.querySelector(`[data-case="${c}"] [data-rssb="spinner"]`);
        const label = s.querySelector("span");
        return { text: s.textContent, w: label.getBoundingClientRect().width, cls: label.className };
      }, [`${variant}-${size}-hidden`]);
      check(hidden.text === "Loading contributions" && hidden.w <= 1, `${variant} ${size}: showLabel={false} hides the label on screen and keeps it as text (${hidden.cls})`);
    }
  const statuses = await page.getByRole("status").filter({ hasText: "Loading contributions" }).count();
  check(statuses === 12, `every spinner is one status region holding its label (${statuses})`);
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector('[data-case="primary-20"] svg g')).animationName);
  check(anim === "spin", `the arc turns (animation ${anim})`);
  await ctx.close();
}

section("BRAND ARC");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const r = await page.evaluate(() => {
    const probe = document.createElement("div");
    document.body.append(probe);
    probe.style.color = "var(--rssb-bg-progress)";
    const want = getComputedStyle(probe).color;
    probe.style.color = "var(--rssb-bg-muted)";
    const ring = getComputedStyle(probe).color;
    probe.remove();
    const svg = document.querySelector('[data-case="primary-24"] svg');
    return { arc: getComputedStyle(svg.querySelector("path")).stroke, want, ring: getComputedStyle(svg.querySelector("circle")).stroke, wantRing: ring };
  });
  check(r.arc === r.want && r.ring === r.wantRing, `${colorScheme}: primary arc bg-progress (${r.arc}) on a bg-muted ring (${r.ring})`);
  await ctx.close();
}

section("TIMING");
{
  const { ctx, page } = await open(browser, FIX);
  const spinner = page.locator('[data-case="timing"] [data-rssb="spinner"]');
  await page.click('[data-case="timing"] [data-start]');
  await page.waitForTimeout(700);
  check((await spinner.count()) === 0, "nothing shows in the first 700 ms of loading");
  const t0 = Date.now();
  await spinner.waitFor({ state: "attached", timeout: 2000 }).catch(() => {});
  const shownAfter = 700 + (Date.now() - t0);
  check((await spinner.count()) === 1 && shownAfter >= 950 && shownAfter <= 1400, `the spinner shows after LOADING_DELAY_MS (about ${shownAfter} ms)`);
  await page.click('[data-case="timing"] [data-stop]');
  await page.waitForTimeout(50);
  check((await spinner.count()) === 1, "it stays when loading ends early (LOADING_MIN_VISIBLE_MS)");
  await page.waitForTimeout(600);
  check((await spinner.count()) === 0, "it goes once it has shown 500 ms");
  // A fast answer never shows it.
  await page.click('[data-case="timing"] [data-start]');
  await page.waitForTimeout(300);
  await page.click('[data-case="timing"] [data-stop]');
  await page.waitForTimeout(1200);
  check((await spinner.count()) === 0, "loading that ends within the delay never shows the spinner");
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  const r = await page.evaluate(() => ({ anim: getComputedStyle(document.querySelector('[data-case="primary-20"] svg g')).animationName, text: document.querySelector('[data-case="primary-20"]').textContent }));
  check(r.anim === "none" && r.text === "Loading contributions", `reduced motion: the arc stands still (${r.anim}) and the label stays`);
  await ctx.close();
}

section("390");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 844, colorScheme });
  const r = await page.evaluate(() => {
    const s = document.querySelector('[data-case="long"] [data-rssb="spinner"]');
    const label = s.querySelector("span").getBoundingClientRect();
    const svg = { width: parseFloat(getComputedStyle(s.querySelector("svg")).width) };
    return { overflow: document.documentElement.scrollWidth - innerWidth, h: label.height, right: label.right, w: svg.width };
  });
  check(r.overflow <= 0 && r.h >= 48 && r.right <= 390 && r.w === 20, `390 ${colorScheme}: the long label wraps (${r.h} tall), stays on screen, the spinner keeps its size`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/spinner");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/spinner");
await axe(browser, FIX);

await browser.close();
done("Spinner");
