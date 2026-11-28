// User chip checks, run by npm run test:components (scaffolded by npm run new:component).
// Anatomy and sizes (DECISIONS-display D-AV5), the APG menu button keyboard and the identity block
// (D-AV6), truncation, the phone layout, states, console and axe (menu closed and open).
import { existsSync } from "node:fs";
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("user-chip");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const FIXTURES = "/components/user-chip/fixtures";
const MENU = '[data-rssb="dropdown-menu"]';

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

// ---- 1. Anatomy ------------------------------------------------------------------------------
for (const scheme of ["light", "dark"]) {
  section(`ANATOMY (${scheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme: scheme });
  const m = await page.evaluate(() => {
    const chip = document.querySelector('[data-testid="chip"]');
    const r = chip.getBoundingClientRect();
    const s = getComputedStyle(chip);
    const av = chip.querySelector('[data-rssb="avatar"]').getBoundingClientRect();
    const name = chip.querySelector('[data-part="name"]');
    const role = chip.querySelector('[data-part="role"]');
    const chev = chip.querySelector('[data-part="chevron"] svg');
    const text = chip.querySelector('[data-part="text"]').getBoundingClientRect();
    const cr = chev.getBoundingClientRect();
    const st = (el) => {
      const x = getComputedStyle(el);
      return [parseFloat(x.fontSize), parseFloat(x.lineHeight), x.fontWeight, x.color];
    };
    return {
      h: r.height,
      radius: parseFloat(s.borderTopLeftRadius),
      bg: s.backgroundColor,
      edge: [s.borderTopWidth, s.borderTopColor, s.borderLeftWidth],
      shadow: s.boxShadow,
      outer: [av.top - r.top, r.right - cr.right, r.bottom - av.bottom, av.left - r.left],
      avatar: [av.width, av.left - r.left, av.top - r.top],
      gapText: text.left - av.right,
      gapChevron: cr.left - text.right,
      chevron: [cr.width, chev.dataset.icon, getComputedStyle(chev).color, r.right - cr.right],
      name: st(name),
      role: st(role),
      type: chip.getAttribute("type"),
      tag: chip.tagName,
    };
  });
  const surface = await token(page, "backgroundColor", "bg-surface");
  const soft = await token(page, "borderTopColor", "border-soft");
  const shadow = await token(page, "boxShadow", "shadow-control");
  const muted = await token(page, "backgroundColor", "bg-muted");
  const avatarFill = await token(page, "backgroundColor", "bg-avatar");
  const primary = await token(page, "color", "text-primary");
  const secondary = await token(page, "color", "text-secondary");
  const iconDefault = await token(page, "color", "icon-default");
  check(m.tag === "BUTTON" && m.type === "button", `a <button type="button"> (${m.tag} ${m.type})`);
  check(m.h === 48, `48 tall, control-lg-height (${m.h})`);
  check(m.radius >= 24, `fully round (radius-full, a pill) (${m.radius})`);
  check(m.bg === surface, `rest: fill bg-surface (${m.bg})`);
  check(m.edge[0] === "1px" && m.edge[2] === "1px" && m.edge[1] === soft, `rest: 1px border-soft edge (${m.edge.join(" ")})`);
  check(m.shadow.includes(shadow), `rest: shadow-control (${shadow})`);
  check(m.outer.join() === "8,16,8,8", `from the outer edge: avatar 8 top, bottom and start; chevron 16 from the end (${m.outer.join()})`);
  check(m.avatar.join() === "32,8,8", `avatar sm 32, 8 from the start and the top, concentric with the round end (${m.avatar.join()})`);
  check(m.gapText === 8 && m.gapChevron === 8, `avatar to text 8, text to chevron 8 (${m.gapText}, ${m.gapChevron})`);
  check(m.chevron[0] === 16 && m.chevron[1] === "chevron-down" && m.chevron[2] === iconDefault && m.chevron[3] === 16, `chevron-down 16 in icon-default, 16 from the end (${m.chevron.join(" ")})`);
  check(m.name.slice(0, 3).join() === "14,20,700" && m.name[3] === primary, `name caption-bold text-primary (${m.name.join(" ")})`);
  check(m.role.slice(0, 3).join() === "14,20,400" && m.role[3] === secondary, `role caption-regular text-secondary (${m.role.join(" ")})`);

  // Hover and open: bg-muted, as the Outline Button; the edge and the shadow stay; the avatar stays apart.
  const hover = muted;
  await page.getByTestId("chip").hover();
  await page.waitForTimeout(250);
  const hs = await page.getByTestId("chip").evaluate((el) => {
    const s = getComputedStyle(el);
    return [s.backgroundColor, s.borderTopColor, s.boxShadow, getComputedStyle(el.querySelector('[data-rssb="avatar"]')).backgroundColor];
  });
  check(hs[0] === hover && hs[1] === soft && hs[2].includes(shadow), `hover: fill bg-muted, edge and shadow kept (${hs.slice(0, 2).join(" ")})`);
  check(hs[3] === avatarFill && hs[3] !== hs[0], `hover: the avatar (bg-avatar ${hs[3]}) differs from the chip fill`);
  await page.mouse.move(0, 0);
  await ctx.close();

  const opened = await open(browser, `${FIXTURES}?open=default`, { colorScheme: scheme });
  await opened.page.locator(MENU).waitFor();
  await opened.page.mouse.move(0, 0);
  await opened.page.waitForTimeout(250);
  const oBg = await opened.page.getByTestId("chip").evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).borderTopColor]);
  check(oBg[0] === hover && oBg[1] === soft, `open: keeps the hover fill bg-muted and the border-soft edge (${oBg.join(" ")})`);
  await opened.ctx.close();
}

// ---- 2. ARIA ---------------------------------------------------------------------------------
{
  section("ARIA");
  const { ctx, page } = await open(browser, FIXTURES);
  const chip = page.getByTestId("chip");
  check((await page.getByRole("button", { name: "Uwase Mutoni", exact: true }).count()) === 1, 'the accessible name is the person\'s name: "Uwase Mutoni"');
  const a = await chip.evaluate((el) => ({
    haspopup: el.getAttribute("aria-haspopup"),
    expanded: el.getAttribute("aria-expanded"),
    described: (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" | "),
    avatarHidden: el.querySelector('[data-rssb="avatar"]').getAttribute("aria-hidden"),
    chevronHidden: el.querySelector('[data-part="chevron"]').getAttribute("aria-hidden"),
  }));
  check(a.haspopup === "menu" && a.expanded === "false", `closed: aria-haspopup="menu", aria-expanded="false"`);
  check(a.described === "Employer administrator | Umucyo Builders Ltd", `described by the role and the organisation (${a.described})`);
  check(a.avatarHidden === "true" && a.chevronHidden === "true", "the avatar and the chevron are decorative");
  await chip.focus();
  await page.keyboard.press("Enter");
  await page.locator(MENU).waitFor();
  const o = await page.evaluate((sel) => {
    const menu = document.querySelector(sel);
    const t = document.querySelector('[data-testid="chip"]');
    return { role: menu.getAttribute("role"), labelledby: menu.getAttribute("aria-labelledby"), id: menu.id, tid: t.id, controls: t.getAttribute("aria-controls"), expanded: t.getAttribute("aria-expanded") };
  }, MENU);
  check(o.role === "menu" && o.labelledby === o.tid, `the menu is role="menu", named by the chip`);
  check(o.expanded === "true" && o.controls === o.id, `open: aria-expanded="true", aria-controls is the menu`);
  await ctx.close();
}

// ---- 3. Keyboard (APG menu button) -------------------------------------------------------------
{
  section("KEYBOARD");
  const focusedText = (page) => page.evaluate(() => document.activeElement?.textContent?.trim());
  for (const key of ["Enter", " ", "ArrowDown"]) {
    const { ctx, page } = await open(browser, FIXTURES);
    await page.getByTestId("chip").focus();
    await page.keyboard.press(key);
    await page.locator(MENU).waitFor();
    await page.waitForTimeout(80);
    const t = await focusedText(page);
    check(t === "Profile", `${key === " " ? "Space" : key} opens the menu on the first item (${t})`);
    if (key === "Enter") {
      await page.keyboard.press("ArrowUp");
      await page.waitForTimeout(80);
      const wrap = await focusedText(page);
      check(wrap === "Sign out", `ArrowUp from the first item wraps to the last: the identity block is not an item (${wrap})`);
      const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
      check(ring === "solid", `the keyboard-highlighted item shows the focus ring (${ring})`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(80);
      const back = await page.evaluate(() => document.activeElement?.dataset.testid);
      check(back === "chip", `Escape closes the menu and returns focus to the chip (${back})`);
      const fr = await page.getByTestId("chip").evaluate((el) => [getComputedStyle(el).outlineStyle, el.matches(":focus-visible")]);
      check(fr[0] === "solid" && fr[1], `the chip shows the focus ring on keyboard focus (${fr.join(" ")})`);
    }
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, FIXTURES);
    await page.getByTestId("chip").focus();
    await page.keyboard.press("ArrowUp");
    await page.locator(MENU).waitFor();
    await page.waitForTimeout(120);
    const t = await focusedText(page);
    check(t === "Sign out", `ArrowUp opens the menu on the last item (${t})`);
    await page.keyboard.press("Tab");
    await page.waitForTimeout(120);
    const after = await page.evaluate(() => document.activeElement?.dataset.testid);
    const closed = await page.locator(MENU).count();
    check(closed === 0 && after === "after", `Tab closes the menu and moves to the next control (${after})`);
    await ctx.close();
  }
}

// ---- 4. Identity block -----------------------------------------------------------------------
{
  section("IDENTITY BLOCK");
  for (const kase of ["default", "long", "no-role"]) {
    const { ctx, page } = await open(browser, `${FIXTURES}?open=${kase}`);
    await page.locator(MENU).waitFor();
    const b = await page.evaluate((sel) => {
      const menu = document.querySelector(sel);
      const first = menu.firstElementChild;
      const parts = ["identity-name", "identity-role", "identity-organisation"].map((p) => first.querySelector(`[data-part="${p}"]`));
      return {
        isIdentity: first.dataset.part === "identity",
        avatar: first.querySelector('[data-rssb="avatar"]')?.getBoundingClientRect().width,
        texts: parts.map((p) => p?.textContent ?? null),
        cut: parts.filter(Boolean).some((p) => p.scrollWidth > p.clientWidth + 1 || getComputedStyle(p).textOverflow === "ellipsis"),
        separator: first.nextElementSibling?.getAttribute("role"),
        notItem: !first.matches('[role^="menuitem"]') && !first.querySelector('[role^="menuitem"]'),
        menuWidth: menu.getBoundingClientRect().width,
      };
    }, MENU);
    const chip = await page.evaluate((k) => {
      const c = document.querySelector(`[data-case="${k}"] [data-rssb="user-chip"]`);
      return { name: c.querySelector('[data-part="name"]').textContent, role: c.querySelector('[data-part="role"]')?.textContent ?? null };
    }, kase);
    check(b.isIdentity && b.avatar === 40 && b.separator === "separator" && b.notItem, `${kase}: the menu opens with the identity block (md avatar), then a separator; the block is not an item`);
    check(b.texts[0] === chip.name && b.texts[1] === chip.role, `${kase}: it repeats the chip's name and role (${b.texts.slice(0, 2).join(" | ")})`);
    if (kase !== "no-role") check(Boolean(b.texts[2]), `${kase}: and the organisation (${b.texts[2]})`);
    check(!b.cut, `${kase}: nothing in the block is cut; long words wrap (menu ${b.menuWidth} wide)`);
    await ctx.close();
  }
}

