// Button checks in a real browser, plus a static check of its source. Run by npm run test:components
// (or alone: npm run test:button, or node scripts/tests/button.test.mjs [baseUrl]).
//
// 0. Source: registry/ui/button.tsx styles itself with RSSB preset classes only.
// 1. Keyboard (Button page): Tab reaches every enabled Button with a visible 2px outline in
//    border-focus (border-focus-error on the red variants, destructive and destructive-confirm),
//    never a disabled one (a disabled asChild link, aria-disabled="true", counts as
//    disabled), and no overflow container cuts the ring; loading buttons stay in the tab order.
// 2. Clicks (Loading example): Space and Enter activate it; while loading, Enter, Space, a pointer
//    click and element.click() do not call onClick, focus stays, the width does not change.
// 3. Sizes (Button page): every Button measures 36 / 40 / 48 tall by size, in every variant and state
//    (forced, real hover, real press, loading); disabled shows not-allowed and does not change.
// 4. Fixtures (/components/button/fixtures: every variant x size x prop state): heights, icon boxes
//    16/20/20 (the icon-16/20 tokens), and asChild + disabled: the link is inert (aria-disabled,
//    out of the tab order, a click and Enter do not navigate or call onClick) and looks exactly like
//    the disabled button.
// 4b. Rendered contrast (md fixtures, light and dark): every variant's label on the painted fill at rest,
//    hover and press (4.5:1) and disabled (3:1); the destructive-confirm (red) focus ring 3:1 (ring or gap).
// 4c. Focus ring (fixtures, light and dark): every variant x size as button, icon-only and link,
//    focused by a real Tab: 2px solid outline in the variant's ring colour (border-focus, or
//    border-focus-error on destructive and destructive-confirm), offset 2px, own border unchanged, and on
//    screen the ring sits 4px outside the box on all sides, 2px thick, with a 2px gap; a mouse click
//    draws no ring. The Button page's static Focus-visible cells render exactly the Tab-focus ring.
// 4d. Link variant (fixtures): no padding or border (the label's first letter, or the leading icon,
//    is the button's left edge), caption-bold 20 tall at sm and content-bold 24 at md and lg, a 24
//    tall target at sm (a ::before 2px above and below), underlined text-link at rest, still
//    underlined and text-link-hover on hover, text-link-disabled with no underline when disabled;
//    Enter and Space press it, Enter follows the asChild link; inside a sentence the line keeps its
//    height and the label sits on the text's baseline.
// 5. No console errors on the Button page and fixtures; axe on the Button page (AXE_PATH).
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/button";
const FIXTURES = "/components/button/fixtures";
const HEIGHT = { sm: 36, md: 40, lg: 48 };
// The link variant is as tall as its line: caption-bold (20) at sm, content-bold (24) at md and lg.
const LINK_HEIGHT = { sm: 20, md: 24, lg: 24 };
const isLinkClass = (cls) => /(^|\s)text-link(\s|$)/.test(cls);
const ICON = { sm: 16, md: 20, lg: 20 };
const BUTTONS = 'main [data-rssb="button"]';
// The red variants carry a red focus ring (border-focus-error); every other variant border-focus.
const RED = /^(destructive|destructive-confirm)$/;
const ringVar = (variant) => (RED.test(variant) ? "--rssb-border-focus-error" : "--rssb-border-focus");

section("SOURCE");
await registryUsesPreset("button");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

// ---- 1. Keyboard ----------------------------------------------------------------------
{
  console.log("\nKEYBOARD");
  const { ctx, page } = await open(browser, PAGE);
  const all = await page.$$eval(BUTTONS, (els) =>
    els
      .filter((e) => e.offsetParent !== null)
      .map((e, i) => {
        e.dataset.testId = String(i);
        // A disabled asChild link is inert through aria-disabled="true" (it has no :disabled state):
        // count it with the disabled Buttons, which Tab must skip. A loading <button> also sets
        // aria-disabled but stays in the tab order, so only elements that are not buttons count.
        const inertLink = e.tagName !== "BUTTON" && e.getAttribute("aria-disabled") === "true";
        return { id: String(i), disabled: e.matches(":disabled") || inertLink, loading: e.hasAttribute("data-loading") };
      }),
  );
  const colourOf = (v) =>
    page.evaluate((v) => {
      const probe = document.createElement("div");
      probe.style.color = `var(${v})`;
      document.body.append(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    }, v);
  const focusRing = await colourOf("--rssb-border-focus");
  const errorRing = await colourOf("--rssb-border-focus-error");
  const seen = new Map();
  await page.locator("body").press("Home");
  for (let i = 0; i < 700; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || !a.dataset.testId) return a === document.body ? "body" : null;
      const cs = getComputedStyle(a);
      // The ring (border box + outline width + offset) must not be cut by an overflow ancestor.
      const ext = parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset);
      const b = a.getBoundingClientRect();
      let clippedBy = null;
      for (let n = a.parentElement; n && n !== document.documentElement && !clippedBy; n = n.parentElement) {
        const c = getComputedStyle(n);
        if (c.overflowX === "visible" && c.overflowY === "visible") continue;
        const p = n.getBoundingClientRect();
        const [l, t] = [p.left + n.clientLeft, p.top + n.clientTop];
        const x = c.overflowX !== "visible" && (b.left - ext < l - 0.01 || b.right + ext > l + n.clientWidth + 0.01);
        const y = c.overflowY !== "visible" && (b.top - ext < t - 0.01 || b.bottom + ext > t + n.clientHeight + 0.01);
        if (x || y) clippedBy = `${n.tagName.toLowerCase()}.${String(n.className).split(" ").slice(0, 3).join(".")}`;
      }
      // A red variant: the destructive label (text-error) or the solid red fill (bg-error).
      const red = /(^|\s)(text-error|bg-error)(\s|$)/.test(String(a.className));
      // A Button made for a brand gradient (on-brand, on-brand-ghost) takes the white ring.
      const inverse = /^on-brand/.test(a.dataset.variant ?? "");
      return { id: a.dataset.testId, label: a.getAttribute("aria-label") ?? a.textContent.trim(), red, inverse, visible: a.matches(":focus-visible"), style: cs.outlineStyle, width: cs.outlineWidth, offset: cs.outlineOffset, color: cs.outlineColor, clippedBy };
    });
    if (info === "body" && i > 10) break;
    if (info && info !== "body" && !seen.has(info.id)) seen.set(info.id, info);
  }
  const enabled = all.filter((b) => !b.disabled);
  const disabled = all.filter((b) => b.disabled);
  check(enabled.every((b) => seen.has(b.id)), `Tab reaches all ${enabled.length} enabled Buttons (reached ${[...seen.keys()].length})`);
  check(disabled.every((b) => !seen.has(b.id)), `Tab skips all ${disabled.length} disabled Buttons (aria-disabled links included)`);
  check(all.filter((b) => b.loading).every((b) => seen.has(b.id)), `loading Buttons stay in the tab order (${all.filter((b) => b.loading).length})`);
  const rings = [...seen.values()];
  const wrongRing = rings.filter((r) => !(r.visible && r.style === "solid" && r.width === "2px" && r.offset === "2px" && r.color === (r.red ? errorRing : r.inverse ? "rgb(255, 255, 255)" : focusRing)));
  check(
    wrongRing.length === 0 && rings.some((r) => r.red) && rings.some((r) => !r.red),
    `every focused Button shows a 2px solid outline, offset 2px: border-focus (${focusRing}) on ${rings.filter((r) => !r.red).length}, border-focus-error (${errorRing}) on the ${rings.filter((r) => r.red).length} red ones`,
    wrongRing.slice(0, 4).map((r) => `${r.label}: ${r.color}${r.red ? " (red variant)" : ""}`),
  );
  const cut = rings.filter((r) => r.clippedBy);
  check(cut.length === 0, `no focused Button's ring is cut off by an overflow container (${rings.length} rings, 1440 wide)`, cut.slice(0, 4).map((r) => `${r.label}: ${r.clippedBy}`));
  await ctx.close();
}

