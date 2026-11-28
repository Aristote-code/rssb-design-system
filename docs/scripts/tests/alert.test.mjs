// Alert checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only alert).
//
// 1. Structure: one status icon per variant (D-C1), a visually hidden status word, no role when
//    static, role="status" / role="alert" with live; tokens per variant (fill, text, icon colour).
// 2. Layouts: inline (radius-lg, 16 padding), banner (no radius, edge under it, full width);
//    actions under the text at 390 in a banner.
// 3. Dismiss: named "Dismiss", hides the alert, runs onDismiss, focus moves to the next control.
// 4. Live: the polite alert appears after a press with role="status".
// 5. Long translated text wraps inside 390 with no horizontal overflow.
// 6. No console errors; axe (AXE_PATH) on the page and fixtures.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/alert/fixtures";
section("SOURCE");
await registryUsesPreset("alert");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const token = (page, t, prop = "color") =>
  page.evaluate(
    ([t, prop]) => {
      const p = document.createElement("span");
      p.style[prop] = `var(--rssb-${t})`;
      document.body.append(p);
      const c = getComputedStyle(p)[prop];
      p.remove();
      return c;
    },
    [t, prop],
  );

const ICONS = { info: "status-info", success: "status-success", warning: "status-warning", error: "status-error" };
const WORDS = { info: "Information", success: "Success", warning: "Warning", error: "Error" };

for (const scheme of ["light", "dark"]) {
  section(`VARIANTS (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  for (const v of Object.keys(ICONS)) {
    const r = await page.evaluate((v) => {
      const a = document.querySelector(`[data-case="${v}-inline"] [data-rssb="alert"]`);
      const icon = a.querySelector("svg[data-icon]");
      const cs = getComputedStyle(a);
      return { icon: icon?.dataset.icon, hidden: icon?.closest("[aria-hidden='true']") !== null, iconColour: getComputedStyle(icon.parentElement).color, bg: cs.backgroundColor, fg: cs.color, role: a.getAttribute("role"), sr: a.querySelector(".sr-only")?.textContent, radius: cs.borderTopLeftRadius, pad: cs.paddingTop };
    }, v);
    check(r.icon === ICONS[v] && r.hidden, `${v}: icon ${r.icon}, decorative`);
    check(r.sr === `${WORDS[v]}: `, `${v}: hidden status word "${r.sr}"`);
    check(r.role === null, `${v}: static alert has no role`);
    check(r.bg === (await token(page, `bg-${v}-subtle`, "backgroundColor")) && r.fg === (await token(page, "text-primary")), `${v}: fill bg-${v}-subtle, text text-primary`);
    check(r.iconColour === (await token(page, `text-${v}`)), `${v}: icon colour text-${v}`);
    if (scheme === "light") check(r.radius === (await token(page, "radius-lg", "borderTopLeftRadius")) && r.pad === "16px", `${v} inline: radius-lg, 16 padding (${r.radius}, ${r.pad})`);
  }
  const ban = await page.evaluate(() => {
    const a = document.querySelector('[data-case="info-banner"] [data-rssb="alert"]');
    const cs = getComputedStyle(a);
    return { radius: cs.borderTopLeftRadius, edge: cs.borderBottomWidth, w: a.getBoundingClientRect().width, pw: a.parentElement.getBoundingClientRect().width };
  });
  check(ban.radius === "0px" && ban.edge === "1px" && Math.abs(ban.w - ban.pw) < 1, `banner: no radius, 1px edge under it, full width (${JSON.stringify(ban)})`);
  await ctx.close();
}

section("DISMISS");
{
  const { ctx, page } = await open(browser, FIX);
  const btn = page.locator('[data-case="full-inline"]').getByRole("button", { name: "Dismiss" });
  check((await btn.count()) === 1, 'dismiss button named "Dismiss"');
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  const after = await page.evaluate(() => ({ gone: !document.querySelector('[data-case="full-inline"] [data-rssb="alert"]'), focus: document.activeElement?.dataset.testid, count: document.querySelector('[data-testid="dismissed"]').dataset.count }));
  check(after.gone && after.count === "1", "Enter on Dismiss hides the alert and calls onDismiss");
  check(after.focus === "after-inline", `focus moves to the next control (${after.focus})`);
  await ctx.close();
}

section("LIVE");
{
  const { ctx, page } = await open(browser, FIX);
  check((await page.locator('[data-case="live"] [data-rssb="alert"]').count()) === 0, "polite alert not shown before the action");
  await page.getByTestId("save").click();
  const role = await page.locator('[data-case="live"] [data-rssb="alert"]').getAttribute("role");
  check(role === "status", `after the action it shows with role="status" (${role})`);
  const a = await page.locator('[data-case="assertive"] [data-rssb="alert"]').getAttribute("role");
  check(a === "alert", `live="assertive" is role="alert" (${a})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const r = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    bannerActionsBelow: (() => {
      const a = document.querySelector('[data-case="long-banner-rw"] [data-rssb="alert"]');
      const p = a.querySelector("p").getBoundingClientRect();
      const btn = a.querySelector("button").getBoundingClientRect();
      return btn.top >= p.bottom - 1;
    })(),
  }));
  check(r.overflow <= 0, `no horizontal overflow at 390 (${r.overflow})`);
  check(r.bannerActionsBelow, "banner actions move under the text at 390");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/alert");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/alert");
await axe(browser, FIX);
await browser.close();
done("Alert");
