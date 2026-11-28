// Tabs checks, run by npm run test:components (or: npm run test:components -- --only tabs).
// Fixtures: /components/tabs/fixtures, one [data-case] per orientation (with and without icons),
// plus no-default, overflow, controlled, manual and kept cases. Covers the APG Tabs roles and
// wiring (tablist name and orientation, tab / tabpanel ids, aria-selected, aria-controls,
// aria-labelledby, one Tab stop), the keyboard (arrows per orientation, wrap, skip disabled,
// Home / End, automatic and manual activation, Tab into the panel), pointer, the count in the
// name, sizes, rendered colours against the source's colour table in both themes, hover, the focus
// ring not clipped by the scrolling list, overflow on a phone, panels kept mounted, the page at
// 390 with no sideways scroll, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open as openPage, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/tabs/fixtures";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/tabs.tsx"), "utf8")).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("tabs");
check(["tab", "tabSelected", "indicator", "line", "verticalTab", "verticalSelected"].every((k) => table[k]), "the colour table has tab, tabSelected, indicator, line, verticalTab and verticalSelected entries");
check(table.indicator?.border === "border-selected" && table.tabSelected?.fg === "text-link" && table.verticalSelected?.bg === "bg-primary-subtle", "the chosen tab is text-link with a border-selected bar (horizontal) or a bg-primary-subtle row (vertical)", [JSON.stringify(table)]);

const { chromium } = await loadPlaywright();
/** Opens a page and waits until React has hydrated it (event handlers attached), so a click right
 *  after load reaches the component on a slow dev server. */
async function open(browser, url, options) {
  const o = await openPage(browser, url, options);
  await o.page.waitForFunction((s) => [...document.querySelectorAll(s)].every((el) => Object.keys(el).some((k) => k.startsWith("__reactProps"))), '[role="tab"]', { timeout: 120000 });
  return o;
}
const browser = await chromium.launch();

const tabsIn = (page, kase) => page.locator(`[data-case="${kase}"] [role="tab"]`);
// The visible label only (the label also holds the visually hidden count, ", 3").
const selectedLabel = (page, kase) => page.locator(`[data-case="${kase}"] [role="tab"][aria-selected="true"] [data-part="label"]`).first().evaluate((el) => el.firstChild?.textContent ?? "");
const focusedLabel = (page) => page.evaluate(() => document.activeElement?.querySelector?.('[data-part="label"]')?.firstChild?.textContent ?? document.activeElement?.getAttribute("role") ?? null);
const visiblePanels = (page, kase) => page.locator(`[data-case="${kase}"] [role="tabpanel"]:not([hidden])`).count();
const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const el = document.createElement("span");
      el.style[p] = `var(--rssb-${t})`;
      document.body.append(el);
      const c = getComputedStyle(el)[p];
      el.remove();
      return c;
    },
    [token, prop],
  );

