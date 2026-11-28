// TreeView checks, run by npm run test:components (or: npm run test:components -- --only tree-view).
// Fixtures: /components/tree-view/fixtures. Covers: role tree / treeitem / group with level, set
// size and position; one tab stop; arrows, Home / End, Right opens or enters, Left closes or goes
// up, * opens siblings, type-ahead; tri-state ticks (parent ticks all, partial is mixed, disabled
// items skipped); single choice with aria-selected on the Selected rows fill; none opens on Enter;
// lazy children show a Spinner then the rows, or the error with Try again; row heights 36 / 40;
// light and dark; 390; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/tree-view/fixtures";
section("SOURCE");
await registryUsesPreset("tree-view");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const item = (page, c, id) => page.locator(`[data-case="${c}"] [role="treeitem"][data-id="${id}"]`);
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute("data-id"));
const checked = (page, c, id) => item(page, c, id).getAttribute("aria-checked");

section("ROLES AND TAB STOP");
{
  const { ctx, page } = await open(browser, FIX);
  const tree = page.locator('[data-case="multiple"] [role="tree"]');
  check((await tree.getAttribute("aria-label")) === "Areas" && (await tree.getAttribute("aria-multiselectable")) === "true", "role=tree named Areas, aria-multiselectable");
  const k = item(page, "multiple", "kacyiru");
  const a = await k.evaluate((el) => ({ level: el.getAttribute("aria-level"), size: el.getAttribute("aria-setsize"), pos: el.getAttribute("aria-posinset"), exp: el.getAttribute("aria-expanded"), group: el.parentElement.getAttribute("role") }));
  check(a.level === "3" && a.size === "2" && a.pos === "1" && a.exp === "false" && a.group === "group", `Kacyiru: level 3, 1 of 2, closed, in a group (${JSON.stringify(a)})`);
  const stops = await page.locator('[data-case="multiple"] [role="treeitem"][tabindex="0"]').count();
  check(stops === 1, `one tab stop in the tree (${stops})`);
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  await item(page, "multiple", "kigali").focus();
  const ring = await page.locator('[data-case="multiple"] [data-id="kigali"] > [data-part="row"]').evaluate((el) => getComputedStyle(el).outlineStyle);
  await page.keyboard.press("ArrowDown");
  check((await focused(page)) === "gasabo", "Down moves to the next visible row");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowDown");
  check(ring !== "none" || (await page.locator('[data-case="multiple"] [data-id="gasabo"] > [data-part="row"]').evaluate((el) => getComputedStyle(el).outlineStyle)) !== "none", "the focused row shows the focus ring");
  await page.keyboard.press("ArrowRight");
  check((await focused(page)) === "kacyiru", "Right on an open parent moves to its first child");
  await page.keyboard.press("ArrowRight");
  check((await item(page, "multiple", "kacyiru").getAttribute("aria-expanded")) === "true", "Right on a closed parent opens it");
  await page.keyboard.press("ArrowLeft");
  check((await item(page, "multiple", "kacyiru").getAttribute("aria-expanded")) === "false", "Left on an open parent closes it");
  await page.keyboard.press("ArrowLeft");
  check((await focused(page)) === "gasabo", "Left on a closed item moves to its parent");
  await page.keyboard.press("End");
  check((await focused(page)) === "south", "End goes to the last visible row");
  await page.keyboard.press("*");
  const opened = await Promise.all(["kigali", "north", "south"].map((id) => item(page, "multiple", id).getAttribute("aria-expanded")));
  check(opened.join() === "true,true,true", "* opens every sibling");
  await page.keyboard.press("Home");
  check((await focused(page)) === "kigali", "Home goes to the first row");
  await page.keyboard.press("n");
  check((await focused(page)) === "nyarugenge", `typing n moves to the next row starting with n (${await focused(page)})`);
  await ctx.close();
}

