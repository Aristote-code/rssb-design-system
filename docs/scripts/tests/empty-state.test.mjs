// Empty state checks, run by npm run test:components (or: npm run test:components -- --only empty-state).
//
// 0. Source: empty-state.tsx styles itself with RSSB preset classes only.
// 1. Anatomy per variant and theme: the round holder (64 md, 48 sm) in bg-primary-subtle with a bulk
//    icon-brand icon (empty), search-normal linear (no-results), status-error linear in text-error on
//    bg-error-subtle (error); the icon 24, aria-hidden; the title a heading in feature-bold (md) or
//    content-bold (sm), text-primary; the description content-regular / caption-regular,
//    text-secondary; text within measure-narrow (400).
// 2. Spacing: md padding 64 (32 at 390), sm 32 above and below and 0 at the sides; icon to text 16;
//    title to description 8 / 4; text to actions 32 / 24; actions 8 apart.
// 3. Alignment: center centres every part; start puts the holder, the text and the actions on the
//    start edge.
// 4. Actions: DOM order secondary then primary, side by side at 1440 (Button md 40), stacked full
//    width at 390 with the primary last; Tab moves link then Try again, each with the focus ring;
//    the empty state itself is never a tab stop and has no live role.
// 5. Slots: titleAs h3 / h4; media shows from the sm breakpoint at md (holder hidden) and gives way
//    to the holder at 390; at sm media is not drawn; id, className and aria-* pass through.
// 6. Long French text at 390: wraps, nothing overflows.
// 7. Page behaviour: the member search shows no-results, Clear search empties the box and keeps
//    focus there; Try again shows loading, then the list and focus on the region's heading.
// 8. No console errors on the page and fixtures; axe (AXE_PATH) on the page.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/empty-state";
const FIXTURES = "/components/empty-state/fixtures";

section("SOURCE");
await registryUsesPreset("empty-state");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/* Computed colour of a token, for comparing with an element's computed style. */
const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [token, prop],
  );

/* Geometry and styles of one fixture empty state. */
const measure = (page, id) =>
  page.evaluate((id) => {
    const root = document.getElementById(id);
    const cs = getComputedStyle(root);
    const holder = root.querySelector('[data-slot="icon"]');
    const media = root.querySelector('[data-slot="media"]');
    const svg = holder.querySelector("svg");
    const heading = root.querySelector("h2, h3, h4");
    const desc = heading.nextElementSibling;
    const actions = root.querySelector('[data-slot="actions"]');
    const buttons = actions ? [...actions.children] : [];
    const r = (el) => el.getBoundingClientRect();
    const rootBox = r(root);
    const contentLeft = rootBox.left + parseFloat(cs.paddingLeft);
    const contentRight = rootBox.right - parseFloat(cs.paddingRight);
    const hb = r(holder);
    const tb = r(heading);
    const db = desc ? r(desc) : null;
    const ab = actions ? r(actions) : null;
    return {
      rssb: root.dataset.rssb,
      role: root.getAttribute("role"),
      tabIndex: root.getAttribute("tabindex"),
      padTop: parseFloat(cs.paddingTop),
      padLeft: parseFloat(cs.paddingLeft),
      holderShown: holder.checkVisibility(),
      holder: { w: hb.width, h: hb.height, radius: getComputedStyle(holder).borderTopLeftRadius, bg: getComputedStyle(holder).backgroundColor, colour: getComputedStyle(holder).color, hidden: holder.getAttribute("aria-hidden") },
      mediaShown: media ? media.checkVisibility() : null,
      icon: { name: svg.dataset.icon, bulk: svg.dataset.variant === "bulk", w: svg.getBoundingClientRect().width },
      heading: { tag: heading.tagName, size: getComputedStyle(heading).fontSize, weight: getComputedStyle(heading).fontWeight, colour: getComputedStyle(heading).color, align: getComputedStyle(heading).textAlign },
      desc: desc ? { size: getComputedStyle(desc).fontSize, colour: getComputedStyle(desc).color, w: db.width } : null,
      textBlockW: heading.parentElement.getBoundingClientRect().width,
      gaps: {
        iconToTitle: Math.round(tb.top - hb.bottom),
        titleToDesc: db ? Math.round(db.top - tb.bottom) : null,
        textToActions: ab ? Math.round(ab.top - (db ?? tb).bottom) : null,
        betweenActions: buttons.length > 1 ? Math.round(r(buttons[1]).left - r(buttons[0]).right) : null,
        stackedGap: buttons.length > 1 ? Math.round(r(buttons[1]).top - r(buttons[0]).bottom) : null,
      },
      centres: {
        root: Math.round((contentLeft + contentRight) / 2),
        holder: Math.round(hb.left + hb.width / 2),
        title: Math.round(tb.left + tb.width / 2),
        actions: ab ? Math.round(ab.left + ab.width / 2) : null,
      },
      starts: { content: Math.round(contentLeft), holder: Math.round(hb.left), title: Math.round(tb.left), firstButton: buttons[0] ? Math.round(r(buttons[0]).left) : null },
      buttons: buttons.map((b) => ({ text: b.textContent.trim(), tag: b.tagName, h: Math.round(r(b).height), top: Math.round(r(b).top), w: Math.round(r(b).width) })),
      actionsW: ab ? Math.round(ab.width) : null,
      contentW: Math.round(contentRight - contentLeft),
    };
  }, id);

