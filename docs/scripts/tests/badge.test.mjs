// Badge checks, run by npm run test:components (or: npm run test:components -- --only badge).
// Fixtures: /components/badge/fixtures, one [data-case] per tone x size, with and without the
// icon, plus defaults, counts, long translated labels, a narrow row and pass-through attributes.
// A badge is read-only (no WAI-ARIA pattern applies): it is a <span>, never focusable, with no role.
// Covers element and keyboard (not in the tab order), sizes (24 / 28, 14/20 label at both, padding, radius),
// the fixed icon per tone (aria-hidden, 16, gap 4, none for neutral), rendered colours
// against the source's colour table in both themes, one line that is never truncated, attributes
// passed through, the docs page (every example in the rail and the markdown twin), console errors
// and axe.
import { readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";
import { parseStateTable } from "../lib/state-table.mjs";

const FIX = "/components/badge/fixtures";
const PAGE = "/components/badge";
const table = Object.fromEntries(parseStateTable(readFileSync(path.join(DOCS, "registry/ui/badge.tsx"), "utf8")).map((v) => [v.name, v.c]));
const TONES = ["neutral", "primary", "success", "warning", "error"];
const ICONS = { neutral: null, primary: "clock", success: "status-success", warning: "status-warning", error: "status-error" };
const SIZES = {
  sm: { h: 24, font: "14px", line: "20px", weight: "500", px: "8px", py: "2px", icon: 16 },
  md: { h: 28, font: "14px", line: "20px", weight: "500", px: "12px", py: "4px", icon: 16 },
};

section("SOURCE");
await registryUsesPreset("badge");
check(TONES.every((v) => table[v]?.bg && table[v]?.fg), "the colour table has a fill and a label for every tone", [JSON.stringify(table)]);
check(Object.values(table).every((c) => !c.border && !c.bgHover && !c.bgDisabled), "no edge, hover or disabled colours: a badge is read-only");
check(table.primary?.fg !== "text-link", "primary's label is not text-link (indigo text-link means a link)", [table.primary?.fg]);

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

/** A token's computed colour in the page (rgb string), through a probe element. */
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
const badge = (page, kase) => page.locator(`[data-case="${kase}"] [data-rssb="badge"]`);
const metrics = (loc) =>
  loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const svg = el.querySelector("svg");
    const ir = svg?.getBoundingClientRect();
    return {
      tag: el.tagName.toLowerCase(),
      role: el.getAttribute("role"),
      tabIndex: el.tabIndex,
      h: r.height,
      w: r.width,
      scrollW: el.scrollWidth,
      clientW: el.clientWidth,
      font: s.fontSize,
      line: s.lineHeight,
      weight: s.fontWeight,
      pl: s.paddingLeft,
      pr: s.paddingRight,
      pt: s.paddingTop,
      pb: s.paddingBottom,
      radius: s.borderTopLeftRadius,
      border: s.borderTopWidth,
      gap: s.columnGap,
      whiteSpace: s.whiteSpace,
      overflow: s.textOverflow,
      bg: s.backgroundColor,
      fg: s.color,
      icon: svg ? { name: svg.getAttribute("data-icon"), hidden: svg.getAttribute("aria-hidden"), w: ir.width, h: ir.height, colour: getComputedStyle(svg).color, first: el.firstElementChild === svg, centred: Math.abs(ir.top + ir.height / 2 - (r.top + r.height / 2)) <= 0.5 } : null,
    };
  });