section("TICKS (multiple)");
{
  const { ctx, page } = await open(browser, FIX);
  await item(page, "multiple", "gasabo").locator('> [data-part="row"]').click();
  await item(page, "multiple", "kacyiru").focus();
  await page.keyboard.press("ArrowRight");
  const kids = await Promise.all(["gasabo", "kacyiru", "kamatamu", "kibaza", "remera"].map((id) => checked(page, "multiple", id)));
  check(kids.every((v) => v === "true"), `ticking Gasabo ticks every item under it (${kids.join()})`);
  check((await checked(page, "multiple", "kigali")) === "mixed", "Kigali City with some districts ticked is mixed");
  await item(page, "multiple", "kibaza").focus();
  await page.keyboard.press("Space");
  check((await checked(page, "multiple", "kacyiru")) === "mixed" && (await checked(page, "multiple", "gasabo")) === "mixed", "Space unticks Kibaza: Kacyiru and Gasabo turn mixed");
  await item(page, "multiple", "kigali").locator('> [data-part="row"]').click();
  check((await checked(page, "multiple", "kigali")) === "mixed" && (await checked(page, "multiple", "nyarugenge")) === "false", "ticking Kigali City skips the disabled Nyarugenge, so it stays mixed");
  const box = await item(page, "multiple", "gasabo").locator('> [data-part="row"] [data-rssb="checkbox-indicator"]').getAttribute("data-state");
  check(box === "checked", `the row draws the Checkbox box (${box})`);
  await ctx.close();
}

section("SINGLE AND NONE");
{
  const { ctx, page } = await open(browser, FIX);
  const k = item(page, "single", "kicukiro");
  const s = await k.evaluate((el) => {
    const probe = document.createElement("div");
    probe.style.background = "var(--rssb-bg-primary-subtle)";
    document.body.append(probe);
    const want = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return { sel: el.getAttribute("aria-selected"), bg: getComputedStyle(el.querySelector('[data-part="row"]')).backgroundColor, want, tab: el.tabIndex };
  });
  check(s.sel === "true" && s.bg === s.want && s.tab === 0, `the chosen row: aria-selected, bg-primary-subtle, the tab stop (${JSON.stringify(s)})`);
  await item(page, "single", "gasabo").focus();
  await page.keyboard.press("Enter");
  check((await item(page, "single", "gasabo").getAttribute("aria-selected")) === "true" && (await k.getAttribute("aria-selected")) === "false", "Enter chooses Gasabo and unchooses Kicukiro");
  await item(page, "none", "kigali").focus();
  await page.keyboard.press("Enter");
  check((await item(page, "none", "kigali").getAttribute("aria-expanded")) === "true" && (await item(page, "none", "kigali").getAttribute("aria-selected")) === null, "selectionMode none: Enter opens, nothing is chosen");
  await ctx.close();
}

section("LAZY");
{
  const { ctx, page } = await open(browser, FIX);
  await item(page, "lazy", "ok").locator('[data-part="chevron"]').click();
  const spin = await page.locator('[data-case="lazy"] [data-part="loading"] [role="status"]').textContent();
  check(/Loading the items in Loads/.test(spin), `a Spinner row while the children load (${spin})`);
  await page.locator('[data-case="lazy"] [data-id="ok/a"]').waitFor();
  check((await checked(page, "lazy", "ok/a")) === "true", "children of a ticked parent arrive ticked");
  await item(page, "lazy", "bad").locator('[data-part="chevron"]').click();
  await page.locator('[data-case="lazy"] [data-part="load-error"]').waitFor();
  const err = await page.locator('[data-case="lazy"] [data-part="load-error"]').textContent();
  check(/Could not load the items in Fails/.test(err) && /Try again/.test(err), `a failed load shows the error and Try again (${err})`);
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`SIZES (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const h = await page.locator('[data-case="sizes"] [role="tree"]').evaluateAll((els) => els.map((e) => Math.round(e.querySelector('[data-id="north"] [data-part="row"]').getBoundingClientRect().height)));
  check(h.join() === "36,40", `rows sm 36, md 40 (${h.join()})`);
  const g = await page.locator('[data-case="multiple"] [role="group"]').first().evaluate((el) => {
    const p = document.createElement("div");
    p.style.color = "var(--rssb-border-default)";
    document.body.append(p);
    const want = getComputedStyle(p).color;
    p.remove();
    return getComputedStyle(el).borderInlineStartColor === want;
  });
  check(g, "each level has a border-default guide line");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/tree-view");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/tree-view");
await axe(browser, FIX);

await browser.close();
done("Tree view");
