// App shell checks, run by npm run test:components.
// Full-window cases (fixtures/full/<case>, the shell filling the window as in a product): keyboard
// order (skip link, then navigation, then the top bar, then the page), the skip link moving focus to
// main, one main and named landmarks, the canvas (bg-subtle window, strip and menu; the bg-page panel
// with radius-xl, space-12 from the window's end; the breadcrumb on the content's start line, the chip on
// the panel's end; bg-surface search and chip), sticky navigation and top bar with the corners band, collapse saved across a reload,
// the drawer below 1024 for staff, the bottom navigation (and no Menu button) for members at 390 with
// the last line clear of it, the public footer, focus to the h1 on a route change, Kinyarwanda words.
// Contained cases (fixtures): a named region instead of a second <main>. Console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("app-shell");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FULL = "/components/app-shell/fixtures/full/";

/* Focus the shell's root, so the next Tab starts at its first focusable element (the docs chrome
   before it in the DOM is not part of the product). */
const startAt = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    el.setAttribute("tabindex", "-1");
    el.focus();
    el.removeAttribute("tabindex");
  }, sel);
const active = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return { tag: a?.tagName, id: a?.id, text: (a?.getAttribute("aria-label") || a?.textContent || "").trim().slice(0, 40), rssb: a?.getAttribute("data-rssb"), testid: a?.getAttribute("data-testid") };
  });