// ---- 2. Clicks while loading ------------------------------------------------------------
{
  console.log("\nCLICKS (Loading example)");
  const { ctx, page } = await open(browser, PAGE);
  const wrap = page.locator("[data-saves]");
  const btn = wrap.locator("button");
  const saves = async () => Number(await wrap.getAttribute("data-saves"));
  const width = async () => (await btn.boundingBox()).width;
  const w0 = await width();
  await btn.focus();
  await page.keyboard.press("Space");
  check((await saves()) === 1, `Space calls onClick (saves = ${await saves()})`);
  check((await btn.getAttribute("aria-busy")) === "true", "button is aria-busy while loading");
  const wLoading = await width();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await btn.click({ force: true });
  await btn.evaluate((b) => b.click());
  check((await saves()) === 1, `while loading, Enter + Space + pointer click + element.click() call onClick 0 times (saves = ${await saves()})`);
  check(await btn.evaluate((b) => document.activeElement === b), "focus stays on the loading button");
  check(Math.abs(wLoading - w0) < 0.01, `width unchanged by loading (${w0} -> ${wLoading})`);
  await page.waitForFunction(() => !document.querySelector("[data-saves] button")?.hasAttribute("aria-busy"), null, { timeout: 5000 });
  await page.keyboard.press("Enter");
  check((await saves()) === 2, `after loading ends, Enter calls onClick again (saves = ${await saves()})`);
  await ctx.close();
}

// ---- 3. Heights and widths -----------------------------------------------------------------
{
  console.log("\nSIZES");
  const { ctx, page } = await open(browser, PAGE);
  const rows = await page.$$eval(BUTTONS, (els) =>
    els
      .filter((e) => e.offsetParent !== null)
      .map((e) => {
        const link = /(^|\s)text-link(\s|$)/.test(e.className);
        const size = link ? (/text-caption-bold/.test(e.className) ? "sm" : "md") : /button-(sm|md|lg)-height/.exec(e.className)?.[1];
        const r = e.getBoundingClientRect();
        return { link, size, h: r.height, w: r.width, state: e.dataset.forceState ?? (e.disabled ? "disabled" : e.hasAttribute("data-loading") ? "loading" : "default"), label: e.getAttribute("aria-label") ?? e.textContent.trim() };
      }),
  );
  const bad = rows.filter((r) => r.h !== (r.link ? LINK_HEIGHT : HEIGHT)[r.size]);
  check(bad.length === 0, `${rows.length} Buttons on the page measure 36/40/48 by size (the ${rows.filter((r) => r.link).length} link Buttons 20/24, their line)${bad.length ? `: ${JSON.stringify(bad.slice(0, 5))}` : ""}`);
  const table = {};
  for (const r of rows) {
    const k = `${r.link ? "link " : ""}${r.size} ${r.state}`;
    table[k] = [...new Set([...(table[k] ?? []), r.h])];
  }
  console.log("      measured heights (size state: px):", JSON.stringify(table));

  // States matrix (md, no leading icon): every state keeps the default width,
  // except loading, which grows by exactly the spinner (md icon box) and the gap (space-4 on link).
  const matrix = await page.$$eval("table", (ts) => {
    const t = ts.find((x) => x.querySelector("caption")?.textContent === "Button variants by state");
    const probe = getComputedStyle(document.documentElement);
    const icon = parseFloat(probe.getPropertyValue("--rssb-button-md-icon"));
    const gap = parseFloat(probe.getPropertyValue("--rssb-space-8"));
    const linkGap = parseFloat(probe.getPropertyValue("--rssb-space-4"));
    return {
      grow: icon + gap,
      linkGrow: icon + linkGap,
      rows: [...t.querySelectorAll("tbody tr")].map((tr) =>
        [...tr.querySelectorAll("button")].map((b) => ({ w: b.getBoundingClientRect().width, loading: b.hasAttribute("data-loading"), link: /(^|\s)text-link(\s|$)/.test(b.className) })),
      ),
    };
  });
  check(
    matrix.rows.every((r) => r.filter((x) => !x.loading).every((x) => Math.abs(x.w - r[0].w) < 0.01)),
    `States matrix: default, hover, focus, pressed and disabled share one width in all ${matrix.rows.length} variants`,
  );
  check(
    matrix.rows.every((r) => r.filter((x) => x.loading).every((x) => Math.abs(x.w - r[0].w - (x.link ? matrix.linkGrow : matrix.grow)) < 0.01)),
    `States matrix: loading without a leading icon grows by spinner + gap (${matrix.grow}px; link ${matrix.linkGrow}px) in all ${matrix.rows.length} variants`,
  );

  // Disabled: not-allowed pointer, and hovering or pressing changes nothing.
  const disabledButtons = page.locator('table:has(caption:text-is("Button variants by state")) tbody button:disabled');
  const nd = await disabledButtons.count();
  const unchanged = [];
  for (let i = 0; i < nd; i++) {
    const b = disabledButtons.nth(i);
    await b.scrollIntoViewIfNeeded();
    const look = () => b.evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.backgroundColor, cs.color, cs.borderColor, cs.cursor].join("|");
    });
    const before = await look();
    const box = await b.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(200);
    const hovered = await look();
    await page.mouse.down();
    await page.waitForTimeout(200);
    const pressed = await look();
    await page.mouse.up();
    unchanged.push(before === hovered && before === pressed && before.endsWith("not-allowed"));
  }
  check(unchanged.every(Boolean), `${nd} disabled Buttons: cursor not-allowed, no change on hover or press`);

  // Real hover and press (not forced), md, each variant in the sizes matrix.
  const sizeButtons = page.locator('table:has(caption:text-is("Button variants by size")) tbody button');
  const n = await sizeButtons.count();
  const real = [];
  for (let i = 0; i < n; i++) {
    const b = sizeButtons.nth(i);
    await b.scrollIntoViewIfNeeded();
    const cls = await b.getAttribute("class");
    const link = isLinkClass(cls);
    const size = link ? (/text-caption-bold/.test(cls) ? "sm" : "md") : /button-(sm|md|lg)-height/.exec(cls)[1];
    await b.hover();
    const hover = (await b.boundingBox()).height;
    await page.mouse.down();
    const pressed = (await b.boundingBox()).height;
    await page.mouse.up();
    real.push({ size, link, hover, pressed });
  }
  check(real.every((r) => r.hover === (r.link ? LINK_HEIGHT : HEIGHT)[r.size] && r.pressed === (r.link ? LINK_HEIGHT : HEIGHT)[r.size]), `${n} Buttons keep 36/40/48 (link 20/24) under real hover and press`);
  await ctx.close();
}

