// DocumentViewer checks, run by npm run test:components (or: npm run test:components -- --only document-viewer).
// Fixtures: /components/document-viewer/fixtures. Covers: a named group with distinct scroll regions; toolbar names and states
// (Previous disabled on page 1, Next on the last); Next and Previous move the page and scroll to it;
// scrolling sets the page; zoom steps change the page width and the level (disabled at the ends);
// thumbnails from 640 (aria-current, arrow keys move and go there), none on a phone or with
// thumbnails={false}; defaultPage and defaultZoom; image pages keep alt; Download link with the
// file name, Print calls onPrint; loading (status, Skeleton) and error; icon-only Print and Download
// below 640; light and dark; Modal document preview uses the viewer; console errors and axe.
import { readFileSync } from "node:fs";
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/document-viewer/fixtures";
section("SOURCE");
await registryUsesPreset("document-viewer");
{
  const modal = readFileSync(new URL("../../app/components/modal/_examples/document-preview.tsx", import.meta.url), "utf8");
  check(/<DocumentViewer/.test(modal) && !/RSSB-GAP/.test(modal), "the Modal document preview uses DocumentViewer (no gap marker)");
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const root = (page, k) => page.locator(`[data-case="${k}"] [data-rssb="document-viewer"]`);
const btn = (page, k, name) => root(page, k).getByRole("button", { name, exact: true });
const count = (page, k) => root(page, k).locator('[data-part="page-count"]').textContent();

for (const scheme of ["light", "dark"]) {
  section(`TOOLBAR AND PAGES (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  await page.waitForTimeout(500);
  const r = await root(page, "images").evaluate((el) => ({ role: el.getAttribute("role"), name: el.getAttribute("aria-label"), rail: el.hasAttribute("data-thumbnails") }));
  check(r.role === "group" && r.name === "Evidence photos", `a group named by label (${r.role}, ${r.name})`);
  const regions = await root(page, "images").locator('[role="region"]').evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  const rail = await root(page, "images").locator('[data-rssb="scroll-area"]').first().locator('[data-part="viewport"]').getAttribute("aria-label");
  check(regions.includes("Evidence photos") && new Set(regions).size === regions.length && rail === "Page thumbnails, Evidence photos", `the pages scroll in a region named by label, the thumbnails in their own (${regions.join(" | ")}; ${rail})`);
  check(r.rail, "the thumbnail rail shows on a viewer 640 or more wide");
  check((await count(page, "images")) === "Page 1 of 3", "the count reads Page 1 of 3");
  check(await btn(page, "images", "Previous page").isDisabled(), "Previous is disabled on the first page");
  const pages = await root(page, "images").locator('[data-part="page"]').evaluateAll((els) => els.map((e) => ({ name: e.getAttribute("aria-label"), alt: e.querySelector("img")?.alt, w: Math.round(e.getBoundingClientRect().width) })));
  check(pages.length === 3 && pages[1].name === "Page 2 of 3" && pages[1].alt === "Ladder", `each page is a named group with its alt text (${pages[1].name}, ${pages[1].alt})`);
  const canvasBg = await root(page, "images").locator('[data-part="viewport"]').last().evaluate((e) => getComputedStyle(e.parentElement).backgroundColor);
  const muted = await page.evaluate(() => {
    const el = document.createElement("span");
    el.style.backgroundColor = "var(--rssb-bg-muted)";
    document.body.append(el);
    const c = getComputedStyle(el).backgroundColor;
    el.remove();
    return c;
  });
  check(canvasBg === muted, "the pages sit on bg-muted");
  await ctx.close();
}

section("NAVIGATION, SCROLL AND ZOOM");
{
  const { ctx, page } = await open(browser, FIX);
  await page.waitForTimeout(500);
  await btn(page, "images", "Next page").click();
  await page.waitForTimeout(700);
  check((await count(page, "images")) === "Page 2 of 3", "Next goes to page 2");
  const top2 = await root(page, "images").evaluate((el) => {
    const vp = el.querySelectorAll('[data-part="viewport"]');
    const canvas = vp[vp.length - 1];
    const p = el.querySelector('[data-page="2"]');
    return Math.round(p.getBoundingClientRect().top - canvas.getBoundingClientRect().top);
  });
  check(Math.abs(top2 - 16) <= 2, `and scrolls page 2 to the top of the canvas (${top2})`);
  await btn(page, "images", "Next page").click();
  await page.waitForTimeout(700);
  check((await count(page, "images")) === "Page 3 of 3" && (await btn(page, "images", "Next page").isDisabled()), "Next disabled on the last page");
  await btn(page, "images", "Previous page").click();
  await page.waitForTimeout(700);
  check((await count(page, "images")) === "Page 2 of 3", "Previous goes back");
  await root(page, "images").evaluate((el) => {
    const vp = el.querySelectorAll('[data-part="viewport"]');
    vp[vp.length - 1].scrollTop = 0;
  });
  await page.waitForTimeout(400);
  check((await count(page, "images")) === "Page 1 of 3", "scrolling to the top sets page 1");
  check((await page.getByTestId("changes").textContent()).startsWith("2,3,2,1"), `onPageChange reports each page (${await page.getByTestId("changes").textContent()})`);
  const w = () => root(page, "images").locator('[data-page="1"]').evaluate((e) => Math.round(e.getBoundingClientRect().width));
  const w100 = await w();
  await btn(page, "images", "Zoom in").click();
  await page.waitForTimeout(200);
  const w125 = await w();
  const level = await root(page, "images").locator('[data-part="zoom"]').textContent();
  check(level === "125%" && Math.abs(w125 - w100 * 1.25) <= 2, `Zoom in: 125% and the page 1.25 times wider (${w100} -> ${w125})`);
  for (let i = 0; i < 6; i++) await btn(page, "images", "Zoom out").click().catch(() => {});
  check((await root(page, "images").locator('[data-part="zoom"]').textContent()) === "50%" && (await btn(page, "images", "Zoom out").isDisabled()), "Zoom out stops at 50%, then is disabled");
  const c = await root(page, "content").evaluate((el) => ({ count: el.querySelector('[data-part="page-count"]').textContent, zoom: el.querySelector('[data-part="zoom"]').textContent, rail: el.hasAttribute("data-thumbnails") }));
  check(c.count === "Page 2 of 4" && c.zoom === "75%" && !c.rail, `defaultPage 2 and defaultZoom 0.75, thumbnails={false} (${JSON.stringify(c)})`);
  const single = await root(page, "single").evaluate((el) => ({ rail: el.hasAttribute("data-thumbnails"), prev: el.querySelector('[aria-label="Previous page"]').disabled, next: el.querySelector('[aria-label="Next page"]').disabled }));
  check(!single.rail && single.prev && single.next, "one page: no rail, Previous and Next disabled");
  await ctx.close();
}

section("THUMBNAILS (KEYBOARD)");
{
  const { ctx, page } = await open(browser, FIX);
  await page.waitForTimeout(500);
  const thumbs = root(page, "images").locator('[data-part="thumbnail"]');
  check((await thumbs.count()) === 3, "one thumbnail per page");
  const t0 = await thumbs.first().evaluate((e) => ({ cur: e.getAttribute("aria-current"), tab: e.tabIndex, name: e.getAttribute("aria-label") }));
  check(t0.cur === "page" && t0.tab === 0 && t0.name === "Page 1", "the current thumbnail: aria-current=\"page\", the rail's one Tab stop");
  await thumbs.first().focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForTimeout(700);
  const focused = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  check(focused === "Page 2" && (await count(page, "images")) === "Page 2 of 3", `ArrowDown moves to page 2 and goes there (${focused})`);
  await page.keyboard.press("End");
  await page.waitForTimeout(700);
  check((await count(page, "images")) === "Page 3 of 3", "End goes to the last page");
  await thumbs.first().click();
  await page.waitForTimeout(700);
  check((await count(page, "images")) === "Page 1 of 3", "a click on a thumbnail goes to its page");
  await ctx.close();
}

section("DOWNLOAD, PRINT, LOADING AND ERROR");
{
  const { ctx, page } = await open(browser, FIX);
  const dl = await root(page, "images").locator("a[download]:visible").evaluate((a) => ({ href: a.getAttribute("href"), name: a.getAttribute("download"), text: a.textContent.trim() }));
  check(dl.href === "/modal/evidence-floor.jpg" && dl.name === "evidence.jpg" && dl.text === "Download", `Download is a link with the file name (${JSON.stringify(dl)})`);
  await root(page, "images").getByRole("button", { name: "Print" }).first().click();
  check((await page.getByTestId("printed").textContent()) === "1", "Print calls onPrint");
  check((await root(page, "content").locator("a[download]").count()) === 0 && (await root(page, "content").getByRole("button", { name: "Print" }).count()) === 0, "no Download or Print without downloadHref or onPrint");
  const ld = await root(page, "loading").evaluate((el) => ({ status: el.querySelector('[role="status"]')?.textContent, sk: el.querySelectorAll('[data-rssb="skeleton"]').length, busy: el.querySelector('[data-rssb="skeleton-group"]')?.getAttribute("aria-busy"), next: el.querySelector('[aria-label="Next page"]').disabled }));
  check(ld.status === "Loading document" && ld.sk > 0 && ld.busy === "true" && ld.next, `loading: status read once, Skeleton sheets, toolbar disabled (${JSON.stringify(ld)})`);
  const er = await root(page, "error").evaluate((el) => ({ text: el.querySelector('[data-part="error"]')?.textContent, zoom: el.querySelector('[aria-label="Zoom in"]').disabled, dl: !!el.querySelector("a[download]") }));
  check(er.text === "We could not show this document" && er.zoom && er.dl, "error: the message in place of the pages, zoom disabled, Download stays");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  await page.waitForTimeout(500);
  const m = await root(page, "images").evaluate((el) => ({ rail: el.hasAttribute("data-thumbnails"), dl: [...el.querySelectorAll("a[download]")].filter((a) => a.offsetParent).map((a) => a.getAttribute("aria-label") ?? a.textContent.trim()), print: [...el.querySelectorAll("button")].filter((b) => b.offsetParent && (b.getAttribute("aria-label") === "Print" || b.textContent.trim() === "Print")).map((b) => b.getAttribute("aria-label") ?? "text") }));
  check(!m.rail, "no thumbnail rail on a phone");
  check(m.dl.join() === "Download" && m.print.join() === "Print", `Print and Download are icon-only with their names (${JSON.stringify(m)})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("IN THE MODAL");
{
  const { ctx, page } = await open(browser, "/components/modal");
  await page.locator('[data-example="document-preview"] button').first().click();
  await page.waitForTimeout(400);
  const v = await page.locator('[role="dialog"] [data-rssb="document-viewer"]').count();
  check(v === 1, "the Modal's document preview shows a DocumentViewer");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/document-viewer");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/document-viewer");
await axe(browser, FIX);

await browser.close();
done("Document viewer");