// ---- 1. Staff at 1440: keyboard order, skip link, landmarks, layout --------------------------------
for (const scheme of ["light", "dark"]) {
  section(`STAFF 1440 (${scheme})`);
  const { ctx, page } = await open(browser, FULL + "staff", { colorScheme: scheme });
  await page.evaluate(() => localStorage.removeItem("full-staff-collapsed"));
  await page.reload({ waitUntil: "networkidle" });
  const shell = '[data-testid="full-staff"]';
  await startAt(page, shell);
  await page.keyboard.press("Tab");
  const first = await active(page);
  check(first.rssb === "skip-link" && first.text === "Skip to main content", `first Tab: the skip link (${JSON.stringify(first)})`);
  const box = await page.locator(`${shell} [data-rssb="skip-link"]`).boundingBox();
  check(box && box.width > 100 && box.height === 40 && Math.round(box.x) === 16 && Math.round(box.y) === 16, `focused skip link shows as a 40 tall button, space-16 from the top start corner (${JSON.stringify(box)})`);
  if (scheme === "light") await page.screenshot({ path: "_review/e2/skip-link-focused-1440.png" });
  await page.keyboard.press("Tab");
  const second = await active(page);
  check(second.testid === "nav-queue", `second Tab: the navigation's first item (${JSON.stringify(second)})`);
  // Order of the remaining stops: navigation, then the top bar, then the page.
  const order = await page.evaluate(async (s) => {
    const root = document.querySelector(s);
    const focusables = [...root.querySelectorAll("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])")].filter((el) => el.getClientRects().length);
    const at = (pred) => focusables.findIndex(pred);
    return {
      nav: at((el) => el.closest("nav") !== null),
      bar: at((el) => el.closest("header") !== null),
      page: at((el) => el.closest("main") !== null),
    };
  }, shell);
  check(order.nav >= 0 && order.nav < order.bar && order.bar < order.page, `tab order: navigation, top bar, page (${JSON.stringify(order)})`);
  // Enter on the skip link moves focus to main.
  await startAt(page, shell);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  const afterSkip = await active(page);
  check(afterSkip.tag === "MAIN" && afterSkip.id === "full-staff-main", `Enter on the skip link focuses <main id> (${JSON.stringify(afterSkip)})`);
  await page.keyboard.press("Tab");
  const inPage = await active(page);
  check(inPage.testid === "page-action", `the next Tab continues inside the page (${JSON.stringify(inPage)})`);
  const lm = await page.evaluate((s) => {
    const root = document.querySelector(s);
    const main = root.querySelectorAll("main");
    const navs = [...root.querySelectorAll("nav")].filter((n) => n.getClientRects().length).map((n) => n.getAttribute("aria-label"));
    const m = main[0];
    const ms = getComputedStyle(m);
    document.querySelector('[data-case="staff"]')?.scrollTo(0, 0);
    window.scrollTo(0, 0);
    const nav = root.querySelector('nav[data-rssb="side-navigation"]').getBoundingClientRect();
    const navS = getComputedStyle(root.querySelector('nav[data-rssb="side-navigation"]'));
    const header = root.querySelector('[data-rssb="top-bar"]');
    const bar = getComputedStyle(header);
    const strip = root.querySelector('[data-part="top-bar"]');
    const box = root.getBoundingClientRect();
    const panelEl = root.querySelector('[data-part="panel"]');
    const panel = panelEl.getBoundingClientRect();
    const ps = getComputedStyle(panelEl);
    const hb = header.getBoundingClientRect();
    const content = m.getBoundingClientRect().left + parseFloat(ms.paddingLeft);
    const crumbs = root.querySelector('[data-rssb="breadcrumbs"]').getBoundingClientRect();
    const chip = root.querySelector('[data-rssb="user-chip"]').getBoundingClientRect();
    const search = getComputedStyle(root.querySelector('[data-rssb="top-bar-search"]'));
    const chipS = getComputedStyle(root.querySelector('[data-rssb="user-chip"]'));
    return {
      mains: main.length, mainTab: m.getAttribute("tabindex"), navs, headers: root.querySelectorAll("header").length,
      pad: [ms.paddingLeft, ms.paddingTop, ms.rowGap, ms.paddingBottom], nav: [nav.left - box.left, nav.top - box.top, nav.width], navLook: [navS.borderTopLeftRadius, navS.borderRightWidth],
      barLine: bar.borderBottomWidth, barBg: bar.backgroundColor, stripBg: getComputedStyle(strip).backgroundColor, bg: getComputedStyle(root).backgroundColor, navBg: navS.backgroundColor,
      panel: { start: panel.left - nav.right, top: panel.top - hb.bottom, end: box.right - panel.right, radius: ps.borderTopLeftRadius + " " + ps.borderBottomRightRadius, bg: ps.backgroundColor, border: ps.borderTopWidth, shadow: ps.boxShadow },
      strip: { h: hb.height, padTop: bar.paddingTop, padBottom: bar.paddingBottom },
      lines: { crumbs: crumbs.left, content, chipEnd: chip.right, panelEnd: panel.right },
      onCanvas: { search: search.backgroundColor, searchEdge: search.borderTopColor, chip: chipS.backgroundColor, chipEdge: chipS.borderTopColor, chipShadow: chipS.boxShadow },
    };
  }, shell);
  const tokenColour = (t) =>
    page.evaluate((name) => {
      const p = document.createElement("span");
      p.style.backgroundColor = `var(--rssb-${name})`;
      document.body.append(p);
      const c = getComputedStyle(p).backgroundColor;
      p.remove();
      return c;
    }, t);
  const [subtleBg, surfaceBg, borderDefault] = [await tokenColour("bg-canvas"), await tokenColour("bg-surface"), await tokenColour("border-default")];
  const pageBg = await page.evaluate(() => {
    const p = document.createElement("span");
    p.style.backgroundColor = "var(--rssb-bg-page)";
    document.body.append(p);
    const c = getComputedStyle(p).backgroundColor;
    p.remove();
    return c;
  });
  check(lm.mains === 1 && lm.mainTab === "-1", `one <main tabindex=-1> (${lm.mains}, ${lm.mainTab})`);
  check(lm.navs.join() === "full-staff navigation,Breadcrumb" && lm.headers === 1, `the named navigation and the Top bar's breadcrumb; one header (${lm.navs}, ${lm.headers})`);
  check(lm.pad.join() === "40px,32px,48px,48px", `main: space-40 margins, space-32 above the first block, sections space-48 apart, space-48 under the last, from 1024 (${lm.pad})`);
  check(lm.nav.join() === "0,0,272" && lm.navLook.join() === "0px,0px", `the Side navigation is flush to the window's start edge, top to bottom, no radius or border, 272 wide (${lm.nav} ${lm.navLook})`);
  check(lm.bg === subtleBg && lm.stripBg === subtleBg && lm.navBg === subtleBg, `the canvas: the window, the strip and the menu are one bg-canvas tint (${lm.bg} ${lm.stripBg} ${lm.navBg})`);
  check(lm.barLine === "0px" && lm.barBg === "rgba(0, 0, 0, 0)", `the Top bar has no fill or line of its own (${lm.barLine} ${lm.barBg})`);
  check(lm.strip.padTop === "16px" && lm.strip.padBottom === "16px" && lm.strip.h === 80, `the strip: space-16 above and below its 48 controls, 80 tall (${JSON.stringify(lm.strip)})`);
  const pn = lm.panel;
  check(pn.start === 0 && pn.top === 0 && pn.end === 12 && pn.radius === "16px 16px" && pn.bg === pageBg && pn.border === "0px" && pn.shadow === "none", `the panel: bg-page, radius-xl, no border or shadow, from the menu's edge, under the strip, space-12 from the window's end (${JSON.stringify(pn)})`);
  const ln = lm.lines;
  check(Math.round(ln.crumbs) === Math.round(ln.content) && Math.round(ln.chipEnd) === Math.round(ln.panelEnd), `the breadcrumb starts on the content's start line; the chip ends on the panel's end edge (${JSON.stringify(ln)})`);
  const oc = lm.onCanvas;
  check(oc.search === surfaceBg && oc.searchEdge === borderDefault && oc.chip === surfaceBg && oc.chipEdge === "rgba(0, 0, 0, 0)" && oc.chipShadow === "none", `on the canvas the search and the chip are bg-surface; the search has a border-default hairline, the chip no edge or shadow (${JSON.stringify(oc)})`);
  if (scheme === "light") await page.screenshot({ path: "_review/e2/app-shell-staff-1440-light.png" });
  else await page.screenshot({ path: "_review/e2/app-shell-staff-1440-dark.png" });
  // Sticky: scroll the window (the fixture box) and the navigation and top bar stay.
  await page.evaluate(() => document.querySelector('[data-case="staff"]').scrollTo(0, 800));
  await page.waitForTimeout(150);
  const sticky = await page.evaluate((s) => {
    const root = document.querySelector(s);
    const corners = root.querySelector('[data-part="corners"]');
    const cb = corners.getBoundingClientRect();
    const inner = getComputedStyle(corners.firstElementChild);
    return {
      nav: root.querySelector('nav[data-rssb="side-navigation"]').getBoundingClientRect().top,
      bar: root.querySelector('[data-rssb="top-bar"]').getBoundingClientRect().top,
      z: getComputedStyle(root.querySelector('[data-part="top-bar"]')).zIndex,
      corners: [Math.round(cb.top - root.querySelector('[data-rssb="top-bar"]').getBoundingClientRect().bottom), Math.round(cb.height), inner.borderTopLeftRadius, inner.borderTopRightRadius],
      panelTop: Math.round(root.querySelector('[data-part="panel"]').getBoundingClientRect().top),
    };
  }, shell);
  check(sticky.nav === 0 && sticky.bar === 0 && sticky.z === "10", `scrolled: navigation stays at 0, top bar at 0 on z-sticky (${JSON.stringify(sticky)})`);
  check(sticky.panelTop < 0 && sticky.corners.join() === "0,16,16px,16px", `scrolled: the document scrolls the panel under the strip, and a radius-xl band under the strip keeps its rounded top corners (${JSON.stringify(sticky)})`);
  await ctx.close();
}

