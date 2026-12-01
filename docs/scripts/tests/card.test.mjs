// Card checks, run by npm run test:components (or: npm run test:components -- --only card).
// Fixtures: /components/card/fixtures, one [data-case] per variant x padding (every slot: eyebrow,
// title, description, body, header action, footer), title sizes, a section card, link cards, a link
// card given an action, selectable radio cards per size x state (default, checked, error, disabled,
// option-disabled), a follow-up field, a grid of selectable cards, checkbox cards and long French
// labels, icon cards (radio-icon, radio-icon-sm) and checkbox cards with a price. Covers: the colour table (edge, no shadow), rendered colours against the tokens in both
// themes, radius, padding (24 / 16 by breakpoint, content measured from the outer edge), the 8 gap
// and the 16 footer gap, type styles, heading levels, the section's name, the link card (one link
// named by the title, described by the description, stretched over the card, chevron, hover edge,
// focus ring round the card, Enter follows it), selectable cards (a press anywhere chooses, arrow
// keys, the tint and edge, the description colour, hover edge, disabled, error wiring, 12 apart,
// the follow-up field is reachable, checkbox cards), contrast of the chosen card in both themes,
// size parity of the header action (36), the footer action (a link Button whose label starts at the
// content edge, in line with the title), the subtle fill one step darker than the card in both
// themes (bg-subtle in light, bg-page in dark), long labels at 390, console errors and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/card/fixtures";
const src = readFileSync(path.join(DOCS, "registry/ui/card.tsx"), "utf8");
const table = Object.fromEntries(parseStateTable(src).map((v) => [v.name, v.c]));

