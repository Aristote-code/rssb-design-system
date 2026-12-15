// Table toolbar checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only table-toolbar).
//
// 0. Source: registry/ui/table-toolbar.tsx styles itself with RSSB preset classes only.
// 1. ARIA: a group named by its label, the title a heading; every control sm (36).
// 2. Search and filter narrow the rows (the example's own filtering) and the count follows.
// 3. Columns: a checkbox item hides a column; a required column is disabled.
// 4. Selection: ticking rows leaves the toolbar as it is (title and tools stay); the SelectionBar
//    shows and announces the count; select all; Clear selection clears it. No selection props.
// 5. Light and dark; 390: the tools wrap, no sideways scroll of the page. No console errors.
// 6. One row: at 1280 the title and the search share a line (centred on each other, the tools at the
//    end); at 390 the tools stack under the title with the search full width; the row keeps its
//    height while rows are ticked.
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
    const sel2 = document.querySelector('[data-case="default"] [data-rssb="selection-bar"]');
    return { bulk: bar.hasAttribute("data-bulk") || Boolean(bar.querySelector('[data-part="bulk"]')), count: sel2?.querySelector('[data-part="count"]')?.textContent, status: [...document.querySelectorAll('[data-case="default"] [role="status"]')].map((n) => n.textContent).join("|"), tools: Boolean(bar.querySelector('[data-part="tools"]')) && Boolean(bar.querySelector('[data-part="title"]')), all: document.querySelector('[data-case="default"] thead input[type="checkbox"]')?.indeterminate ? "mixed" : "no" };
  }, BAR);
  check(!b.bulk && b.tools, "ticked rows leave the toolbar as it is: its title and tools stay, no bulk bar");
  check(b.count === "2 selected" && b.status.includes("2 selected"), `the SelectionBar shows and announces the count (${b.count}; ${b.status})`);
  check(b.all === "mixed", `select all is indeterminate while some rows are ticked (${b.all})`);
  await page.getByRole("checkbox", { name: "Select all claims shown" }).click();
  await page.waitForTimeout(150);
  check((await page.locator('[data-case="default"] [data-rssb="selection-bar"] [data-part="count"]').textContent()) === "5 selected", "select all ticks every row");
  await page.getByRole("button", { name: "Clear selection" }).click();
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ bar: document.querySelectorAll('[data-case="default"] [data-rssb="selection-bar"]').length, ticked: document.querySelectorAll('[data-case="default"] tbody input[type="checkbox"]:checked').length, focus: document.activeElement?.getAttribute("aria-label") }));
  check(after.bar === 0 && after.ticked === 0, "Clear selection clears the rows and the SelectionBar goes");
  check(after.focus === "Select all claims shown", `focus goes back to where it was before the bar (${after.focus})`);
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

{
  section("ONE ROW (1280), STACKED (390), HEIGHT WITH ROWS TICKED");
  const geo = (sel) => {
    const bar = document.querySelector(sel);
    const r = (n) => n.getBoundingClientRect();
    const t = r(bar.querySelector('[data-part="title"] h2'));
    const s = r(bar.querySelector('[data-rssb="search-field"]'));
    const tools = r(bar.querySelector('[data-part="tools"]'));
    return { bar: r(bar).width, barH: Math.round(r(bar).height), tCentre: t.top + t.height / 2, sCentre: s.top + s.height / 2, tRight: t.right, tBottom: t.bottom, sLeft: s.left, sTop: s.top, sW: Math.round(s.width), toolsRight: tools.right, barRight: r(bar).right };
  };
  {
    const { ctx, page } = await open(browser, FIX, { width: 1280 });
    const g = await page.evaluate(geo, BAR);
    check(Math.abs(g.tCentre - g.sCentre) <= 1 && g.sLeft > g.tRight, `1280: the title and the search share one line, centred (${Math.round(g.tCentre)} / ${Math.round(g.sCentre)})`);
    check(Math.abs(g.toolsRight - g.barRight) <= 1 && g.sW === 320, `1280: the tools end at the row's end; the search is 320 wide (${g.sW})`);
    const before = g.barH;
    await page.getByRole("checkbox", { name: "Select CL-2026-00418" }).check();
    await page.waitForTimeout(150);
    const during = await page.evaluate((sel) => Math.round(document.querySelector(sel).getBoundingClientRect().height), BAR);
    await page.getByRole("button", { name: "Clear selection" }).click();
    await page.waitForTimeout(200);
    const after = await page.evaluate((sel) => Math.round(document.querySelector(sel).getBoundingClientRect().height), BAR);
    check(before === during && during === after, `the row keeps its height while rows are ticked (${before}, ${during}, ${after})`);
    const title = await page.evaluate((sel) => {
      const s = getComputedStyle(document.querySelector(`${sel} h2`));
      return [s.fontSize, s.lineHeight, s.fontWeight].join("/");
    }, BAR);
    check(title === "16px/24px/700", `the title is content-bold 16/24, as the default CardTitle (${title})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, FIX, { width: 390, height: 800 });
    const g = await page.evaluate(geo, BAR);
    check(g.sTop >= g.tBottom && Math.abs(g.sW - Math.round(g.bar)) <= 1, `390: the tools stack under the title and the search is full width (${g.sW} of ${Math.round(g.bar)})`);
    const act = await page.evaluate((sel) => {
      const bar = document.querySelector(sel);
      const a = bar.querySelector('[data-part="tools"] > [data-part="actions"]');
      if (!a) return null;
      const r = a.getBoundingClientRect();
      const prev = [...bar.querySelectorAll('[data-part="tools"] > :not([data-part="actions"])')].map((n) => n.getBoundingClientRect().bottom);
      return { w: Math.round(r.width), bar: Math.round(bar.getBoundingClientRect().width), below: r.top >= Math.max(...prev) };
    }, BAR);
    check(!act || (act.below && Math.abs(act.w - act.bar) <= 1), `390: the actions come last, on a line of their own, full width (${JSON.stringify(act)})`);
    await ctx.close();
  }
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Table toolbar");