// ---- 4. Fixtures -----------------------------------------------------------------------------------
{
  console.log("\nFIXTURES");
  const { ctx, page } = await open(browser, FIXTURES, { reducedMotion: "reduce" });
  const cells = await page.$$eval("[data-case]", (els) =>
    els
      .filter((e) => /^(.+)-(sm|md|lg)-(.+)$/.test(e.dataset.case))
      .map((cell) => {
        const el = cell.firstElementChild;
        // variant-size-case; a variant may hold a hyphen (destructive-confirm).
        const [, variant, size, kind] = /^(.+)-(sm|md|lg)-(.+)$/.exec(cell.dataset.case);
        const svgs = [...el.querySelectorAll("svg")].map((s) => s.getBoundingClientRect().width);
        return { id: cell.dataset.case, variant, size, kind, h: el.getBoundingClientRect().height, svgs };
      }),
  );
  const wrong = cells.filter((c) => c.h !== (c.variant === "link" ? LINK_HEIGHT : HEIGHT)[c.size]);
  const nVariants = new Set(cells.map((c) => c.variant)).size;
  check(nVariants === 8 && cells.length === 7 * 3 * 8 + 3 * 7 && wrong.length === 0, `${cells.length} fixture Buttons (7 variants x 3 sizes x 8 cases, and link x 3 sizes x 7 cases, no icon-only) measure 36/40/48 by size, link 20/24`, wrong.slice(0, 5).map((c) => `${c.id}: ${c.h}`));
  const dc = cells.filter((c) => c.variant === "destructive-confirm");
  check(dc.length === 24 && dc.every((c) => c.h === HEIGHT[c.size]), `destructive-confirm: ${dc.length} fixture cases (default, disabled, loading, icons, links) measure 36/40/48`);
  const dcLoading = cells.filter((c) => c.variant === "destructive-confirm" && c.kind === "loading");
  check(dcLoading.length === 3 && dcLoading.every((c) => c.svgs.length === 1 && c.svgs[0] === ICON[c.size]), "destructive-confirm loading: spinner + label at 16 (sm) / 20 (md, lg)");
  const icons = cells.filter((c) => ["leading", "trailing", "icon-only", "loading"].includes(c.kind));
  const badIcon = icons.filter((c) => !c.svgs.length || c.svgs.some((w) => w !== ICON[c.size]));
  check(badIcon.length === 0, `icons and spinners in ${icons.length} Buttons draw at 16 (sm) / 20 (md, lg): the button-*-icon tokens = icon-16 / icon-20`, badIcon.slice(0, 5).map((c) => `${c.id}: ${c.svgs}`));

  // asChild + disabled: inert link that looks like the disabled button.
  const look = (sel) => page.$eval(sel, (el) => { const cs = getComputedStyle(el); return [cs.backgroundColor, cs.color, cs.borderTopColor, cs.cursor].join(" | "); });
  const links = cells.filter((c) => c.kind === "link-disabled");
  const mismatched = [];
  const notInert = [];
  for (const c of links) {
    const a = `[data-case="${c.id}"] > a`;
    const b = `[data-case="${c.variant}-${c.size}-disabled"] > button`;
    const [la, lb] = [await look(a), await look(b)];
    if (la !== lb) mismatched.push(`${c.id}: ${la} vs ${lb}`);
    const attrs = await page.$eval(a, (el) => ({ aria: el.getAttribute("aria-disabled"), tab: el.tabIndex, data: el.hasAttribute("data-disabled"), href: el.getAttribute("href") }));
    if (attrs.aria !== "true" || attrs.tab !== -1 || !attrs.data) notInert.push(`${c.id}: ${JSON.stringify(attrs)}`);
  }
  check(mismatched.length === 0, `${links.length} disabled asChild links look exactly like the disabled button (fill, label, border, not-allowed pointer)`, mismatched.slice(0, 4));
  check(notInert.length === 0, `${links.length} disabled asChild links have aria-disabled="true", tabindex -1 and data-disabled`, notInert.slice(0, 4));
  // Hover and press change nothing on a disabled link.
  const first = page.locator('[data-case="primary-md-link-disabled"] > a');
  const before = await look('[data-case="primary-md-link-disabled"] > a');
  await first.hover();
  const hovered = await look('[data-case="primary-md-link-disabled"] > a');
  check(before === hovered, `hovering a disabled link changes nothing (${hovered})`);
  // Clicks and Enter do not navigate; the enabled link does.
  const hash = () => page.evaluate(() => location.hash);
  await page.evaluate(() => history.replaceState(null, "", location.pathname));
  const popups = [];
  ctx.on("page", (p) => popups.push(p.url()));
  await first.click({ force: true });
  await first.click({ force: true, button: "middle" });
  await first.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  check((await hash()) === "" && page.url().endsWith(FIXTURES) && popups.length === 0, `a click, a middle click and Enter on a disabled link do not navigate or open a tab (url ${page.url().replace(base, "")}, ${popups.length} new tabs)`);
  await page.locator('[data-case="primary-md-link"] > a').click();
  check((await hash()) === "#fixture-target", `the enabled link still navigates (hash ${await hash()})`);
  // Tab order skips every disabled link.
  await page.evaluate(() => { history.replaceState(null, "", location.pathname); document.activeElement?.blur(); });
  const reached = new Set();
  await page.locator("body").press("Home");
  for (let i = 0; i < 400; i++) {
    await page.keyboard.press("Tab");
    const id = await page.evaluate(() => document.activeElement?.parentElement?.dataset?.case ?? null);
    if (id) reached.add(id);
  }
  const reachedDisabledLinks = [...reached].filter((id) => id.endsWith("link-disabled"));
  check(reachedDisabledLinks.length === 0 && [...reached].some((id) => id.endsWith("-link")), `Tab skips all ${links.length} disabled links and still reaches the enabled ones (${[...reached].length} reached)`, reachedDisabledLinks.slice(0, 4));
  await ctx.close();
}