section("SOURCE");
await registryUsesPreset("card");
check(Object.keys(table).join() === "outline,subtle", "the colour table has exactly the outline and subtle variants", [Object.keys(table).join()]);
check(table.outline?.bg === "bg-surface" && table.outline?.border === "border-default" && table.subtle?.bg === "bg-subtle" && table.subtle?.bgDark === "bg-page" && !table.subtle?.border, "outline is bg-surface with a border-default edge; subtle is bg-subtle (bg-page in dark) with no edge", [JSON.stringify(table)]);
check(!/\bshadow-(subtle|float|control)\b/.test(src), "Card draws no shadow (the edge separates it)");
check(!/asChild/.test(src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")), "Card has no asChild: a link card is CardTitle href");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const kase = (page, k) => page.locator(`[data-case="${k}"]`);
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
const tokens = async (page, names) => Object.fromEntries(await Promise.all(names.map(async (n) => [n, await tokenColour(page, n)])));
const NAMES = ["bg-page", "text-link", "bg-surface", "bg-subtle", "border-default", "border-strong", "border-selected", "bg-primary-subtle", "text-primary", "text-secondary", "text-muted", "border-focus", "icon-default"];

/** Luminance contrast of two computed rgb() colours. */
const contrastFn = `(a, b) => {
  const rgb = (s) => s.match(/[\\d.]+/g).slice(0, 3).map(Number);
  const lum = ([r, g, b]) => { const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const [l1, l2] = [lum(rgb(a)), lum(rgb(b))].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}`;

section("SURFACE, PADDING AND PARTS (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const t = await tokens(page, NAMES);
  for (const variant of ["outline", "subtle"])
    for (const padding of ["responsive", "md"]) {
      const m = await kase(page, `${variant}-${padding}`)
        .locator('[data-rssb="card"]')
        .evaluate((card) => {
          const cs = getComputedStyle(card);
          const r = card.getBoundingClientRect();
          const q = (sel) => card.querySelector(sel);
          const box = (el) => el.getBoundingClientRect();
          const header = q('[data-part="header"]');
          const body = header.nextElementSibling;
          const footer = q('[data-part="footer"]');
          const eyebrow = q('[data-part="eyebrow"]');
          const title = q('[data-part="title"]');
          const description = q('[data-part="description"]');
          const action = q('[data-part="action"] button');
          const footerAction = q('[data-part="footer"] [data-rssb="button"]');
          // The footer label's first letter: a range over its text node.
          const text = [...footerAction.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
          const range = document.createRange();
          range.selectNodeContents(text);
          const st = (el) => {
            const s = getComputedStyle(el);
            return `${s.fontSize}/${s.lineHeight}/${s.fontWeight}`;
          };
          return {
            bg: cs.backgroundColor,
            edge: cs.borderTopColor,
            edgeWidth: cs.borderTopWidth,
            radius: cs.borderTopLeftRadius,
            shadow: cs.boxShadow,
            insetLeft: Math.round(box(eyebrow).left - r.left),
            insetTop: Math.round(box(eyebrow).top - r.top),
            insetBottom: Math.round(r.bottom - box(footer).bottom),
            headerToBody: Math.round(box(body).top - box(header).bottom),
            bodyToFooter: Math.round(box(footer).top - box(body).bottom),
            stack: [Math.round(box(title).top - box(eyebrow).bottom), Math.round(box(description).top - box(title).bottom)],
            eyebrow: [getComputedStyle(eyebrow).color, st(eyebrow), eyebrow.tagName],
            title: [getComputedStyle(title).color, st(title), title.tagName],
            description: [getComputedStyle(description).color, st(description)],
            actionHeight: Math.round(box(action).height),
            actionTop: Math.round(box(action).top - box(header).top),
            actionRight: Math.round(r.right - box(action).right),
            footer: {
              buttonLeft: Math.round(box(footerAction).left - box(title).left),
              labelLeft: Math.round(range.getBoundingClientRect().left - box(title).left),
              height: Math.round(box(footerAction).height),
              colour: getComputedStyle(footerAction).color,
              underline: getComputedStyle(footerAction).textDecorationLine,
              type: `${getComputedStyle(footerAction).fontSize}/${getComputedStyle(footerAction).lineHeight}/${getComputedStyle(footerAction).fontWeight}`,
            },
          };
        });
      const inset = padding === "responsive" ? 24 : 16;
      const edgeOk = variant === "outline" ? m.edge === t["border-default"] : m.edge === "rgba(0, 0, 0, 0)";
      check(m.bg === t[variant === "outline" ? "bg-surface" : "bg-subtle"] && edgeOk && m.edgeWidth === "1px", `${variant}: ${variant === "outline" ? "bg-surface with a 1px border-default edge" : "bg-subtle, transparent edge"}`, [JSON.stringify(m)]);
      const radius = variant === "outline" ? "16px" : "12px";
      check(m.radius === radius && m.shadow === "none", `${variant}: ${variant === "outline" ? "radius-xl (16), a page-level card" : "radius-lg (12), a tile inside a card"}, no shadow`, [m.radius, m.shadow]);
      check(m.insetLeft === inset && m.insetTop === inset && m.insetBottom === inset && m.actionRight === inset, `${variant} ${padding}: content ${inset} from the outer edge at 1440 (the edge included)`, [JSON.stringify(m)]);
      check(m.headerToBody === 8 && m.bodyToFooter === 16, `${variant} ${padding}: parts 8 apart, the footer 16 under the content`, [`${m.headerToBody} / ${m.bodyToFooter}`]);
      check(m.stack.join() === "4,4", `${variant} ${padding}: eyebrow, title and description 4 apart`, [m.stack.join()]);
      check(
        m.eyebrow[0] === t["text-secondary"] && m.eyebrow[1] === "14px/20px/500" && m.title[0] === t["text-primary"] && m.title[1] === "16px/24px/700" && m.title[2] === "H3" && m.description[0] === t["text-secondary"] && m.description[1] === "14px/20px/400",
        `${variant} ${padding}: eyebrow caption-medium text-secondary, title an h3 in content-bold text-primary, description caption-regular text-secondary`,
        [JSON.stringify([m.eyebrow, m.title, m.description])],
      );
      check(
        m.footer.buttonLeft === 0 && m.footer.labelLeft === 0 && m.footer.height === 20 && m.footer.colour === t["text-link"] && m.footer.underline === "underline" && m.footer.type === "14px/20px/700",
        `${variant} ${padding}: the footer action is a link sm Button whose label starts at the content edge, in line with the title (underlined text-link, caption-bold, 20 tall)`,
        [JSON.stringify(m.footer)],
      );
      check(m.actionHeight === 36 && m.actionTop === 0, `${variant} ${padding}: the header action is a 36 (sm) Button at the top of the header, at its end`, [`${m.actionHeight} / top ${m.actionTop}`]);
    }
  const lg = await kase(page, "title-sizes").locator('[data-part="title"]').evaluateAll((els) => els.map((e) => `${e.tagName} ${getComputedStyle(e).fontSize}/${getComputedStyle(e).lineHeight}/${getComputedStyle(e).fontWeight}`));
  check(lg.join() === "H3 16px/24px/700,H2 24px/32px/700", "CardTitle size md is content-bold, lg is feature-bold; as sets the heading level", lg);
  const region = await page.getByRole("region", { name: "Your dependants", exact: true }).count();
  const divs = await kase(page, "outline-responsive").locator('[data-rssb="card"]').evaluate((el) => el.tagName + (el.hasAttribute("aria-labelledby") ? " labelled" : ""));
  check(region === 1 && divs === "DIV", 'as="section" is a region named by its title; the default card is a plain div', [`regions ${region}`, divs]);
  await ctx.close();
}

section("RESPONSIVE PADDING (390)");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  for (const padding of ["responsive", "md"]) {
    const inset = await kase(page, `outline-${padding}`)
      .locator('[data-rssb="card"]')
      .evaluate((card) => Math.round(card.querySelector('[data-part="eyebrow"]').getBoundingClientRect().left - card.getBoundingClientRect().left));
    check(inset === 16, `outline ${padding}: content 16 from the edge below the sm breakpoint`, [String(inset)]);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 0, `no sideways scroll at 390 (${overflow})`);
  const long = await kase(page, "long").evaluate((el) => {
    const card = el.querySelector('[data-rssb="card"]');
    const r = card.getBoundingClientRect();
    const action = card.querySelector('[data-part="action"]').getBoundingClientRect();
    const title = card.querySelector('[data-part="title"]').getBoundingClientRect();
    const radio = el.querySelector('[data-rssb="card-selectable"]');
    const circle = radio.querySelector('[data-part="circle"]').getBoundingClientRect();
    const label = radio.querySelector('[data-part="label"]').getBoundingClientRect();
    return {
      inside: action.right <= r.right + 0.5 && action.left >= r.left,
      actionTop: Math.round(action.top - card.querySelector('[data-part="header"]').getBoundingClientRect().top),
      titleLines: Math.round(title.height / 24),
      labelLines: Math.round(label.height / 24),
      circleLevel: Math.round(circle.top - label.top),
      overflow: [...el.querySelectorAll("*")].some((n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== "visible"),
    };
  });
  check(long.inside && long.actionTop === 0 && long.titleLines >= 2 && long.labelLines >= 2 && long.circleLevel === 2 && !long.overflow, "long French labels at 390: the title and option labels wrap, the action stays at the top inside the card, the radio stays level with the first line", [JSON.stringify(long)]);
  await ctx.close();
}

section("LINK CARD");
{
  const { ctx, page } = await open(browser, FIX);
  const t = await tokens(page, NAMES);
  const card = kase(page, "link").locator('[data-rssb="card"]').first();
  const link = page.getByRole("link", { name: "Claim CLM-2026-0142", exact: true });
  check((await link.count()) === 1, "the link card is one link named by its title alone");
  await card.scrollIntoViewIfNeeded();
  const wiring = await card.evaluate((c) => {
    const a = c.querySelector("a");
    const r = c.getBoundingClientRect();
    // Just inside each edge (clear of the rounded corners): top, end, bottom, start.
    const corners = [
      [r.left + 16, r.top + 3],
      [r.right - 3, r.top + r.height / 2],
      [r.left + r.width / 2, r.bottom - 3],
      [r.left + 3, r.bottom - 16],
    ].map(([x, y]) => document.elementFromPoint(x, y) === a);
    const chevron = c.querySelector('[data-part="chevron"]');
    const header = c.querySelector('[data-part="header"]').getBoundingClientRect();
    return {
      inHeading: a.parentElement.tagName,
      described: (a.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" "),
      corners,
      links: c.querySelectorAll("a, button").length,
      chevron: chevron && {
        icon: chevron.querySelector("svg")?.getAttribute("data-icon"),
        size: Math.round(chevron.querySelector("svg").getBoundingClientRect().width),
        colour: getComputedStyle(chevron).color,
        hidden: chevron.querySelector("svg").getAttribute("aria-hidden"),
        atEnd: Math.round(header.right - chevron.getBoundingClientRect().right),
      },
      edge: getComputedStyle(c).borderTopColor,
    };
  });
  check(wiring.inHeading === "H3" && wiring.described === "Submitted on 3 November 2026", "the link sits in the title heading and is described by the card's description (aria-describedby)", [JSON.stringify(wiring)]);
  check(wiring.corners.every(Boolean) && wiring.links === 1, "the link is stretched over the whole card (a point just inside each edge hits the link); nothing else is interactive", [JSON.stringify(wiring.corners)]);
  check(wiring.chevron?.icon === "chevron-right" && wiring.chevron.size === 20 && wiring.chevron.colour === t["icon-default"] && wiring.chevron.hidden === "true" && wiring.chevron.atEnd === 0, "the header ends with a decorative chevron-right, 20, icon-default", [JSON.stringify(wiring.chevron)]);
  check(wiring.edge === t["border-default"], "at rest the link card has the border-default edge");
  await card.scrollIntoViewIfNeeded();
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width - 30, box.y + box.height - 6);
  await page.waitForTimeout(250);
  const hover = await card.evaluate((c) => ({ edge: getComputedStyle(c).borderTopColor, bg: getComputedStyle(c).backgroundColor, cursor: getComputedStyle(document.elementFromPoint(c.getBoundingClientRect().right - 30, c.getBoundingClientRect().bottom - 6)).cursor }));
  check(hover.edge === t["border-strong"] && hover.bg === t["bg-surface"] && hover.cursor === "pointer", "hover anywhere on a link card: the edge turns border-strong, the fill stays, the pointer is a hand", [JSON.stringify(hover)]);
  const staticHover = await kase(page, "outline-responsive").locator('[data-rssb="card"]').evaluate(async (c) => getComputedStyle(c).borderTopColor);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
  // Keyboard: Tab to the link; the ring is drawn round the card, the link's own outline gives way.
  await page.locator('[data-case="title-sizes"]').evaluate((el) => el.scrollIntoView());
  await link.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const focus = await card.evaluate((c) => {
    const cs = getComputedStyle(c);
    const a = getComputedStyle(c.querySelector("a"));
    return { focused: document.activeElement === c.querySelector("a"), style: cs.outlineStyle, width: cs.outlineWidth, colour: cs.outlineColor, offset: cs.outlineOffset, linkOutline: a.outlineStyle === "none" || a.outlineColor === "rgba(0, 0, 0, 0)" };
  });
  check(focus.focused && focus.style === "solid" && focus.width === "2px" && focus.offset === "2px" && focus.colour === t["border-focus"] && focus.linkOutline, "keyboard focus on the link draws the 2px border-focus ring 2px round the whole card", [JSON.stringify(focus)]);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(200);
  check((await page.evaluate(() => location.hash)) === "#claim-0142", "Enter follows the link");
  check(staticHover === t["border-default"], "a static card keeps its edge (no hover state)");
  const dropped = await kase(page, "link-with-action").evaluate((el) => ({ action: el.querySelector('[data-part="action"]') !== null, buttons: el.querySelectorAll("button").length }));
  check(!dropped.action && dropped.buttons === 0, "a link card never renders a header action (one link, nothing else interactive)", [JSON.stringify(dropped)]);
  await ctx.close();
}

section("MEDIA: A CARD WITH A PICTURE");
for (const [width, colorScheme] of [[1440, "light"], [1440, "dark"], [390, "light"]]) {
  const { ctx, page } = await open(browser, FIX, { width, colorScheme });
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r))))));
  const m = await page.evaluate(() => {
    const read = (k) => {
      const c = document.querySelector(`[data-case="${k}"] [data-rssb="card"]`);
      const r = c.getBoundingClientRect();
      const bw = parseFloat(getComputedStyle(c).borderTopWidth);
      const box = c.querySelector('[data-rssb="card-media"]');
      const img = box.querySelector("img");
      const b = box.getBoundingClientRect();
      const body = c.querySelector('[data-part="body"]').getBoundingClientRect();
      const title = c.querySelector('[data-part="title"]').getBoundingClientRect();
      return {
        overflow: getComputedStyle(c).overflow,
        radius: getComputedStyle(c).borderTopLeftRadius,
        top: Math.round(b.top - r.top - bw),
        start: Math.round(b.left - r.left - bw),
        w: Math.round(b.width),
        h: Math.round(b.height),
        cardW: Math.round(r.width - 2 * bw),
        fit: getComputedStyle(img).objectFit,
        alt: img.getAttribute("alt"),
        titleInset: Math.round(title.left - body.left - parseFloat(getComputedStyle(c.querySelector('[data-part="body"]')).paddingLeft)),
        bodyTop: Math.round(body.top - b.bottom),
        side: Math.round(body.left - b.right),
        links: c.querySelectorAll("a").length,
        imgInLink: Boolean(img.closest("a")),
        cover: (() => {
          const a = c.querySelector("a");
          if (!a) return null;
          box.scrollIntoView({ block: "center" });
          const bb = box.getBoundingClientRect();
          return document.elementFromPoint(bb.left + bb.width / 2, bb.top + bb.height / 2) === a;
        })(),
      };
    };
    return { top: read("media-top"), start: read("media-start"), subtle: read("media-subtle"), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  const tag = `${width} ${colorScheme}`;
  check(m.top.overflow === "hidden" && m.top.radius === "16px" && m.top.top === 0 && m.top.start === 0 && m.top.w === m.top.cardW, `${tag}: top: the picture runs to the card's edges under its rounded corners (${JSON.stringify(m.top)})`);
  check(Math.abs(m.top.h - (m.top.w * 9) / 16) <= 1 && m.top.fit === "cover", `${tag}: 16:9, cropped to cover (${m.top.w} x ${m.top.h})`);
  check(m.top.alt === "" && m.top.links === 1 && !m.top.imgInLink && m.top.cover === true, `${tag}: a link card stays one link: the picture is decorative (alt="") and the title's link covers it`);
  check(m.top.bodyTop === 0 && (m.top.titleInset === 0), `${tag}: the content sits in the padded body under the picture`);
  if (width === 1440) {
    check(m.start.top === 0 && m.start.start === 0 && Math.abs(m.start.w - (m.start.cardW * 2) / 5) <= 1 && m.start.side === 0 && m.start.h >= (m.start.w * 3) / 4 - 1, `${tag}: start: the picture takes two fifths of the card at its start, at least its 4:3 height (${m.start.w} of ${m.start.cardW}, ${m.start.h} tall)`);
  } else {
    check(m.start.top === 0 && m.start.w === m.start.cardW && Math.abs(m.start.h - (m.start.w * 3) / 4) <= 1, `${tag}: start goes on top below 640, at 4:3 (${m.start.w} x ${m.start.h})`);
  }
  check(m.start.alt === "A ladder against a wall on a building site", `${tag}: a picture with meaning keeps its alt`);
  check(m.subtle.radius === "12px" && m.subtle.top === 0 && Math.abs(m.subtle.h - (m.subtle.w * 3) / 4) <= 1, `${tag}: subtle: radius-lg, 4:3 (${m.subtle.w} x ${m.subtle.h})`);
  check(m.over <= 0, `${tag}: no sideways scroll`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/dashboard/employer");
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-rssb="card"][data-media]')];
    return { n: cards.length, oneLink: cards.every((c) => c.querySelectorAll("a").length === 1), heights: [...new Set(cards.map((c) => Math.round(c.querySelector('[data-rssb="card-media"]').getBoundingClientRect().height)))].length };
  });
  check(r.n === 3 && r.oneLink && r.heights === 1, `real page /screens/dashboard/employer: three news link cards, one link each, pictures one height (${JSON.stringify(r)})`);
  await ctx.close();
}