// ---- 2. Collapse is saved -------------------------------------------------------------------------
section("COLLAPSE SAVED");
{
  const { ctx, page } = await open(browser, FULL + "staff");
  await page.evaluate(() => localStorage.removeItem("full-staff-collapsed"));
  await page.reload({ waitUntil: "networkidle" });
  const nav = page.locator('[data-testid="full-staff"] nav[data-rssb="side-navigation"]');
  await nav.getByRole("button", { name: "Collapse menu" }).click();
  await page.waitForTimeout(300);
  const w1 = await nav.evaluate((n) => n.getBoundingClientRect().width);
  const saved = await page.evaluate(() => localStorage.getItem("full-staff-collapsed"));
  check(w1 === 80 && saved === "true", `Collapse menu: the 80 rail, saved in the browser (${w1}, ${saved})`);
  await page.screenshot({ path: "_review/e2/app-shell-collapsed-1440.png" });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const w2 = await page.locator('[data-testid="full-staff"] nav[data-rssb="side-navigation"]').evaluate((n) => n.getBoundingClientRect().width);
  check(w2 === 80, `after a reload the rail is still collapsed (${w2})`);
  await page.locator('[data-testid="full-staff"]').getByRole("button", { name: "Expand menu" }).click();
  await page.waitForTimeout(300);
  check((await page.evaluate(() => localStorage.getItem("full-staff-collapsed"))) === "false", "Expand menu saves false");
  await page.evaluate(() => localStorage.removeItem("full-staff-collapsed"));
  await ctx.close();
}