section("ELEMENT AND KEYBOARD (read-only: no role, not focusable)");
{
  const { ctx, page } = await open(browser, FIX);
  const n = await page.locator('[data-rssb="badge"]').count();
  check(n >= 25, `the fixtures page renders ${n} badges`);
  const all = await page.locator('[data-rssb="badge"]').evaluateAll((els) => els.map((e) => ({ tag: e.tagName, role: e.getAttribute("role"), tab: e.tabIndex, label: e.getAttribute("aria-label") })));
  check(all.every((b) => b.tag === "SPAN" && b.role === null && b.tab === -1 && b.label === null), "every badge is a <span> with no role, no tabindex and no aria-label");
  // Tab through the page: focus never lands on or inside a badge.
  let hit = false;
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    hit ||= await page.evaluate(() => !!document.activeElement?.closest('[data-rssb="badge"]'));
  }
  check(!hit, "Tab never moves focus to a badge");
  const d = await badge(page, "default").evaluate((el) => ({ t: el.dataset.tone, v: el.dataset.variant, s: el.dataset.size }));
  check(d.t === "neutral" && d.v === "soft" && d.s === "sm", "defaults: tone neutral, variant soft, size sm", [JSON.stringify(d)]);
  const count = await page.locator('[data-case="count"]').evaluate((el) => el.textContent.replace(/\s+/g, " ").trim());
  check(count === "Messages 3 new", 'a count carries its noun for screen readers ("Messages 3 new")', [count]);
  await ctx.close();
}

section("SIZES (sm 24, md 28; 14/20 label at both; padding, radius-sm 4, no edge)");
{
  const { ctx, page } = await open(browser, FIX);
  for (const [size, want] of Object.entries(SIZES))
    for (const v of TONES) {
      const m = await metrics(badge(page, `${v}-${size}`));
      const ok = m.h === want.h && m.font === want.font && m.line === want.line && m.weight === want.weight && m.pl === want.px && m.pr === want.px && m.pt === want.py && m.pb === want.py && m.radius === "4px" && (m.border === "0px" || m.border === "");
      check(ok, `${v} ${size}: ${m.h} tall, ${m.font}/${m.line}/${m.weight}, padding ${m.pt} ${m.pl}, radius ${m.radius}, no edge`, [JSON.stringify(m)]);
    }
  await ctx.close();
}

section("ICON (showIcon: the tone's own icon, aria-hidden, 16 at both sizes, 4 from the label)");
{
  const { ctx, page } = await open(browser, FIX);
  for (const size of Object.keys(SIZES))
    for (const v of TONES) {
      const m = await metrics(badge(page, `${v}-${size}-icon`));
      const plain = await metrics(badge(page, `${v}-${size}`));
      if (!ICONS[v]) {
        check(m.icon === null, `${v} ${size}: showIcon draws no icon (neutral has none)`);
        continue;
      }
      const ok = m.icon?.name === ICONS[v] && m.icon.hidden === "true" && m.icon.w === SIZES[size].icon && m.icon.first && m.gap === "4px" && m.icon.colour === m.fg && m.icon.centred && m.h === SIZES[size].h;
      check(ok, `${v} ${size}: ${ICONS[v]} at ${SIZES[size].icon}, first, aria-hidden, label colour, centred, gap 4, height kept`, [JSON.stringify(m.icon), m.gap]);
      check(plain.icon === null, `${v} ${size}: no icon without showIcon`);
    }
  await ctx.close();
}

