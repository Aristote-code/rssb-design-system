// Whole-site checks: every docs route in the nav loads without console errors (both themes, 1440
// and 390), every page has its markdown twin, rendered pages and twins carry no draft / audit /
// provenance wording, the shell pins the sidebar left and the rail right and centres only the
// content (1920, 2560), the Components nav is grouped from spec-meta, the Preview/Code tabs swap
// one panel in place (APG keys), and Introduction, Colour, Button and Icons pass axe.
import { axe, base, check, components, done, loadPlaywright, noConsoleErrors, open, routes, section } from "./_lib.mjs";

const all = routes();
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section(`CONSOLE (${all.length} routes)`);
for (const url of all.filter((u) => !u.startsWith("/components/"))) await noConsoleErrors(browser, url);

section("MARKDOWN TWINS");
const twins = new Map();
for (const url of all) {
  const res = await fetch(`${base}${url}.md`);
  const text = await res.text();
  twins.set(url, text);
  check(res.ok && text.startsWith("# "), `${url}.md answers with a markdown page (${res.status})`);
}

// The docs are the finished product: no draft, audit or provenance wording. Code samples are
// left out ("Save draft" is a real button label), and the pages other workers still own are
// checked by their own tests.
section("NO DRAFT / AUDIT WORDING");
const BANNED = /\bdraft\b|\bproposed\b|\bproposals?\b|pending figma|current figma file/i;
const OWNED_ELSEWHERE = new Set(["/components/input", "/components/field", "/components/dropdown-menu", "/components/switch"]);
const prose = (md) => md.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "").replace(/save draft/gi, "");
for (const url of all.filter((u) => !OWNED_ELSEWHERE.has(u))) {
  const hits = prose(twins.get(url)).split("\n").filter((l) => BANNED.test(l));
  check(hits.length === 0, `${url}.md has no draft / proposal / Figma-audit wording`, hits.slice(0, 3));
  const { ctx, page } = await open(browser, url);
  // Rendered text only: drop code (samples may say "Save draft"), scripts (the RSC payload) and
  // status values (a component's "Draft" badge and its line, data-doc-status: lib/status.ts), then
  // read innerText from the live page so lines stay lines.
  const text = await page.evaluate(() => {
    const hide = document.createElement("style");
    hide.textContent = "pre, code, [data-doc-status] { display: none !important; }";
    document.head.append(hide);
    const t = document.body.innerText;
    hide.remove();
    return t;
  });
  const lines = prose(text).split("\n").filter((l) => BANNED.test(l)).map((l) => l.slice(Math.max(0, l.search(BANNED) - 60), l.search(BANNED) + 60));
  check(lines.length === 0, `${url} page has no draft / proposal / Figma-audit wording`, lines.slice(0, 3));
  await ctx.close();
}
{
  const llms = await (await fetch(`${base}/llms.txt`)).text();
  check(!BANNED.test(prose(llms)), "llms.txt has no draft / proposal / Figma-audit wording");
}

