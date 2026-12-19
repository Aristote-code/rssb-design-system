// Side navigation checks, run by npm run test:components.
// Panel anatomy and sizes (D-S1, D-S4), item states, counts in the name (D-S6), the disclosure group,
// collapse (D-S3) with tooltips, the drawer (D-S2: dialog, focus trap, Escape, link closes, focus
// back), auto mode across breakpoint-lg, long Kinyarwanda labels at 390, console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("side-navigation");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIXTURES = "/components/side-navigation/fixtures";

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

// ---- 1. Panel and items ------------------------------------------------------------------------
for (const scheme of ["light", "dark"]) {
  section(`PANEL (${scheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme: scheme });
  const m = await page.evaluate(() => {
    const nav = document.querySelector('[data-testid="panel"]');
    const s = getComputedStyle(nav);
    const item = nav.querySelector('[data-testid="item"]');
    const cur = nav.querySelector('[data-testid="current"]');
    const ir = item.getBoundingClientRect();
    const icon = item.querySelector('[data-part="icon"] svg').getBoundingClientRect();
    const label = item.querySelector('[data-part="label"]');
    const ls = getComputedStyle(label);
    return {
      tag: nav.tagName,
      name: nav.getAttribute("aria-label"),
      w: nav.getBoundingClientRect().width,
      radius: parseFloat(s.borderTopLeftRadius),
      bg: s.backgroundColor,
      border: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth],
      logo: (() => {
        const l = nav.querySelector('[data-part="logo"]');
        if (!l) return null;
        const r = l.getBoundingClientRect();
        const n = nav.getBoundingClientRect();
        const icon = nav.querySelector('[data-rssb="side-navigation-item"] [data-part="icon"]').getBoundingClientRect();
        return [Math.round(r.height), Math.round(r.left - n.left), Math.round(r.top - n.top), Boolean(l.querySelector('img[src="/rssb-logo.svg"]')), Math.round(icon.left - n.left)];
      })(),
      itemH: ir.height,
      itemRadius: parseFloat(getComputedStyle(item).borderTopLeftRadius),
      itemBg: getComputedStyle(item).backgroundColor,
      itemFg: getComputedStyle(item).color,
      icon: [icon.width, icon.left - ir.left, label.getBoundingClientRect().left - icon.right],
      label: [parseFloat(ls.fontSize), parseFloat(ls.lineHeight), ls.fontWeight],
      curAria: cur.getAttribute("aria-current"),
      curBg: getComputedStyle(cur).backgroundColor,
      curFg: getComputedStyle(cur).color,
      curIcon: getComputedStyle(cur.querySelector('[data-part="icon"]')).color,
      inList: item.parentElement.tagName === "LI" && item.closest("ul") !== null,
    };
  });
  const subtle = await token(page, "backgroundColor", "bg-canvas");
  const primarySubtle = await token(page, "backgroundColor", "bg-primary-subtle");
  const link = await token(page, "color", "text-link");
  const secondary = await token(page, "color", "text-secondary");
  const primary = await token(page, "color", "text-primary");
  check(m.tag === "NAV" && m.name === "Main", `a <nav> named "Main" (${m.tag} ${m.name})`);
  check(m.w === 272, `panel 272 wide, sidenav-width (${m.w})`);
  check(m.radius === 0 && m.bg === subtle && m.border.every((w) => w === "0px"), `panel bg-canvas (the App shell canvas), no border, no radius: never a floating card (${m.radius} ${m.bg} ${m.border})`);
  check(Boolean(m.logo) && m.logo[0] === 40 && m.logo[1] === 28 && m.logo[1] === m.logo[4] && m.logo[2] >= 24 && m.logo[2] <= 26 && m.logo[3], `the RSSB logo first: 40 tall, its start edge on the items' icon line (28), 24 from the top (+2 centring it on the two-line title) (${m.logo})`);
  check(m.inList, "items are links in <li> in a <ul>");
  check(m.itemH === 48, `item 48 tall, control-lg-height (${m.itemH})`);
  check(m.itemRadius === 8, `item radius-md 8 (${m.itemRadius})`);
  check(m.icon.join() === "20,12,8", `icon 20, space-12 from the edge, space-8 to the label (${m.icon})`);
  check(m.label.join() === "16,24,500", `label content-accent 16/24 500 (${m.label})`);
  check(m.itemFg === secondary && m.itemBg === "rgba(0, 0, 0, 0)", `rest: no fill, text-secondary (${m.itemBg} ${m.itemFg})`);
  check(m.curAria === "page" && m.curBg === primarySubtle && m.curFg === link && m.curIcon === link, `current: aria-current=page, bg-primary-subtle, text-link label and icon (${m.curAria} ${m.curBg} ${m.curFg} ${m.curIcon})`);
  await page.hover('[data-testid="panel"] [data-testid="item"]');
  await page.waitForTimeout(250);
  const hover = await page.evaluate(() => {
    const s = getComputedStyle(document.querySelector('[data-testid="panel"] [data-testid="item"]'));
    return [s.backgroundColor, s.color];
  });
  const muted = await token(page, "backgroundColor", "bg-muted");
  check(hover[0] === muted && hover[1] === primary, `hover: bg-muted, text-primary (${hover})`);
  await ctx.close();
}

// ---- 2. Names, counts, group, keyboard -----------------------------------------------------------
section("NAMES AND GROUP");
{
  const { ctx, page } = await open(browser, FIXTURES);
  const panel = page.locator('[data-testid="panel"]');
  check((await panel.getByRole("link", { name: "Declarations, 2 new" }).count()) === 1, 'count is part of the name: "Declarations, 2 new"');
  check((await panel.getByRole("link", { name: "Claims, 3 returned" }).count()) === 1, 'countLabel: "Claims, 3 returned"');
  const badges = await panel.evaluate((n) => [...n.querySelectorAll('[data-part="count"]')].map((b) => [b.dataset.tone, b.getAttribute("aria-hidden")]));
  check(badges.map((b) => b.join(":")).join() === "primary:true,error:true", `count Badges primary and error, aria-hidden (${badges})`);
  check((await panel.getByRole("list", { name: "Work" }).count()) === 1, "section label names its list");
  const group = panel.locator('[data-testid="group"]');
  check((await group.getAttribute("aria-expanded")) === "false", "group without a current item starts closed");
  check((await panel.locator('[data-testid="group-current"]').getAttribute("aria-expanded")) === "true", "group with a current item starts open");
  await group.focus();
  await page.keyboard.press("Enter");
  check((await group.getAttribute("aria-expanded")) === "true", "Enter opens the group");
  const controls = await group.getAttribute("aria-controls");
  const nested = await page.evaluate((id) => {
    const ul = document.getElementById(id);
    const a = ul.querySelector("a");
    const btn = document.querySelector('[data-testid="panel"] [data-testid="group"]');
    return [ul.tagName, a.getBoundingClientRect().left - btn.getBoundingClientRect().left, getComputedStyle(a).paddingLeft];
  }, controls);
  check(nested[0] === "UL" && nested[2] === "24px", `aria-controls points at the sub-list; sub-pages indented 24 to their dot (${nested})`);
  const chevron = await group.locator('[data-part="chevron"]').evaluate((n) => getComputedStyle(n).transform);
  check(chevron !== "none", `chevron turns when open (${chevron})`);
  await page.keyboard.press("Space");
  check((await group.getAttribute("aria-expanded")) === "false", "Space closes it");
  // Tab order: links only, no roving.
  await page.locator('[data-testid="panel"] [data-testid="item"]').focus();
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement?.textContent?.trim());
  check(next?.startsWith("Declarations"), `Tab moves to the next link (${next})`);
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + " " + getComputedStyle(document.activeElement).boxShadow);
  check(!/^none none$/.test(ring), `focus-visible draws the focus ring (${ring.slice(0, 60)})`);
  await ctx.close();
}