// ---- 4b. Rendered contrast, both themes ------------------------------------------------------------
// md fixtures of every variant: label on the fill the browser paints (a transparent fill shows the
// page), at rest, under a real hover and press (4.5:1), and disabled (3:1). The focus ring of the
// solid variants: 3:1 against the fill, or the page gap between ring and fill is 3:1 (WCAG 1.4.11).
{
  console.log("\nRENDERED CONTRAST (md, light and dark)");
  for (const theme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIXTURES, { reducedMotion: "reduce", colorScheme: theme });
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    const look = (sel, ringVarName = "--rssb-border-focus") =>
      page.$eval(sel, (el, ringVarName) => {
        const rgb = (c) => (c.match(/[\d.]+/g) ?? []).map(Number);
        const paint = (e) => {
          for (let n = e; n; n = n.parentElement) {
            const c = rgb(getComputedStyle(n).backgroundColor);
            if (c.length < 4 || c[3] > 0) return c.slice(0, 3);
          }
          return [255, 255, 255];
        };
        const lum = ([r, g, b]) => {
          const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const ratio = (a, b) => {
          const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
          return (x + 0.05) / (y + 0.05);
        };
        const fill = paint(el);
        const pageBg = paint(el.parentElement);
        // The ring colour of the variant (the keyboard and focus tests check the outline uses it).
        const probe = document.createElement("span");
        probe.style.color = `var(${ringVarName})`;
        document.body.append(probe);
        const ring = rgb(getComputedStyle(probe).color).slice(0, 3);
        probe.remove();
        return { label: ratio(rgb(getComputedStyle(el).color).slice(0, 3), fill), ring: ratio(ring, fill), gap: ratio(pageBg, fill) };
      }, ringVarName);
    const variants = await page.$$eval('[data-case$="-md-default"]', (els) => els.map((e) => e.dataset.case.replace(/-md-default$/, "")));
    const low = [];
    for (const v of variants) {
      const sel = `[data-case="${v}-md-default"] > button`;
      const b = page.locator(sel);
      await b.scrollIntoViewIfNeeded();
      await page.mouse.move(0, 0);
      const rest = await look(sel, ringVar(v));
      const box = await b.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(50);
      const hover = await look(sel, ringVar(v));
      await page.mouse.down();
      await page.waitForTimeout(50);
      const pressed = await look(sel, ringVar(v));
      await page.mouse.up();
      await page.mouse.move(0, 0);
      const disabled = await look(`[data-case="${v}-md-disabled"] > button`);
      for (const [state, r, min] of [["rest", rest.label, 4.5], ["hover", hover.label, 4.5], ["pressed", pressed.label, 4.5], ["disabled", disabled.label, 3]]) if (r < min) low.push(`${v} ${state} ${r.toFixed(2)}:1`);
      if (v === "destructive-confirm") {
        console.log(`      ${theme} destructive-confirm label: rest ${rest.label.toFixed(2)}, hover ${hover.label.toFixed(2)}, pressed ${pressed.label.toFixed(2)}, disabled ${disabled.label.toFixed(2)}; red focus ring ${rest.ring.toFixed(2)} on fill, page gap ${rest.gap.toFixed(2)}`);
        for (const [state, x] of [["rest", rest], ["hover", hover], ["pressed", pressed]]) if (Math.max(x.ring, x.gap) < 3) low.push(`${v} ${state} focus ring ${x.ring.toFixed(2)}:1, gap ${x.gap.toFixed(2)}:1`);
        if (!(hover.label > rest.label && pressed.label >= hover.label)) low.push(`${v}: hover and press did not darken the fill (label ${rest.label.toFixed(2)} / ${hover.label.toFixed(2)} / ${pressed.label.toFixed(2)})`);
      }
    }
    check(variants.length === 8 && low.length === 0, `${theme}: ${variants.length} variants, label 4.5:1 at rest, hover and press, disabled 3:1; destructive-confirm red focus ring 3:1`, low);
    await ctx.close();
  }
}

