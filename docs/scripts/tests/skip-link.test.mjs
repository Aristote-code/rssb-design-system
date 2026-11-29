// Skip link checks, run by npm run test:components.
// Hidden at rest but in the tab order; shown on focus as a primary Button md at the top start
// corner; Enter moves focus to the target (adding tabindex -1 when missing) and the next Tab
// continues inside it; words; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("skip-link");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIXTURES = "/components/skip-link/fixtures";

const token = (page, prop, t) =>
  page.evaluate(
    ([p, v]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${v})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [prop, t],
  );

for (const scheme of ["light", "dark"]) {
  section(`FOCUS (${scheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme: scheme });
  const link = page.locator('[data-testid="link-default"]');
  const rest = await link.evaluate((a) => {
    const w = a.parentElement;
    const r = w.getBoundingClientRect();
    return { w: r.width, h: r.height, pos: getComputedStyle(w).position, tag: a.tagName, href: a.getAttribute("href") };
  });
  check(rest.tag === "A" && rest.href === "#target-default", `a real link (${rest.tag} ${rest.href})`);
  check(rest.w <= 1 && rest.h <= 1 && rest.pos === "absolute", `hidden at rest, visually only (${JSON.stringify(rest)})`);
  // Tab into it from the element before it.
  await page.locator('[data-case="default"]').evaluate((el) => {
    el.setAttribute("tabindex", "-1");
    el.focus();
    el.removeAttribute("tabindex");
  });
  await page.keyboard.press("Tab");
  check(await link.evaluate((a) => a === document.activeElement), "the first Tab in its container focuses it");
  const shown = await link.evaluate((a) => {
    const box = a.closest('[data-case]');
    const c = box.getBoundingClientRect();
    const b = box.clientLeft;
    const r = a.getBoundingClientRect();
    const s = getComputedStyle(a);
    return { h: r.height, x: Math.round(r.left - c.left - b), y: Math.round(r.top - c.top - b), bg: s.backgroundColor, outline: s.outlineStyle, z: getComputedStyle(a.parentElement).zIndex };
  });
  const primary = await token(page, "backgroundColor", "bg-primary");
  check(shown.h === 40 && shown.x === 16 && shown.y === 16, `focused: 40 tall, space-16 from the top start corner (${JSON.stringify(shown)})`);
  check(shown.bg === primary && shown.outline !== "none", `focused: the primary Button with its focus ring (${shown.bg} ${shown.outline})`);
  check(shown.z === "50", `above the page on z-popover (${shown.z})`);
  await page.keyboard.press("Enter");
  check(await page.locator('[data-testid="target-default"]').evaluate((t) => t === document.activeElement), "Enter moves focus to the target");
  await page.keyboard.press("Tab");
  check(await page.locator('[data-testid="inside-link"]').evaluate((t) => t === document.activeElement), "the next Tab continues inside the target");
  await ctx.close();
}

section("TARGET WITHOUT TABINDEX, WORDS");
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 390, height: 844 });
  const link = page.locator('[data-testid="link-plain"]');
  check((await link.textContent()) === "Aller au contenu principal", "children are the words");
  check((await page.locator('[data-testid="link-default"]').textContent()) === "Skip to main content", 'default words "Skip to main content"');
  await link.focus();
  await page.keyboard.press("Enter");
  const t = await page.locator('[data-testid="target-plain"]').evaluate((el) => [el === document.activeElement, el.getAttribute("tabindex")]);
  check(t[0] && t[1] === "-1", `a target without tabindex gets tabindex -1 and focus (${t})`);
  await page.evaluate(() => document.activeElement.blur());
  await link.evaluate((a) => a.click());
  check(await page.locator('[data-testid="target-plain"]').evaluate((el) => el === document.activeElement), "a click does the same");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/skip-link");
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, "/components/skip-link");

await browser.close();
done("Skip link");