section("ROLES, NAMES AND WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const list = page.getByRole("tablist", { name: "Member record (fx-h)" });
  check((await list.count()) === 1, "TabsList is role=tablist, named by its aria-label");
  check((await list.getAttribute("aria-orientation")) === "horizontal", "a horizontal list has aria-orientation=horizontal");
  check((await page.getByRole("tablist", { name: "Member record (fx-v)" }).getAttribute("aria-orientation")) === "vertical", "a vertical list has aria-orientation=vertical");
  const wiring = await page.locator('[data-case="horizontal"] [role="tab"]').evaluateAll((tabs) =>
    tabs.map((t) => {
      const panel = document.getElementById(t.getAttribute("aria-controls") ?? "");
      return {
        tag: t.tagName,
        type: t.getAttribute("type"),
        selected: t.getAttribute("aria-selected"),
        tabindex: t.getAttribute("tabindex"),
        panelRole: panel?.getAttribute("role"),
        labelledBy: panel?.getAttribute("aria-labelledby") === t.id,
        hidden: panel?.hidden,
      };
    }),
  );
  check(wiring.every((w) => w.tag === "BUTTON" && w.type === "button" && w.panelRole === "tabpanel" && w.labelledBy), "each tab is a <button type=button role=tab> whose aria-controls names a role=tabpanel labelled by the tab", wiring.map((w) => JSON.stringify(w)));
  check(wiring.filter((w) => w.selected === "true").length === 1 && wiring[0].selected === "true" && wiring.slice(1).every((w) => w.selected === "false"), "exactly one tab has aria-selected=true (the defaultValue), the others false");
  check(wiring[0].tabindex === "0" && wiring.slice(1).every((w) => w.tabindex === "-1"), "roving tabindex: the chosen tab is 0, every other tab -1 (one Tab stop)");
  check(wiring[0].hidden === false && wiring.slice(1).every((w) => w.hidden === true), "only the chosen tab's panel shows; the others are hidden");
  check((await page.locator('[data-case="horizontal"] [role="tabpanel"]').count()) === 5, "every panel stays in the page (kept mounted)");
  check((await page.locator('[data-case="horizontal"] [role="tabpanel"]').first().getAttribute("tabindex")) === "0", "the panel takes focus (tabindex=0)");
  const claimsName = await page.locator('[data-case="horizontal"] [role="tab"]').nth(2).evaluate((el) => {
    // Accessible name from content: visible text minus aria-hidden parts.
    const walk = (n) => (n.nodeType === 3 ? n.textContent : n.nodeType === 1 && n.getAttribute("aria-hidden") === "true" ? "" : [...n.childNodes].map(walk).join(""));
    return walk(el).replace(/\s+/g, " ").trim();
  });
  check(claimsName === "Claims, 3", 'the count is part of the tab\'s name ("Claims, 3"); the Badge is aria-hidden', [claimsName]);
  check((await page.getByRole("tab", { name: /^Claims ?, 3$/ }).count()) >= 1, "getByRole finds the tab by its name with the count (\"Claims, 3\")");
  check((await selectedLabel(page, "no-default")) === "Second", "without value or defaultValue the first enabled tab is chosen");
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  // Horizontal, automatic.
  await tabsIn(page, "horizontal").first().focus();
  await page.keyboard.press("ArrowRight");
  check((await selectedLabel(page, "horizontal")) === "Contributions" && (await focusedLabel(page)) === "Contributions", "ArrowRight moves focus to the next tab and chooses it (automatic activation)");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  check((await focusedLabel(page)) === "Messages", "ArrowRight skips the disabled tab (Claims → Messages)", [await focusedLabel(page)]);
  await page.keyboard.press("ArrowRight");
  check((await focusedLabel(page)) === "Overview", "ArrowRight wraps from the last tab to the first");
  await page.keyboard.press("ArrowLeft");
  check((await focusedLabel(page)) === "Messages", "ArrowLeft wraps from the first tab to the last");
  await page.keyboard.press("Home");
  check((await focusedLabel(page)) === "Overview" && (await selectedLabel(page, "horizontal")) === "Overview", "Home goes to (and chooses) the first tab");
  await page.keyboard.press("End");
  check((await focusedLabel(page)) === "Messages", "End goes to the last enabled tab");
  await page.keyboard.press("ArrowDown");
  check((await focusedLabel(page)) === "Messages", "ArrowDown does nothing in a horizontal list");
  check((await visiblePanels(page, "horizontal")) === 1, "one panel shows after moving");
  await page.keyboard.press("Tab");
  const into = await page.evaluate(() => ({ role: document.activeElement?.getAttribute("role"), text: document.activeElement?.textContent }));
  check(into.role === "tabpanel" && into.text === "Messages panel", "Tab from the list moves into the chosen panel (one Tab stop for the list)", [JSON.stringify(into)]);
  await page.keyboard.press("Shift+Tab");
  check((await focusedLabel(page)) === "Messages", "Shift+Tab from the panel returns to the chosen tab");

  // Vertical.
  await tabsIn(page, "vertical").first().focus();
  await page.keyboard.press("ArrowDown");
  check((await selectedLabel(page, "vertical")) === "Contributions", "ArrowDown moves and chooses in a vertical list");
  await page.keyboard.press("ArrowUp");
  check((await selectedLabel(page, "vertical")) === "Overview", "ArrowUp moves back in a vertical list");
  await page.keyboard.press("ArrowRight");
  check((await selectedLabel(page, "vertical")) === "Overview", "ArrowRight does nothing in a vertical list");

  // Manual activation.
  await tabsIn(page, "manual").first().focus();
  await page.keyboard.press("ArrowRight");
  check((await focusedLabel(page)) === "2025" && (await selectedLabel(page, "manual")) === "2026", "manual activation: ArrowRight moves focus only; the chosen tab stays");
  await page.keyboard.press("Enter");
  check((await selectedLabel(page, "manual")) === "2025", "manual activation: Enter chooses the focused tab");
  await page.keyboard.press("ArrowRight");
  const beforeSpace = await focusedLabel(page);
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  check(beforeSpace === "2024" && (await selectedLabel(page, "manual")) === "2024", "manual activation: Space chooses the focused tab", [`focused ${beforeSpace}, chosen ${await selectedLabel(page, "manual")}`]);
  await ctx.close();
}