// ---- 4c. Focus ring geometry, both themes -------------------------------------------------------
// Fixtures: every variant x size as a button, an icon-only button and an asChild link, focused by a
// real Tab. Computed: :focus-visible, solid 2px outline, offset 2px, colour = the variant's ring
// (border-focus; border-focus-error on destructive and destructive-confirm), own border unchanged. Rendered (2x screenshot, scanned from outside in along the middle of
// each side): the ring's outer edge is 4px outside the button box, the ring is 2px thick and the page
// shows through a gap of at least 2px (exactly 2 where the button has a fill or border). A mouse click
// focuses without :focus-visible and draws nothing outside the button. Button page: each static
// Focus-visible cell computes the same ring as a Tab-focused button, renders pixel for pixel what Tab
// focus renders on it, and keeps its ring after a mouse click.
{
  console.log("\nFOCUS RING (every variant x size, light and dark)");
  const DSF = 2;
  const PAD = 6; // px around the button in each screenshot: the 4px ring and a little page (cells are 8 apart)
  // Focus the element before `el` in the tab order, then press Tab: the browser's own keyboard focus.
  const tabTo = async (page, el) => {
    await el.evaluate((target) => {
      const order = [...document.querySelectorAll('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])')].filter((e) => e.tabIndex >= 0 && e.offsetParent !== null);
      const i = order.indexOf(target);
      if (i > 0) order[i - 1].focus();
      else document.activeElement?.blur();
    });
    await el.page().keyboard.press("Tab");
  };
  const computed = (el) =>
    el.evaluate((e) => {
      const cs = getComputedStyle(e);
      return { focused: document.activeElement === e, visible: e.matches(":focus-visible"), style: cs.outlineStyle, width: cs.outlineWidth, offset: cs.outlineOffset, color: cs.outlineColor, border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}` };
    });
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme, deviceScaleFactor: DSF, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const decoder = await ctx.newPage(); // decodes screenshots on a canvas (no image library needed)
    const setTheme = () => page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    const ringRgb = async (v) =>
      page.evaluate((v) => {
        const p = document.createElement("span");
        p.style.color = `var(${v})`;
        document.body.append(p);
        const c = getComputedStyle(p).color;
        p.remove();
        return c;
      }, v);
    // Scan a screenshot of the button plus PAD from each side's midpoint inwards: [outer edge, ring, gap] in CSS px.
    const scan = async (el, ring) => {
      // Let shadow transitions settle (the primary Button drops its rest shadow on focus).
      await el.page().waitForTimeout(250);
      const box = await el.boundingBox();
      const png = await page.screenshot({ clip: { x: box.x - PAD, y: box.y - PAD, width: box.width + 2 * PAD, height: box.height + 2 * PAD } });
      const sides = await decoder.evaluate(
        async ({ b64, ring, dsf, pad }) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const c = document.createElement("canvas");
          [c.width, c.height] = [img.width, img.height];
          const g = c.getContext("2d");
          g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, c.width, c.height).data;
          const px = ([x, y]) => [d[(y * c.width + x) * 4], d[(y * c.width + x) * 4 + 1], d[(y * c.width + x) * 4 + 2]];
          const near = (a, b, t) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= t;
          const [W, H] = [c.width, c.height];
          const [mx, my] = [Math.floor(W / 2), Math.floor(H / 2)];
          const lines = {
            left: (k) => [k, my],
            right: (k) => [W - 1 - k, my],
            top: (k) => [mx, k],
            bottom: (k) => [mx, H - 1 - k],
          };
          const out = {};
          for (const [side, at] of Object.entries(lines)) {
            const n = (side === "left" || side === "right" ? W : H) >> 1;
            const page = px(at(0));
            let i = 0;
            while (i < n && !near(px(at(i)), ring, 60)) i++;
            const edge = i;
            while (i < n && near(px(at(i)), ring, 60)) i++;
            const ringW = i - edge;
            const g0 = i;
            while (i < n && near(px(at(i)), page, 24)) i++;
            out[side] = { outside: +(pad - edge / dsf).toFixed(2), ring: ringW / dsf, gap: (i - g0) / dsf };
          }
          return out;
        },
        { b64: png.toString("base64"), ring, dsf: DSF, pad: PAD },
      );
      return { png, sides };
    };

    // Fixtures: every variant x size x (button, icon-only, link), real Tab.
    await page.goto(base + FIXTURES, { waitUntil: "networkidle" });
    await setTheme();
    const rings = { "--rssb-border-focus": await ringRgb("--rssb-border-focus"), "--rssb-border-focus-error": await ringRgb("--rssb-border-focus-error") };
    const ringOf = (variant) => rings[ringVar(variant)];
    const rgbOf = (c) => c.match(/\d+/g).slice(0, 3).map(Number);
    const variantOf = (id) => /^(destructive-confirm|[a-z]+)-/.exec(id)[1];
    const ids = await page.$$eval('[data-case$="-default"], [data-case$="-icon-only"], [data-case$="-link"]', (els) => els.map((e) => e.dataset.case));
    const badComputed = [];
    const badGeometry = [];
    const clickRing = [];
    for (const id of ids) {
      const el = page.locator(`[data-case="${id}"] > :first-child`);
      await el.evaluate((e) => e.scrollIntoView({ block: "center" })); // ring and margin fully in the viewport
      await page.mouse.move(0, 0);
      const rest = await computed(el);
      await tabTo(page, el);
      const f = await computed(el);
      if (!(f.focused && f.visible && f.style === "solid" && f.width === "2px" && f.offset === "2px" && f.color === ringOf(variantOf(id)) && f.border === rest.border)) badComputed.push(`${id}: ${JSON.stringify(f)} (border at rest ${rest.border}; ring expected ${ringOf(variantOf(id))})`);
      const { sides } = await scan(el, rgbOf(ringOf(variantOf(id))));
      const filled = !/^(tertiary|ghost|link)-/.test(id); // tertiary, ghost and link: no fill, no border, the page runs on inside
      for (const [side, s] of Object.entries(sides)) {
        const ok = Math.abs(s.outside - 4) <= 0.5 && Math.abs(s.ring - 2) <= 0.5 && s.gap >= 1.5 && (!filled || s.gap <= 2.5);
        if (!ok) badGeometry.push(`${id} ${side}: outer edge ${s.outside}px outside, ring ${s.ring}px, gap ${s.gap}px`);
      }
      // Mouse click: focus without the ring.
      // Mouse click from scratch (blur first: a click on the already focused button keeps its Tab focus).
      await page.evaluate(() => document.activeElement?.blur());
      await el.evaluate((e) => e.addEventListener("click", (ev) => ev.preventDefault(), { once: true }));
      await el.click();
      const m = await computed(el);
      const { sides: ms } = await scan(el, rgbOf(ringOf(variantOf(id))));
      const drawn = Object.entries(ms).filter(([, s]) => s.outside > 0.5).map(([side, s]) => `${side} ${s.outside}px`);
      if (!m.focused || m.visible || m.style !== "none" || drawn.length) clickRing.push(`${id}: focused ${m.focused}, focus-visible ${m.visible}, outline ${m.style}; ring pixels outside the button: ${drawn.join(", ") || "none"}`);
      await page.evaluate(() => document.activeElement?.blur());
    }
    check(ids.length === 69 && badComputed.length === 0, `${theme}: Tab on ${ids.length} fixtures (8 variants x 3 sizes x button and link, 7 x 3 icon-only): focus-visible, solid 2px, offset 2px, ${rings["--rssb-border-focus"]} (border-focus-error ${rings["--rssb-border-focus-error"]} on destructive and destructive-confirm), own border unchanged`, badComputed.slice(0, 4));
    check(badGeometry.length === 0, `${theme}: on screen every ring sits 4px outside the button box on all four sides, 2px thick, with a 2px gap showing the page`, badGeometry.slice(0, 6));
    check(clickRing.length === 0, `${theme}: a mouse click on each of the ${ids.length} fixtures focuses without :focus-visible and draws no ring`, clickRing.slice(0, 4));

    // Button page: static Focus-visible cells = the real ring.
    await page.goto(base + PAGE, { waitUntil: "networkidle" });
    await setTheme();
    const STATES_TABLE = 'table:has(caption:text-is("Button variants by state"))';
    const variants = await page.$$eval(`${STATES_TABLE} [data-force-state="focus"]`, (els) => els.map((e) => e.getAttribute("aria-label").split(", ")[1]));
    const mismatch = [];
    for (const v of variants) {
      const forced = page.locator(`${STATES_TABLE} [aria-label="Save, ${v}, focus-visible"]`);
      const plain = page.locator(`${STATES_TABLE} [aria-label="Save, ${v}, default"]`);
      await forced.evaluate((e) => e.scrollIntoView({ block: "center" }));
      await page.mouse.move(0, 0);
      await page.evaluate(() => document.activeElement?.blur());
      const still = await computed(forced);
      const ring = rgbOf(ringOf(v));
      if (still.color !== ringOf(v)) mismatch.push(`${v}: static ring ${still.color}, expected ${ringOf(v)}`);
      const shot = await scan(forced, ring);
      await tabTo(page, plain);
      const real = await computed(plain);
      await tabTo(page, forced);
      const tabbed = await scan(forced, ring);
      const key = (c) => [c.style, c.width, c.offset, c.color].join(" ");
      if (!real.visible || key(still) !== key(real)) mismatch.push(`${v}: static ${key(still)} vs Tab ${key(real)}`);
      if (still.border !== real.border) mismatch.push(`${v}: static border ${still.border} vs ${real.border}`);
      if (!shot.png.equals(tabbed.png)) mismatch.push(`${v}: the static cell's pixels change when Tab focuses it`);
      for (const [side, s] of Object.entries(shot.sides)) if (Math.abs(s.outside - 4) > 0.5 || Math.abs(s.ring - 2) > 0.5 || s.gap < 1.5) mismatch.push(`${v} ${side}: static ring ${s.outside}px out, ${s.ring}px, gap ${s.gap}px`);
      await page.evaluate(() => document.activeElement?.blur());
      await forced.click();
      const clicked = await computed(forced);
      if (key(clicked) !== key(real)) mismatch.push(`${v}: after a mouse click the static cell shows ${key(clicked)}`);
    }
    check(variants.length === 8 && mismatch.length === 0, `${theme}: the ${variants.length} static Focus-visible cells compute and render exactly the Tab-focus ring, also after a click`, mismatch.slice(0, 6));
    await ctx.close();
  }
}

