// Language switcher checks (npm run test:components -- --only language-switcher). Fixtures: /components/language-switcher/fixtures.
// Menu (APG menu button + menuitemradio, lang on every name, <html lang> set on change, short form
// below 640), inline (buttons with aria-pressed, links with hreflang and aria-current, rules, type,
// 28 targets), keyboard, dark, 390 overflow, console errors, axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/language-switcher/fixtures";
section("SOURCE");
await registryUsesPreset("language-switcher");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const cell = (page, k) => page.locator(`[data-case="${k}"]`);
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);

section("MENU (APG menu button, radio items, lang)");
{
  const { ctx, page } = await open(browser, FIX);
  const btn = cell(page, "menu").locator("button");
  const name = await btn.evaluate((el) => el.textContent.replace(/\s+/g, " ").trim());
  check(name.startsWith("Language: English"), 'the Button is named "Language: English"', [name]);
  const box = await btn.boundingBox();
  check(box.height === 40, "a 40 tall Button md", [box.height]);
  check((await btn.getAttribute("aria-haspopup")) === "menu" && (await btn.getAttribute("aria-expanded")) === "false", "aria-haspopup=menu, aria-expanded=false");
  const icons = await btn.locator("svg").evaluateAll((s) => s.map((x) => x.dataset.icon));
  check(icons[0] === "global" && icons.at(-1) === "chevron-down", "global icon first, chevron last", [icons.join()]);
  await btn.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const items = await page.locator('[role="menu"] [role="menuitemradio"]').evaluateAll((els) => els.map((e) => ({ text: e.textContent.trim(), lang: e.getAttribute("lang"), checked: e.getAttribute("aria-checked") })));
  check(items.length === 3, "three radio items", [items.length]);
  check(items.map((i) => i.text).join("|") === "Kinyarwanda|English|Français", "each language named in its own language, in order", [items.map((i) => i.text).join("|")]);
  check(items.map((i) => i.lang).join() === "rw,en,fr", "lang on every item");
  check(items[1].checked === "true" && items[0].checked === "false", "the chosen language is checked");
  const group = await page.locator('[role="menu"] [role="group"]').getAttribute("aria-labelledby");
  check(Boolean(group), "the radio group is named by the Language heading");
  const before = await page.evaluate(() => document.documentElement.lang);
  const first = await page.evaluate(() => document.activeElement?.textContent.trim());
  check(first === "Kinyarwanda", "Enter opens the menu on its first item", [first]);
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(80);
  }
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const after = await page.evaluate(() => ({ lang: document.documentElement.lang, focus: document.activeElement?.textContent.replace(/\s+/g, " ").trim(), menu: document.querySelectorAll('[role="menu"]').length }));
  check(after.lang === "fr" && before !== "fr", "choosing Français sets <html lang=fr>", [before, after.lang]);
  check(after.menu === 0 && after.focus.startsWith("Language: Français"), "the menu closes, focus is back on the Button which now says Français", [after.focus]);
  // Controlled with setDocumentLang={false}: onValueChange fires, <html lang> untouched.
  await page.evaluate(() => (document.documentElement.lang = "en"));
  await cell(page, "menu-controlled").locator("button").click();
  await page.waitForTimeout(200);
  await page.locator('[role="menuitemradio"]', { hasText: "English" }).click();
  await page.waitForTimeout(200);
  const ctl = await page.evaluate(() => ({ saved: document.querySelector('[data-case="menu-controlled"] output').textContent, lang: document.documentElement.lang }));
  check(ctl.saved === "en" && ctl.lang === "en", "controlled: onValueChange gets the code; setDocumentLang={false} leaves <html lang> alone", [JSON.stringify(ctl)]);
  // Outline trigger.
  const edges = await page.evaluate(() => ["menu", "menu-outline"].map((k) => getComputedStyle(document.querySelector(`[data-case="${k}"] button`)).borderTopWidth));
  check(edges[0] === edges[1] && (await cell(page, "menu-outline").locator("button").evaluate((el) => getComputedStyle(el).borderTopColor)) !== (await cell(page, "menu").locator("button").evaluate((el) => getComputedStyle(el).borderTopColor)), 'trigger="outline" draws the outline Button\'s edge; ghost has none', [edges.join()]);
  // Translated label.
  const tr = await cell(page, "translated").locator("button").evaluate((el) => el.textContent.replace(/\s+/g, " ").trim());
  check(tr.startsWith("Ururimi: Kinyarwanda"), "label names the Button in the product's language", [tr]);
  await ctx.close();
}