section("SELECTABLE CARDS");
{
  const { ctx, page } = await open(browser, FIX);
  const t = await tokens(page, NAMES);
  const cards = (k) => kase(page, k).locator('[data-rssb="card-selectable"]');
  const look = (loc) =>
    loc.evaluate((c) => {
      const cs = getComputedStyle(c);
      const d = c.querySelector('[data-part="description"]');
      return { bg: cs.backgroundColor, edge: cs.borderTopColor, width: cs.borderTopWidth, radius: cs.borderTopLeftRadius, description: d ? getComputedStyle(d).color : null, checked: c.querySelector("input").checked };
    });

  const geo = await cards("radio-md-default").evaluateAll((els) =>
    els.map((c) => {
      const r = c.getBoundingClientRect();
      const circle = c.querySelector('[data-part="circle"]').getBoundingClientRect();
      const label = c.querySelector('[data-part="label"]').getBoundingClientRect();
      return { left: Math.round(circle.left - r.left), top: Math.round(label.top - r.top), bottom: Math.round(r.bottom - (c.querySelector('[data-part="description"]') ?? c.querySelector('[data-part="label"]')).getBoundingClientRect().bottom), y: r.top, end: r.bottom };
    }),
  );
  const gaps = geo.slice(1).map((g, i) => Math.round(g.y - geo[i].end));
  check(geo.every((g) => g.left === 16) && geo[0].top === 16, "the radio sits 16 from the card's left edge and the label 16 from its top (Untitled radio cards)", [JSON.stringify(geo)]);
  check(gaps.every((g) => g === 12), "cards stacked in a group are 12 apart", [gaps.join()]);
  const rest = await look(cards("radio-md-default").first());
  check(rest.bg === t["bg-surface"] && rest.edge === t["border-default"] && rest.width === "1px" && rest.radius === "12px" && rest.description === t["text-muted"], "at rest: bg-surface, 1px border-default edge, radius 12; the description in the option's text-muted", [JSON.stringify(rest)]);
  const chosen = await look(cards("radio-md-checked").first());
  check(chosen.checked && chosen.bg === t["bg-primary-subtle"] && chosen.edge === t["border-selected"] && chosen.width === "1px" && chosen.description === t["text-primary"], "chosen: the checked radio, bg-primary-subtle, a 1px border-selected edge (no width change), the description text-primary", [JSON.stringify(chosen)]);
  const visible = await kase(page, "radio-md-default").locator('[data-part="circle"]').evaluateAll((els) => els.every((e) => e.getBoundingClientRect().width === 20 && getComputedStyle(e).visibility === "visible"));
  check(visible, "the radio is visible in every card, chosen or not");

  // Pointer: a press on the card's far corner (padding, outside the words) chooses it.
  const third = cards("radio-md-default").nth(2);
  await third.scrollIntoViewIfNeeded();
  const b3 = await third.boundingBox();
  await page.mouse.move(b3.x + b3.width - 6, b3.y + 6);
  await page.waitForTimeout(250);
  const hover = await look(third);
  check(hover.edge === t["border-strong"], "hover anywhere on a card that can be chosen: the edge turns border-strong", [JSON.stringify(hover)]);
  await page.mouse.click(b3.x + b3.width - 6, b3.y + 6);
  await page.waitForTimeout(250);
  const picked = await look(third);
  check(picked.checked && picked.bg === t["bg-primary-subtle"], "a press on the card's corner chooses its option and the card takes the tint", [JSON.stringify(picked)]);
  // Keyboard: the native radio group (arrow keys move and choose).
  await kase(page, "radio-md-default").locator('input[type="radio"]').nth(2).focus();
  await page.keyboard.press("ArrowUp");
  const keyed = await kase(page, "radio-md-default").locator("input:checked").getAttribute("value");
  const ring = await page.evaluate(() => {
    const a = document.activeElement;
    const cs = getComputedStyle(a);
    return { value: a.value, outline: `${cs.outlineStyle} ${cs.outlineWidth}` };
  });
  check(keyed === "bank" && ring.value === "bank" && ring.outline === "solid 2px", "arrow keys move and choose between cards; the radio inside draws the focus ring", [keyed, JSON.stringify(ring)]);
  const aria = await kase(page, "radio-md-default").evaluate((el) => ({
    cardRoles: [...el.querySelectorAll('[data-rssb="card-selectable"]')].map((c) => c.getAttribute("role") ?? "" + (c.getAttribute("tabindex") ?? "")).join(""),
    name: el.querySelector("input").getAttribute("aria-labelledby") && document.getElementById(el.querySelector("input").getAttribute("aria-labelledby")).textContent,
  }));
  check(aria.cardRoles === "" && aria.name === "Mobile money", "the card adds no role or tabindex; the radio is named by its label", [JSON.stringify(aria)]);

  // Disabled option: bg-subtle, no hover, a press does nothing.
  const off = cards("radio-md-option-disabled").nth(1);
  await off.scrollIntoViewIfNeeded();
  const bo = await off.boundingBox();
  await page.mouse.click(bo.x + bo.width - 6, bo.y + 6);
  await page.waitForTimeout(250);
  const offLook = await look(off);
  check(!offLook.checked && offLook.bg === t["bg-subtle"] && offLook.edge === t["border-default"] && offLook.description === t["text-muted"], "a disabled option: bg-subtle fill, border-default edge, no hover, a press does nothing; its description keeps text-muted", [JSON.stringify(offLook)]);
  const groupOff = await look(cards("radio-md-disabled").first());
  check(groupOff.checked && groupOff.bg === t["bg-subtle"], "a disabled group: every card bg-subtle, the chosen one keeps its (faded) checked radio", [JSON.stringify(groupOff)]);

  // Error: legend, hint, cards, error; the error under the cards, every radio invalid.
  const err = await kase(page, "radio-md-error").locator("fieldset").first().evaluate((fs) => {
    const ids = (fs.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id));
    const last = [...fs.querySelectorAll('[data-rssb="card-selectable"]')].pop().getBoundingClientRect();
    return { kinds: ids.map((e) => e?.getAttribute("data-rssb")).join(), below: ids[1].getBoundingClientRect().top >= last.bottom, invalid: [...fs.querySelectorAll("input")].every((i) => i.getAttribute("aria-invalid") === "true") };
  });
  check(err.kinds === "field-hint,field-error" && err.below && err.invalid, "a group of selectable cards is a Fieldset: legend, hint, cards, then the error; every radio invalid", [JSON.stringify(err)]);

  // Follow-up field inside the chosen card: reachable by pointer and typed into.
  await kase(page, "radio-reveal").locator('input[value="momo"]').check({ force: true }); // the stretched label covers the circle by design
  const tel = kase(page, "radio-reveal").locator('input[type="tel"]');
  await tel.click();
  await page.keyboard.type("0788123456");
  check((await tel.inputValue()) === "0788123456" && (await kase(page, "radio-reveal").locator('input[value="momo"]').isChecked()), "the follow-up field inside the chosen card takes the pointer and the typing (it sits above the card's press area)");

  // Grid of your own: side by side at 1440, the grid's gap, no extra margin.
  const grid = await cards("radio-grid").evaluateAll((els) => els.map((e) => ({ x: Math.round(e.getBoundingClientRect().left), y: Math.round(e.getBoundingClientRect().top), mt: getComputedStyle(e).marginTop })));
  check(grid[0].y === grid[1].y && grid[1].x > grid[0].x && grid.every((g) => g.mt === "0px"), "in a grid inside the group, cards sit side by side with no margin of their own", [JSON.stringify(grid)]);

  // Checkbox cards.
  const box0 = await look(cards("checkbox").first());
  const box1 = cards("checkbox").nth(1);
  await box1.scrollIntoViewIfNeeded();
  const b1 = await box1.boundingBox();
  await page.mouse.click(b1.x + b1.width - 6, b1.y + b1.height - 6);
  await page.waitForTimeout(250);
  const box1Look = await look(box1);
  const box2 = cards("checkbox").nth(2);
  await box2.scrollIntoViewIfNeeded();
  const b2 = await box2.boundingBox();
  await page.mouse.click(b2.x + b2.width - 6, b2.y + 6);
  const box2Look = await look(box2);
  check(box0.checked && box0.bg === t["bg-primary-subtle"] && box1Look.checked && box1Look.edge === t["border-selected"] && !box2Look.checked && box2Look.bg === t["bg-subtle"], "checkbox cards: a press anywhere ticks, every ticked card takes the tint and edge, a disabled one ignores the press", [JSON.stringify([box0, box1Look, box2Look])]);
  await ctx.close();
}