// ---- 3. Collapse ---------------------------------------------------------------------------------
section("COLLAPSE");
{
  const { ctx, page } = await open(browser, FIXTURES);
  const nav = page.locator('[data-testid="collapsible"]');
  const toggle = nav.getByRole("button", { name: "Collapse menu" });
  check((await toggle.getAttribute("aria-expanded")) === "true" && (await toggle.getAttribute("aria-controls")) === (await nav.getAttribute("id")), "toggle: aria-expanded true, aria-controls the nav");
  const foot = () =>
    nav.evaluate((n) => {
      const row = n.querySelector('[data-part="footer-row"]');
      const footer = row.querySelector('[data-part="side-navigation-footer"]');
      const last = footer.lastElementChild.querySelector("a, button") ?? footer.lastElementChild;
      const l = (last.closest("li") ?? last).getBoundingClientRect();
      const t = row.querySelector('[data-part="toggle"] button').getBoundingClientRect();
      return { lastCentre: Math.round(l.top + l.height / 2), toggleCentre: Math.round(t.top + t.height / 2), toggleTop: Math.round(t.top), lastBottom: Math.round(l.bottom), toggleRight: Math.round(t.right), lastRight: Math.round(l.right), toBottom: Math.round(n.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom + parseFloat(getComputedStyle(row).paddingBottom)) };
    });
  const open1 = await foot();
  check(Math.abs(open1.lastCentre - open1.toggleCentre) <= 1 && open1.toggleRight > open1.lastRight, `expanded: the bottom link and the collapse button share one line, centred (${open1.lastCentre} / ${open1.toggleCentre})`);
  check(open1.toBottom === 24, `the footer row ends 24 from the bottom edge (${open1.toBottom})`);
  await toggle.click();
  await page.waitForTimeout(300);
  const w = await nav.evaluate((n) => n.getBoundingClientRect().width);
  check(w === 80, `collapsed 80 wide, sidenav-collapsed-width (${w})`);
  const shut = await foot();
  check(shut.toggleTop >= shut.lastBottom, `collapsed: the bottom link and the button stack (${shut.lastBottom} / ${shut.toggleTop})`);
  const expandBtn = nav.getByRole("button", { name: "Expand menu" });
  check((await expandBtn.count()) === 1 && (await expandBtn.evaluate((b) => b === document.activeElement)), "toggle renamed Expand menu and keeps focus");
  check((await nav.getByRole("link", { name: "Declarations, 2 new" }).count()) === 1, "collapsed: the link keeps its label and count as its name");
  const label = await nav.locator('[data-testid="item"] [data-part="label"]').evaluate((n) => getComputedStyle(n).position + " " + n.getBoundingClientRect().width);
  check(label.startsWith("absolute"), `collapsed: labels visually hidden (${label})`);
  check((await nav.locator('[data-part="count-dot"]').count()) === 2, "collapsed: counts become dots");
  await nav.locator('[data-testid="item"]').focus();
  await page.waitForTimeout(500);
  const tip = await page.locator('[data-rssb="tooltip"]').first().textContent().catch(() => null);
  check(tip?.includes("Dashboard"), `focus shows the label as a tooltip (${tip})`);
  const chipW = await nav.locator('[data-rssb="user-chip"]').evaluate((n) => n.getBoundingClientRect().width);
  check(chipW <= 56, `collapsed: the User chip shows its avatar, fits the rail (${chipW})`);
  await expandBtn.click();
  await page.waitForTimeout(300);
  check((await nav.evaluate((n) => n.getBoundingClientRect().width)) >= 200, "Expand menu restores the full panel");
  await ctx.close();
}

