// Breadcrumbs checks (npm run test:components -- --only breadcrumbs). Fixtures: /components/breadcrumbs/fixtures.
// WAI-ARIA APG Breadcrumb: nav landmark + ol, ancestors are links, current page aria-current text,
// separators hidden; folding into the more menu (APG menu button), compact back link below 640,
// type and colours, router links, attributes, page rail and twin, console errors, axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/breadcrumbs/fixtures";
const PAGE = "/components/breadcrumbs";
section("SOURCE");
await registryUsesPreset("breadcrumbs");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const nav = (page, kase) => page.locator(`[data-case="${kase}"] nav[data-rssb="breadcrumbs"]`);
const tokenColour = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);

section("STRUCTURE (APG Breadcrumb)");
{
  const { ctx, page } = await open(browser, FIX);
  const s = await nav(page, "three").evaluate((el) => {
    const ol = el.querySelector("ol");
    const lis = [...ol.children];
    return {
      label: el.getAttribute("aria-label"),
      liCount: lis.length,
      links: lis.map((li) => li.querySelector("a")?.getAttribute("href") ?? null),
      current: [...el.querySelectorAll("[aria-current]")].map((n) => ({ tag: n.tagName, v: n.getAttribute("aria-current"), text: n.textContent })),
      seps: [...ol.querySelectorAll("svg")].map((s) => ({ hidden: s.getAttribute("aria-hidden"), icon: s.dataset.icon, w: s.getBoundingClientRect().width })),
    };
  });
  check(s.label === "Three levels", "nav has its aria-label", [s.label]);
  check(s.liCount === 3, "an ol with one li per level", [s.liCount]);
  check(s.links[0] === "#claims" && s.links[1] === "#claims/CLM-2026-0142" && s.links[2] === null, "ancestors are links; the current page is not", [JSON.stringify(s.links)]);
  check(s.current.length === 1 && s.current[0].tag === "SPAN" && s.current[0].v === "page" && s.current[0].text === "Attachments", 'the last item is a span with aria-current="page"', [JSON.stringify(s.current)]);
  check(s.seps.length === 2 && s.seps.every((x) => x.hidden === "true" && x.icon === "chevron-right" && x.w === 16), "two chevron-right separators, 16, aria-hidden", [JSON.stringify(s.seps)]);

  // Type, colours, gaps.
  const m = await nav(page, "three").evaluate((el) => {
    const ol = el.querySelector("ol");
    const a = el.querySelector("a");
    const cur = el.querySelector("[aria-current]");
    const cs = (n) => getComputedStyle(n);
    const r = (n) => n.getBoundingClientRect();
    const before = getComputedStyle(a, "::before");
    return { font: cs(a).fontSize, line: cs(a).lineHeight, weight: cs(a).fontWeight, curWeight: cs(cur).fontWeight, curFont: cs(cur).fontSize, gap: cs(ol).columnGap, rowGap: cs(ol).rowGap, link: cs(a).color, cur: cs(cur).color, deco: cs(a).textDecorationColor, h: r(ol).height, targetTop: before.top, targetBottom: before.bottom };
  });
  check(m.font === "14px" && m.line === "20px" && m.weight === "400" && m.curFont === "14px" && m.curWeight === "500", "parents caption-regular 14/20, the current page caption-medium (one weight up)", [JSON.stringify(m)]);
  check(m.gap === "8px" && m.rowGap === "4px", "items 8 apart, wrapped lines 4 apart", [m.gap, m.rowGap]);
  check(m.link === (await tokenColour(page, "text-secondary")) && m.cur === (await tokenColour(page, "text-primary")), "ancestor text-secondary, current text-primary");
  check(m.deco === "rgba(0, 0, 0, 0)", "no visible underline at rest", [m.deco]);
  check(m.h === 20 && m.targetTop === "-4px" && m.targetBottom === "-4px", "the row is 20 tall; the link target reaches 28", [JSON.stringify(m)]);
  const a = nav(page, "three").locator("a").first();
  await a.hover();
  await page.waitForTimeout(300);
  const hov = await a.evaluate((el) => ({ c: getComputedStyle(el).color, d: getComputedStyle(el).textDecorationColor }));
  check(hov.c === (await tokenColour(page, "text-primary")) && hov.d !== "rgba(0, 0, 0, 0)", "hover: text-primary with an underline", [JSON.stringify(hov)]);
  await page.mouse.move(0, 0);
  await page.locator('[data-case="two"] a').first().focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300);
  const foc = await page.evaluate(() => ({ c: getComputedStyle(document.activeElement).color, d: getComputedStyle(document.activeElement).textDecorationColor }));
  check(foc.c === (await tokenColour(page, "text-primary")) && foc.d !== "rgba(0, 0, 0, 0)", "keyboard focus: text-primary with an underline", [JSON.stringify(foc)]);
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="two"] a').first().focus();
  const f = await page.evaluate(() => ({ text: document.activeElement.textContent, outline: getComputedStyle(document.activeElement).outlineStyle }));
  await page.keyboard.press("Tab");
  const next = await page.evaluate(() => document.activeElement.textContent);
  check(f.text === "Contributions", "the ancestor link takes focus");
  check(next !== "November declaration", "Tab skips the current page (not focusable)", [next]);
  await ctx.close();
}