section("DARK THEME AND CONTRAST OF THE CHOSEN CARD");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const t = await tokens(page, NAMES);
  const outline = await kase(page, "outline-responsive").locator('[data-rssb="card"]').evaluate((c) => [getComputedStyle(c).backgroundColor, getComputedStyle(c).borderTopColor]);
  check(outline[0] === t["bg-surface"] && outline[1] === t["border-default"], `${colorScheme}: the outline card reads bg-surface and border-default`, outline);
  // Subtle inside an outline card: one step darker than the card (bg-subtle in light, bg-page in
  // dark, where bg-subtle equals bg-surface), its text 4.5:1. The theme comes from the system
  // setting here (no data-theme), then from data-theme="dark".
  const subtle = await kase(page, "subtle-in-card").evaluate((el, fn) => {
    const ratio = eval(fn);
    const outer = el.querySelector('[data-variant="outline"]');
    const inner = el.querySelector('[data-variant="subtle"]');
    const fill = getComputedStyle(inner).backgroundColor;
    return {
      fill,
      step: ratio(fill, getComputedStyle(outer).backgroundColor),
      text: [...inner.querySelectorAll("dt, dd")].map((n) => ratio(getComputedStyle(n).color, fill)),
    };
  }, contrastFn);
  const want = colorScheme === "dark" ? "bg-page" : "bg-subtle";
  check(subtle.fill === t[want] && subtle.step >= 1.04 && subtle.text.every((r) => r >= 4.5), `${colorScheme} (system setting): a subtle group inside a card is ${want}, a visible step from the card (${subtle.step.toFixed(2)}:1), its text at least 4.5:1`, [JSON.stringify(subtle)]);
  if (colorScheme === "dark") {
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    const forced = await kase(page, "subtle-in-card").locator('[data-variant="subtle"]').evaluate((e) => getComputedStyle(e).backgroundColor);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    const light = await kase(page, "subtle-in-card").locator('[data-variant="subtle"]').evaluate((e) => getComputedStyle(e).backgroundColor);
    const lightSubtle = await tokenColour(page, "bg-subtle");
    await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    check(forced === t["bg-page"] && light === lightSubtle, 'data-theme="dark" gives the subtle group bg-page; data-theme="light" on a dark system gives it bg-subtle', [forced, light, lightSubtle]);
  }
  const pairs = await kase(page, "radio-md-checked").locator('[data-rssb="card-selectable"]').first().evaluate((c, fn) => {
    const ratio = eval(fn);
    const fill = getComputedStyle(c).backgroundColor;
    const circle = getComputedStyle(c.querySelector('[data-part="circle"]'));
    const visibleEdge = circle.borderTopColor === "rgba(0, 0, 0, 0)" ? circle.backgroundColor : circle.borderTopColor;
    return {
      label: ratio(getComputedStyle(c.querySelector('[data-part="label"]')).color, fill),
      description: ratio(getComputedStyle(c.querySelector('[data-part="description"]')).color, fill),
      edge: ratio(getComputedStyle(c).borderTopColor, fill),
      control: ratio(visibleEdge, fill),
    };
  }, contrastFn);
  check(pairs.label >= 4.5 && pairs.description >= 4.5 && pairs.edge >= 3 && pairs.control >= 3, `${colorScheme}: on the chosen card's tint the label and description are at least 4.5:1, the border-selected edge and the checked radio at least 3:1`, [JSON.stringify(pairs)]);
  await ctx.close();
}