for (const colorScheme of ["light", "dark"]) {
  section(`ANATOMY (${colorScheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme });
  const [primarySubtle, errorSubtle, brand, textError, textPrimary, textSecondary] = await Promise.all([
    tokenColour(page, "bg-primary-subtle", "backgroundColor"),
    tokenColour(page, "bg-error-subtle", "backgroundColor"),
    tokenColour(page, "icon-brand"),
    tokenColour(page, "text-error"),
    tokenColour(page, "text-primary"),
    tokenColour(page, "text-secondary"),
  ]);

  const e = await measure(page, "fx-empty-md-center");
  check(e.rssb === "empty-state" && e.role === null && e.tabIndex === null, "data-rssb empty-state; no role, not a tab stop");
  check(e.holder.w === 64 && e.holder.h === 64 && parseFloat(e.holder.radius) >= 32, `md holder: 64 circle (${e.holder.w}x${e.holder.h}, radius ${e.holder.radius})`);
  check(e.holder.bg === primarySubtle && e.holder.colour === brand, `empty: bg-primary-subtle holder, icon-brand icon (${e.holder.bg} / ${e.holder.colour})`);
  check(e.icon.name === "folder-open" && e.icon.bulk && e.icon.w === 24 && e.holder.hidden === "true", `empty: folder-open, bulk, 24, aria-hidden (${e.icon.name} bulk=${e.icon.bulk} ${e.icon.w})`);
  check(e.heading.tag === "H2" && e.heading.size === "24px" && e.heading.weight === "700" && e.heading.colour === textPrimary, `md title: h2, feature-bold 24/700, text-primary (${e.heading.tag} ${e.heading.size} ${e.heading.weight})`);
  check(e.desc.size === "16px" && e.desc.colour === textSecondary, `md description: content-regular 16, text-secondary (${e.desc.size})`);
  check(e.textBlockW <= 400, `text within measure-narrow 400 (${e.textBlockW})`);

  const n = await measure(page, "fx-no-results-md-center");
  check(n.holder.bg === primarySubtle && n.icon.name === "search-normal" && !n.icon.bulk, `no-results: search-normal, linear, on bg-primary-subtle (${n.icon.name} bulk=${n.icon.bulk})`);

  const x = await measure(page, "fx-error-md-center");
  check(x.holder.bg === errorSubtle && x.holder.colour === textError, `error: bg-error-subtle holder, text-error icon (${x.holder.bg} / ${x.holder.colour})`);
  check(x.icon.name === "status-error" && !x.icon.bulk, `error: status-error octagon, linear (${x.icon.name} bulk=${x.icon.bulk})`);

  const s = await measure(page, "fx-empty-sm-center");
  check(s.holder.w === 48 && s.holder.h === 48, `sm holder: 48 (${s.holder.w}x${s.holder.h})`);
  check(s.heading.size === "16px" && s.heading.weight === "700" && s.desc.size === "14px", `sm type: content-bold 16/700 over caption-regular 14 (${s.heading.size}/${s.heading.weight}, ${s.desc.size})`);
  await ctx.close();
}

{
  section("SPACING AND ALIGNMENT (1440)");
  const { ctx, page } = await open(browser, FIXTURES);
  const md = await measure(page, "fx-empty-md-center");
  check(md.padTop === 64 && md.padLeft === 64, `md padding 64 (${md.padTop}/${md.padLeft})`);
  check(md.gaps.iconToTitle === 16 && md.gaps.titleToDesc === 8 && md.gaps.textToActions === 32 && md.gaps.betweenActions === 8, `md gaps: icon 16, title 8, actions 32, between actions 8 (${JSON.stringify(md.gaps)})`);
  const c = md.centres;
  check([c.holder, c.title, c.actions].every((v) => Math.abs(v - c.root) <= 1), `center: holder, title and actions centred (${JSON.stringify(c)})`);
  check(md.heading.align === "center", "center: text centred");
  check(md.buttons.length === 2 && md.buttons.every((b) => b.h === 40) && md.buttons[0].top === md.buttons[1].top, `md actions side by side, Button md 40 (${md.buttons.map((b) => b.h).join(", ")})`);
  check(md.buttons[0].text === "Read about benefits" && md.buttons[1].text === "Start a claim", "DOM order: secondary, then primary");

  const sm = await measure(page, "fx-empty-sm-center");
  check(sm.padTop === 32 && sm.padLeft === 0, `sm padding 32 above and below, 0 at the sides (${sm.padTop}/${sm.padLeft})`);
  check(sm.gaps.iconToTitle === 16 && sm.gaps.titleToDesc === 4 && sm.gaps.textToActions === 24 && sm.gaps.betweenActions === 8, `sm gaps: icon 16, title 4, actions 24, between actions 8 (${JSON.stringify(sm.gaps)})`);

  const st = await measure(page, "fx-empty-sm-start");
  const a = st.starts;
  check([a.holder, a.title, a.firstButton].every((v) => Math.abs(v - a.content) <= 1), `start: holder, title and first action on the start edge (${JSON.stringify(a)})`);
  check(st.heading.align === "start" || st.heading.align === "left", `start: text aligned to the start (${st.heading.align})`);
  const mdStart = await measure(page, "fx-error-md-start");
  check(Math.abs(mdStart.starts.holder - mdStart.starts.content) <= 1, "start at md: the holder on the start edge too");
  await ctx.close();
}

{
  section("PHONE (390)");
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const md = await measure(page, "fx-error-md-center");
  check(md.padTop === 32 && md.padLeft === 32, `md padding 32 below the sm breakpoint (${md.padTop}/${md.padLeft})`);
  const b = md.buttons;
  check(b.length === 2 && b[1].top > b[0].top && md.gaps.stackedGap === 8, `actions stacked, 8 apart (${b.map((x) => x.top).join(", ")})`);
  check(b.every((x) => Math.abs(x.w - md.contentW) <= 1), `actions full width (${b.map((x) => x.w).join(", ")} of ${md.contentW})`);
  check(b[0].text === "Contact RSSB support" && b[1].text === "Try again", "primary last (at the bottom), the link above it");
  check(b.every((x) => x.h >= 40), `tap targets at least 40 tall (${b.map((x) => x.h).join(", ")})`);

  const long = await page.evaluate(() => {
    const el = document.getElementById("fx-long");
    const h = el.querySelector("h2");
    return {
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      within: [...el.querySelectorAll("*")].every((n) => n.getBoundingClientRect().right <= el.getBoundingClientRect().right + 0.5),
      lines: Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)),
    };
  });
  check(!long.overflow && long.within, "long French text: nothing overflows the page or the empty state at 390");
  check(long.lines > 1, `long title wraps (${long.lines} lines)`);

  const media = await page.evaluate(() => {
    const el = document.getElementById("fx-media-md");
    return { media: el.querySelector('[data-slot="media"]').checkVisibility(), holder: el.querySelector('[data-slot="icon"]').checkVisibility() };
  });
  check(!media.media && media.holder, "media hidden below the sm breakpoint; the icon holder shows instead");
  await ctx.close();
}

{
  section("SLOTS AND ATTRIBUTES");
  const { ctx, page } = await open(browser, FIXTURES);
  const r = await page.evaluate(() => {
    const md = document.getElementById("fx-media-md");
    const sm = document.getElementById("fx-media-sm");
    const attrs = document.getElementById("fx-attrs");
    return {
      h3: document.getElementById("fx-h3").querySelector("h3")?.textContent,
      h4: document.getElementById("fx-h4").querySelector("h4")?.textContent,
      mediaShown: md.querySelector('[data-slot="media"]').checkVisibility(),
      mediaHidden: md.querySelector('[data-slot="media"]').getAttribute("aria-hidden"),
      holderShown: md.querySelector('[data-slot="icon"]').checkVisibility(),
      smMedia: sm.querySelector('[data-slot="media"]'),
      smHolder: sm.querySelector('[data-slot="icon"]').checkVisibility(),
      titleOnly: { desc: document.getElementById("fx-title-only").querySelector("p"), actions: document.getElementById("fx-title-only").querySelector('[data-slot="actions"]') },
      icon: document.getElementById("fx-icon").querySelector("svg").dataset.icon,
      attrs: { testid: attrs.dataset.testid, described: attrs.getAttribute("aria-describedby"), margin: getComputedStyle(attrs).marginTop },
    };
  });
  check(r.h3 === "Heading three" && r.h4 === "Heading four", "titleAs h3 and h4 set the heading element");
  check(r.mediaShown && !r.holderShown && r.mediaHidden === "true", "md media shows from the sm breakpoint in place of the holder, aria-hidden");
  check(r.smMedia === null && r.smHolder, "sm: media is not drawn; the holder shows");
  check(r.titleOnly.desc === null && r.titleOnly.actions === null, "title only: no empty description or actions row");
  check(r.icon === "receipt-text", "icon replaces the variant's default");
  check(r.attrs.testid === "attrs" && r.attrs.described === "fx-attrs-note" && r.attrs.margin === "16px", "id, className (layout), data-* and aria-* pass through");
  await ctx.close();
}

{
  section("KEYBOARD");
  const { ctx, page } = await open(browser, FIXTURES);
  await page.focus("#fx-error-md-center");
  const rootFocused = await page.evaluate(() => document.activeElement?.id === "fx-error-md-center");
  check(!rootFocused, "the empty state takes no focus of its own");
  await page.evaluate(() => {
    const h = document.querySelector("#fx-no-results-sm-start [data-slot=actions] > :last-child");
    h.focus();
  });
  await page.keyboard.press("Tab");
  const step1 = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), tag: document.activeElement?.tagName, outline: getComputedStyle(document.activeElement).outlineStyle }));
  await page.keyboard.press("Tab");
  const step2 = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), tag: document.activeElement?.tagName, outline: getComputedStyle(document.activeElement).outlineStyle }));
  check(step1.tag === "A" && step1.text === "Contact RSSB support" && step1.outline !== "none", `Tab reaches the help link first, with a focus ring (${step1.tag} "${step1.text}" ${step1.outline})`);
  check(step2.tag === "BUTTON" && step2.text === "Try again" && step2.outline !== "none", `then Try again, with a focus ring (${step2.tag} "${step2.text}" ${step2.outline})`);
  await ctx.close();
}

{
  section("PAGE: SEARCH AND TRY AGAIN");
  const { ctx, page } = await open(browser, PAGE);
  const search = page.locator('section[aria-labelledby="search"] [data-preview-frame]');
  const input = search.locator('input[type="search"]');
  check((await search.locator('[data-rssb="empty-state"][data-variant="no-results"]').count()) === 1, "the member search starts with no results for the misspelt name");
  await search.getByRole("button", { name: "Clear search" }).last().click();
  const after = await page.evaluate(() => {
    const frame = document.querySelector('section[aria-labelledby="search"] [data-preview-frame]');
    return { value: frame.querySelector('input[type="search"]').value, focused: document.activeElement === frame.querySelector('input[type="search"]'), items: frame.querySelectorAll("li").length };
  });
  check(after.value === "" && after.focused && after.items === 4, `Clear search empties the box, keeps focus in it and shows the list (${JSON.stringify(after)})`);
  await input.fill("Uwase");
  await page.waitForTimeout(450);
  const status = await search.locator('[role="status"]').textContent();
  check(status === "1 member", `the status region announces the count ("${status}")`);

  const retry = page.locator('section[aria-labelledby="try-again"] [data-preview-frame]');
  const tryAgain = retry.getByRole("button", { name: "Try again" });
  await tryAgain.click();
  const busy = await tryAgain.getAttribute("aria-busy");
  check(busy === "true", "Try again shows loading (aria-busy) while it retries");
  await page.waitForTimeout(1400);
  const done1 = await page.evaluate(() => {
    const frame = document.querySelector('section[aria-labelledby="try-again"] [data-preview-frame]');
    return { items: frame.querySelectorAll("li").length, empty: frame.querySelector('[data-rssb="empty-state"]'), focus: document.activeElement?.id, status: frame.querySelector('[role="status"]').textContent };
  });
  check(done1.items === 3 && done1.empty === null, "the list replaces the empty state");
  check(done1.focus === "members-retry-title", `focus moves to the region's heading (${done1.focus})`);
  check(done1.status === "3 members loaded", `the status region says it loaded ("${done1.status}")`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Empty state");
