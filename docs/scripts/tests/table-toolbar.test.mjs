// Table toolbar checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only table-toolbar).
//
// 0. Source: registry/ui/table-toolbar.tsx styles itself with RSSB preset classes only.
// 1. ARIA: a group named by its label, the title a heading; every control sm (36).
// 2. Search and filter narrow the rows (the example's own filtering) and the count follows.
// 3. Columns: a checkbox item hides a column; a required column is disabled.
// 4. Selection: ticking rows turns the toolbar into the bulk bar with the count announced; select
//    all; Clear selection clears it and moves focus to the search.
// 5. Light and dark; 390: the tools wrap, no sideways scroll of the page. No console errors.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/table-toolbar";
const FIX = "/components/table-toolbar/fixtures";
const BAR = '[data-case="default"] [data-rssb="table-toolbar"]';

section("SOURCE");
await registryUsesPreset("table-toolbar");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const rows = (page) => page.locator('[data-case="default"] tbody tr').count();

{
  section("ARIA AND SIZES");
  const { ctx, page } = await open(browser, FIX);
  const a = await page.evaluate((sel) => {
    const bar = document.querySelector(sel);
    const controls = [...bar.querySelectorAll('[data-part="tools"] button, [data-part="tools"] [data-rssb="field-box"]')].map((n) => Math.round(n.getBoundingClientRect().height));
    return { role: bar.getAttribute("role"), name: bar.getAttribute("aria-label"), heading: bar.querySelector("h2")?.textContent, controls };
  }, BAR);
  check(a.role === "group" && a.name === "Claims" && a.heading === "Claims", `a group named by its label; the title is an h2 (${a.heading})`);
  check(a.controls.length >= 4 && a.controls.every((h) => h === 36), `every control in the row is sm 36 (${a.controls})`);
  await ctx.close();
}

{
  section("SEARCH AND COLUMNS");
  const { ctx, page } = await open(browser, FIX);
  await page.locator(`${BAR} input[type="search"]`).fill("uwase");
  await page.waitForTimeout(150);
  const count = await page.locator(`${BAR} [data-part="title"] span`).textContent();
  check((await rows(page)) === 1 && count === "1 of 5 claims", `the search narrows the rows; the count follows (${count})`);
  await page.locator(`${BAR} input[type="search"]`).fill("");
  await page.locator(`${BAR} [data-part="columns"]`).click();
  await page.waitForTimeout(200);
  const member = page.getByRole("menuitemcheckbox", { name: "Member" });
  check((await member.getAttribute("aria-disabled")) === "true" || (await member.getAttribute("data-disabled")) === "", "a required column is disabled in the menu");
  await page.getByRole("menuitemcheckbox", { name: "Benefit" }).click();
  await page.waitForTimeout(150);
  const open1 = await page.locator('[data-rssb="dropdown-menu"]').count();
  const heads = await page.locator('[data-case="default"] thead th').allTextContents();
  check(!heads.includes("Benefit") && open1 === 1, `a checkbox item hides the column and the menu stays open (${heads.join("|")})`);
  await page.keyboard.press("Escape");
  await ctx.close();
}

{
  section("SELECTION");
  const { ctx, page } = await open(browser, FIX);
  await page.getByRole("checkbox", { name: "Select CL-2026-00418" }).check();
  await page.getByRole("checkbox", { name: "Select CL-2026-00415" }).check();
  await page.waitForTimeout(150);
  const b = await page.evaluate((sel) => {
    const bar = document.querySelector(sel);
    return { bulk: bar.hasAttribute("data-bulk"), count: bar.querySelector('[data-part="bulk"] p')?.textContent, status: bar.querySelector('[role="status"]')?.textContent, tools: Boolean(bar.querySelector('[data-part="tools"]')), all: document.querySelector('[data-case="default"] thead input[type="checkbox"]')?.indeterminate ? "mixed" : "no" };
  }, BAR);
  check(b.bulk && b.count === "2 selected" && b.status === "2 selected" && !b.tools, `ticked rows turn the toolbar into the bulk bar; the count is shown and announced (${b.count})`);
  check(b.all === "mixed", `select all is indeterminate while some rows are ticked (${b.all})`);
  await page.getByRole("checkbox", { name: "Select all claims shown" }).click();
  await page.waitForTimeout(150);
  check((await page.locator(`${BAR} [data-part="bulk"] p`).textContent()) === "5 selected", "select all ticks every row");
  await page.getByRole("button", { name: "Clear selection" }).click();
  await page.waitForTimeout(200);
  const after = await page.evaluate((sel) => ({ bulk: document.querySelector(sel).hasAttribute("data-bulk"), focus: document.activeElement?.getAttribute("type") }), BAR);
  check(!after.bulk && after.focus === "search", `Clear selection brings the tools back and focus moves to the search (${after.focus})`);
  await ctx.close();
}

{
  section("LAYOUT");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIX, { colorScheme });
    const c = await page.evaluate((sel) => getComputedStyle(document.querySelector(`${sel} h2`)).color, BAR);
    const want = await page.evaluate(() => {
      const p = document.createElement("span");
      p.style.color = "var(--rssb-text-primary)";
      document.body.append(p);
      const v = getComputedStyle(p).color;
      p.remove();
      return v;
    });
    check(c === want, `${colorScheme}: the title is text-primary (${c})`);
    await ctx.close();
  }
  const m = await open(browser, PAGE, { width: 390, height: 800 });
  const r = await m.page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, rows: new Set([...document.querySelectorAll('[data-example="claims-queue"] [data-part="tools"] > *')].map((n) => Math.round(n.getBoundingClientRect().top))).size }));
  check(r.scroll <= 390 && r.rows >= 2, `390: the tools wrap onto ${r.rows} rows, no sideways scroll (${r.scroll})`);
  await m.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Table toolbar");