// ---- 4d. Link variant ------------------------------------------------------------------------------
{
  console.log("\nLINK VARIANT (fixtures)");
  for (const theme of ["light", "dark"]) {
    const { ctx, page } = await open(browser, FIXTURES, { reducedMotion: "reduce", colorScheme: theme });
    const tokens = await page.evaluate(() =>
      Object.fromEntries(
        ["text-link", "text-link-hover", "text-link-disabled"].map((t) => {
          const p = document.createElement("span");
          p.style.color = `var(--rssb-${t})`;
          document.body.append(p);
          const c = getComputedStyle(p).color;
          p.remove();
          return [t, c];
        }),
      ),
    );
    const geo = await page.$$eval('[data-case^="link-"]', (els) =>
      els.map((cell) => {
        const b = cell.firstElementChild;
        b.scrollIntoView({ block: "center" });
        const cs = getComputedStyle(b);
        const r = b.getBoundingClientRect();
        const first = [...b.childNodes].find((n) => n.nodeType === 1 || n.textContent.trim());
        let left;
        if (first.nodeType === 3) {
          const range = document.createRange();
          range.selectNodeContents(first);
          left = range.getBoundingClientRect().left;
        } else left = first.getBoundingClientRect().left;
        // Target: a point 1px above and 1px below the box, at its middle, still hits the button.
        const x = r.left + r.width / 2;
        const hits = [r.top - 1, r.bottom + 1].map((y) => b.contains(document.elementFromPoint(x, y)));
        return { id: cell.dataset.case, h: r.height, start: +(left - r.left).toFixed(2), pad: [cs.paddingLeft, cs.paddingRight, cs.borderLeftWidth, cs.borderTopWidth].join(" "), type: `${cs.fontSize}/${cs.lineHeight}/${cs.fontWeight}`, colour: cs.color, underline: cs.textDecorationLine, radius: cs.borderTopLeftRadius, hits };
      }),
    );
    const size = (id) => /^link-(sm|md|lg)-/.exec(id)[1];
    const badGeo = geo.filter((g) => g.start !== 0 || g.pad !== "0px 0px 0px 0px" || g.radius !== "4px" || g.type !== (size(g.id) === "sm" ? "14px/20px/700" : "16px/24px/700") || g.h !== LINK_HEIGHT[size(g.id)]);
    check(geo.length === 21 && badGeo.length === 0, `${theme}: ${geo.length} link Buttons have no padding or border (the label or leading icon starts at the left edge), radius-sm for the ring, caption-bold 20 at sm and content-bold 24 at md and lg`, badGeo.slice(0, 4).map((g) => JSON.stringify(g)));
    const smTarget = geo.filter((g) => size(g.id) === "sm" && !g.hits.every(Boolean));
    check(smTarget.length === 0, `${theme}: at sm the target reaches 1px above and below the 20px box (24 tall)`, smTarget.slice(0, 3).map((g) => g.id));
    const enabled = geo.filter((g) => !/disabled$/.test(g.id));
    const disabled = geo.filter((g) => /disabled$/.test(g.id));
    check(enabled.every((g) => g.underline === "underline" && g.colour === tokens["text-link"]), `${theme}: at rest the label is text-link and underlined (${enabled.length})`, enabled.filter((g) => g.underline !== "underline" || g.colour !== tokens["text-link"]).map((g) => `${g.id}: ${g.colour} ${g.underline}`));
    check(disabled.every((g) => g.underline === "none" && g.colour === tokens["text-link-disabled"]), `${theme}: disabled, the label is text-link-disabled with no underline (${disabled.length})`, disabled.map((g) => `${g.id}: ${g.colour} ${g.underline}`));
    // Hover and press: text-link-hover, still underlined, the box does not move.
    const b = page.locator('[data-case="link-md-default"] > button');
    await b.evaluate((e) => e.scrollIntoView({ block: "center" }));
    const before = await b.boundingBox();
    await b.hover();
    await page.waitForTimeout(50);
    const hover = await b.evaluate((e) => [getComputedStyle(e).color, getComputedStyle(e).textDecorationLine]);
    await page.mouse.down();
    const pressed = await b.evaluate((e) => getComputedStyle(e).color);
    const during = await b.boundingBox();
    await page.mouse.up();
    await page.mouse.move(0, 0);
    check(hover[0] === tokens["text-link-hover"] && hover[1] === "underline" && pressed === tokens["text-link-hover"] && JSON.stringify(before) === JSON.stringify(during), `${theme}: hover and press darken the label to text-link-hover, the underline stays, nothing moves`, [JSON.stringify({ hover, pressed, before, during })]);
    if (theme === "light") {
      // Keyboard: Enter and Space press the button; Enter follows the asChild link.
      const presses = await page.evaluate(() => {
        const btn = document.querySelector('[data-case="link-md-default"] > button');
        window.__linkPresses = 0;
        btn.addEventListener("click", () => window.__linkPresses++);
        return true;
      });
      await b.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      const n = await page.evaluate(() => window.__linkPresses);
      const ring = await b.evaluate((e) => [e.matches(":focus-visible"), getComputedStyle(e).outlineStyle, getComputedStyle(e).outlineWidth, getComputedStyle(e).outlineOffset]);
      check(presses && n === 2 && ring.join() === "true,solid,2px,2px", `Enter and Space press a link Button (${n} clicks); keyboard focus draws the 2px ring, 2px away`, [ring.join()]);
      // locator.press focuses the link and presses Enter; retried, because a dev server's fast
      // refresh (another file saved) can re-render the page and drop focus between the two.
      let followed;
      for (let attempt = 0; attempt < 3; attempt++) {
        await page.evaluate(() => history.replaceState(null, "", location.pathname));
        await page.locator('[data-case="link-md-link"] > a').press("Enter");
        await page.waitForTimeout(200);
        if ((await page.evaluate(() => location.hash)) === "#fixture-target") break;
      }
      followed = await page.evaluate(() => ({ hash: location.hash, active: document.activeElement?.outerHTML.slice(0, 60) }));
      check(followed.hash === "#fixture-target", "Enter follows a link Button rendered as an <a> (asChild)", [JSON.stringify(followed)]);
      // Inside a sentence: the line keeps its height, the label sits on the text's baseline.
      const inline = await page.$$eval('[data-case^="inline-"]', (els) =>
        els.map((p) => {
          const lh = parseFloat(getComputedStyle(p).lineHeight);
          const range = document.createRange();
          range.selectNodeContents(p.firstChild);
          const text = [...range.getClientRects()][0];
          const btn = p.querySelector("button");
          const label = document.createRange();
          label.selectNodeContents([...btn.childNodes].find((n) => n.nodeType === 3));
          const l = label.getBoundingClientRect();
          return { id: p.dataset.case, lines: p.getBoundingClientRect().height / lh, textBottom: Math.round(text.bottom), labelBottom: Math.round(l.bottom), buttonTop: Math.round(btn.getBoundingClientRect().top - p.getBoundingClientRect().top) };
        }),
      );
      check(inline.length === 2 && inline.every((i) => Number.isInteger(i.lines) && i.textBottom === i.labelBottom && i.buttonTop === 0), "inside a sentence (sm in caption text, md in body copy) the line keeps its height and the label sits on the text's baseline", [JSON.stringify(inline)]);
    }
    await ctx.close();
  }
}