section("SHELL (sidebar pinned left, rail pinned right, only the content centred)");
for (const width of [1280, 1440, 1920, 2560]) {
  const { ctx, page } = await open(browser, "/components/button", { width, height: 1000 });
  const m = () =>
    page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      return { vw: document.documentElement.clientWidth, side: r(".docs-sidebar")?.toJSON(), rail: r(".docs-rail")?.toJSON(), art: r(".docs-article")?.toJSON(), railList: r(".docs-rail-inner")?.toJSON() };
    });
  const a = await m();
  check(a.side && Math.abs(a.side.left) < 1 && Math.abs(a.side.height - 1000) < 1, `${width}: sidebar at the left edge, full height (left ${a.side?.left}, h ${a.side?.height})`);
  check(a.rail && Math.abs(a.rail.right - a.vw) < 1, `${width}: rail at the right edge (right ${a.rail?.right}, viewport ${a.vw})`);
  const mid = (a.side.right + a.rail.left) / 2;
  const artMid = a.art.left + a.art.width / 2;
  check(Math.abs(artMid - mid) <= 2, `${width}: content centred between sidebar and rail (centre ${artMid.toFixed(1)}, gap centre ${mid.toFixed(1)}, width ${a.art.width})`);
  // The column grows to Untitled's 1216 when there is room; running prose stays at 720.
  const want = Math.min(1216, a.rail.left - a.side.right - 2 * Math.min(56, Math.max(32, width * 0.03)));
  check(Math.abs(a.art.width - want) <= 2, `${width}: content column ${a.art.width.toFixed(0)} wide (expected ${want.toFixed(0)}: the room between the gutters, at most 1216)`);
  const widths = await page.evaluate(() => ({
    prose: Math.max(...[...document.querySelectorAll(".docs-article .prose-p, .docs-article .prose-ul, .docs-article header p[data-measure]")].map((e) => e.getBoundingClientRect().width)),
    preview: document.querySelector("[data-preview-frame]").getBoundingClientRect().width,
  }));
  check(widths.prose <= 720.5 && Math.abs(widths.preview - a.art.width) <= 1, `${width}: prose capped at 720 (${widths.prose.toFixed(0)}), previews use the full column (${widths.preview.toFixed(0)})`);
  await page.evaluate(() => window.scrollTo(0, 4000));
  await page.waitForTimeout(150);
  const b = await m();
  check(Math.abs(b.side.top) < 1 && Math.abs(b.side.left) < 1, `${width}: sidebar stays put after scrolling 4000 (top ${b.side.top})`);
  check(Math.abs(b.railList.top) < 1 && Math.abs(b.rail.right - b.vw) < 1, `${width}: rail list sticks at the top after scrolling (top ${b.railList.top})`);
  await ctx.close();
}
{
  // Navigation keeps the sidebar's scroll and the layout in place.
  const { ctx, page } = await open(browser, "/components/button", { width: 1440, height: 500 });
  await page.evaluate(() => (document.querySelector("[data-sidebar-scroll]").scrollTop = 120));
  const before = await page.evaluate(() => ({ s: document.querySelector("[data-sidebar-scroll]").scrollTop, x: document.querySelector(".docs-article").getBoundingClientRect().left }));
  // Button -> Input: two pages with the same layout (the Introduction is a narrow prose page on purpose).
  const link = page.locator(".docs-sidebar nav a[href='/components/input']");
  await link.scrollIntoViewIfNeeded(); // Playwright would scroll it into view on click; do it before measuring
  before.s = await page.evaluate(() => document.querySelector("[data-sidebar-scroll]").scrollTop);
  await link.click();
  await page.waitForURL("**/components/input");
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({ s: document.querySelector("[data-sidebar-scroll]").scrollTop, x: document.querySelector(".docs-article").getBoundingClientRect().left, cur: document.querySelector(".docs-sidebar [aria-current=page]")?.textContent }));
  check(after.s === before.s, `sidebar keeps its scroll position on navigation (${before.s} -> ${after.s})`);
  check(Math.abs(after.x - before.x) < 1, `content column does not shift on navigation (${before.x} -> ${after.x})`);
  check(after.cur?.trim() === "Input", `sidebar highlights the current page (${after.cur})`);
  await ctx.close();
}