// ---- 4. Drawer -----------------------------------------------------------------------------------
for (const width of [1440, 390]) {
  section(`DRAWER (${width})`);
  const { ctx, page } = await open(browser, FIXTURES, { width });
  const trigger = page.locator('[data-testid="trigger"]');
  check((await trigger.textContent())?.includes("Menu"), "trigger shows the word Menu");
  check((await trigger.getAttribute("aria-expanded")) === "false", "trigger aria-expanded false");
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await dialog.waitFor();
  check((await trigger.getAttribute("aria-expanded")) === "true" && (await trigger.getAttribute("aria-controls")) === (await dialog.getAttribute("id")), "open: aria-expanded true, aria-controls the drawer");
  await page.waitForTimeout(300);
  const box = await dialog.boundingBox();
  const expectW = Math.min(272, width - 48);
  check(box.x === 0 && box.width === expectW && box.height === (await page.evaluate(() => innerHeight)), `drawer flush left, ${expectW} wide, full height (${box.x} ${box.width} ${box.height})`);
  check((await page.locator('[data-rssb="drawer-overlay"]').count()) === 1, "a scrim behind it");
  const inside = await page.evaluate(() => document.querySelector('[data-part="side-navigation-drawer"]').contains(document.activeElement));
  check(inside, "focus moves into the drawer");
  for (let i = 0; i < 25; i++) await page.keyboard.press("Tab");
  check(await page.evaluate(() => document.querySelector('[data-part="side-navigation-drawer"]').contains(document.activeElement)), "Tab stays inside (focus trap)");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await dialog.count()) === 0, "Escape closes it");
  check(await trigger.evaluate((n) => n === document.activeElement), "focus returns to the Menu button");
  await trigger.click();
  await dialog.waitFor();
  await dialog.getByRole("link", { name: "Dashboard" }).click();
  await page.waitForTimeout(200);
  check((await dialog.count()) === 0, "following a link closes it");
  await trigger.click();
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Close menu" }).click();
  await page.waitForTimeout(200);
  check((await dialog.count()) === 0, "the close button closes it");
  await ctx.close();
}

