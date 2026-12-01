// Page header checks, run by npm run test:components (or: npm run test:components -- --only page-header).
// Fixtures: /components/page-header/fixtures, one [data-case] per slot combination. Covers: one h1 per
// page (the first case) and titleAs, title type (feature-bold), hideTitle and colour, description and meta type,
// the back link (a real link, arrow decorative, named by its words), breadcrumbs above the title,
// the divider off by default and on on request, the record header (decorative avatar 16 before the
// text, badge on the title line, meta separators hidden from screen readers), actions 12 apart and
// at the Button height (40) at the end of the row from md, under the text below md, long French text
// at 390 with no overflow, console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/page-header/fixtures";
section("SOURCE");
await registryUsesPreset("page-header");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const kase = (page, k) => page.locator(`[data-case="${k}"] [data-rssb="page-header"]`);
const tokenVar = (page, name) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(`--rssb-${n}`).trim(), name);
const colourOf = (page, token) =>
  page.evaluate((t) => {
    const el = document.createElement("span");
    el.style.color = `var(--rssb-${t})`;
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  }, token);

section("STRUCTURE AND TYPE (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const h1 = await page.locator("main h1").count();
  check(h1 === 1, `the page has one h1 (the first case's title): ${h1}`);
  check((await kase(page, "full").locator('[data-part="title"]').evaluate((e) => e.tagName)) === "H2", "titleAs=\"h2\" renders an h2");

  const title = await kase(page, "title").locator('[data-part="title"]').evaluate((e) => {
    const s = getComputedStyle(e);
    return { size: s.fontSize, line: s.lineHeight, weight: s.fontWeight, color: s.color };
  });
  const size = await tokenVar(page, "type-feature-bold-size");
  check(title.size === size && title.weight === "700", `title is feature-bold (${title.size}/${title.line}, ${title.weight})`, [`expected ${size}`]);
  const hidden = await kase(page, "hide-title").evaluate((root) => {
    const h = root.querySelector('[data-part="title"]');
    return { tag: h.tagName, pos: getComputedStyle(root).position, w: Math.round(root.getBoundingClientRect().width), text: h.textContent };
  });
  check(hidden.tag === "H2" && hidden.pos === "absolute" && hidden.w <= 1 && hidden.text === "Pension applications", `hideTitle: the title stays a heading, visually hidden, out of the flow (${hidden.pos} ${hidden.w})`);
  check(title.color === (await colourOf(page, "text-primary")), "title is text-primary");

  const full = kase(page, "full");
  const desc = await full.locator('[data-part="description"]').evaluate((e) => ({ color: getComputedStyle(e).color, size: getComputedStyle(e).fontSize }));
  check(desc.color === (await colourOf(page, "text-secondary")) && desc.size === "16px", "description is content-regular text-secondary");

  // Back link: a real link above the title, named by its words, arrow hidden.
  const back = full.locator('[data-part="nav"] a');
  check((await back.count()) === 1 && (await back.getAttribute("href")) === "#applications", "backHref draws one link to the parent page");
  check((await back.evaluate((a) => a.textContent.trim())) === "Applications", "the back link is named by backLabel");
  check((await back.locator("svg").getAttribute("aria-hidden")) === "true", "the back arrow is decorative");
  const gap = await full.evaluate((root) => {
    const nav = root.querySelector('[data-part="nav"]').getBoundingClientRect();
    const row = root.querySelector('[data-part="row"]').getBoundingClientRect();
    return Math.round(row.top - nav.bottom);
  });
  check(gap === 16, `the nav sits 16 above the title row (${gap})`);

  // Breadcrumbs slot.
  check((await kase(page, "breadcrumbs").locator('[data-part="nav"] nav[aria-label]').count()) === 1, "breadcrumbs render in the nav slot");

  // Divider.
  const border = async (k) => kase(page, k).locator('[data-part="row"]').evaluate((r) => ({ w: getComputedStyle(r).borderBottomWidth, c: getComputedStyle(r).borderBottomColor, pb: getComputedStyle(r).paddingBottom }));
  const off = await border("title");
  const on = await border("divider");
  check(on.w === "1px" && on.pb === "16px", `divider: 1px, 16 under the row (${on.w}, ${on.pb})`);
  const def = await page.evaluate(() => {
    const el = document.createElement("span");
    el.style.color = "var(--rssb-border-default)";
    document.body.append(el);
    const c = getComputedStyle(el).color;
    el.remove();
    return c;
  });
  check(on.c === def, "the divider is border-default");
  check(off.w === "0px" && off.pb === "0px", "no divider by default: no line, no padding under the row");

  // Actions: 12 apart, Button md height, at the end of the row.
  const acts = await full.evaluate((root) => {
    const buttons = [...root.querySelectorAll('[data-part="actions"] [data-rssb="button"]')].map((b) => b.getBoundingClientRect());
    const row = root.querySelector('[data-part="row"]').getBoundingClientRect();
    return { gap: Math.round(buttons[1].left - buttons[0].right), h: buttons.map((b) => Math.round(b.height)), end: Math.round(row.right - buttons[1].right), top: Math.round(buttons[0].top - row.top) };
  });
  check(acts.gap === 12, `actions are 12 apart (${acts.gap})`);
  check(acts.h.every((h) => h === 40), `actions keep the md Button height 40 (${acts.h})`);
  check(acts.end === 0 && acts.top === 0, `actions sit at the end of the title row, at its top (end ${acts.end}, top ${acts.top})`);

  // Record header.
  const rec = kase(page, "record");
  const r = await rec.evaluate((root) => {
    const av = root.querySelector('[data-part="avatar"] [data-rssb="avatar"]') ?? root.querySelector('[data-part="avatar"] > *');
    const title = root.querySelector('[data-part="title"]').getBoundingClientRect();
    const badge = root.querySelector('[data-part="badge"]').getBoundingClientRect();
    const a = av.getBoundingClientRect();
    const seps = [...root.querySelectorAll('[data-part="meta"] [aria-hidden="true"]')].map((s) => s.textContent);
    return { size: Math.round(a.width), hidden: av.getAttribute("aria-hidden"), gap: Math.round(title.left - a.right), sameLine: Math.abs(badge.top + badge.height / 2 - (title.top + title.height / 2)) < 4, badgeGap: Math.round(badge.left - title.right), seps, items: root.querySelectorAll('[data-part="meta-item"]').length };
  });
  check(r.size === 64, `record avatar is xl, 64 (${r.size})`);
  check(r.hidden === "true", "record avatar is decorative (the title says the name)");
  check(r.gap === 16, `avatar sits 16 before the text (${r.gap})`);
  check(r.sameLine && r.badgeGap === 12, `badge sits on the title's line, 12 after it (${r.badgeGap})`);
  check(r.items === 2 && r.seps.join("") === "·", `meta items separated by a hidden middle dot (${r.items} items, ${JSON.stringify(r.seps)})`);

  // Record header with an icon (a claim, an application, a case).
  const ri = await kase(page, "record-icon").evaluate((root) => {
    const holder = root.querySelector('[data-part="icon"]');
    const h = holder.getBoundingClientRect();
    const title = root.querySelector('[data-part="title"]').getBoundingClientRect();
    return { size: [Math.round(h.width), Math.round(h.height)], hidden: holder.getAttribute("aria-hidden"), svg: Math.round(holder.querySelector("svg").getBoundingClientRect().width), bg: getComputedStyle(holder).backgroundColor, radius: getComputedStyle(holder).borderTopLeftRadius, gap: Math.round(title.left - h.right), record: root.closest('[data-rssb="page-header"]').hasAttribute("data-record"), dot: root.querySelector('[data-rssb="badge"] [data-part="dot"]') !== null, icon: root.querySelector('[data-rssb="badge"] svg') !== null };
  });
  const primarySubtle = await page.evaluate(() => { const e = document.createElement("span"); e.style.backgroundColor = "var(--rssb-bg-primary-subtle)"; document.body.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c; });
  check(ri.size.join() === "64,64" && ri.svg === 24 && ri.hidden === "true", `record icon: a 64 holder with a 24 icon, decorative (${ri.size}, ${ri.svg})`);
  check(ri.bg === primarySubtle && ri.radius !== "0px", "record icon holder: round, bg-primary-subtle");
  check(ri.gap === 16 && ri.record, `record icon sits 16 before the text and marks a record header (${ri.gap})`);
  check(ri.icon && !ri.dot, "the status badge on a record header carries its icon, not the dot (dot in lists, icon on record pages)");
  await ctx.close();
}