section("GROUPED COMPONENT NAV");
{
  const TITLES = { actions: "Actions", forms: "Forms", display: "Display", feedback: "Feedback", overlay: "Overlays", navigation: "Navigation", layout: "Layout" };
  const built = components().filter((c) => typeof c.meta.page === "string" && c.meta.page.startsWith("/components/"));
  const { existsSync } = await import("node:fs");
  const path = await import("node:path");
  const { DOCS } = await import("./_lib.mjs");
  const live = built.filter((c) => existsSync(path.join(DOCS, "app", c.meta.page, "page.tsx")));
  const want = {};
  // An unknown group shows its id, capitalised (lib/nav.ts groupTitle): "patterns" is "Patterns".
  const title = (g) => TITLES[g] ?? g.charAt(0).toUpperCase() + g.slice(1);
  for (const c of live) (want[title(c.meta.group)] ??= []).push(c.meta.title ?? c.meta.name);
  // Guide pages listed in lib/nav.ts (GUIDES: pattern pages with no component, such as Page layouts).
  const navSrc = (await import("node:fs")).readFileSync(path.join(DOCS, "lib", "nav.ts"), "utf8");
  const guides = navSrc.slice(navSrc.indexOf("const GUIDES"), navSrc.indexOf("export const GUIDE_PAGES"));
  for (const m of guides.matchAll(/title: "([^"]+)",\s*href: "[^"]+",\s*group: "([^"]+)"/g)) (want[title(m[2])] ??= []).push(m[1]);
  const { ctx, page } = await open(browser, "/components/button");
  const got = await page.evaluate(() =>
    Object.fromEntries(
      [...document.querySelectorAll(".docs-sidebar [data-nav-categories] > [data-nav-group]")].map((g) => [
        g.querySelector("button").textContent.trim(),
        // The title only: a status badge (data-doc-status) follows the title of a component that is not approved.
        [...g.querySelectorAll("a")].map((a) => [...a.childNodes].filter((n) => !(n instanceof Element && n.hasAttribute("data-doc-status"))).map((n) => n.textContent).join("").trim()),
      ]),
    ),
  );
  const norm = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v].sort()]).sort()));
  check(norm(got) === norm(want), `Components nav groups match spec-meta (${JSON.stringify(got)})`);
  const forms = page.locator('.docs-sidebar [data-nav-group="components/forms"] > button');
  if (await forms.count()) {
    await forms.click();
    await page.waitForTimeout(700);
    check((await forms.getAttribute("aria-expanded")) === "false", "a category collapses on click");
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    check((await page.locator('.docs-sidebar [data-nav-group="components/forms"] > button').getAttribute("aria-expanded")) === "false", "a closed category stays closed after reload (localStorage)");
  }
  await ctx.close();
}

section("PREVIEW / CODE IN PLACE");
{
  const { ctx, page } = await open(browser, "/components/button");
  const block = page.locator("[data-preview-block]").first();
  const frame = block.locator("[data-preview-frame]");
  const h0 = (await frame.boundingBox()).height;
  const tabs = block.getByRole("tab");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  const state = await block.evaluate((b) => ({
    sel: [...b.querySelectorAll("[role=tab]")].map((t) => t.getAttribute("aria-selected")),
    focus: document.activeElement?.textContent?.trim(),
    visible: [...b.querySelectorAll("[role=tabpanel]")].filter((p) => p.offsetParent !== null).map((p) => (p.querySelector("pre") ? "code" : "preview")),
    panels: b.querySelectorAll("[data-preview-frame] > [role=tabpanel]").length,
    after: b.querySelector("[data-preview-frame]").nextElementSibling,
  }));
  check(state.sel.join() === "false,true" && state.focus === "Code", `ArrowRight selects and focuses Code (${state.sel}, focus ${state.focus})`);
  check(state.visible.join() === "code" && state.panels === 2 && !state.after, `Code replaces the preview in the same frame; nothing below it (${state.visible})`);
  const h1 = (await frame.boundingBox()).height;
  check(h1 >= h0 - 1, `the frame does not shrink when the code takes over (${h0} -> ${h1})`);
  await page.keyboard.press("Home");
  const back = await block.evaluate((b) => [...b.querySelectorAll("[role=tabpanel]")].filter((p) => p.offsetParent !== null).length === 1 && b.querySelector("[role=tab]").getAttribute("aria-selected") === "true");
  check(back, "Home returns to Preview, one panel shown");
  await ctx.close();
}