section("ICON AND PRICE ON SELECTABLE CARDS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const t = await tokens(page, [...NAMES, "icon-brand", "text-neutral-disabled"]);
  const cards = (k) => kase(page, k).locator('[data-rssb="card-selectable"]');
  // Geometry: the shell at the start, 40 square, the control at the end of the card.
  const geo = await cards("radio-icon").first().evaluate((c) => {
    const r = c.getBoundingClientRect();
    const shell = c.querySelector('[data-part="icon"]');
    const s = shell.getBoundingClientRect();
    const circle = c.querySelector('[data-part="circle"]').getBoundingClientRect();
    const label = c.querySelector('[data-part="label"]').getBoundingClientRect();
    const svg = shell.querySelector("svg");
    return {
      shell: [Math.round(s.width), Math.round(s.height)],
      shellLeft: Math.round(s.left - r.left),
      shellTop: Math.round(s.top - label.top),
      controlEnd: Math.round(r.right - circle.right),
      wordsAfterShell: Math.round(label.left - s.right),
      controlAfterWords: circle.left > label.left,
      hidden: shell.getAttribute("aria-hidden"),
      bulk: svg?.getAttribute("data-variant"),
      size: svg ? Math.round(svg.getBoundingClientRect().width) : 0,
      shellBg: getComputedStyle(shell).backgroundColor,
      shellEdge: getComputedStyle(shell).borderTopColor,
      icon: getComputedStyle(shell).color,
    };
  });
  check(
    geo.shell.join() === "40,40" && geo.shellLeft === 16 && geo.shellTop === 0 && geo.controlEnd === 16 && geo.wordsAfterShell === 12 && geo.controlAfterWords,
    `${colorScheme}: icon card: a 40 shell 16 from the start, level with the label; the words 12 after it; the radio moved to the end, 16 from the edge`,
    [JSON.stringify(geo)],
  );
  check(geo.hidden === "true" && geo.bulk === "bulk" && geo.size === 20 && geo.shellBg === t["bg-surface"] && geo.shellEdge === t["border-default"] && geo.icon === t["icon-brand"], `${colorScheme}: the shell is decorative, bg-surface with a border-default edge, holding a bulk 20 icon in icon-brand`, [JSON.stringify(geo)]);
  // The chosen icon card keeps the shell on bg-surface; the price is in the name and text-primary on the tint.
  const chosen = await cards("radio-icon").first().evaluate((c) => {
    const input = c.querySelector("input");
    return {
      checked: input.checked,
      name: document.getElementById(input.getAttribute("aria-labelledby")).textContent,
      price: getComputedStyle(c.querySelector('[data-part="price"]')).color,
      shellBg: getComputedStyle(c.querySelector('[data-part="icon"]')).backgroundColor,
    };
  });
  check(chosen.checked && chosen.name === "Bank of Kigali, account ending 4521 Current account" && chosen.price === t["text-primary"] && chosen.shellBg === t["bg-surface"], `${colorScheme}: chosen icon card: the price is part of the radio's name and text-primary on the tint; the shell stays bg-surface`, [JSON.stringify(chosen)]);
  // Price at rest, sizes and disabled.
  const prices = await kase(page, "checkbox-price").evaluate((el) =>
    [...el.querySelectorAll('[data-rssb="card-selectable"]')].map((c) => {
      const p = getComputedStyle(c.querySelector('[data-part="price"]'));
      return { color: p.color, size: p.fontSize, weight: p.fontWeight, checked: c.querySelector("input").checked, disabled: c.querySelector("input").disabled };
    }),
  );
  check(prices[0].checked && prices[0].color === t["text-primary"] && prices[1].color === t["text-secondary"] && prices[1].size === "16px" && prices[1].weight === "400" && prices[2].disabled && prices[2].color === t["text-neutral-disabled"], `${colorScheme}: checkbox cards: price text-secondary content-regular at rest, text-primary when ticked, text-neutral-disabled when disabled`, [JSON.stringify(prices)]);
  const sm = await cards("radio-icon-sm").first().evaluate((c) => getComputedStyle(c.querySelector('[data-part="price"]')).fontSize);
  check(sm === "14px", `${colorScheme}: at sm the price is caption-regular (14)`, [sm]);
  if (colorScheme === "light") {
    // A press on the shell chooses the option; the follow-up field starts with the words and can be typed in.
    // The option's label covers the card, so a real press over the shell lands on it.
    await cards("radio-icon").nth(1).scrollIntoViewIfNeeded();
    const shellBox = await cards("radio-icon").nth(1).locator('[data-part="icon"]').boundingBox();
    await page.mouse.click(shellBox.x + shellBox.width / 2, shellBox.y + shellBox.height / 2);
    const momo = await cards("radio-icon").nth(1).locator("input[type=radio]").isChecked();
    const reveal = await cards("radio-icon").nth(1).evaluate((c) => {
      const r = c.querySelector('[data-part="reveal"]').getBoundingClientRect();
      const label = c.querySelector('[data-part="label"]').getBoundingClientRect();
      return Math.round(r.left - label.left);
    });
    await cards("radio-icon").nth(1).locator('input[type="tel"]').fill("0788123456");
    const typed = await cards("radio-icon").nth(1).locator('input[type="tel"]').inputValue();
    check(momo && reveal === 0 && typed === "0788123456", "a press on the icon shell chooses the card; its follow-up field starts where the words start and takes typing", [String(momo), String(reveal), typed]);
    // Keyboard: arrow keys move between icon cards, skipping the disabled one.
    await cards("radio-icon").first().locator("input").focus();
    await page.keyboard.press("ArrowDown");
    const focused = await page.evaluate(() => document.activeElement?.getAttribute("value"));
    check(focused === "momo", "arrow keys move between icon cards as between radios", [String(focused)]);
  }
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const fits = await kase(page, "radio-icon").evaluate((el) =>
    [...el.querySelectorAll('[data-rssb="card-selectable"]')].every((c) => c.scrollWidth <= c.clientWidth + 1 && c.getBoundingClientRect().right <= window.innerWidth),
  );
  check(fits, "390: icon cards fit the screen, the words wrap");
  await ctx.close();
}