// ---- 5. Console and axe ---------------------------------------------------------------------------
section("PRIMARY FINISH (gradient, lit edge, rest shadow)");
for (const theme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIXTURES, { reducedMotion: "reduce", colorScheme: theme });
  const sizes = await page.evaluate(() => {
    const out = {};
    for (const b of document.querySelectorAll('button[data-rssb="button"][data-variant="primary"]:not([data-disabled]):not([data-loading])')) {
      const cs = getComputedStyle(b);
      const h = Math.round(b.getBoundingClientRect().height);
      if (out[h]) continue;
      const lit = getComputedStyle(b, "::before");
      const veil = getComputedStyle(b, "::after");
      out[h] = { origin: cs.backgroundOrigin, clip: cs.backgroundClip, repeat: cs.backgroundRepeat, image: cs.backgroundImage.startsWith("linear-gradient"), shadow: cs.boxShadow, border: { w: cs.borderTopWidth, colour: cs.borderTopColor, radius: parseFloat(cs.borderTopLeftRadius) }, lit: { w: lit.borderTopWidth, content: lit.content, mask: lit.maskImage || lit.webkitMaskImage, z: lit.zIndex, radius: parseFloat(lit.borderTopLeftRadius) }, veilRadius: parseFloat(veil.borderTopLeftRadius) };
    }
    return out;
  });
  const probe = await page.evaluate(() => {
    const d = document.createElement("div");
    document.body.append(d);
    d.style.boxShadow = "var(--rssb-shadow-action-rest)";
    const rest = getComputedStyle(d).boxShadow;
    // A fresh probe, styled before its first read (a colour set after a read would transition from the old one).
    const e = document.createElement("div");
    e.style.cssText = "transition:none;color:var(--rssb-border-action)";
    document.body.append(e);
    const edge = getComputedStyle(e).color;
    e.remove();
    d.remove();
    return { rest, edge };
  });
  const hs = Object.keys(sizes).map(Number).sort((x, y) => x - y);
  check(hs.join() === "36,40,48", `${theme}: primary heights unchanged, 36 / 40 / 48 (${hs.join()})`);
  for (const h of hs) {
    const r = sizes[h];
    check(r.image && r.origin === "padding-box" && r.clip === "padding-box" && r.repeat === "no-repeat", `${theme} ${h}: the gradient is drawn once inside the border (padding box), so no bright pixel lies outside it (${r.origin}, ${r.clip}, ${r.repeat})`);
    check(r.border.w === "1px" && r.border.colour === probe.edge, `${theme} ${h}: the dark edge is the Button's own 1 pixel border in border-action (${JSON.stringify(r.border)}; token ${probe.edge})`);
    check(r.lit.w === "1px" && r.lit.content !== "none" && /gradient/.test(r.lit.mask ?? "") && r.lit.z === "-1", `${theme} ${h}: a 1 pixel lit inner edge, faded by a mask, under the label (${JSON.stringify(r.lit)})`);
    check(Math.abs(r.lit.radius - (r.border.radius - 1)) < 0.01 && Math.abs(r.veilRadius - (r.border.radius - 1)) < 0.01, `${theme} ${h}: the lit edge and the veil take the inner radius (button-radius minus the border), concentric with the border (outer ${r.border.radius}, lit ${r.lit.radius}, veil ${r.veilRadius})`);
    // Tailwind composes the ring layers first (transparent when unused): the token is the last part.
    check(r.shadow.endsWith(probe.rest) && !r.shadow.includes("inset"), `${theme} ${h}: the small drop (shadow-action-rest) at rest, and no inset ring beside the border (${r.shadow})`);
  }
  // Pressed: the drop goes, the ring stays. Disabled: neither, and no lit edge.
  const btn = page.locator('button[data-rssb="button"][data-variant="primary"]:not([data-disabled]):not([data-loading])').first();
  const box = await btn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const pressed = await btn.evaluate((b) => getComputedStyle(b).boxShadow);
  await page.mouse.up();
  check(!pressed.includes("1px 2px") && !pressed.includes("inset"), `${theme}: pressed, the drop goes; no inset ring anywhere (${pressed})`);
  const dis = await page.evaluate(() => {
    const b = document.querySelector('button[data-rssb="button"][data-variant="primary"][data-disabled]');
    return b ? { shadow: getComputedStyle(b).boxShadow, lit: getComputedStyle(b, "::before").display, image: getComputedStyle(b).backgroundImage } : null;
  });
  check(dis && (dis.shadow === "none" || dis.shadow.split(/,(?![^(]*\))/).every((x) => x.includes("rgba(0, 0, 0, 0)"))) && dis.lit === "none" && dis.image === "none", `${theme}: disabled is flat, no lit edge and no shadow (${JSON.stringify(dis)})`);
  // The focus ring shows outside the ring of the rest shadow.
  await btn.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const ring = await page.evaluate(() => {
    const b = document.activeElement;
    const cs = getComputedStyle(b);
    return { variant: b.dataset.variant, outline: cs.outlineStyle, w: cs.outlineWidth, offset: cs.outlineOffset };
  });
  if (ring.variant === "primary") check(ring.outline === "solid" && ring.w === "2px" && parseFloat(ring.offset) >= 2, `${theme}: the focus ring draws 2 outside the button, clear of its 1 pixel ring (${JSON.stringify(ring)})`);
  await ctx.close();
}

section("PRIMARY CORNERS (pixels at 2x and 3x: page, then the border, then the fill; one border row per edge)");
/* The primary Button is one concentric stack: border, then inside it the gradient, the lit edge and the
   veils. Read the painted pixels of a clone of each size (fixed at whole CSS pixels on the page colour)
   at 2x and 3x: along each corner's diagonal from outside in, the pixels go from the page through a
   blend of page and border (anti-aliasing) to the border, then to the fill, never a fill pixel before
   the border and never a second dark ring after the fill starts; across the top, start and end edges
   exactly one CSS pixel (dpr device pixels) of border colour; across the bottom edge no fill outside. */