section("POINTER, CONTROLLED AND KEPT STATE");
{
  const { ctx, page } = await open(browser, FIX);
  await tabsIn(page, "horizontal").nth(2).click();
  check((await selectedLabel(page, "horizontal")) === "Claims", "clicking a tab chooses it");
  await tabsIn(page, "horizontal").nth(3).click({ force: true });
  check((await selectedLabel(page, "horizontal")) === "Claims", "clicking a disabled tab does nothing");
  await page.locator('[data-case="controlled"] [role="tab"]').nth(2).click();
  check((await page.locator('[data-case="controlled"] [role="status"]').textContent()) === "Showing claims received this year", "controlled: onValueChange runs and the value drives the chosen tab");
  await page.locator('[data-case="kept"] input').fill("Called the employer");
  await page.locator('[data-case="kept"] [role="tab"]').nth(1).click();
  await page.locator('[data-case="kept"] [role="tab"]').nth(0).click();
  check((await page.locator('[data-case="kept"] input').inputValue()) === "Called the employer", "what was typed in a panel stays when another tab is chosen and back");
  await ctx.close();
}

section("SIZES AND LAYOUT");
{
  const { ctx, page } = await open(browser, FIX);
  const h = await tabsIn(page, "horizontal").first().evaluate((el) => el.getBoundingClientRect().height);
  check(Math.round(h) === 48, `a horizontal tab is 48 tall (control-lg-height): ${h}`);
  const v = await tabsIn(page, "vertical").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  check(v.every((x) => Math.round(x) >= 40), `vertical tabs are at least 40 tall (control-md-height): ${v.join(", ")}`);
  const bar = await page.locator('[data-case="horizontal"] [data-part="indicator"]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    const tab = el.closest('[role="tab"]').getBoundingClientRect();
    const line = el.closest('[role="tablist"]').getBoundingClientRect();
    return { h: r.height, w: r.width, tabW: tab.width, bottom: r.bottom, lineBottom: line.bottom };
  });
  check(Math.round(bar.h) === 2 && Math.abs(bar.w - bar.tabW) < 1 && Math.abs(bar.bottom - bar.lineBottom) < 1, "the bar under the chosen tab is 2 tall, as wide as the tab, and covers the list's line", [JSON.stringify(bar)]);
  const vside = await page.locator('[data-case="vertical"]').evaluate((el) => {
    const list = el.querySelector('[role="tablist"]').getBoundingClientRect();
    const panel = el.querySelector('[role="tabpanel"]:not([hidden])').getBoundingClientRect();
    return { beside: panel.left >= list.right, gap: panel.left - list.right };
  });
  check(vside.beside && Math.round(vside.gap) === 24, "vertical: the panel sits beside the list, 24 from it, on desktop", [JSON.stringify(vside)]);
  const icon = await tabsIn(page, "horizontal-icons").first().locator("svg").evaluate((el) => el.getBoundingClientRect().width);
  check(Math.round(icon) === 16, `a tab icon is 16: ${icon}`);
  await ctx.close();
}

section("COLOURS (light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const sel = tabsIn(page, "horizontal").first();
  const idle = tabsIn(page, "horizontal").nth(1);
  const got = {
    selected: await sel.evaluate((el) => getComputedStyle(el).color),
    idle: await idle.evaluate((el) => getComputedStyle(el).color),
    disabled: await tabsIn(page, "horizontal").nth(3).evaluate((el) => getComputedStyle(el).color),
    bar: await page.locator('[data-case="horizontal"] [data-part="indicator"]').evaluate((el) => getComputedStyle(el).borderTopColor),
    line: await page.locator('[data-case="horizontal"] [data-part="line"]').evaluate((el) => getComputedStyle(el).borderBottomColor),
    vSelectedBg: await tabsIn(page, "vertical").first().evaluate((el) => getComputedStyle(el).backgroundColor),
    vSelected: await tabsIn(page, "vertical").first().evaluate((el) => getComputedStyle(el).color),
  };
  const want = {
    selected: await tokenColour(page, "text-link"),
    idle: await tokenColour(page, "text-secondary"),
    disabled: await tokenColour(page, "text-disabled"),
    bar: await tokenColour(page, "border-selected"),
    line: await tokenColour(page, "border-default"),
    vSelectedBg: await tokenColour(page, "bg-primary-subtle"),
    vSelected: await tokenColour(page, "text-link"),
  };
  for (const k of Object.keys(want)) check(got[k] === want[k], `${colorScheme}: ${k} renders its token`, [`got ${got[k]}, want ${want[k]}`]);
  await idle.hover();
  await page.waitForTimeout(250);
  check((await idle.evaluate((el) => getComputedStyle(el).color)) === (await tokenColour(page, "text-primary")), `${colorScheme}: hover turns a horizontal tab text-primary`);
  const vIdle = tabsIn(page, "vertical").nth(1);
  await vIdle.hover();
  await page.waitForTimeout(250);
  check((await vIdle.evaluate((el) => getComputedStyle(el).backgroundColor)) === (await tokenColour(page, "bg-subtle", "backgroundColor")), `${colorScheme}: hover fills a vertical tab bg-subtle`);
  await ctx.close();
}