section("NO FAQ, COMPLETE INSTALL STEPS");
for (const url of all) {
  const md = twins.get(url);
  check(!/^#+ FAQ\b|^\*\*Q:/m.test(md), `${url}.md has no FAQ section`);
}
{
  const { ctx, page } = await open(browser, "/components/input");
  const paths = await page.$$eval("#installation ~ ol.steps [data-source-path]", (els) => els.map((e) => e.getAttribute("data-source-path")));
  const need = ["/components/ui/input.tsx", "/components/ui/field.tsx", "/components/ui/icon.tsx", "/components/ui/icon-data.ts", "/lib/cn.ts"];
  check(need.every((p) => paths.includes(p)), `Input installation lists every file it needs (${paths.join(", ")})`);
  // The once-per-product setup is on /installation, linked in one line, not printed on every component page.
  check(!paths.includes("/app/tokens.css") && !paths.includes("/rssb-preset.cjs"), "the component page does not repeat the once-per-product tokens and preset");
  check((await page.locator("#installation ~ p [data-install-link][href='/installation']").count()) === 1, "one line above the steps links to Installation for the once-per-product setup");
  await ctx.close();
}

section("FOCUS RINGS IN DEMOS");
{
  // A click on a static focus-visible cell keeps its drawn ring.
  const { ctx, page } = await open(browser, "/components/button");
  const cell = page.locator('[data-force-state="focus"]').first();
  await cell.scrollIntoViewIfNeeded();
  await cell.click();
  const ring = await cell.evaluate((e) => { const c = getComputedStyle(e); return `${c.outlineStyle} ${c.outlineWidth}`; });
  check(ring === "solid 2px", `a clicked focus-visible demo cell keeps its 2px ring (${ring})`);
  await ctx.close();
}
{
  // At 375, Tab onto a matrix cell that is partly scrolled away: the whole ring shows inside the scroll box.
  const { ctx, page } = await open(browser, "/components/button", { width: 375, height: 800 });
  const clipped = [];
  const boxes = page.locator("[data-scroll-room]");
  for (let b = 0; b < Math.min(await boxes.count(), 2); b++) {
    const ids = await boxes.nth(b).evaluate((box) => [...box.querySelectorAll("button:not(:disabled)")].map((el, i) => ((el.dataset.ringProbe = String(i)), String(i))));
    for (const id of ids) {
      await boxes.nth(b).evaluate((box) => (box.scrollLeft = 0));
      await page.locator(`[data-ring-probe="${id}"]`).first().focus();
      await page.waitForTimeout(30);
      const r = await page.locator(`[data-ring-probe="${id}"]`).first().evaluate((el) => {
        const box = el.closest("[data-scroll-room]").getBoundingClientRect();
        const e = el.getBoundingClientRect();
        const room = 4;
        return e.left - room >= box.left - 0.5 && e.right + room <= box.right + 0.5;
      });
      if (!r) clipped.push(`box ${b} cell ${id}`);
    }
  }
  check(clipped.length === 0, `375: every focused matrix cell shows its whole ring inside the scroll box`, clipped.slice(0, 4));
  await ctx.close();
}

section("INSTALLATION (Getting started, second; in llms.txt; linked from the Introduction)");
{
  const { ctx, page } = await open(browser, "/installation");
  const group = await page.evaluate(() => {
    const links = [...document.querySelectorAll(".docs-sidebar nav a")].map((a) => a.getAttribute("href"));
    return links.slice(0, 2);
  });
  check(group[0] === "/introduction" && group[1] === "/installation", `the sidebar's first two items are Introduction and Installation (${group.join(", ")})`);
  check((await page.locator("h1").first().textContent())?.trim() === "Installation", "the page's h1 is Installation");
  await ctx.close();
  const llms = await (await fetch(`${base}/llms.txt`)).text();
  check(/## Getting started\n\n- \[Introduction\]\(\/introduction\.md\)[^\n]*\n- \[Installation\]\(\/installation\.md\)/.test(llms), "llms.txt lists Installation second under Getting started");
  check(twins.get("/installation")?.startsWith("# Installation"), "/installation.md is the page's markdown twin");
  const intro = await open(browser, "/introduction");
  check((await intro.page.locator("#how-to-start ~ ul a[href='/installation']").count()) >= 1, "the Introduction's How to start points at Installation");
  await intro.ctx.close();
}

section("AXE");
for (const url of ["/introduction", "/installation", "/foundations/colour", "/components/button", "/foundations/icons"]) await axe(browser, url);

await browser.close();
done("site");