for (const theme of ["light", "dark"]) {
  for (const dpr of [2, 3]) {
    const ctx = await browser.newContext({ viewport: { width: 900, height: 400 }, colorScheme: theme, deviceScaleFactor: dpr, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(base + FIXTURES, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 120000) });
    const rig = await page.evaluate(() => {
      const pick = (h) => [...document.querySelectorAll('button[data-rssb="button"][data-variant="primary"]:not([data-disabled]):not([data-loading])')].find((b) => Math.round(b.getBoundingClientRect().height) === h);
      const stage = document.createElement("div");
      stage.id = "corner-stage";
      stage.style.cssText = "position:fixed;left:0;top:0;width:900px;height:400px;z-index:2147483647;background:var(--rssb-bg-page)";
      document.body.append(stage);
      const out = [];
      [36, 40, 48].forEach((h, i) => {
        const src = pick(h);
        if (!src) return;
        const b = src.cloneNode(true);
        b.style.cssText = `position:absolute;left:${40 + i * 240}px;top:40px;width:160px`;
        b.removeAttribute("id");
        stage.append(b);
        out.push({ h, x: 40 + i * 240, y: 40, w: 160 });
      });
      const pageColour = getComputedStyle(stage).backgroundColor;
      const probe = document.createElement("div");
      probe.style.color = "var(--rssb-border-action)";
      stage.append(probe);
      const border = getComputedStyle(probe).color;
      probe.remove();
      return { out, pageColour, border };
    });
    await page.mouse.move(890, 390);
    const png = await page.screenshot({ clip: { x: 0, y: 0, width: 900, height: 200 } });
    const res = await page.evaluate(async ({ b64, rig, dpr }) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const cv = document.createElement("canvas");
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      const g = cv.getContext("2d");
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, cv.width, cv.height).data;
      const px = (x, y) => [0, 1, 2].map((k) => data[(y * cv.width + x) * 4 + k]);
      const rgb = (s) => s.match(/\d+/g).slice(0, 3).map(Number);
      const P = rgb(rig.pageColour), B = rgb(rig.border);
      // How far a pixel is from the line page -> border (a blend of the two), and where on it.
      const onLine = (c) => {
        const d = [0, 1, 2].map((k) => B[k] - P[k]);
        const len = d.reduce((a, v) => a + v * v, 0);
        const t = Math.max(0, Math.min(1, [0, 1, 2].reduce((a, k) => a + (c[k] - P[k]) * d[k], 0) / len));
        const res = Math.hypot(...[0, 1, 2].map((k) => c[k] - (P[k] + t * d[k])));
        return { t, res };
      };
      const sat = (c) => Math.max(...c) - Math.min(...c);
      const kind = (c) => {
        const { t, res } = onLine(c);
        if (res < 22 && t < 0.15) return "page";
        if (sat(c) < 24 && Math.hypot(...[0, 1, 2].map((k) => c[k] - P[k])) < 60) return "page"; // the grey drop under the button
        if (res < 22 && t > 0.8) return "border";
        if (res < 22) return "blend";
        return "fill";
      };
      const bad = [];
      for (const r of rig.out) {
        const L = r.x * dpr, T = r.y * dpr, R = (r.x + r.w) * dpr - 1, Bt = (r.y + r.h) * dpr - 1;
        // Corners: 14 CSS pixels along the diagonal, from 3 device pixels outside.
        for (const [name, x0, y0, dx, dy] of [["top-start", L - 3, T - 3, 1, 1], ["top-end", R + 3, T - 3, -1, 1], ["bottom-start", L - 3, Bt + 3, 1, -1], ["bottom-end", R + 3, Bt + 3, -1, -1]]) {
          const seq = [];
          for (let i = 0; i < 14 * dpr; i++) seq.push(kind(px(x0 + i * dx, y0 + i * dy)));
          const firstFill = seq.indexOf("fill");
          const firstBorder = seq.indexOf("border");
          const lastBorder = seq.lastIndexOf("border");
          const bottom = name.startsWith("bottom");
          // The bottom of the gradient is the border's colour: there the fill may read as border.
          if (firstBorder < 0 || (firstFill >= 0 && firstFill < firstBorder)) bad.push(`${r.h} ${name}: a fill pixel before the border (${seq.join(",")})`);
          else if (!bottom && firstFill >= 0 && lastBorder > firstFill) bad.push(`${r.h} ${name}: a second dark ring inside the fill (${seq.join(",")})`);
          else if (firstFill < 0 && !bottom) bad.push(`${r.h} ${name}: no fill reached (${seq.join(",")})`);
        }
        // Edges: count the border-coloured pixels across each edge (mid-width for top and bottom, a quarter down for the sides).
        const across = (x0, y0, dx, dy, n) => {
          const seq = [];
          for (let i = 0; i < n; i++) seq.push(kind(px(x0 + i * dx, y0 + i * dy)));
          return seq;
        };
        const mx = Math.round((L + R) / 2), qy = T + Math.round((Bt - T) / 4);
        for (const [name, seq] of [["top", across(mx, T - 3, 0, 1, 3 + 4 * dpr)], ["start", across(L - 3, qy, 1, 0, 3 + 4 * dpr)], ["end", across(R + 3, qy, -1, 0, 3 + 4 * dpr)]]) {
          const n = seq.filter((k) => k === "border").length;
          const ff = seq.indexOf("fill");
          if (n !== dpr || ff < 0 || seq.slice(0, ff).includes("fill") || seq.slice(ff).includes("border")) bad.push(`${r.h} ${name} edge: ${n} border pixels (want ${dpr}) (${seq.join(",")})`);
        }
        const below = across(mx, Bt + 3, 0, -1, 3 + 2 * dpr);
        if (below.slice(0, 3).some((k) => k === "fill")) bad.push(`${r.h} bottom edge: fill outside the border (${below.join(",")})`);
      }
      return { n: rig.out.length, bad };
    }, { b64: png.toString("base64"), rig, dpr });
    check(res.n === 3 && res.bad.length === 0, `${theme} ${dpr}x: sm, md and lg primary corners go page, border, fill with one concentric edge; one border pixel row on the top, start and end edges; no fill outside the border`, res.bad.slice(0, 6));
    await ctx.close();
  }
}

section("ON-BRAND FINISH (a boundary on the gradient: lit edge all round and a small drop)");
for (const theme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, PAGE, { reducedMotion: "reduce", colorScheme: theme });
  const probe = await page.evaluate(() => {
    const d = document.createElement("div");
    document.body.append(d);
    d.style.borderColor = "var(--rssb-border-on-brand-edge)";
    d.style.boxShadow = "var(--rssb-shadow-on-brand-rest)";
    const out = { edge: getComputedStyle(d).borderTopColor, drop: getComputedStyle(d).boxShadow };
    d.remove();
    return out;
  });
  const btn = page.locator('button[data-rssb="button"][data-variant="on-brand"]:not([data-disabled])').first();
  await btn.scrollIntoViewIfNeeded();
  const rest = await btn.evaluate((b) => {
    const cs = getComputedStyle(b);
    return { w: cs.borderTopWidth, edge: [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor], shadow: cs.boxShadow, h: Math.round(b.getBoundingClientRect().height) };
  });
  check(rest.w === "1px" && rest.edge.every((c) => c === probe.edge), `${theme}: on-brand has a 1 pixel lit edge all round in border-on-brand-edge (${rest.edge.join(" / ")}; token ${probe.edge})`);
  check(rest.shadow.endsWith(probe.drop), `${theme}: on-brand has the small drop at rest, shadow-on-brand-rest (${rest.shadow})`);
  check(rest.h === 40, `${theme}: on-brand md stays 40 high (${rest.h})`);
  const box = await btn.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  const pressed = await btn.evaluate((b) => ({ shadow: getComputedStyle(b).boxShadow, edge: getComputedStyle(b).borderTopColor }));
  await page.mouse.up();
  check(!pressed.shadow.includes("1px 2px") && pressed.edge === probe.edge, `${theme}: pressed, the drop goes and the edge stays (${JSON.stringify(pressed)})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Button");