// ---- 5. Auto mode across breakpoint-lg -----------------------------------------------------------
section("AUTO");
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 1440 });
  check(await page.locator('[data-testid="auto"]').isVisible(), "auto at 1440: the panel shows");
  check(!(await page.locator('[data-testid="auto-trigger"]').isVisible()), "auto at 1440: no Menu button");
  await page.setViewportSize({ width: 900, height: 900 });
  check(!(await page.locator('[data-testid="auto"]').isVisible()), "auto at 900: the panel hides");
  const t = page.locator('[data-testid="auto-trigger"]');
  check(await t.isVisible(), "auto at 900: the Menu button shows");
  await t.click();
  await page.getByRole("dialog").waitFor();
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(300);
  check((await page.getByRole("dialog").count()) === 0, "growing past 1024 closes the drawer");
  await ctx.close();
}

// ---- 6. Long labels at 390 -----------------------------------------------------------------------
section("LONG LABELS (390)");
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const m = await page.evaluate(() => {
    const a = document.querySelector('[data-testid="long-item"]');
    const l = a.querySelector('[data-part="label"]');
    return [a.getBoundingClientRect().height, l.scrollWidth <= l.clientWidth, getComputedStyle(l).textOverflow, document.documentElement.scrollWidth];
  });
  check(m[0] > 48 && m[1] && m[2] !== "ellipsis", `Kinyarwanda label wraps, item grows, nothing cut (${m})`);
  check(m[3] <= 390, `no horizontal scroll at 390 (${m[3]})`);
  await ctx.close();
}

section("APP SWITCHER (apps on SideNavigationHeader)");
{
  const { ctx, page } = await open(browser, FIXTURES);
  const navs = page.locator('[data-case="app-switcher"] nav[data-rssb="side-navigation"]');
  const btn = navs.nth(0).locator('[data-part="app-switcher"]');
  const b = await btn.evaluate((el) => ({ name: el.getAttribute("aria-label"), popup: el.getAttribute("aria-haspopup"), h: el.getBoundingClientRect().height, icon: el.querySelector("svg")?.dataset.icon, header: el.closest('[data-part="side-navigation-header"]') !== null }));
  check(b.name === "Switch product" && b.popup === "menu" && b.h === 40 && b.icon === "category" && b.header, 'a 40 ghost icon Button "Switch product" (category) in the header, a menu button', [JSON.stringify(b)]);
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const items = await page.locator('[role="menu"] [role="menuitem"]').evaluateAll((els) => els.map((e) => ({ tag: e.tagName, href: e.getAttribute("href"), cur: e.getAttribute("aria-current"), text: e.textContent.replace(/\s+/g, " ").trim(), icon: e.querySelector("svg")?.dataset.icon })));
  check(items.length === 3 && items.every((i) => i.tag === "A"), "the products are links in the menu", [JSON.stringify(items)]);
  check(items[0].cur === "page" && items[0].text.includes("Current") && items[1].cur === null, 'the current product: aria-current="page" and "Current"', [JSON.stringify(items[0])]);
  check(items[1].href === "#compliance" && items[1].icon === "shield-tick", "each product with its address and 16 icon");
  const heading = await page.locator('[role="menu"]').evaluate((el) => el.textContent.includes("Switch product"));
  check(heading, "the menu's heading is text.switchProduct");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Switch product", "Escape closes and returns focus to the switcher");
  // Collapsed: under the logo, still reachable.
  const col = await navs.nth(1).evaluate((el) => {
    const header = el.querySelector('[data-part="side-navigation-header"]');
    const sw = el.querySelector('[data-part="app-switcher"]');
    return { dir: getComputedStyle(header).flexDirection, name: sw?.getAttribute("aria-label"), visible: sw && sw.getBoundingClientRect().width === 40, inside: sw.getBoundingClientRect().right <= el.getBoundingClientRect().right };
  });
  check(col.dir === "column" && col.name === "Hindura serivisi" && col.visible && col.inside, "collapsed: the switcher sits under the logo, inside the rail, with its translated name", [JSON.stringify(col)]);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/side-navigation");
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, "/components/side-navigation");
await axe(browser, FIXTURES);

await browser.close();
done("Side navigation");