section("FOCUS RING");
{
  const { ctx, page } = await open(browser, FIX);
  await tabsIn(page, "horizontal").first().focus();
  await page.keyboard.press("ArrowRight");
  const ring = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const sc = el.closest('[data-part="scroller"]');
    const scroller = sc.getBoundingClientRect();
    const reach = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
    const clips = getComputedStyle(sc).overflowX !== "visible";
    return { style: cs.outlineStyle, width: cs.outlineWidth, offset: cs.outlineOffset, colour: cs.outlineColor, clips, inside: !clips || (r.top - reach >= scroller.top - 0.5 && r.bottom + reach <= scroller.bottom + 0.5 && r.left - reach >= scroller.left - 0.5) };
  });
  check(ring.style === "solid" && ring.width === "2px" && ring.offset === "2px" && ring.colour === (await tokenColour(page, "border-focus")), "keyboard focus draws the 2px border-focus ring, 2px out", [JSON.stringify(ring)]);
  check(ring.inside && !ring.clips, "tabs that fit do not clip: the ring shows in full", [JSON.stringify(ring)]);
  await ctx.close();
}

section("OVERFLOW ON A PHONE");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const sc = page.locator('[data-case="overflow"] [data-part="scroller"]');
  const m = await sc.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
  check(m.sw > m.cw, "seven tabs in a narrow column scroll sideways instead of wrapping", [JSON.stringify(m)]);
  const nowrap = await page.locator('[data-case="overflow"] [role="tab"]').evaluateAll((els) => els.every((e) => Math.round(e.getBoundingClientRect().height) === 48));
  check(nowrap, "each tab keeps one line (48 tall)");
  await page.locator('[data-case="overflow"] [role="tab"]').nth(1).focus();
  await page.keyboard.press("End");
  await page.waitForTimeout(200);
  const inView = await page.evaluate(() => {
    const t = document.querySelector('[data-case="overflow"] [role="tab"][aria-selected="true"]').getBoundingClientRect();
    const s = document.querySelector('[data-case="overflow"] [data-part="scroller"]').getBoundingClientRect();
    return t.left >= s.left - 1 && t.right <= s.right + 1;
  });
  check(inView, "the chosen tab is scrolled into view (End to the last tab)");
  const phoneRing = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const sc = el.closest('[data-part="scroller"]');
    const s = sc.getBoundingClientRect();
    const reach = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
    return { scrolls: getComputedStyle(sc).overflowX === "auto", inside: r.top - reach >= s.top - 0.5 && r.bottom + reach <= s.bottom + 0.5 };
  });
  check(phoneRing.scrolls && phoneRing.inside, "a list that scrolls leaves room above and below for the ring", [JSON.stringify(phoneRing)]);
  const vertical = await page.locator('[data-case="vertical"]').evaluate((el) => {
    const list = el.querySelector('[role="tablist"]').getBoundingClientRect();
    const panel = el.querySelector('[role="tabpanel"]:not([hidden])').getBoundingClientRect();
    return panel.top >= list.bottom;
  });
  check(vertical, "below sm a vertical list sits above its panel");
  await ctx.close();
  for (const url of ["/components/tabs", FIX]) {
    const o = await open(browser, url, { width: 390 });
    const sideways = await o.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(sideways <= 0, `${url} at 390: no sideways page scroll (${sideways})`);
    await o.ctx.close();
  }
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/tabs");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/tabs");
await axe(browser, FIX);

await browser.close();
done("Tabs");