section("MENU AT 390 (short form)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const vis = await cell(page, "menu").locator("button").evaluate((el) => [...el.querySelectorAll("span[lang]")].map((s) => [s.textContent, getComputedStyle(s).display !== "none"]));
  check(JSON.stringify(vis) === JSON.stringify([["English", false], ["EN", true]]), "below 640 the Button shows EN; the name keeps the full language", [JSON.stringify(vis)]);
  const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!over, "no horizontal overflow at 390");
  await ctx.close();
}

section("INLINE (buttons, links, type, rules, targets)");
{
  const { ctx, page } = await open(browser, FIX);
  const nav = cell(page, "inline").locator('nav[data-rssb="language-switcher"]');
  check((await nav.getAttribute("aria-label")) === "Language", 'a nav landmark named "Language"');
  const opts = await nav.locator('[data-part="option"]').evaluateAll((els) =>
    els.map((e) => {
      const cs = getComputedStyle(e);
      const li = e.closest("li");
      const b = getComputedStyle(e, "::before");
      return { tag: e.tagName, text: e.textContent, lang: e.getAttribute("lang"), pressed: e.getAttribute("aria-pressed"), size: cs.fontSize, line: cs.lineHeight, weight: cs.fontWeight, color: cs.color, rule: getComputedStyle(li).borderInlineStartWidth, ruleColor: getComputedStyle(li).borderInlineStartColor, top: b.top, bottom: b.bottom };
    }),
  );
  check(opts.every((o) => o.tag === "BUTTON") && opts.map((o) => o.lang).join() === "rw,en,fr", "three buttons, each with lang");
  check(opts[0].pressed === "true" && opts[1].pressed === "false", "aria-pressed marks the current language");
  check(opts[0].weight === "700" && opts[1].weight === "500" && opts.every((o) => o.size === "14px" && o.line === "20px"), "caption-bold current, caption-medium others (14/20)", [JSON.stringify(opts.map((o) => o.weight))]);
  check(opts[0].color === (await tokenColour(page, "text-primary")) && opts[1].color === (await tokenColour(page, "text-secondary")), "current text-primary, others text-secondary");
  check(opts[0].rule === "0px" && opts[1].rule === "1px" && opts[1].ruleColor === (await tokenColour(page, "border-default")), "a 1px border-default rule before every language but the first", [opts.map((o) => o.rule).join()]);
  check(opts.every((o) => o.top === "-4px" && o.bottom === "-4px"), "targets reach 28 tall (4 above and below)");
  const gap = await nav.locator("li").evaluateAll((lis) => lis[1].getBoundingClientRect().left - lis[0].querySelector("[data-part]").getBoundingClientRect().right);
  check(gap === 16, "16 from a language to the next rule", [gap]);
  // Hover.
  await nav.locator('[data-part="option"]').nth(1).hover();
  await page.waitForTimeout(250);
  const hov = await nav.locator('[data-part="option"]').nth(1).evaluate((el) => ({ c: getComputedStyle(el).color, d: getComputedStyle(el).textDecorationLine }));
  check(hov.c === (await tokenColour(page, "text-primary")) && hov.d.includes("underline"), "hover: text-primary and an underline", [JSON.stringify(hov)]);
  // Keyboard + change.
  await nav.locator('[data-part="option"]').nth(2).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  const st = await page.evaluate(() => ({ pressed: [...document.querySelectorAll('[data-case="inline"] [data-part="option"]')].map((e) => e.getAttribute("aria-pressed")).join(), lang: document.documentElement.lang, outline: getComputedStyle(document.activeElement).outlineStyle }));
  check(st.pressed === "false,false,true" && st.lang === "fr", "Enter on Français selects it and sets <html lang>", [JSON.stringify(st)]);
  // Links.
  const links = await cell(page, "inline-links").locator("a").evaluateAll((els) => els.map((a) => [a.getAttribute("href"), a.getAttribute("hreflang"), a.getAttribute("aria-current")]));
  check(links.length === 3 && links[1][0] === "#en/pensions" && links[1][1] === "en" && links[1][2] === "true" && links[0][2] === null, 'getHref: links with hreflang; the current one aria-current="true"', [JSON.stringify(links)]);
  await ctx.close();
}

section("DARK");
{
  const { ctx, page } = await open(browser, FIX, { colorScheme: "dark" });
  const c = await cell(page, "inline").locator('[data-part="option"]').evaluateAll((els) => els.map((e) => getComputedStyle(e).color));
  check(c[0] === (await tokenColour(page, "text-primary")) && c[1] === (await tokenColour(page, "text-secondary")), "dark: the same tokens (text-primary, text-secondary)");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/language-switcher");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/language-switcher");

await browser.close();
done("Language switcher");