// ---- 3. Route change focus --------------------------------------------------------------------------
section("ROUTE FOCUS");
{
  const { ctx, page } = await open(browser, FULL + "staff");
  await page.locator('[data-testid="nav-members"]').click();
  await page.waitForTimeout(150);
  const a = await active(page);
  check(a.tag === "H1" && a.text === "Members", `after a route change focus is on the new page's h1 (${JSON.stringify(a)})`);
  await ctx.close();
}

// ---- 4. Staff below 1024: drawer -----------------------------------------------------------------------
for (const width of [390, 768]) {
  section(`STAFF ${width}: DRAWER`);
  const { ctx, page } = await open(browser, FULL + "staff", { width, height: 844 });
  const shell = page.locator('[data-testid="full-staff"]');
  const panelShown = await shell.locator('nav[data-rssb="side-navigation"]').evaluate((n) => n.getClientRects().length > 0);
  check(!panelShown, "no panel below 1024");
  const menu = shell.getByRole("button", { name: "Menu" });
  check((await menu.count()) === 1 && (await menu.isVisible()), "the Top bar starts with the Menu button");
  await startAt(page, '[data-testid="full-staff"]');
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  check((await active(page)).text === "Menu", "keyboard: skip link, then the Menu button");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  const dialog = page.getByRole("dialog");
  check((await dialog.count()) === 1 && (await dialog.getByRole("navigation", { name: "full-staff navigation" }).count()) === 1, "Enter opens the drawer: a dialog holding the named navigation");
  if (width === 390) await page.screenshot({ path: "_review/e2/app-shell-staff-390-drawer-open.png" });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  check((await page.getByRole("dialog").count()) === 0 && (await active(page)).text === "Menu", "Escape closes it and focus returns to the Menu button");
  const hScroll = await page.evaluate(() => document.querySelector('[data-case="staff"]').scrollWidth > window.innerWidth);
  check(!hScroll, `no horizontal scrolling at ${width}`);
  const pad = await page.evaluate(() => getComputedStyle(document.querySelector("#full-staff-main")).paddingLeft);
  check(pad === "16px", `main padded space-16 across below 1024 (${pad})`);
  const small = await page.evaluate(() => {
    const root = document.querySelector('[data-testid="full-staff"]');
    const p = document.createElement("span");
    p.style.backgroundColor = "var(--rssb-bg-page)";
    document.body.append(p);
    const pageBg = getComputedStyle(p).backgroundColor;
    p.remove();
    const panel = getComputedStyle(root.querySelector('[data-part="panel"]'));
    return { root: getComputedStyle(root).backgroundColor === pageBg, strip: getComputedStyle(root.querySelector('[data-part="top-bar"]')).backgroundColor === pageBg, radius: panel.borderTopLeftRadius, margin: panel.marginRight, crumbs: root.querySelector('[data-rssb="breadcrumbs"]').getClientRects().length, corners: root.querySelector('[data-part="corners"]').getClientRects().length };
  });
  check(small.root && small.strip && small.radius === "0px" && small.margin === "0px" && small.crumbs === 0 && small.corners === 0, `below 1024 no canvas: bg-page edge to edge, no panel radius or margin, no breadcrumb (${JSON.stringify(small)})`);
  await ctx.close();
}