section("STACKED BELOW md, LONG TEXT (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const full = await kase(page, "full").evaluate((root) => {
    const text = root.querySelector('[data-part="heading"]').getBoundingClientRect();
    const actions = root.querySelector('[data-part="actions"]').getBoundingClientRect();
    return Math.round(actions.top - text.bottom);
  });
  check(full === 16, `below md the actions sit 16 under the text (${full})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const long = await kase(page, "long").evaluate((root) => {
    const r = root.getBoundingClientRect();
    const out = [...root.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > r.right + 1).length;
    return { out, lines: Math.round(root.querySelector('[data-part="title"]').getBoundingClientRect().height / 32) };
  });
  check(long.out === 0, `long French header stays inside its width (${long.out} elements past the edge)`);
  check(long.lines > 1, `the long title wraps (${long.lines} lines), never truncated`);
  await ctx.close();
}

section("BACK LINK KINDS (backAs, onBack)");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.locator('[data-case="back-router"] [data-part="back"]').evaluate((el) => ({ tag: el.tagName, href: el.getAttribute("href"), text: el.textContent, icon: el.querySelector("svg")?.dataset.icon, rssb: el.dataset.rssb, size: getComputedStyle(el).fontSize, weight: getComputedStyle(el).fontWeight }));
  check(r.tag === "A" && r.href === "#claims" && r.text === "Claims" && r.icon === "arrow-left" && r.rssb === "link", "backAs: the router link is the back link, with the Link's look and arrow", [JSON.stringify(r)]);
  check(r.size === "14px" && r.weight === "700", "standalone sm (caption-bold)");
  const b = page.locator('[data-case="back-button"] [data-part="back"]');
  const bi = await b.evaluate((el) => ({ tag: el.tagName, type: el.getAttribute("type"), text: el.textContent, icon: el.querySelector("svg")?.dataset.icon, colour: getComputedStyle(el).color, deco: getComputedStyle(el).textDecorationLine, bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopWidth }));
  check(bi.tag === "BUTTON" && bi.type === "button" && bi.text === "Your bank" && bi.icon === "arrow-left", "onBack alone: a button named by the step it returns to, with arrow-left", [JSON.stringify(bi)]);
  check(bi.deco.includes("underline") && bi.bg === "rgba(0, 0, 0, 0)" && bi.border === "0px", "drawn as the back link: underlined, no fill, no edge", [JSON.stringify(bi)]);
  await b.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await page.waitForTimeout(100);
  check((await page.locator('[data-case="back-button"] output').textContent()) === "2", "Enter and Space call onBack");
  await ctx.close();
}

section("INTRO OF A LANDING PAGE");
for (const width of [1440, 390]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const r = await kase(page, "intro").evaluate((h) => {
    const box = (sel) => h.querySelector(sel)?.getBoundingClientRect();
    const ill = h.querySelector('[data-part="illustration"]');
    const t = box('[data-part="title"]');
    const d = box('[data-part="description"]');
    const a = box('[data-part="actions"]');
    const i = ill.getBoundingClientRect();
    const cs = getComputedStyle(h);
    return {
      shown: getComputedStyle(ill).display !== "none",
      hidden: ill.getAttribute("aria-hidden"),
      w: Math.round(i.width),
      h: Math.round(i.height),
      gap: Math.round(i.left - Math.max(t.right, d.right, a.right)),
      centred: Math.abs((i.top + i.bottom) / 2 - (t.top + a.bottom) / 2) <= 1,
      endAligned: Math.abs(i.right - h.getBoundingClientRect().right) <= 1,
      actionGap: Math.round(a.top - d.bottom),
      under: a.left === t.left,
      bg: cs.backgroundColor,
      title: getComputedStyle(h.querySelector('[data-part="title"]')).fontSize,
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  if (width === 1440) {
    check(r.shown && r.hidden === "true" && r.w === 160 && r.h === 120, `1440: the illustration at the end, 160 x 120, decorative (${r.w} x ${r.h})`);
    check(r.gap >= 24 && r.centred && r.endAligned, `1440: at the row's end, at least 24 from the text, centred on it (${r.gap})`);
  } else {
    check(!r.shown, "390: the illustration is left out");
  }
  check(r.actionGap === 16 && r.under, `${width}: the action 16 under the sentence, on the text's start line (${r.actionGap})`);
  check(r.bg === "rgba(0, 0, 0, 0)" && r.title === "24px", `${width}: not tinted (no fill of its own), the title feature-bold`);
  check(r.over <= 0, `${width}: no sideways scroll`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/task-list-hub/employer");
  const r = await page.evaluate(() => {
    const h = document.querySelector('[data-rssb="page-header"][data-intro]');
    return { intro: Boolean(h), h1: h?.querySelector("h1")?.textContent, ill: h ? getComputedStyle(h.querySelector('[data-part="illustration"]')).display !== "none" : false };
  });
  check(r.intro && r.h1 === "Register your company" && r.ill, `real page /screens/task-list-hub/employer: the hub opens with the intro, its title the h1 (${r.h1})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/page-header");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/page-header");
await axe(browser, FIX);

await browser.close();
done("Page header");
