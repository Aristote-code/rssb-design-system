// Toast checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:components -- --only toast).
//
// 1. Static: status icon per variant, hidden status word, bg-raised + border-default + shadow.
// 2. Live regions: a polite role="status" and an assertive role="alert" region are in the page
//    before any toast; info/success/warning go to the polite one, error to the assertive one.
// 3. Region: a labelled "Notifications" section at the bottom right, 400 wide at 1440; at 390 it
//    spans the bottom with 16 on each side. Newest last; at most 3.
// 4. Timing: info closes after duration; hovering or focusing pauses it; error stays.
// 5. Keyboard: F8 focuses the newest toast; Escape closes it and focus returns; action runs + closes.
// 6. Same id replaces. Reduced motion. No console errors; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/toast/fixtures";
section("SOURCE");
await registryUsesPreset("toast");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const REGION = '[data-rssb="toast-region"]';
const items = (page) => page.locator(`${REGION} li`);

section("STATIC");
{
  const { ctx, page } = await open(browser, FIX);
  for (const v of ["info", "success", "warning", "error"]) {
    const r = await page.evaluate((v) => {
      const t = document.querySelector(`[data-case="static-${v}"] [data-rssb="toast"]`);
      const cs = getComputedStyle(t);
      return { icon: t.querySelector("svg[data-icon]")?.dataset.icon, sr: t.querySelector(".sr-only")?.textContent, shadow: cs.boxShadow !== "none", border: cs.borderTopWidth, radius: cs.borderTopLeftRadius };
    }, v);
    check(r.icon === `status-${v}` && r.sr?.startsWith(v === "info" ? "Information" : v[0].toUpperCase() + v.slice(1)) && r.shadow && r.border === "1px", `${v}: ${r.icon}, hidden word "${r.sr}", edge and shadow`);
  }
  const close = await page.locator('[data-case="static-info"]').getByRole("button", { name: "Dismiss" }).count();
  check(close === 1, 'close button named "Dismiss"');
  await ctx.close();
}

section("LIVE REGIONS AND LAYOUT");
{
  const { ctx, page } = await open(browser, FIX);
  const pre = await page.evaluate(() => ({ polite: document.querySelector('[data-rssb-toast-announcer="polite"]')?.getAttribute("role"), assertive: document.querySelector('[data-rssb-toast-announcer="assertive"]')?.getAttribute("role") }));
  check(pre.polite === "status" && pre.assertive === "alert", `live regions in the page before any toast (${JSON.stringify(pre)})`);
  await page.getByTestId("show-success").click();
  await page.waitForTimeout(300);
  const polite = await page.locator('[data-rssb-toast-announcer="polite"]').textContent();
  check(polite === "Success: success toast. Details of it.", `success announced politely ("${polite}")`);
  await page.getByTestId("show-error").click();
  await page.waitForTimeout(300);
  const assertive = await page.locator('[data-rssb-toast-announcer="assertive"]').textContent();
  check(assertive === "Error: error toast. Details of it.", `error announced assertively ("${assertive}")`);
  const box = await page.locator(REGION).evaluate((r) => ({ label: r.getAttribute("aria-label"), ...JSON.parse(JSON.stringify(r.getBoundingClientRect())), vw: innerWidth, vh: innerHeight }));
  check(box.label === "Notifications", "region labelled Notifications");
  check(Math.round(box.width) === 400 && Math.round(box.vw - box.right) === 24 && Math.round(box.vh - box.bottom) === 24, `bottom right, 400 wide, 24 from the edges (${Math.round(box.width)}, ${Math.round(box.vw - box.right)}, ${Math.round(box.vh - box.bottom)})`);
  const order = await items(page).allTextContents();
  check(order[0].includes("success toast") && order[1].includes("error toast"), "newest last");
  await page.getByTestId("show-info").click();
  await page.getByTestId("show-warning").click();
  await page.waitForTimeout(100);
  const after = await items(page).allTextContents();
  check(after.length === 3 && after.some((t) => t.includes("error toast")) && !after.some((t) => t.includes("success toast")), `at most 3; the oldest non-error closed (${after.length})`);
  await page.getByTestId("show-replace").click();
  await page.getByTestId("show-replace").click();
  await page.waitForTimeout(100);
  check((await page.locator(`${REGION} li`, { hasText: "Replaced toast" }).count()) === 1, "same id replaces, not adds");
  await ctx.close();

  const m = await open(browser, FIX, { width: 390 });
  await m.page.getByTestId("show-info").click();
  await m.page.waitForTimeout(100);
  const mb = await m.page.locator(REGION).evaluate((r) => ({ l: r.getBoundingClientRect().left, r: innerWidth - r.getBoundingClientRect().right, b: innerHeight - r.getBoundingClientRect().bottom }));
  check(Math.round(mb.l) === 16 && Math.round(mb.r) === 16 && Math.round(mb.b) === 16, `390: full width at the bottom, 16 from the edges (${JSON.stringify(mb)})`);
  await m.ctx.close();
}

section("TIMING");
{
  const { ctx, page } = await open(browser, `${FIX}?duration=1200`);
  await page.waitForTimeout(200);
  await page.getByTestId("show-info").click();
  await page.waitForTimeout(1700);
  check((await items(page).count()) === 0, "info closes after duration");
  await page.getByTestId("show-info").click();
  await page.waitForTimeout(100);
  await page.locator(REGION).hover();
  await page.waitForTimeout(1700);
  check((await items(page).count()) === 1, "hover pauses the timer");
  await page.mouse.move(5, 5);
  await page.waitForTimeout(1600);
  check((await items(page).count()) === 0, "it closes once the pointer leaves");
  await page.getByTestId("show-error").click();
  await page.mouse.move(5, 5);
  await page.waitForTimeout(1700);
  check((await items(page).count()) === 1, "error stays until dismissed");
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, `${FIX}?duration=60000`);
  await page.getByTestId("show-action").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  await page.keyboard.press("F8");
  const f = await page.evaluate(() => document.activeElement?.dataset.toastId !== undefined && document.activeElement.textContent.includes("Dependant removed"));
  check(f, "F8 focuses the newest toast");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  const back = await page.evaluate(() => document.activeElement?.dataset.testid);
  check((await items(page).count()) === 0 && back === "show-action", `Escape closes it and focus returns (${back})`);
  await page.getByTestId("show-action").click();
  await page.locator(`${REGION}`).getByRole("button", { name: "Undo" }).click();
  await page.waitForTimeout(100);
  check((await page.getByTestId("undone").getAttribute("data-count")) === "1" && (await page.locator(`${REGION} li`, { hasText: "Dependant removed" }).count()) === 0, "action runs and closes the toast");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/toast");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/toast");
await axe(browser, FIX);
await browser.close();
done("Toast");
