// Dropdown menu checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only dropdown-menu).
//
// 0. Source: registry/ui/dropdown-menu.tsx styles itself with RSSB preset classes only.
// 1. ARIA: the trigger is a menu button (aria-haspopup, aria-expanded, aria-controls); the menu is
//    role="menu" named by its trigger; disabled items are aria-disabled; checkbox and radio items set
//    aria-checked; a labelled group is named by its label; a description is the item's description.
// 2. Keyboard (APG menu button): Enter, Space and ArrowDown open on the first item, ArrowUp on the
//    last; arrows move, wrap and skip disabled items; Home / End; type-ahead (and it skips disabled
//    items); Enter chooses and closes; Escape closes; focus returns to the trigger; Tab and Shift+Tab
//    close and move to the control after / before the trigger.
// 3. Focus ring: the keyboard-highlighted item shows a 2px border-focus outline inset by 2px; an item
//    highlighted by the pointer shows the fill only. Pointer: click opens, chooses, outside closes.
// 4. Colours (light and dark): item label, icon and fill per state against the tokens: default,
//    highlighted, disabled, destructive, destructive highlighted; content bg-raised, radius-md,
//    z-popover, border-default.
// 5. Sizes: items 40 tall with a fine pointer, 48 under a coarse pointer (touch), taller when they
//    wrap or have a description; content between menu-min-width (and the trigger) and menu-max-width.
// 6. Viewport: at 390 wide every menu stays inside the viewport; a long menu stops at menu-max-height
//    and scrolls (End brings the last item into view); a menu at the bottom flips above its trigger.
// 7. Reduced motion: item colour transitions stop.
// 7b. Context menu (DropdownMenuContextTrigger): a right-click on the area opens the same menu at the
//     pointer, named by label; the area is marked open; Escape closes; the more Button still opens it
//     below itself; at 390 the context menu stays inside the viewport.
// 7c. Search: past 7 items the menu pins a search field (7 items: none; search forces it on, search={false}
//     off); the field is outside role="menu", the list is the menu named by its trigger and the input
//     controls it; focus starts in the field (keyboard and pointer); typing filters items by label and
//     description, accents ignored, hides a group with no match and the separators, announces the count;
//     "No matches"; the menu keeps its size while it narrows; ArrowDown to the first item shown (skips
//     disabled), ArrowUp from the first back to the field; a letter on an item goes into the field;
//     Enter in the field chooses the first item shown; Escape clears, then closes; Tab closes; at 390
//     inside the viewport; the field and list fit in menu-max-height.
// 8. No console errors or component warnings on the page and fixtures; axe on the page and on open
//    menus (AXE_PATH), light and dark, 1440 and 390.
import { existsSync } from "node:fs";
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/dropdown-menu";
const FIXTURES = "/components/dropdown-menu/fixtures";
const MENU = '[data-rssb="dropdown-menu"]';
const ITEMS = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';

