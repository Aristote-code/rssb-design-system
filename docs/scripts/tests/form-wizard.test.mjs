// FormWizard checks, run by npm run test:components (or: npm run test:components -- --only form-wizard).
// Fixtures: /components/form-wizard/fixtures. Covers: the vertical Stepper rail from 1024 (one
// Stepper in the accessibility tree), the horizontal / compact Stepper below; one h1 and one h2;
// Continue and Back change the step and move focus to the new step heading; a completed step in the
// Stepper goes back; the review step's Edit; the footer sticky at the bottom; Save and exit; 390
// without overflow; light and dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/form-wizard/fixtures";
section("SOURCE");
await registryUsesPreset("form-wizard");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const W = '[data-case="interactive"] [data-rssb="form-wizard"]';
const navs = (page) => page.locator(`${W} nav`).evaluateAll((els) => els.filter((e) => e.offsetParent !== null).map((e) => e.getAttribute("aria-label")));

for (const scheme of ["light", "dark"]) {
  section(`LAYOUT (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const visible = await navs(page);
  check(visible.length === 1 && visible[0] === "Pension application steps", `one visible Stepper, named by stepperText (${visible.join(" | ")})`);
  const rail = await page.locator(`${W} [data-part="rail"]`).evaluate((el) => ({ w: Math.round(el.getBoundingClientRect().width), display: getComputedStyle(el).display }));
  check(rail.display !== "none" && rail.w === 256, `the rail shows from 1024, 256 wide (${rail.display}, ${rail.w})`);
  const heads = await page.locator(W).evaluate((el) => ({ h1: el.querySelectorAll("h1").length, h2: el.querySelector('[data-part="step"] h2')?.textContent }));
  check(heads.h1 === 1 && heads.h2 === "Personal details", `one h1, the step heading is an h2 (${heads.h2})`);
  const bg = await page.locator(W).evaluate((el) => getComputedStyle(el).backgroundColor);
  const surface = await page.evaluate(() => { const s = document.createElement("span"); s.style.backgroundColor = "var(--rssb-bg-surface)"; document.body.append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; });
  check(bg === surface, `the wizard is on bg-surface (${bg})`);
  await ctx.close();
}

section("STEPS AND FOCUS");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator(`${W} [data-rssb="action-footer"] [data-rssb="button"]`, { hasText: "Continue" }).click();
  await page.waitForTimeout(100);
  let st = await page.evaluate((w) => ({ step: document.querySelector(w).dataset.step, focus: document.activeElement.textContent, tag: document.activeElement.tagName }), W);
  check(st.step === "2" && st.tag === "H2" && st.focus === "Employment history", `Continue: step 2, focus on its heading (${JSON.stringify(st)})`);
  await page.locator(`${W} [data-rssb="action-footer"] [data-rssb="button"]`, { hasText: "Continue" }).click();
  await page.locator(`${W} [data-part="rail"] [data-part="step"][data-status="complete"]`).first().click();
  st = await page.evaluate((w) => ({ step: document.querySelector(w).dataset.step, focus: document.activeElement.textContent }), W);
  check(st.step === "1" && st.focus === "Personal details", `a completed step in the Stepper goes back (${JSON.stringify(st)})`);
  for (let i = 0; i < 3; i++) await page.locator(`${W} [data-rssb="action-footer"] [data-rssb="button"]`).last().click();
  const last = await page.locator(`${W} [data-rssb="action-footer"] [data-rssb="button"]`).last().textContent();
  check(last.includes("Submit application"), `the last step submits (${last.trim()})`);
  await page.locator(`${W} [data-rssb="button"][aria-label="Edit payment account"]`).click();
  st = await page.evaluate((w) => document.querySelector(w).dataset.step, W);
  check(st === "3", `review: Edit returns to its step (${st})`);
  await page.locator(`${W} [data-rssb="button"]`, { hasText: "Save and exit" }).click();
  const desc = await page.locator(`${W} header p`).textContent();
  check(/^Saved\./.test(desc), "Save and exit is in the header and works");
  const sticky = await page.locator(`${W} > [data-rssb="action-footer"]`).evaluate((el) => getComputedStyle(el).position);
  check(sticky === "sticky", `the footer is a sticky ActionFooter, a direct child of the wizard (${sticky})`);
  await ctx.close();
}

section("BELOW 1024");
for (const width of [800, 390]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const rail = await page.locator(`${W} [data-part="rail"]`).evaluate((el) => getComputedStyle(el).display);
  const top = await page.locator(`${W} [data-part="steps-top"] [data-layout]`).first().evaluate((el) => el.getAttribute("data-layout"));
  const compact = await page.locator(`${W} [data-part="steps-top"] [data-layout="compact"]`).evaluate((el) => getComputedStyle(el).display);
  check(rail === "none" && (width < 640 ? compact !== "none" : compact === "none"), `${width}: no rail; ${width < 640 ? "compact Step 1 of 4" : "the horizontal Stepper"} above the step (${top}, compact ${compact})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `${width}: no horizontal overflow, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/form-wizard");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/form-wizard");
await axe(browser, FIX);

await browser.close();
done("Form wizard");