// ---- 5. Truncation and phone -------------------------------------------------------------------
{
  section("NARROW");
  const { ctx, page } = await open(browser, FIXTURES);
  const t = await page.evaluate(() => {
    const chip = document.querySelector('[data-testid="chip-long"]');
    const r = chip.getBoundingClientRect();
    const box = chip.parentElement.getBoundingClientRect();
    const n = chip.querySelector('[data-part="name"]');
    const ro = chip.querySelector('[data-part="role"]');
    const ch = chip.querySelector('[data-part="chevron"]').getBoundingClientRect();
    return { w: r.width, max: box.width, h: r.height, nameCut: n.scrollWidth > n.clientWidth && getComputedStyle(n).textOverflow === "ellipsis", roleCut: ro.scrollWidth > ro.clientWidth && getComputedStyle(ro).textOverflow === "ellipsis", chevronIn: ch.right <= r.right - 12 + 0.5, oneLine: n.getBoundingClientRect().height === 20 };
  });
  check(t.w <= t.max && t.h === 48, `a long name keeps the chip inside its layout (${t.w} <= ${t.max}) and 48 tall`);
  check(t.nameCut && t.roleCut && t.oneLine, "the name and the role end in an ellipsis on one line each");
  check(t.chevronIn, "the chevron stays inside the chip, 12 from its end");
  await ctx.close();

  for (const scheme of ["light", "dark"]) {
    const phone = await open(browser, FIXTURES, { width: 390, colorScheme: scheme });
    const p = await phone.page.evaluate(() => {
      const chip = document.querySelector('[data-testid="chip"]');
      const r = chip.getBoundingClientRect();
      const text = chip.querySelector('[data-part="text"]');
      const tr = text.getBoundingClientRect();
      return { w: r.width, h: r.height, hidden: tr.width <= 1 && tr.height <= 1, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    const named = await phone.page.getByRole("button", { name: "Uwase Mutoni", exact: true }).count();
    check(p.hidden && p.w === 80 && p.h === 48, `390 ${scheme}: avatar and chevron only, 80 x 48 (${p.w} x ${p.h})`);
    check(named === 1, `390 ${scheme}: still named "Uwase Mutoni"`);
    check(p.over <= 0, `390 ${scheme}: no sideways scroll (${p.over})`);
    await phone.page.getByTestId("chip").click();
    await phone.page.locator(MENU).waitFor();
    const fit = await phone.page.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return [r.left, r.right, window.innerWidth];
    }, MENU);
    check(fit[0] >= 0 && fit[1] <= fit[2], `390 ${scheme}: the open menu stays on screen (${fit.join(", ")})`);
    await phone.ctx.close();
  }
}

// ---- 6. Docs page, console, axe -----------------------------------------------------------------
section("DOCS PAGE");
{
  const { ctx, page } = await open(browser, "/components/user-chip", { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no sideways scroll at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/user-chip");
await noConsoleErrors(browser, FIXTURES);

section("AXE");
await axe(browser, "/components/user-chip");
/* An open menu is modal: Radix hides the rest of the page (aria-hidden), so page-level rules do not
   describe what a person meets. As in dropdown-menu.test.mjs, check the open menu itself (with the
   identity block), opened with the keyboard, light and dark, 1440 and 390. */
if (process.env.AXE_PATH && existsSync(process.env.AXE_PATH)) {
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const { ctx, page } = await open(browser, FIXTURES, { colorScheme, width });
      await page.getByTestId("chip").focus();
      await page.keyboard.press("Enter");
      await page.locator(MENU).waitFor();
      await page.waitForTimeout(400);
      await page.addScriptTag({ path: process.env.AXE_PATH });
      const v = await page.evaluate(async (sel) => (await window.axe.run({ include: [[sel]] }, { resultTypes: ["violations"] })).violations.map((x) => `${x.id}: ${x.nodes[0]?.target}`), MENU);
      check(v.length === 0, `axe on the open menu (identity block and items), opened with Enter, ${colorScheme} ${width}: ${v.length} violations`, v);
      await ctx.close();
    }
} else console.log("skip  axe on the open menu: AXE_PATH not set");

await browser.close();
done("User chip");