section("DOT (showDot: a 6 dot in an 8 box, label colour, text-muted for neutral, aria-hidden; the case statuses)");
{
  const { ctx, page } = await open(browser, FIX);
  const muted = await page.evaluate(() => { const e = document.createElement("span"); e.style.color = "var(--rssb-text-muted)"; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
  for (const size of Object.keys(SIZES))
    for (const v of TONES) {
      const d = await badge(page, `${v}-${size}-dot`).evaluate((el) => {
        const box = el.querySelector('[data-part="dot"]');
        const dot = box?.firstElementChild;
        const b = box?.getBoundingClientRect();
        const r = dot?.getBoundingClientRect();
        return box ? { first: el.firstElementChild === box, hidden: box.getAttribute("aria-hidden"), box: Math.round(b.width), dot: [Math.round(r.width), Math.round(r.height)], round: getComputedStyle(dot).borderTopLeftRadius, colour: getComputedStyle(dot).backgroundColor, fg: getComputedStyle(el).color, h: Math.round(el.getBoundingClientRect().height), icon: el.querySelector("svg") !== null } : null;
      });
      const want = v === "neutral" ? muted : d?.fg;
      check(d && d.first && d.hidden === "true" && d.box === 8 && d.dot.join() === "6,6" && d.colour === want && d.h === SIZES[size].h && !d.icon, `${v} ${size}: a 6 dot in an 8 box, first, aria-hidden, ${v === "neutral" ? "text-muted" : "label colour"}, height kept`, [JSON.stringify(d)]);
    }
  const statuses = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-case^="status-"] [data-rssb="badge"]')].map((b) => [b.textContent, b.getAttribute("data-tone") + (b.querySelector('[data-part="dot"]') ? "+dot" : "")])));
  const want = { pending: "neutral+dot", "in-review": "primary+dot", "changes-requested": "warning+dot", approved: "success+dot", rejected: "error+dot", paid: "success+dot" };
  check(JSON.stringify(statuses) === JSON.stringify(want), `case statuses take their tone from badgeStatusTones (${JSON.stringify(statuses)})`);
  await ctx.close();
}

section("COLOURS (rendered against the colour table, light and dark)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  for (const v of TONES) {
    const m = await metrics(badge(page, `${v}-md`));
    const bg = await tokenColour(page, table[v].bg, "backgroundColor");
    const fg = await tokenColour(page, table[v].fg);
    check(m.bg === bg && m.fg === fg, `${colorScheme} ${v}: fill ${table[v].bg}, label ${table[v].fg}`, [`got ${m.bg} / ${m.fg}, want ${bg} / ${fg}`]);
  }
  await ctx.close();
}