section("COLLAPSED (more than maxItems)");
{
  const { ctx, page } = await open(browser, FIX);
  const texts = await nav(page, "collapsed").locator("ol > li").evaluateAll((lis) => lis.map((li) => li.textContent.trim()));
  check(JSON.stringify(texts) === JSON.stringify(["Employers", "", "October declaration", "Corrections"]), "first, more, parent, current", [JSON.stringify(texts)]);
  const more = nav(page, "collapsed").getByRole("button", { name: "Show 3 more levels" });
  check((await more.count()) === 1, 'the more Button is named "Show 3 more levels"');
  const box = await more.boundingBox();
  const olH = await nav(page, "collapsed").locator("ol").evaluate((el) => el.getBoundingClientRect().height);
  check(box.height === 36 && olH === 28, "more is a 36 ghost sm Button; the row grows only to 28 (the link target height)", [box.height, olH]);
  check((await more.getAttribute("aria-haspopup")) === "menu" && (await more.getAttribute("aria-expanded")) === "false", "menu button: aria-haspopup, aria-expanded");
  await more.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  const items = await page.locator('[role="menu"] [role="menuitem"]').evaluateAll((els) => els.map((e) => [e.tagName, e.textContent, e.getAttribute("href")]));
  check(items.length === 3 && items.every(([t]) => t === "A"), "the menu lists the 3 hidden levels as links, in order", [JSON.stringify(items)]);
  check(items[0]?.[1] === "EMP-104233" && items[2]?.[1] === "2026", "hidden levels in order");
  const active = await page.evaluate(() => document.activeElement.textContent);
  check(active === "EMP-104233", "Enter opens on the first item", [active]);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.evaluate(() => document.activeElement.getAttribute("aria-label"))) === "Show 3 more levels", "Escape closes and returns focus to more");
  const five = await nav(page, "max-five").locator("ol > li").count();
  check(five === 6, "maxItems=5 shows 6 slots (first, more, the last 4)", [five]);
  const four = await nav(page, "four").locator("button").count();
  check(four === 0, "4 levels at maxItems 4: no folding");
  await ctx.close();
}

section("SECTION ICON, SIBLINGS, LONG NAME");
{
  const { ctx, page } = await open(browser, FIX);
  const icon = await nav(page, "siblings").locator("a").first().evaluate((a) => { const s = a.querySelector("svg"); return { icon: s?.dataset.icon, w: s ? Math.round(s.getBoundingClientRect().width) : 0, hidden: s?.closest("[aria-hidden]") !== null }; });
  check(icon.icon === "document-text" && icon.w === 20 && icon.hidden, "the first item carries its section's 20 icon, decorative", [JSON.stringify(icon)]);
  const sib = nav(page, "siblings").getByRole("button", { name: "Pages beside Pension applications" });
  check((await sib.count()) === 1 && (await sib.getAttribute("aria-haspopup")) === "menu", "siblings: a named menu button after the item");
  await sib.click();
  await page.waitForTimeout(200);
  const items = await page.locator('[role="menu"] [role="menuitem"]').evaluateAll((els) => els.map((e) => [e.tagName, e.textContent, e.getAttribute("href"), e.getAttribute("aria-current")]));
  check(items.length === 2 && items[0][0] === "A" && items[0][3] === "page" && items[0][1].includes("Current") && items[1][2] === "#hazards", "the menu lists the pages beside it as links, the current one marked", [JSON.stringify(items)]);
  await page.keyboard.press("Escape");
  const t = await nav(page, "truncate").evaluate((el) => { const cur = el.querySelector("[aria-current]"); const lab = cur.querySelector('[data-part="label"]'); return { cut: lab.scrollWidth > lab.clientWidth || lab.scrollHeight > lab.clientHeight, h: Math.round(cur.getBoundingClientRect().height), title: cur.title, text: cur.textContent }; });
  check(t.cut && t.h === 20 && t.title === t.text && t.text.endsWith("Company Ltd"), "a long current name is cut on one line, its whole name in the text and the tooltip", [JSON.stringify(t)]);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX, { width: 1440 });
  const p = await nav(page, "parents").evaluate((el) => ({ links: [...el.querySelectorAll('[data-part="trail"] > li a')].map((a) => a.textContent.trim()), current: el.querySelectorAll("[aria-current]").length, back: el.querySelector('[data-part="back"] a')?.getAttribute("href") }));
  check(p.links.join() === "Applications,Possible duplicates" && p.current === 0 && p.back === "#duplicates", "parentsOnly: the trail ends at the parent, every item a link, no current page; the short form links to the last item", [JSON.stringify(p)]);
  const f = await nav(page, "fit").evaluate((el) => ({ lis: el.querySelectorAll('[data-part="trail"] > li').length, more: el.querySelectorAll('[data-part="trail"] button').length, w: Math.round(el.querySelector('[data-part="trail"] > li:last-child').getBoundingClientRect().width) }));
  check(f.more === 1 && f.w >= 160, "a long trail folds its middle and never leaves the last item under 160 (on a wrapping public trail it takes a line of its own; in the Top bar's one-line strip the screens test checks the fold)", [JSON.stringify(f)]);
  await ctx.close();
}
for (const width of [1440, 768]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const v = await nav(page, "lg").evaluate((el) => ({ trail: getComputedStyle(el.querySelector('[data-part="trail"]')).display !== "none", back: getComputedStyle(el.querySelector('[data-part="back"]')).display !== "none", text: el.querySelector('[data-part="back"] a').textContent, href: el.querySelector('[data-part="back"] a').getAttribute("href") }));
  check(width === 1440 ? v.trail && !v.back : !v.trail && v.back && v.text === "Possible duplicates" && v.href === "#duplicates", `collapseBelow="lg" at ${width}: ${width === 1440 ? "the trail" : "one back link to the parent"}`, [JSON.stringify(v)]);
  await ctx.close();
}