section("SOURCE");
await registryUsesPreset("dropdown-menu");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/* Helpers that run in the page. */
const activeText = (page) => page.evaluate(() => document.activeElement?.closest('[role^="menuitem"]')?.querySelector("[id$='-label']")?.textContent ?? document.activeElement?.textContent?.trim() ?? null);
const menuOpen = (page) => page.locator(MENU).count().then((n) => n > 0);
const chosen = (page) => page.getByTestId("chosen").getAttribute("data-chosen");
/** A token's computed colour (rgb()), read from a probe element. */
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const probe = document.createElement("span");
    probe.style.color = `var(--rssb-${t})`;
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }, token);
const tokenPx = (page, token) => page.evaluate((t) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--rssb-${t}`)), token);
/** Press a key in the menu. Radix moves focus on the next tick (setTimeout), so wait a little. */
async function press(page, key) {
  await page.keyboard.press(key);
  await page.waitForTimeout(40);
}
async function openWithKey(page, testId, key) {
  if (await menuOpen(page)) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(50);
  }
  await page.getByTestId(testId).focus();
  await page.keyboard.press(key);
  await page.locator(MENU).waitFor();
  await page.waitForTimeout(50);
}

// ---- 1. ARIA ---------------------------------------------------------------------------------
{
  section("ARIA");
  const { ctx, page } = await open(browser, FIXTURES);
  const trigger = page.getByTestId("trigger");
  check((await trigger.getAttribute("aria-haspopup")) === "menu" && (await trigger.getAttribute("aria-expanded")) === "false", 'closed trigger: aria-haspopup="menu", aria-expanded="false"');
  check((await trigger.getAttribute("data-rssb")) === "button", "the trigger is the RSSB Button itself (no wrapper element)");
  await openWithKey(page, "trigger", "Enter");
  const menu = page.locator(MENU);
  const a = await page.evaluate((sel) => {
    const m = document.querySelector(sel);
    const t = document.querySelector('[data-testid="trigger"]');
    return { role: m.getAttribute("role"), id: m.id, labelledby: m.getAttribute("aria-labelledby"), triggerId: t.id, controls: t.getAttribute("aria-controls"), expanded: t.getAttribute("aria-expanded"), orientation: m.getAttribute("aria-orientation") };
  }, MENU);
  check(a.role === "menu" && a.labelledby === a.triggerId, `open menu is role="menu", named by its trigger (aria-labelledby=${a.labelledby})`);
  check(a.expanded === "true" && a.controls === a.id, `open trigger: aria-expanded="true", aria-controls is the menu (${a.controls})`);
  const disabled = menu.getByRole("menuitem", { name: "Print receipt" });
  check((await disabled.getAttribute("aria-disabled")) === "true", 'disabled item is announced: aria-disabled="true"');
  const sep = await menu.locator('[role="separator"]').count();
  check(sep === 1, `separator is role="separator" (${sep})`);
  const icons = await menu.locator("svg[data-icon]").evaluateAll((els) => els.every((e) => e.getAttribute("aria-hidden") === "true"));
  check(icons, "item icons are decorative (aria-hidden)");
  await ctx.close();

  // Account menu: radio items, a labelled group, lang on the language names, links.
  const acc = await open(browser, `${FIXTURES}?open=account`);
  const r = await acc.page.evaluate((sel) => {
    const m = document.querySelector(sel);
    const radios = [...m.querySelectorAll('[role="menuitemradio"]')].map((i) => ({ name: i.textContent.trim(), checked: i.getAttribute("aria-checked"), lang: i.getAttribute("lang") }));
    const group = m.querySelector('[role="group"]');
    const label = group && document.getElementById(group.getAttribute("aria-labelledby"));
    const links = [...m.querySelectorAll('a[role="menuitem"]')].map((l) => l.getAttribute("href"));
    const signOut = [...m.querySelectorAll('[role="menuitem"]')].find((i) => i.textContent.trim() === "Sign out");
    return { radios, groupName: label?.textContent, links, signOutVariant: signOut?.dataset.variant, signOutColour: signOut && getComputedStyle(signOut).color };
  }, MENU);
  check(r.radios.length === 3 && r.radios.filter((x) => x.checked === "true").map((x) => x.name).join() === "English", `language items are menuitemradio, English aria-checked (${JSON.stringify(r.radios.map((x) => [x.name, x.checked]))})`);
  check(r.radios.map((x) => x.lang).join() === "rw,en,fr", `each language name carries its lang (${r.radios.map((x) => x.lang).join()})`);
  check(r.groupName === "Language", `the radio group is named by its label (${r.groupName})`);
  check(r.links.join() === "#profile", `link items are <a role="menuitem"> with their href (${r.links.join()})`);
  check(r.signOutVariant === "default" && r.signOutColour === (await tokenColour(acc.page, "text-primary")), `Sign out is a default item in text-primary, not red (${r.signOutColour})`);
  await acc.ctx.close();

  // Checkbox items and descriptions.
  const cb = await open(browser, `${FIXTURES}?open=checkbox`);
  const c = await cb.page.evaluate((sel) =>
    [...document.querySelector(sel).querySelectorAll('[role="menuitemcheckbox"]')].map((i) => {
      const slot = i.querySelector('[data-part="indicator"]');
      const label = i.querySelector("[id$='-label']");
      const r = slot.getBoundingClientRect();
      return { name: i.textContent.trim(), checked: i.getAttribute("aria-checked"), tick: Boolean(slot.querySelector('svg[data-icon="tick-circle"]')), first: i.firstElementChild === slot, slot: [r.width, r.height], gap: label.getBoundingClientRect().left - r.right };
    }),
  MENU);
  check(c.length === 3 && c[0].checked === "true" && c[0].tick && c.slice(1).every((x) => x.checked === "false" && !x.tick), `checkbox items: aria-checked, the tick-circle only on the checked one (${JSON.stringify(c.map((x) => [x.name, x.checked, x.tick]))})`);
  check(c.every((x) => x.first && x.slot.join() === "16,16" && x.gap === 8), `checkbox items: a 16 tick slot before the label on every item, checked or not, 8 from the label (Untitled UI), so the labels line up (${JSON.stringify(c.map((x) => [x.slot, x.gap]))})`);
  await cb.ctx.close();
  const ds = await open(browser, `${FIXTURES}?open=description`);
  const d = await ds.page.evaluate((sel) => {
    const i = document.querySelector(sel).querySelector('[role="menuitem"]');
    const name = (i.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    const desc = document.getElementById(i.getAttribute("aria-describedby"))?.textContent;
    return { name, desc };
  }, MENU);
  check(d.name === "Add dependant" && d.desc === "A child, spouse or parent you support", `an item with a description is named by its label and described by the description (${JSON.stringify(d)})`);
  await ds.ctx.close();
}

// ---- 2. Keyboard -------------------------------------------------------------------------------
{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIXTURES);
  const trigger = page.getByTestId("trigger");
  const isTrigger = () => page.evaluate(() => document.activeElement?.dataset.testid === "trigger");

  await openWithKey(page, "trigger", "Enter");
  check((await activeText(page)) === "View claim", `Enter opens the menu on the first item (${await activeText(page)})`);
  const seq = [];
  for (const key of ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown"]) {
    await press(page, key);
    seq.push(await activeText(page));
  }
  check(seq.join(" > ") === "Download receipt > Edit claim > Delete claim > View claim", `ArrowDown moves, skips the disabled item and wraps (${seq.join(" > ")})`);
  await press(page, "ArrowUp");
  check((await activeText(page)) === "Delete claim", `ArrowUp wraps to the last item (${await activeText(page)})`);
  await press(page, "Home");
  check((await activeText(page)) === "View claim", `Home goes to the first item (${await activeText(page)})`);
  await press(page, "End");
  check((await activeText(page)) === "Delete claim", `End goes to the last item (${await activeText(page)})`);

  // Type-ahead.
  await press(page, "Home");
  await press(page, "e");
  const e = await activeText(page);
  await page.waitForTimeout(1100);
  await press(page, "d");
  const d1 = await activeText(page);
  await page.waitForTimeout(1100);
  await press(page, "d");
  const d2 = await activeText(page);
  await page.waitForTimeout(1100);
  await press(page, "p");
  const p = await activeText(page);
  check(e === "Edit claim", `type-ahead "e" jumps to Edit claim (${e})`);
  check(d1 === "Delete claim" && d2 === "Download receipt", `type-ahead "d" jumps to the next item starting with d, wrapping (${d1}, then ${d2})`);
  check(p === "Download receipt", `type-ahead skips a disabled item ("p" does not reach Print receipt; stays on ${p})`);
  await page.waitForTimeout(1100);

  // Escape.
  await press(page, "Escape");
  await page.waitForTimeout(100);
  check(!(await menuOpen(page)) && (await isTrigger()) && (await trigger.getAttribute("aria-expanded")) === "false", "Escape closes the menu and returns focus to the trigger");

  // Space, ArrowDown, ArrowUp.
  await openWithKey(page, "trigger", " ");
  check((await activeText(page)) === "View claim", `Space opens the menu on the first item (${await activeText(page)})`);
  await openWithKey(page, "trigger", "ArrowDown");
  check((await activeText(page)) === "View claim", `ArrowDown opens the menu on the first item (${await activeText(page)})`);
  await openWithKey(page, "trigger", "ArrowUp");
  check((await activeText(page)) === "Delete claim", `ArrowUp opens the menu on the last item (${await activeText(page)})`);

  // Enter chooses, closes, returns focus.
  await openWithKey(page, "trigger", "Enter");
  await press(page, "ArrowDown");
  await press(page, "Enter");
  await page.waitForTimeout(100);
  check((await chosen(page)) === "Download receiptPDF" && !(await menuOpen(page)) && (await isTrigger()), `Enter chooses the item (${await chosen(page)}), closes the menu, focus back on the trigger`);
  // Space chooses too.
  await openWithKey(page, "trigger", "Enter");
  await press(page, "End");
  await press(page, " ");
  await page.waitForTimeout(100);
  check((await chosen(page)).endsWith("|Delete claim") && !(await menuOpen(page)), `Space chooses the item (${await chosen(page)})`);
  // A disabled item cannot be chosen by pointer.
  await openWithKey(page, "trigger", "Enter");
  await page.getByRole("menuitem", { name: "Print receipt" }).click({ force: true });
  await page.waitForTimeout(100);
  check(!(await chosen(page)).includes("Print receipt") && (await menuOpen(page)), "clicking a disabled item does nothing and keeps the menu open");

  // Tab and Shift+Tab.
  await openWithKey(page, "trigger", "Enter");
  await press(page, "Tab");
  await page.waitForTimeout(150);
  const afterTab = await page.evaluate(() => document.activeElement?.dataset.testid);
  check(!(await menuOpen(page)) && afterTab === "after", `Tab closes the menu and moves to the next control after the trigger (${afterTab})`);
  await openWithKey(page, "trigger", "Enter");
  await press(page, "Shift+Tab");
  await page.waitForTimeout(150);
  const afterShiftTab = await page.evaluate(() => document.activeElement?.dataset.testid);
  check(!(await menuOpen(page)) && afterShiftTab === "before", `Shift+Tab closes the menu and moves to the control before the trigger (${afterShiftTab})`);
  await ctx.close();
}

// ---- 3. Focus ring and pointer --------------------------------------------------------------------
{
  section("FOCUS RING AND POINTER");
  const { ctx, page } = await open(browser, FIXTURES);
  const ring = await tokenColour(page, "border-focus");
  const ringWidth = await tokenPx(page, "focus-ring-width");
  const outline = () =>
    page.evaluate(() => {
      const a = document.activeElement;
      const cs = getComputedStyle(a);
      return { name: a.textContent.trim(), style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), offset: parseFloat(cs.outlineOffset), color: cs.outlineColor, highlighted: a.hasAttribute("data-highlighted") };
    });
  await openWithKey(page, "trigger", "Enter");
  await press(page, "ArrowDown");
  const k = await outline();
  check(k.highlighted && k.style === "solid" && k.width === ringWidth && k.offset === -ringWidth && k.color === ring, `keyboard-highlighted item: ${ringWidth}px solid border-focus outline inset by ${ringWidth}px (${JSON.stringify(k)})`);
  // Pointer: hover another item; the highlight moves there with the fill only.
  const edit = page.getByRole("menuitem", { name: "Edit claim" });
  const box = await edit.boundingBox();
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.move(box.x + 30, box.y + box.height / 2);
  await page.waitForTimeout(200);
  const p = await outline();
  const subtle = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--rssb-bg-primary-subtle)";
    document.body.append(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  });
  const fill = await edit.evaluate((e) => getComputedStyle(e).backgroundColor);
  check(p.name === "Edit claim" && p.highlighted && (p.style === "none" || p.width === 0 || p.color === "rgba(0, 0, 0, 0)") && fill === subtle, `pointer-highlighted item: bg-primary-subtle fill, no outline (${JSON.stringify(p)}, fill ${fill})`);
  // Back to the keyboard: the ring comes back.
  await press(page, "ArrowDown");
  const k2 = await outline();
  check(k2.name === "Delete claim" && k2.style === "solid" && k2.width === ringWidth && k2.color === ring, `after the pointer, an arrow key brings the ring back (${k2.name})`);
  await press(page, "Escape");

  // Pointer open, choose, dismiss.
  await page.getByTestId("trigger").click();
  await page.locator(MENU).waitFor();
  const pointerOpenFocus = await page.evaluate((sel) => document.activeElement === document.querySelector(sel), MENU);
  check(pointerOpenFocus, "a click opens the menu with focus on the menu (no item highlighted until an arrow key or the pointer)");
  await page.getByRole("menuitem", { name: "Edit claim" }).click();
  await page.waitForTimeout(100);
  check((await chosen(page)) === "Edit claim" && !(await menuOpen(page)), `clicking an item chooses it and closes the menu (${await chosen(page)})`);
  await page.getByTestId("trigger").click();
  await page.locator(MENU).waitFor();
  await page.waitForTimeout(100);
  await page.mouse.click(1300, 800);
  await page.waitForTimeout(150);
  check(!(await menuOpen(page)), "a click outside closes the menu");
  await ctx.close();
}

// ---- 4. Colours -----------------------------------------------------------------------------------
for (const colorScheme of ["light", "dark"]) {
  section(`COLOURS (${colorScheme})`);
  const { ctx, page } = await open(browser, `${FIXTURES}?open=keyboard`, { colorScheme });
  await page.locator(MENU).waitFor();
  const T = {};
  for (const t of ["text-primary", "text-link", "text-error", "text-neutral-disabled", "icon-default", "text-muted"]) T[t] = await tokenColour(page, t);
  const bgOf = async (t) =>
    page.evaluate((tok) => {
      const probe = document.createElement("span");
      probe.style.backgroundColor = `var(--rssb-${tok})`;
      probe.style.borderColor = `var(--rssb-${tok})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return c;
    }, t);
  const B = { "bg-raised": await bgOf("bg-raised"), "bg-primary-subtle": await bgOf("bg-primary-subtle"), "bg-error-subtle": await bgOf("bg-error-subtle"), "border-default": await bgOf("border-default") };
  const look = (name) =>
    page.evaluate(
      ([sel, n]) => {
        const i = [...document.querySelector(sel).querySelectorAll('[role="menuitem"]')].find((x) => x.querySelector("[id$='-label']")?.textContent === n);
        const icon = i.querySelector("svg[data-icon]");
        const trailing = i.querySelector("[id$='-trailing']");
        return { label: getComputedStyle(i).color, fill: getComputedStyle(i).backgroundColor, icon: icon && getComputedStyle(icon).color, trailing: trailing && getComputedStyle(trailing).color, highlighted: i.hasAttribute("data-highlighted") };
      },
      [MENU, name],
    );
  const none = "rgba(0, 0, 0, 0)";
  /* Colours ease over duration-fast: let them settle before reading. */
  const settle = () => page.waitForTimeout(300);
  const dl = await look("Download receipt");
  check(dl.label === T["text-primary"] && dl.fill === none && dl.icon === T["icon-default"] && dl.trailing === T["text-muted"], `default item: label text-primary, icon icon-default, trailing text-muted, no fill (${JSON.stringify(dl)})`);
  const pr = await look("Print receipt");
  check(pr.label === T["text-neutral-disabled"] && pr.icon === T["text-neutral-disabled"] && pr.fill === none, `disabled item: label and icon text-neutral-disabled, no fill (${pr.label})`);
  const del = await look("Delete claim");
  check(del.label === T["text-error"] && del.icon === T["text-error"] && del.fill === none, `destructive item: label and icon text-error, no fill (${del.label})`);
  // Highlight each with the keyboard.
  await page.getByRole("menuitem", { name: "View claim" }).focus();
  await press(page, "ArrowDown");
  await settle();
  const dlH = await look("Download receipt");
  check(dlH.highlighted && dlH.label === T["text-link"] && dlH.icon === T["text-link"] && dlH.trailing === T["text-link"] && dlH.fill === B["bg-primary-subtle"], `highlighted item: bg-primary-subtle fill; label, icon and trailing text text-link (${JSON.stringify(dlH)})`);
  await press(page, "End");
  await settle();
  const delH = await look("Delete claim");
  check(delH.highlighted && delH.label === T["text-error"] && delH.icon === T["text-error"] && delH.fill === B["bg-error-subtle"], `highlighted destructive item: bg-error-subtle fill, text-error (${JSON.stringify(delH)})`);
  const content = await page.evaluate((sel) => {
    const m = document.querySelector(sel);
    const cs = getComputedStyle(m);
    const sep = m.querySelector('[role="separator"]');
    return { bg: cs.backgroundColor, radius: cs.borderTopLeftRadius, z: getComputedStyle(m.parentElement).zIndex, border: cs.borderTopColor, borderWidth: cs.borderTopWidth, shadow: cs.boxShadow, sep: sep && getComputedStyle(sep).borderTopColor, sepWidth: sep && getComputedStyle(sep).borderTopWidth };
  }, MENU);
  const radius = await tokenPx(page, "radius-md");
  const z = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--rssb-z-popover").trim());
  check(content.bg === B["bg-raised"] && parseFloat(content.radius) === radius && content.border === B["border-default"] && content.borderWidth === "1px" && content.shadow !== "none", `content: bg-raised, radius-md (${content.radius}), 1px border-default, shadow-float`);
  check(content.z === z, `content stacks at z-popover (${content.z})`);
  check(content.sep === B["border-default"] && content.sepWidth === "1px", `separator: 1px border-default (${content.sep})`);
  await ctx.close();
}