section("SOLID (variant=\"solid\": every tone takes its strong fill with white text, at least 4.5:1)");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const SOLID = [
    ["neutral", "bg-neutral-strong", "text-on-primary"],
    ["primary", "bg-primary", "text-on-primary"],
    ["success", "bg-success-strong", "text-on-success"],
    ["warning", "bg-warning-strong", "text-on-warning"],
    ["error", "bg-error", "text-on-error"],
  ];
  for (const [v, bgT, fgT] of SOLID) {
    check(table[v].bgSolid === bgT && table[v].fgSolid === fgT, `${v}: the colour table names ${bgT} / ${fgT} for solid (${table[v].bgSolid} / ${table[v].fgSolid})`);
    const m = await metrics(badge(page, `solid-${v}`));
    const app = await badge(page, `solid-${v}`).getAttribute("data-variant");
    check(app === "solid" && m.bg === (await tokenColour(page, bgT, "backgroundColor")) && m.fg === (await tokenColour(page, fgT)), `${colorScheme} ${v} solid: fill ${bgT}, label ${fgT}`, [`got ${m.bg} / ${m.fg}`]);
    const ratio = await badge(page, `solid-${v}`).evaluate((el) => {
      const lum = (c) => {
        const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const s = getComputedStyle(el);
      const [a, b] = [lum(s.color), lum(s.backgroundColor)];
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    check(ratio >= 4.5, `${colorScheme} ${v} solid: label ${ratio.toFixed(2)}:1 on its fill (4.5:1)`);
  }
  {
    // The solid neutral badge must not look like the soft one (in dark, neutral-700 is both bg-muted and bg-raised).
    const soft = await metrics(badge(page, "neutral-md"));
    const solid = await metrics(badge(page, "solid-neutral"));
    check(soft.bg !== solid.bg, `${colorScheme}: solid neutral fill differs from the soft neutral fill (${solid.bg} vs ${soft.bg})`);
  }
  const marks = await page.evaluate(() => {
    const icon = document.querySelector('[data-case="solid-error-icon"] [data-rssb="badge"]');
    const dot = document.querySelector('[data-case="solid-primary-dot"] [data-rssb="badge"]');
    return {
      icon: icon.querySelector("svg")?.dataset.icon,
      iconColour: getComputedStyle(icon.querySelector("svg")).color,
      label: getComputedStyle(icon).color,
      h: Math.round(icon.getBoundingClientRect().height),
      dot: getComputedStyle(dot.querySelector('[data-part="dot"]')).color,
      dotLabel: getComputedStyle(dot).color,
      radius: getComputedStyle(icon).borderTopLeftRadius,
    };
  });
  check(marks.icon === "status-error" && marks.iconColour === marks.label && marks.h === 28, `${colorScheme}: the icon still works and takes the white (${marks.icon}, md ${marks.h})`);
  check(marks.dot === marks.dotLabel, `${colorScheme}: the dot still works and takes the white`);
  check(marks.radius === "4px", `${colorScheme}: the same 4 corner (${marks.radius})`);
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, "/screens/record-detail/employer-sections");
  const r = await page.evaluate(() => [...document.querySelectorAll('[data-rssb="badge"][data-variant="solid"]')].map((b) => b.textContent));
  check(r.length === 1 && r[0].includes("Declaration overdue"), `real page /screens/record-detail/employer-sections: one solid badge, on the record header (${r.join(", ")})`);
  await ctx.close();
}

section("LONG LABELS (one line, hugs, never truncated)");
for (const width of [1440, 390]) {
  const { ctx, page } = await open(browser, FIX, { width });
  for (const kase of ["long-fr", "long-rw", "narrow"]) {
    const m = await metrics(badge(page, kase));
    const size = kase === "long-fr" ? "md" : "sm";
    check(m.h === SIZES[size].h && m.whiteSpace === "nowrap" && m.scrollW <= m.clientW && m.overflow !== "ellipsis", `${width} ${kase}: one line (${m.h} tall), full label shown (${m.scrollW} <= ${m.clientW})`, [JSON.stringify(m)]);
  }
  const lang = await page.locator('[data-case="long-fr"]').getAttribute("lang");
  check(lang === "fr", "a label in another language sits in a container with lang");
  await ctx.close();
}

section("ATTRIBUTES (pass through; className is layout only)");
{
  const { ctx, page } = await open(browser, FIX);
  const a = await page.locator("#claim-status").evaluate((el) => ({ title: el.title, rssb: el.dataset.rssb, ml: getComputedStyle(el).marginInlineStart, bg: el.className.includes("bg-success-subtle") }));
  check(a.rssb === "badge" && a.title === "Claim status" && a.ml === "8px" && a.bg, "id, title and className reach the span, beside the badge's own classes", [JSON.stringify(a)]);
  await ctx.close();
}

section("PAGE (every example in the rail, the markdown twin, centred previews)");
{
  const { ctx, page } = await open(browser, PAGE);
  const ids = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.id));
  const rail = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute("href").slice(1)));
  const examples = ids.filter((id) => !["badge-props", "badge-parts"].includes(id));
  check(examples.length >= 15, `${examples.length} example blocks on the page`, [examples.join(", ")]);
  const missing = examples.filter((id) => !rail.includes(id));
  check(missing.length === 0, "every example is in the On this page rail", missing);
  const md = await (await fetch(`${base}${PAGE}.md`)).text();
  const titles = await page.locator("section[aria-labelledby] h3[id]").evaluateAll((hs) => hs.map((h) => h.textContent.trim()));
  const notInTwin = titles.filter((t) => !md.includes(t));
  check(notInTwin.length === 0, "every example title is in the markdown twin", notInTwin);
  const frames = await page.locator("[data-example]").evaluateAll((els) => els.map((e) => e.getAttribute("data-example-width")));
  check(frames.length >= 17 && frames.every(Boolean), `every example is wrapped in ExampleWidth (${frames.length})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIX);

await browser.close();
done("Badge");