section("LAYOUT (auto: full from 640, back link below; compact; long labels at 390)");
for (const width of [1440, 390]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const vis = await nav(page, "auto").evaluate((el) => ({
    trail: getComputedStyle(el.querySelector('[data-part="trail"]')).display !== "none",
    back: getComputedStyle(el.querySelector('[data-part="back"]')).display !== "none",
  }));
  check(width === 1440 ? vis.trail && !vis.back : !vis.trail && vis.back, `auto at ${width}: ${width === 1440 ? "full trail" : "back link"}`, [JSON.stringify(vis)]);
  const back = await nav(page, "compact").locator("a").evaluate((el) => ({ href: el.getAttribute("href"), text: el.textContent, icon: el.querySelector("svg")?.dataset.icon, first: el.firstElementChild?.tagName }));
  check(back.href === "#claims/CLM-2026-0142" && back.text === "CLM-2026-0142" && back.icon === "arrow-left" && back.first === "svg", "compact: arrow-left + the parent's title, linking to it", [JSON.stringify(back)]);
  const over = await page.locator('[data-case="long"]').evaluate((el) => el.scrollWidth > el.clientWidth + 1 || document.documentElement.scrollWidth > window.innerWidth);
  check(!over, `long French labels wrap without overflow at ${width}`);
  await ctx.close();
}

section("ROUTER LINKS AND ATTRIBUTES");
{
  const { ctx, page } = await open(browser, FIX);
  const hrefs = await nav(page, "router").locator("a").evaluateAll((as) => as.map((a) => [a.getAttribute("href"), a.dataset.rssb]));
  check(hrefs.length === 2 && hrefs[0][0] === "#members" && hrefs[0][1] === "breadcrumb-item", "asChild renders the router link with the item's styles", [JSON.stringify(hrefs)]);
  const at = await page.locator('[data-case="attrs"] nav').evaluate((el) => ({ id: el.id, mb: getComputedStyle(el).marginBottom, title: el.querySelector("a").title }));
  check(at.id === "claim-trail" && at.mb === "8px" && at.title === "All claims", "id, className and item attributes pass through", [JSON.stringify(at)]);
  await ctx.close();
}

section("PAGE (every example in the rail and the markdown twin)");
{
  const { ctx, page } = await open(browser, PAGE);
  const ids = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.id));
  const rail = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href").slice(1)));
  const missing = ids.filter((id) => !rail.includes(id));
  check(ids.length >= 15 && missing.length === 0, `${ids.length} examples, all in the On this page rail`, missing);
  const md = await (await fetch(`${base}${PAGE}.md`)).text();
  const titles = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.textContent.trim()));
  const notInTwin = titles.filter((t) => !md.includes(t));
  check(notInTwin.length === 0, "every example title is in the markdown twin", notInTwin);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIX);

await browser.close();
done("Breadcrumbs");
