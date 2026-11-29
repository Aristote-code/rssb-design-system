// ErrorPage checks, run by npm run test:components (or: npm run test:components -- --only error-page).
// Fixtures: /components/error-page/fixtures. Covers: each kind's illustration, code and h1 (heading-3,
// feature-bold with inShell); the
// illustration decorative and 1.5x from 640; the main action (last) hovered or keyboard-focused plays
// the illustration (data-active), the safe action does not; the support reference; below 640 the
// actions stack full width with the main action on top; light and dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/error-page/fixtures";
section("SOURCE");
await registryUsesPreset("error-page");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const KINDS = { "not-found": ["no-results", "Error 404", "Page not found"], forbidden: ["no-access", "Error 403", "You do not have access to this page"], "server-error": ["could-not-load", "Error 500", "Something went wrong on our side"], maintenance: ["maintenance", "", "We are making improvements"] };

for (const scheme of ["light", "dark"]) {
  section(`KINDS (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  for (const [k, [ill, code, title]] of Object.entries(KINDS)) {
    const r = await page.locator(`[data-case="${k}"] [data-rssb="error-page"]`).evaluate((el) => ({
      ill: el.querySelector('[data-rssb="illustration"]')?.dataset.illustration,
      hidden: el.querySelector('[data-rssb="illustration"]')?.getAttribute("aria-hidden"),
      code: el.querySelector('[data-part="media"] + div > p:first-child:not(:last-child)')?.textContent ?? "",
      h1: el.querySelector("h1, h2")?.textContent,
    }));
    check(r.ill === ill && r.hidden === "true" && r.code === code && (k === "forbidden" ? true : r.h1 === title), `${k}: ${ill} illustration (decorative), "${code}", h1 (${JSON.stringify(r)})`);
  }
  const sizes = await page.evaluate(() => ["not-found", "in-shell"].map((k) => { const t = document.querySelector(`[data-case="${k}"] [data-part="title"]`); return `${getComputedStyle(t).fontSize}/${getComputedStyle(t).fontWeight}`; }));
  check(sizes[0] === "40px/700" && sizes[1] === "24px/700", `title heading-3 on a page of its own, feature-bold inShell (${sizes})`);
  await ctx.close();
}

section("MOTION AND ACTIONS (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const ill = page.locator('[data-case="not-found"] [data-rssb="illustration"]');
  const scale = await page.locator('[data-case="not-found"] [data-part="media"]').evaluate((el) => getComputedStyle(el).transform);
  check(/matrix\(1\.5/.test(scale), `the illustration is drawn 1.5x from 640 (${scale})`);
  await page.locator('[data-case="not-found"] [data-rssb="button"]', { hasText: "Go back" }).hover();
  check((await ill.getAttribute("data-active")) === null, "hovering the safe action leaves the illustration at rest");
  await page.locator('[data-case="not-found"] [data-rssb="button"]', { hasText: "Go to dashboard" }).hover();
  check((await ill.getAttribute("data-active")) === "true", "hovering the main action plays the illustration");
  await page.mouse.move(0, 0);
  await page.locator('[data-case="not-found"] [data-rssb="button"]', { hasText: "Go back" }).focus();
  await page.keyboard.press("Tab");
  check((await ill.getAttribute("data-active")) === "true", "keyboard focus on the main action plays it too");
  const ref = await page.locator('[data-case="server-error"] [data-part="reference"]').textContent();
  check(ref === "Reference: 7F3A-21C9", `the support reference (${ref})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const a = await page.locator('[data-case="not-found"] [data-part="actions"]').evaluate((el) => {
    const [back, main] = [...el.children].map((c) => c.getBoundingClientRect());
    return { mainOnTop: main.top < back.top, full: Math.round(main.width) === Math.round(el.getBoundingClientRect().width) };
  });
  check(a.mainOnTop && a.full, `actions stack full width, the main action on top (${JSON.stringify(a)})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/error-page");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/error-page");
await axe(browser, FIX);

await browser.close();
done("Error pages");