// ---- 5. Sizes ----------------------------------------------------------------------------------------
{
  section("SIZES");
  for (const [label, opts] of [
    ["fine pointer", {}],
    ["coarse pointer (touch)", { hasTouch: true, isMobile: true }],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
    const page = await ctx.newPage();
    const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches).catch(() => false);
    const want = await (async () => {
      await page.goto(`${base}${FIXTURES}?open=keyboard`, { waitUntil: "networkidle" });
      return tokenPx(page, opts.hasTouch ? "control-lg-height" : "control-md-height");
    })();
    const isCoarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    check(isCoarse === Boolean(opts.hasTouch), `${label}: (pointer: coarse) is ${isCoarse}${coarse ? "" : ""}`);
    await page.locator(MENU).waitFor();
    const hs = await page.locator(`${MENU} :is(${ITEMS})`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    check(hs.length === 5 && hs.every((h) => h === want), `${label}: one-line items are ${want} tall (${hs.join(", ")})`);
    await ctx.close();
  }
  {
    // Item anatomy (AlignUI and Untitled UI: 14/20 label, 16 icon 8 before it, text 16 from the menu edge).
    const { ctx, page } = await open(browser, `${FIXTURES}?open=keyboard`);
    await page.locator(MENU).waitFor();
    const a = await page.evaluate((sel) => {
      const m = document.querySelector(sel);
      const mr = m.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(m).borderLeftWidth);
      const i = [...m.querySelectorAll('[role="menuitem"]')].find((x) => x.querySelector("[id$='-trailing']"));
      const cs = getComputedStyle(i);
      const icon = i.querySelector("svg[data-icon]").getBoundingClientRect();
      const label = i.querySelector("[id$='-label']").getBoundingClientRect();
      const trailing = i.querySelector("[id$='-trailing']");
      const tr = trailing.getBoundingClientRect();
      const ir = i.getBoundingClientRect();
      return {
        font: [cs.fontSize, cs.lineHeight, cs.fontWeight].join("/"),
        icon: [icon.width, icon.height],
        iconToLabel: label.left - icon.right,
        iconFromEdge: icon.left - mr.left - border,
        iconCentred: Math.abs(icon.top + icon.height / 2 - (label.top + label.height / 2)),
        trailing: [getComputedStyle(trailing).fontSize, getComputedStyle(trailing).lineHeight].join("/"),
        trailingAtEnd: ir.right - tr.right,
      };
    }, MENU);
    const caption = [await tokenPx(page, "type-caption-medium-size"), await tokenPx(page, "type-caption-medium-line-height")];
    check(a.font.startsWith(`${caption[0]}px/${caption[1]}px/`) && a.font.endsWith("/500"), `item label is caption-medium (${a.font})`);
    check(a.icon.join() === "16,16" && a.iconToLabel === 8 && a.iconFromEdge === 16 && a.iconCentred < 0.51, `leading icon 16 x 16, 16 from the menu edge, 8 before the label, centred on it (${JSON.stringify(a)})`);
    check(a.trailing === `${caption[0]}px/${caption[1]}px` && a.trailingAtEnd === 12, `trailing text caption-regular at the end of the row, 12 from its edge (${a.trailing}, ${a.trailingAtEnd})`);
    await ctx.close();
  }
  {
    // Group heading: caption-bold text-muted, 16 from the menu edge like the icons, 4 above its first item.
    const { ctx, page } = await open(browser, `${FIXTURES}?open=account`);
    await page.locator(MENU).waitFor();
    const h = await page.evaluate((sel) => {
      const m = document.querySelector(sel);
      const group = m.querySelector('[role="group"]');
      const label = document.getElementById(group.getAttribute("aria-labelledby"));
      const cs = getComputedStyle(label);
      const text = document.createRange();
      text.selectNodeContents(label);
      const tr = text.getBoundingClientRect();
      const next = group.querySelector('[role="menuitemradio"]').getBoundingClientRect();
      return { weight: cs.fontWeight, size: cs.fontSize, colour: cs.color, fromEdge: tr.left - m.getBoundingClientRect().left - parseFloat(getComputedStyle(m).borderLeftWidth), toItem: next.top - label.getBoundingClientRect().bottom, padBottom: cs.paddingBottom };
    }, MENU);
    const muted = await tokenColour(page, "text-muted");
    check(h.weight === "700" && h.colour === muted && Math.round(h.fromEdge) === 16 && h.toItem === 0 && h.padBottom === "4px", `group heading: caption-bold text-muted, 16 from the menu edge, 4 above its first item (${JSON.stringify(h)})`);
    await ctx.close();
  }
  const { ctx, page } = await open(browser, `${FIXTURES}?open=description`);
  await page.locator(MENU).waitFor();
  const md = await tokenPx(page, "control-md-height");
  const hs = await page.locator(`${MENU} [role="menuitem"]`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  check(hs.every((h) => h > md), `items with a description grow past ${md} (${hs.join(", ")})`);
  const w = await page.evaluate((sel) => {
    const m = document.querySelector(sel);
    const t = document.querySelector('[data-testid="description-trigger"]');
    return { menu: m.getBoundingClientRect().width, trigger: t.getBoundingClientRect().width };
  }, MENU);
  const min = await tokenPx(page, "menu-min-width");
  const max = await tokenPx(page, "menu-max-width");
  check(w.menu >= min && w.menu >= w.trigger && w.menu <= max, `content width ${w.menu} is at least menu-min-width (${min}) and the trigger (${w.trigger}), at most menu-max-width (${max}); long descriptions wrap`);
  await ctx.close();
  // An icon-only trigger still gets a readable menu.
  const row = await open(browser, `${FIXTURES}?open=row`);
  await row.page.locator(MENU).waitFor();
  const rw = await row.page.evaluate((sel) => document.querySelector(sel).getBoundingClientRect().width, MENU);
  check(rw >= min, `menu of an icon-only trigger is at least menu-min-width (${rw})`);
  await row.ctx.close();
}

// ---- 6. Viewport ---------------------------------------------------------------------------------------
{
  section("VIEWPORT (390 wide)");
  for (const id of ["keyboard", "row", "account", "checkbox", "description", "long"]) {
    const { ctx, page } = await open(browser, `${FIXTURES}?open=${id}`, { width: 390, height: 844 });
    await page.locator(MENU).waitFor();
    await page.waitForTimeout(100);
    const r = await page.evaluate((sel) => {
      const b = document.querySelector(sel).getBoundingClientRect();
      return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, vw: document.documentElement.clientWidth, vh: innerHeight };
    }, MENU);
    if (id === "account") {
      const sc = await page.evaluate((sel) => { const m = document.querySelector(sel); return [m.scrollHeight, m.clientHeight]; }, MENU);
      check(sc[0] <= sc[1], `account menu fits without scrolling, Sign out in view (${sc[0]} <= ${sc[1]})`);
    }
    check(r.left >= 0 && r.right <= r.vw && r.top >= 0 && r.bottom <= r.vh, `${id}: menu inside the 390 viewport (${Math.round(r.left)}–${Math.round(r.right)} x ${Math.round(r.top)}–${Math.round(r.bottom)})`);
    await ctx.close();
  }
  const { ctx, page } = await open(browser, `${FIXTURES}?open=long`);
  await page.locator(MENU).waitFor();
  const maxH = await tokenPx(page, "menu-max-height");
  const s = await page.evaluate((sel) => {
    const m = document.querySelector(sel);
    return { h: m.getBoundingClientRect().height, scroll: m.scrollHeight, client: m.clientHeight, overflow: getComputedStyle(m).overflowY };
  }, MENU);
  check(s.h <= maxH && s.scroll > s.client && s.overflow === "auto", `long menu stops at menu-max-height (${s.h} <= ${maxH}) and scrolls (${s.scroll} > ${s.client})`);
  await page.getByRole("menuitem").first().focus();
  await press(page, "End");
  await page.waitForTimeout(100);
  const last = await page.evaluate((sel) => {
    const m = document.querySelector(sel).getBoundingClientRect();
    const a = document.activeElement.getBoundingClientRect();
    return { name: document.activeElement.textContent, inside: a.top >= m.top - 0.5 && a.bottom <= m.bottom + 0.5 };
  }, MENU);
  check(last.inside && last.name.startsWith("December"), `End scrolls the last item into view (${last.name})`);
  await ctx.close();

  const flip = await open(browser, FIXTURES, { width: 1440, height: 900 });
  await flip.page.getByTestId("flip-trigger").scrollIntoViewIfNeeded();
  await flip.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await openWithKey(flip.page, "flip-trigger", "Enter");
  const f = await flip.page.evaluate((sel) => {
    const m = document.querySelector(sel).getBoundingClientRect();
    const t = document.querySelector('[data-testid="flip-trigger"]').getBoundingClientRect();
    return { menuBottom: m.bottom, triggerTop: t.top, side: document.querySelector(sel).dataset.side, vh: innerHeight, menuTop: m.top };
  }, MENU);
  check(f.side === "top" && f.menuBottom <= f.triggerTop && f.menuTop >= 0, `with no room below, the menu opens above its trigger (side=${f.side}, menu bottom ${Math.round(f.menuBottom)} <= trigger top ${Math.round(f.triggerTop)})`);
  await flip.ctx.close();
}

