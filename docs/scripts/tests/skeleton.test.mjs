// Skeleton checks, run by npm run test:components (--only skeleton).
// Fixtures: /components/skeleton/fixtures, one [data-case] per text style, line count, shape and the
// group, plus a timing harness. Checks: shapes hidden from screen readers, line and bar heights
// per text style, the last line at 60%, radius per shape, bg-muted fill, the group's busy state and
// status label, the pulse and its reduced-motion stop, the delay and minimum time, console, axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/skeleton/fixtures";
section("SOURCE");
await registryUsesPreset("skeleton");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("SHAPES");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const muted = await page.evaluate(() => {
    const p = document.createElement("div");
    document.body.append(p);
    p.style.color = "var(--rssb-bg-muted)";
    const c = getComputedStyle(p).color;
    p.remove();
    return c;
  });
  for (const [style, line, bar] of [["caption-regular", 20, 12], ["content-regular", 24, 16], ["feature-bold", 32, 24]]) {
    const r = await page.evaluate((c) => {
      const root = document.querySelector(`[data-case="${c}"] [data-rssb="skeleton"]`);
      const l = root.querySelector('[data-part="line"]');
      const b = l.lastElementChild;
      return { hidden: root.getAttribute("aria-hidden"), line: l.getBoundingClientRect().height, bar: b.getBoundingClientRect().height, bg: getComputedStyle(b).backgroundColor, r: getComputedStyle(b).borderTopLeftRadius };
    }, `text-${style}`);
    check(r.hidden === "true" && r.line === line && r.bar === bar && r.bg === muted && r.r === "4px", `${colorScheme} text ${style}: aria-hidden, ${r.line} line, ${r.bar} bar, bg-muted, radius-sm`);
  }
  const lines = await page.evaluate(() => {
    const ls = [...document.querySelectorAll('[data-case="text-lines"] [data-part="line"]')];
    const w = (el) => el.lastElementChild.getBoundingClientRect().width;
    return { n: ls.length, first: w(ls[0]), last: w(ls[ls.length - 1]) };
  });
  check(lines.n === 3 && Math.abs(lines.last / lines.first - 0.6) < 0.01, `${colorScheme} lines=3: three lines, the last 60% wide`);
  const shapes = await page.evaluate(() =>
    ["block", "circle"].map((c) => {
      const el = document.querySelector(`[data-case="${c}"] [data-rssb="skeleton"]`);
      const b = el.getBoundingClientRect();
      return { c, hidden: el.getAttribute("aria-hidden"), r: getComputedStyle(el).borderTopLeftRadius, w: b.width, h: b.height, bg: getComputedStyle(el).backgroundColor };
    }),
  );
  check(shapes[0].hidden === "true" && shapes[0].r === "8px" && shapes[0].h === 40 && shapes[0].bg === muted, `${colorScheme} block: radius-md, sized by className (${shapes[0].h} tall)`);
  check(shapes[1].hidden === "true" && shapes[1].r !== "0px" && shapes[1].w === 40 && shapes[1].h === 40 && shapes[1].bg === muted, `${colorScheme} circle: round, size-avatar-40`);
  await ctx.close();
}

section("GROUP");
{
  const { ctx, page } = await open(browser, FIX);
  const g = await page.evaluate(() => {
    const el = document.querySelector('[data-case="group"] [data-rssb="skeleton-group"]');
    const st = el.querySelector('[role="status"]');
    return { busy: el.getAttribute("aria-busy"), status: st?.textContent, w: st?.getBoundingClientRect().width };
  });
  check(g.busy === "true" && g.status === "Loading claims" && g.w <= 1, 'group: aria-busy="true", label in a visually hidden role="status"');
  const tree = await page.locator('[data-case="group"]').ariaSnapshot();
  check(/status: Loading claims/.test(tree) && !/generic/.test(tree.replace(/status.*$/m, "")), `group: screen readers get only the status (${tree.replace(/\n/g, " ")})`);
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector('[data-case="block"] [data-rssb="skeleton"]')).animationName);
  check(anim === "pulse", `the shapes pulse (${anim})`);
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector('[data-case="block"] [data-rssb="skeleton"]')).animationName);
  check(anim === "none", `reduced motion: still (${anim})`);
  await ctx.close();
}

section("TIMING");
{
  const { ctx, page } = await open(browser, FIX);
  const group = page.locator('[data-case="timing"] [data-rssb="skeleton-group"]');
  await page.click('[data-case="timing"] [data-start]');
  await page.waitForTimeout(700);
  check((await group.count()) === 0, "nothing shows in the first 700 ms of loading");
  const t0 = Date.now();
  await group.waitFor({ state: "attached", timeout: 2000 }).catch(() => {});
  const shownAfter = 700 + (Date.now() - t0);
  check((await group.count()) === 1 && shownAfter >= 950 && shownAfter <= 1400, `the skeleton shows after LOADING_DELAY_MS (about ${shownAfter} ms)`);
  await page.click('[data-case="timing"] [data-stop]');
  await page.waitForTimeout(50);
  check((await group.count()) === 1, "it stays when loading ends early (LOADING_MIN_VISIBLE_MS)");
  await page.waitForTimeout(600);
  check((await group.count()) === 0, "it goes once it has shown 500 ms");
  await ctx.close();
}

section("390");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, "/components/skeleton", { width: 390, height: 844, colorScheme });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(overflow <= 0, `390 ${colorScheme}: the page does not scroll sideways (${overflow})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/skeleton");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/skeleton");
await axe(browser, FIX);

await browser.close();
done("Skeleton");