section("LINK CARDS IN SERVER-RENDERED EXAMPLES (the chevron shows wherever a link card is drawn)");
{
  // The docs page's examples are server components: CardTitle reaches the client CardHeader as a
  // reference, so the chevron must come from the rendered link, not from comparing types.
  const { ctx, page } = await open(browser, "/components/card");
  const r = await page.evaluate(() =>
    [...document.querySelectorAll('[data-rssb="card"] [data-part="header"]')].map((h) => {
      const chev = h.querySelector(':scope > [data-part="chevron"]');
      const shown = Boolean(chev) && getComputedStyle(chev).display !== "none" && chev.getBoundingClientRect().width >= 20;
      return { link: Boolean(h.querySelector("[data-card-link]")), shown, title: h.querySelector('[data-part="title"]')?.textContent?.trim() };
    }),
  );
  const links = r.filter((x) => x.link);
  check(links.length >= 3 && links.every((x) => x.shown), `every link card on /components/card shows its chevron (${links.filter((x) => x.shown).length} of ${links.length})`, links.filter((x) => !x.shown).map((x) => x.title).slice(0, 4));
  check(r.filter((x) => !x.link).every((x) => !x.shown), "no card without a link shows a chevron", r.filter((x) => !x.link && x.shown).map((x) => x.title).slice(0, 4));
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/card");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/card");
await axe(browser, FIX);

await browser.close();
done("Card");