// ---- 7. Reduced motion ----------------------------------------------------------------------------------
{
  section("REDUCED MOTION");
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const { ctx, page } = await open(browser, `${FIXTURES}?open=keyboard`, { reducedMotion });
    await page.locator(MENU).waitFor();
    const t = await page.locator(`${MENU} [role="menuitem"]`).first().evaluate((e) => ({ property: getComputedStyle(e).transitionProperty, duration: getComputedStyle(e).transitionDuration }));
    const fast = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--rssb-duration-fast").trim());
    const ok = reducedMotion === "reduce" ? t.property === "none" : t.property.includes("color") && parseFloat(t.duration) * 1000 === parseFloat(fast);
    check(ok, `${reducedMotion}: item colour transition ${t.property} ${t.duration} (${reducedMotion === "reduce" ? "none" : `duration-fast ${fast}`})`);
    await ctx.close();
  }
}

// ---- 7b. Context menu -----------------------------------------------------------------------------------
{
  section("CONTEXT MENU");
  for (const width of [1440, 390]) {
    const { ctx, page } = await open(browser, PAGE, { width });
    const ex = page.locator('[data-example="context-menu"]');
    await ex.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => Object.keys(document.querySelector('[data-example="context-menu"] li') ?? {}).some((k) => k.startsWith("__react")), null, { timeout: 60000 });
    const card = ex.locator("li").first();
    const box = await card.boundingBox();
    const at = { x: box.x + box.width - 60, y: box.y + 12 };
    await page.mouse.click(at.x, at.y, { button: "right" });
    await page.waitForTimeout(200);
    const menu = page.locator(MENU);
    check((await menu.count()) === 1, `${width}: a right-click on the card opens its menu`);
    const m = await menu.boundingBox();
    const items = await menu.locator(ITEMS).allTextContents();
    check(items.length === 4 && items[0] === "View cover", `${width}: the same items as the more Button (${items.join(", ")})`);
    const name = await page.evaluate((sel) => document.getElementById(document.querySelector(sel).getAttribute("aria-labelledby"))?.textContent, MENU);
    check(name === "More actions for Keza Uwase", `${width}: the menu is named by label ("${name}")`);
    if (width === 1440) check(Math.abs(m.x - at.x) <= 4 && Math.abs(m.y - at.y) <= 4, `the menu opens at the pointer, to its end (${Math.round(m.x)}, ${Math.round(m.y)} vs ${Math.round(at.x)}, ${Math.round(at.y)})`);
    else check(m.x >= 0 && m.x + m.width <= width && m.y >= 0, `390: the context menu stays inside the viewport (${Math.round(m.x)}–${Math.round(m.x + m.width)})`);
    check((await card.getAttribute("data-context-menu-open")) === "", `${width}: the card is marked open while its menu is`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    check((await menu.count()) === 0 && (await card.getAttribute("data-context-menu-open")) === null, `${width}: Escape closes it`);
    if (width === 1440) {
      // Located by its label attribute: while the modal menu is open the rest of the page is aria-hidden.
      const more = ex.locator('[aria-label="More actions for Keza Uwase"]');
      const tb = await more.boundingBox();
      await more.click();
      await page.waitForTimeout(150);
      const mb = await menu.boundingBox();
      check((await menu.count()) === 1 && mb.y >= tb.y + tb.height && (await more.getAttribute("aria-expanded")) === "true", "the more Button still opens the menu under itself (aria-expanded true)");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
      check(await more.evaluate((el) => document.activeElement === el), "Escape returns focus to the more Button");
    }
    await ctx.close();
  }
}

