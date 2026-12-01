// FeaturedIcon checks, run by npm run test:components (or: npm run test:components -- --only featured-icon).
// Fixtures: /components/featured-icon/fixtures. Covers: decorative (aria-hidden, no focus); sizes
// 32/40/48/64 with 16/20/24/24 icons; ring 24 inner circle (32 at xl) with a bold 16 icon; light and
// outline draw bulk icons, ring and solid bold; tone colours per style from the tokens; outline edge;
// light and dark; 390; Modal and Drawer draw their header icon with FeaturedIcon; console and axe.
import { readFileSync } from "node:fs";
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/featured-icon/fixtures";
section("SOURCE");
await registryUsesPreset("featured-icon");
{
  const modal = readFileSync(new URL("../../registry/ui/modal.tsx", import.meta.url), "utf8");
  const drawer = readFileSync(new URL("../../registry/ui/drawer.tsx", import.meta.url), "utf8");
  check(/<FeaturedIcon data-part="icon" icon=\{icon\} variant="ring" tone=\{iconTone\} size=\{result \? "2xl" : "xl"\} \/>/.test(modal) && !/iconShell/.test(modal), "ModalHeader draws its icon with FeaturedIcon (ring, xl; 2xl for a result)");
  check(/<FeaturedIcon data-part="icon" icon=\{icon\} variant="ring" tone=\{iconTone\} size="lg" \/>/.test(drawer) && !/iconShell/.test(drawer), "DrawerHeader draws its icon with FeaturedIcon (ring, lg)");
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const colourOf = (page, token, prop = "color") =>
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
const measure = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="featured-icon"]`).evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const inner = el.querySelector('[data-part="icon-inner"]');
    const svg = el.querySelector("svg");
    return {
      hidden: el.getAttribute("aria-hidden"),
      tab: el.tabIndex,
      w: Math.round(r.width),
      h: Math.round(r.height),
      bg: s.backgroundColor,
      color: s.color,
      radius: s.borderTopLeftRadius,
      bw: s.borderTopWidth,
      border: s.borderTopColor,
      svg: svg && Math.round(svg.getBoundingClientRect().width),
      variant: svg?.getAttribute("data-variant") ?? "linear",
      inner: inner && { w: Math.round(inner.getBoundingClientRect().width), bg: getComputedStyle(inner).backgroundColor, color: getComputedStyle(inner).color },
    };
  });

const TINT = { primary: ["bg-primary-subtle", "icon-brand"], success: ["bg-success-subtle", "text-success"], warning: ["bg-warning-subtle", "text-warning"], error: ["bg-error-subtle", "text-error"], neutral: ["bg-muted", "icon-strong"] };
const FILL = { primary: ["bg-primary", "text-on-primary"], success: ["bg-success", "text-on-success"], warning: ["bg-warning", "text-on-warning"], error: ["bg-error", "text-on-error"], neutral: ["bg-muted-hover", "icon-strong"] };

for (const scheme of ["light", "dark"]) {
  section(`TONES (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  for (const tone of Object.keys(TINT)) {
    const light = await measure(page, `light-${tone}`);
    check(light.bg === (await colourOf(page, TINT[tone][0], "backgroundColor")) && light.color === (await colourOf(page, TINT[tone][1])), `light ${tone}: ${TINT[tone][0]} with an ${TINT[tone][1]} icon`);
    const ring = await measure(page, `ring-${tone}`);
    check(ring.bg === (await colourOf(page, TINT[tone][0], "backgroundColor")) && ring.inner.bg === (await colourOf(page, FILL[tone][0], "backgroundColor")) && ring.inner.color === (await colourOf(page, FILL[tone][1])), `ring ${tone}: ${TINT[tone][0]} round a ${FILL[tone][0]} circle, ${FILL[tone][1]} icon`);
    const solid = await measure(page, `solid-${tone}`);
    check(solid.bg === (await colourOf(page, FILL[tone][0], "backgroundColor")) && solid.color === (await colourOf(page, FILL[tone][1])), `solid ${tone}: ${FILL[tone][0]} with a ${FILL[tone][1]} icon`);
    const outline = await measure(page, `outline-${tone}`);
    check(outline.bg === (await colourOf(page, "bg-surface", "backgroundColor")) && outline.color === (await colourOf(page, TINT[tone][1])) && outline.border === (await colourOf(page, "border-default", "borderTopColor")) && outline.bw === "1px", `outline ${tone}: bg-surface, 1px border-default edge, ${TINT[tone][1]} icon`);
  }
  await ctx.close();
}

section("SIZES AND ICONS");
{
  const { ctx, page } = await open(browser, FIX);
  const want = { sm: [32, 16], md: [40, 20], lg: [48, 24], xl: [64, 24] };
  for (const [s, [box, icon]] of Object.entries(want)) {
    const l = await measure(page, `light-size-${s}`);
    check(l.w === box && l.h === box && l.svg === icon && l.variant === "bulk" && l.radius === "9999px", `light ${s}: ${box} round, bulk ${icon} icon (${l.w}x${l.h}, ${l.svg}, ${l.variant})`);
    const r = await measure(page, `ring-size-${s}`);
    const inner = s === "xl" ? 32 : 24;
    check(r.w === box && r.inner.w === inner && r.svg === 16 && r.variant === "bold", `ring ${s}: ${box} outer, ${inner} inner, bold 16 icon (${r.w}, ${r.inner.w}, ${r.svg}, ${r.variant})`);
    const o = await measure(page, `outline-size-${s}`);
    const radius = { sm: "radius-md", md: "radius-md", lg: "radius-lg", xl: "radius-xl" }[s];
    check(o.w === box && o.radius === (await colourOf(page, radius, "borderTopLeftRadius")), `outline ${s}: ${box} square with ${radius} (${o.radius})`);
  }
  const solid = await measure(page, "solid-primary");
  check(solid.variant === "bold", "solid draws a bold icon");
  const md = await measure(page, "light-primary");
  check(md.hidden === "true" && md.tab === -1, "decorative: aria-hidden, never focusable");
  await ctx.close();
}

section("IN MODAL AND DRAWER");
{
  const { ctx, page } = await open(browser, "/components/featured-icon");
  await page.locator('[data-example="modal-header"] button').first().click();
  const m = await page.locator('[role="alertdialog"] [data-part="icon"]').evaluate((el) => ({ rssb: el.dataset.rssb, w: Math.round(el.getBoundingClientRect().width), inner: Math.round(el.querySelector('[data-part="icon-inner"]').getBoundingClientRect().width) }));
  check(m.rssb === "featured-icon" && m.w === 64 && m.inner === 32, `the Modal header icon is a FeaturedIcon, 64 round a 32 circle (${JSON.stringify(m)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  await page.locator('[data-example="drawer-header"] button').first().click();
  const d = await page.locator('[role="dialog"] [data-part="icon"]').evaluate((el) => ({ rssb: el.dataset.rssb, w: Math.round(el.getBoundingClientRect().width), inner: Math.round(el.querySelector('[data-part="icon-inner"]').getBoundingClientRect().width) }));
  check(d.rssb === "featured-icon" && d.w === 48 && d.inner === 24, `the Drawer header icon is a FeaturedIcon, 48 round a 24 circle (${JSON.stringify(d)})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, "/components/featured-icon", { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/featured-icon");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/featured-icon");
await axe(browser, FIX);

await browser.close();
done("Featured icon");