// ---- 5. Member: bottom navigation at 390, side navigation at 1440 ---------------------------------------
for (const scheme of ["light", "dark"]) {
  section(`MEMBER 390 (${scheme})`);
  const { ctx, page } = await open(browser, FULL + "member", { width: 390, height: 844, colorScheme: scheme });
  const shell = page.locator('[data-testid="full-member"]');
  check((await shell.getByRole("button", { name: "Menu" }).count()) === 0, "no Menu button (no drawer)");
  check((await page.getByRole("dialog").count()) === 0, "no drawer");
  const side = await shell.locator('nav[data-rssb="side-navigation"]').evaluate((n) => n.getClientRects().length > 0);
  check(!side, "the Side navigation is not drawn");
  const bar = await shell.locator('nav[data-rssb="bottom-navigation"]').evaluate((n) => {
    const r = n.getBoundingClientRect();
    return { bottom: Math.round(r.bottom), pos: getComputedStyle(n).position, label: n.getAttribute("aria-label") };
  });
  check(bar.pos === "fixed" && bar.bottom === 844 && bar.label === "full-member navigation", `the Bottom navigation is fixed to the foot, named (${JSON.stringify(bar)})`);
  if (scheme === "light") await page.screenshot({ path: "_review/e2/app-shell-member-390-bottom-nav.png" });
  await page.evaluate(() => {
    const box = document.querySelector('[data-case="member"]');
    box.scrollTo(0, box.scrollHeight);
  });
  await page.waitForTimeout(150);
  const clear = await page.evaluate(() => {
    const last = document.querySelector('[data-testid="last-line"]').getBoundingClientRect();
    const barTop = document.querySelector('[data-testid="full-member"] nav[data-rssb="bottom-navigation"]').getBoundingClientRect().top;
    return [Math.round(last.bottom), Math.round(barTop)];
  });
  check(clear[0] <= clear[1] - 16, `scrolled to the end, the last line sits above the bar (${clear})`);
  const hScroll = await page.evaluate(() => document.querySelector('[data-case="member"]').scrollWidth > window.innerWidth);
  check(!hScroll, "no horizontal scrolling at 390");
  await ctx.close();
}
section("MEMBER 1440");
{
  const { ctx, page } = await open(browser, FULL + "member");
  const shell = page.locator('[data-testid="full-member"]');
  const side = await shell.locator('nav[data-rssb="side-navigation"]').evaluate((n) => n.getClientRects().length > 0);
  const bottom = await shell.locator('nav[data-rssb="bottom-navigation"]').evaluate((n) => n.getClientRects().length > 0);
  check(side && !bottom, `from 1024 the Side navigation, no Bottom navigation (${side}, ${bottom})`);
  check((await shell.getByRole("button", { name: "Collapse menu" }).count()) === 0, "member: no collapse button");
  await ctx.close();
}

// ---- 6. Employer and public -----------------------------------------------------------------------------
section("EMPLOYER AND PUBLIC");
{
  const { ctx, page } = await open(browser, FULL + "employer");
  check((await page.locator('[data-testid="full-employer"]').getByRole("button", { name: "Collapse menu" }).count()) === 0, "employer: no collapse button");
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FULL + "public");
  const shell = page.locator('[data-testid="full-public"]');
  const p = await shell.evaluate((root) => ({ navs: root.querySelectorAll("nav").length, footer: root.querySelectorAll("footer").length, main: root.querySelectorAll("main").length }));
  check(p.navs === 0 && p.footer === 1 && p.main === 1, `public: no navigation, one footer, one main (${JSON.stringify(p)})`);
  await startAt(page, '[data-testid="full-public"]');
  await page.keyboard.press("Tab");
  check((await active(page)).rssb === "skip-link", "public: the skip link comes first");
  await ctx.close();
}

// ---- 7. Kinyarwanda ---------------------------------------------------------------------------------------
section("KINYARWANDA 390");
{
  const { ctx, page } = await open(browser, FULL + "rw", { width: 390, height: 844 });
  await startAt(page, '[data-testid="full-rw"]');
  await page.keyboard.press("Tab");
  const a = await active(page);
  check(a.text === "Simbukira ku bikubiyemo", `skip link words from text (${a.text})`);
  check((await page.locator('[data-testid="full-rw"]').getAttribute("lang")) === "rw", "lang=rw on the shell");
  await ctx.close();
}

// ---- 8. Contained cases --------------------------------------------------------------------------------------
section("CONTAINED");
{
  const { ctx, page } = await open(browser, "/components/app-shell/fixtures");
  const r = await page.evaluate(() => {
    const shells = [...document.querySelectorAll('[data-rssb="app-shell"]')];
    return { n: shells.length, mains: shells.reduce((s, el) => s + el.querySelectorAll("main").length, 0), regions: shells.map((el) => el.querySelector('[data-part="main"]')?.getAttribute("role")) };
  });
  check(r.n === 8 && r.mains === 0 && r.regions.every((x) => x === "region"), `8 contained shells, none draws a <main>, each a named region (${JSON.stringify(r)})`);
  const box = await page.evaluate(() => {
    const c = document.querySelector('[data-case="member-compact"]');
    const bar = c.querySelector('nav[data-rssb="bottom-navigation"]');
    return { pos: getComputedStyle(bar).position, inside: bar.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1 };
  });
  check(box.pos === "static" && box.inside, `contained member: the Bottom navigation in the flow, inside the box (${JSON.stringify(box)})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/app-shell");
await noConsoleErrors(browser, "/components/app-shell/fixtures");
await noConsoleErrors(browser, FULL + "staff");
await noConsoleErrors(browser, FULL + "member");
section("AXE");
await axe(browser, "/components/app-shell");

await browser.close();
done("App shell");