// ---- 7b. Person rows: an avatar in place of the icon ---------------------------------------------
{
  section("PERSON ROWS (AVATAR)");
  for (const colorScheme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIXTURES, { colorScheme });
    await openWithKey(page, "people-trigger", "Enter");
    const rows = await page.evaluate((sel) =>
      [...document.querySelectorAll(`${sel} [role="menuitem"]`)].map((item) => {
        const av = item.querySelector('[data-part="avatar"] [data-rssb="avatar"]');
        const a = av.getBoundingClientRect();
        const label = item.querySelector(`[id$="-label"]`);
        const l = label.getBoundingClientRect();
        const desc = item.getAttribute("aria-describedby") ? document.getElementById(item.getAttribute("aria-describedby")) : null;
        const text = l;
        const block = desc ? { top: l.top, bottom: desc.getBoundingClientRect().bottom } : { top: l.top, bottom: l.bottom };
        return {
          size: [Math.round(a.width), Math.round(a.height)],
          hidden: av.getAttribute("aria-hidden"),
          gap: Math.round(text.left - a.right),
          centred: Math.abs((a.top + a.bottom) / 2 - (block.top + block.bottom) / 2) <= 1,
          name: item.getAttribute("aria-labelledby") ? document.getElementById(item.getAttribute("aria-labelledby")).textContent : item.textContent,
          desc: desc?.textContent ?? null,
          icon: item.querySelector("svg[data-icon]")?.dataset.icon ?? null,
          leading: item.hasAttribute("data-leading-icon"),
          h: Math.round(item.getBoundingClientRect().height),
          img: Boolean(av.querySelector("img")),
        };
      }),
    MENU);
    check(rows.length === 3 && rows.every((r) => r.size[0] === 24 && r.size[1] === 24 && r.hidden === "true" && r.leading), `${colorScheme}: every item starts with a 24 Avatar, decorative (${rows.map((r) => r.size.join("x")).join(", ")})`);
    check(rows.every((r) => r.gap === 8 && r.centred), `${colorScheme}: 8 before the name, centred on the name and its second line (${rows.map((r) => r.gap).join(", ")})`);
    check(rows[0].name === "Mukamana Alice" && rows[0].desc === "Senior claims officer" && rows[0].h === 56, `${colorScheme}: named by the person, the role read after it; two lines make a 56 row (${rows[0].h})`);
    check(rows[2].img && rows[2].h === 40, `${colorScheme}: a photo when given; one line keeps the 40 row (${rows[2].h})`);
    await press(page, "ArrowDown");
    const hl = await page.evaluate((sel) => document.querySelector(`${sel} [data-highlighted]`)?.textContent, MENU);
    check(hl?.includes("Habineza Patrick"), `${colorScheme}: the arrows move through the people (${hl})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(browser, "/screens/review-and-decide/maker-checker");
    await page.getByRole("button", { name: "Reassign" }).click();
    await page.locator(MENU).waitFor();
    const n = await page.evaluate((sel) => document.querySelectorAll(`${sel} [role="menuitem"] [data-part="avatar"]`).length, MENU);
    check(n === 3, `real page /screens/review-and-decide/maker-checker: Reassign lists three officers with their avatars (${n})`);
    await ctx.close();
  }
}

// ---- 7c. Search in a long menu ----------------------------------------------------------------------------
{
  section("SEARCH");
  const FIELD = `${MENU} input[type="search"]`;
  const s = (page) =>
    page.evaluate(({ sel }) => {
      const c = document.querySelector(sel);
      const a = document.activeElement;
      return {
        open: !!c,
        field: !!c?.querySelector('input[type="search"]'),
        active: a?.matches?.('input[type="search"]') ? "field" : a?.closest('[role^="menuitem"]')?.querySelector("[id$='-label']")?.textContent ?? null,
        shown: [...(c?.querySelectorAll('[role="menuitem"]:not([data-filtered])') ?? [])].map((e) => e.querySelector("[id$='-label']").textContent),
        groups: [...(c?.querySelectorAll('[role="group"]') ?? [])].map((g) => !g.hidden),
        separators: [...(c?.querySelectorAll('[role="separator"]') ?? [])].map((g) => !g.hidden),
        status: c?.querySelector('[role="status"]')?.textContent ?? null,
        empty: c?.querySelector('[data-part="no-matches"]')?.textContent ?? null,
        value: c?.querySelector('input[type="search"]')?.value,
        box: c ? c.getBoundingClientRect().toJSON() : null,
      };
    }, { sel: MENU });

  const { ctx, page } = await open(browser, FIXTURES);
  // Threshold: 7 items no search; forced on with 3.
  await openWithKey(page, "seven-trigger", "Enter");
  let st = await s(page);
  check(st.open && !st.field && st.active === "January", `7 items: no search field, focus on the first item (${st.active})`);
  await openWithKey(page, "forced-trigger", "Enter");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.field && st.active === "field", `search forces the field on a 3-item menu, focus in it`);
  await page.keyboard.type("francais");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.shown.join() === "Français", `accents ignored: "francais" finds Français (${st.shown.join()})`);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(80);

  // ARIA and focus.
  await openWithKey(page, "search-trigger", "Enter");
  await page.waitForTimeout(80);
  st = await s(page);
  const aria = await page.evaluate(({ sel }) => {
    const c = document.querySelector(sel);
    const list = c.querySelector('[data-part="list"]');
    const input = c.querySelector('input[type="search"]');
    return { outer: c.getAttribute("role"), list: list.getAttribute("role"), name: document.getElementById(list.getAttribute("aria-labelledby"))?.textContent, controls: input.getAttribute("aria-controls") === list.id, inside: !!input.closest('[role="menu"]'), placeholder: input.placeholder, label: input.labels?.[0]?.textContent };
  }, { sel: MENU });
  check(st.field && st.active === "field", `13 items: the search field shows and focus starts in it (${st.active})`);
  check(aria.outer === null && aria.list === "menu" && aria.name === "Assign case" && aria.controls && !aria.inside, `the field is outside role="menu"; the list is the menu, named by its trigger; the input controls it (${JSON.stringify(aria)})`);
  check(aria.placeholder === "Search people and teams" && aria.label === "Search people and teams", `placeholder and name from text ("${aria.placeholder}")`);
  const maxH = await tokenPx(page, "menu-max-height");
  const scroll = await page.evaluate(({ sel }) => { const l = document.querySelector(`${sel} [data-part="list"]`); return { overflow: getComputedStyle(l).overflowY, scroll: l.scrollHeight > l.clientHeight }; }, { sel: MENU });
  check(st.box.height <= maxH + 0.5 && scroll.overflow === "auto" && scroll.scroll, `field and list within menu-max-height (${st.box.height} <= ${maxH}); the list scrolls under the field`);
  const before = st.box;

  // Down skips the disabled first item; Up from the first returns to the field.
  await press(page, "ArrowDown");
  st = await s(page);
  check(st.active === "Mukamana Alice", `ArrowDown from the field: the first enabled item (${st.active})`);
  await press(page, "ArrowUp");
  st = await s(page);
  check(st.active === "field", `ArrowUp on the first item: back to the field (${st.active})`);

  // Filtering.
  await page.keyboard.type("hab");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.shown.join() === "Habineza Patrick,Habimana Eric", `"hab" shows ${st.shown.join(", ")}`);
  check(st.groups.join() === "true,false" && st.separators.every((v) => !v), `the Teams group (no match) and the separators hide (${st.groups.join()})`);
  check(st.status === "2 results", `the count is announced politely ("${st.status}")`);
  check(Math.abs(st.box.height - before.height) < 1 && Math.abs(st.box.width - before.width) < 1 && Math.abs(st.box.top - before.top) < 1, `the menu keeps its size and place while it narrows (${Math.round(st.box.height)} x ${Math.round(st.box.width)})`);
  await page.fill(FIELD, "");
  await page.keyboard.type("medical");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.shown.join() === "Habimana Eric,Medical board" && st.groups.join() === "true,true", `the description is searched too ("medical": ${st.shown.join(", ")})`);

  // A letter on an item goes into the field; Backspace too.
  await press(page, "ArrowDown");
  await page.keyboard.type("x");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.active === "field" && st.value === "medicalx", `a letter typed on an item goes on into the field ("${st.value}")`);
  check(st.empty === "No matches" && st.status === "No matches" && st.shown.length === 0, `no match: "No matches" shows and is announced`);

  // Escape clears, then closes.
  await page.keyboard.press("Escape");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.open && st.value === "" && st.active === "field" && st.shown.length === 13, `Escape with text clears it and keeps the menu open (${st.shown.length} items back)`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);
  st = await s(page);
  const back = await page.evaluate(() => document.activeElement?.getAttribute("data-testid"));
  check(!st.open && back === "search-trigger", `Escape with no text closes; focus back on the trigger (${back})`);

  // Enter in the field chooses the first item shown.
  await openWithKey(page, "search-trigger", "Enter");
  await page.waitForTimeout(80);
  await page.keyboard.type("pension pay");
  await page.waitForTimeout(80);
  await press(page, "Enter");
  await page.waitForTimeout(120);
  const last = (await chosen(page)).split("|").pop();
  check(!(await menuOpen(page)) && last.includes("Pension payments"), `Enter in the field chooses the first item shown and closes (${last})`);
  // The avatar's letter is decorative: it is not searched ("pp" would find "P" + "Pension payments").
  await openWithKey(page, "search-trigger", "Enter");
  await page.waitForTimeout(80);
  await page.keyboard.type("pp");
  await page.waitForTimeout(80);
  st = await s(page);
  check(st.shown.length === 0, `the avatar's letter is not searched ("pp": ${st.shown.length} items)`);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);

  // Tab closes; the pointer also starts in the field; the query is empty on the next opening.
  await openWithKey(page, "search-trigger", "Enter");
  await page.waitForTimeout(80);
  await page.keyboard.type("ali");
  await press(page, "Tab");
  check(!(await menuOpen(page)), "Tab in the field closes the menu");
  await page.getByTestId("search-trigger").click();
  await page.locator(MENU).waitFor();
  await page.waitForTimeout(120);
  st = await s(page);
  check(st.active === "field" && st.value === "" && st.shown.length === 13, `opened with the pointer: focus in the field, empty again (${st.active}, "${st.value}")`);
  await ctx.close();

  // 390: inside the viewport.
  const m = await open(browser, `${FIXTURES}?open=search`, { width: 390, height: 844 });
  await m.page.locator(MENU).waitFor();
  await m.page.waitForTimeout(150);
  const r = await s(m.page);
  check(r.field && r.box.left >= 0 && r.box.right <= 390 && r.box.top >= 0 && r.box.bottom <= 844, `390: the menu with search is inside the viewport (${Math.round(r.box.left)}–${Math.round(r.box.right)})`);
  await m.ctx.close();
}

// ---- 8. Console, warnings, axe -----------------------------------------------------------------------------
section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
{
  // The component's own dev warnings (icons all or none, destructive last) stay quiet on every example.
  const { ctx, page } = await open(browser, PAGE);
  const warnings = [];
  page.on("console", (m) => /^Dropdown/.test(m.text()) && warnings.push(m.text()));
  const triggers = page.locator('main button[aria-haspopup="menu"]');
  const n = await triggers.count();
  for (let i = 0; i < n; i++) {
    const t = triggers.nth(i);
    if (!(await t.isVisible())) continue;
    await t.focus();
    await press(page, "Enter");
    await page.waitForTimeout(80);
    await press(page, "Escape");
    await page.waitForTimeout(50);
  }
  check(n > 0 && warnings.length === 0, `opening all ${n} menus on the page logs no component warning`, warnings.slice(0, 3));
  await ctx.close();
}
section("AXE");
await axe(browser, PAGE);
/* An open menu is modal: Radix hides the rest of the page from screen readers (aria-hidden) and keeps
   focus in the menu, so page-level rules (landmarks, one h1, aria-hidden-focus on the hidden page)
   do not describe what a person meets. Check the open menu itself, opened with the keyboard as a
   keyboard or screen reader user opens it (focus on the first item), light and dark, 1440 and 390. */
async function axeMenu(id, triggerId) {
  const url = `${FIXTURES} (${id} menu, opened with Enter)`;
  const axePath = process.env.AXE_PATH;
  if (!axePath || !existsSync(axePath)) return console.log(`skip  axe ${url}: AXE_PATH not set`);
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const { ctx, page } = await open(browser, FIXTURES, { width, colorScheme });
      await openWithKey(page, triggerId, "Enter");
      await page.waitForTimeout(400);
      await page.addScriptTag({ path: axePath });
      const res = await page.evaluate(async (sel) => {
        const r = await window.axe.run({ include: [[sel]] }, {
          resultTypes: ["violations"],
          // A long menu scrolls, but it is a roving-focus menu: every item is focusable (tabindex -1) and
          // the arrow keys, Home and End move focus and scroll it (checked under VIEWPORT). axe only counts
          // tab stops, so this rule misreads APG menus; the menu itself is not a tab stop by design.
          rules: { "scrollable-region-focusable": { enabled: false } },
        });
        return { version: window.axe.version, v: r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0]?.target}`) };
      }, MENU);
      check(res.v.length === 0, `axe ${res.version} open menu ${url} ${colorScheme} ${width}: ${res.v.length} violations`, res.v);
      await ctx.close();
    }
}
for (const [id, trigger] of [["keyboard", "trigger"], ["row", "row-trigger"], ["account", "account-trigger"], ["checkbox", "checkbox-trigger"], ["description", "description-trigger"], ["long", "long-trigger"], ["search", "search-trigger"]]) await axeMenu(id, trigger);

await browser.close();
done("Dropdown menu");
