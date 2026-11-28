// DocumentItem checks, run by npm run test:components (--only document-item).
// Fixtures: /components/document-item/fixtures, one [data-case] per status, file type, slot and
// action, a long French name and an actions harness. Checks: row edge, radius and padding; tile
// icon per type; Badge per status; note colour; action names, sizes and presses; the download link;
// the review example's disabled Approve; 390 layout; console; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/document-item/fixtures";
section("SOURCE");
await registryUsesPreset("document-item");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const read = (page, c) =>
  page.evaluate((c) => {
    const row = document.querySelector(`[data-case="${c}"] [data-rssb="document-item"]`);
    const cs = getComputedStyle(row);
    const part = (p) => row.querySelector(`[data-part="${p}"]`);
    const name = (el) => {
      const ids = el.getAttribute("aria-labelledby");
      return ids ? ids.split(" ").map((id) => document.getElementById(id).textContent).join(" ") : el.getAttribute("aria-label") ?? el.textContent;
    };
    const actions = [...row.querySelectorAll('[data-part="actions"] [data-rssb="button"]')].map((b) => ({ tag: b.tagName, name: name(b), h: b.getBoundingClientRect().height, download: b.hasAttribute("download"), href: b.getAttribute("href") }));
    return {
      radius: cs.borderTopLeftRadius,
      border: cs.borderTopWidth,
      pad: cs.paddingTop,
      bg: cs.backgroundColor,
      edge: cs.borderTopColor,
      tileIcon: part("tile").querySelector("svg").dataset.icon,
      tileBulk: part("tile").querySelector("svg").dataset.variant,
      tileHidden: part("tile").getAttribute("aria-hidden"),
      tileSize: part("tile").getBoundingClientRect().width,
      name: part("name").textContent,
      badge: part("status") ? { text: part("status").textContent, variant: part("status").dataset.variant } : null,
      meta: part("meta")?.textContent ?? null,
      note: part("note") ? { text: part("note").textContent, colour: getComputedStyle(part("note")).color } : null,
      actions,
      overflow: row.scrollWidth - row.clientWidth,
    };
  }, c);
const colour = (page, token, p) =>
  page.evaluate(
    ([t, p]) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[p] = `var(--rssb-${t})`;
      const c = getComputedStyle(d)[p];
      d.remove();
      return c;
    },
    [token, p],
  );

section("ROW, TILE, STATUS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const surface = await colour(page, "bg-surface", "backgroundColor");
  const edge = await colour(page, "border-default", "borderTopColor");
  const error = await colour(page, "text-error", "color");
  const p = await read(page, "plain");
  check(p.bg === surface && p.edge === edge && p.border === "1px" && p.pad === "16px" && p.radius !== "0px", `${colorScheme}: bg-surface row, border-default edge, padding 16, rounded`);
  check(p.tileIcon === "document-text" && p.tileBulk === "bulk" && p.tileHidden === "true" && p.tileSize === 40, `${colorScheme}: 40 tile, bulk document-text, hidden`);
  check(p.meta === "PDF, 85 KB·12 Nov 2026" && p.badge === null && p.actions.length === 0, `${colorScheme}: meta "PDF, 85 KB · 12 Nov 2026", no badge, no actions`);
  for (const [c, text, variant] of [["to-review", "To review", "warning"], ["reviewed", "Reviewed", "success"], ["rejected", "Rejected", "error"]]) {
    const r = await read(page, c);
    check(r.badge?.text === text && r.badge?.variant === variant, `${colorScheme}: status ${c} is a ${variant} Badge "${text}"`);
  }
  const rej = await read(page, "rejected");
  check(rej.note?.text.startsWith("The scan is blurred") && rej.note.colour === error, `${colorScheme}: the rejection note is in text-error`);
  await ctx.close();
}

section("FILE TYPES");
{
  const { ctx, page } = await open(browser, FIX);
  check((await read(page, "reviewed")).tileIcon === "gallery", ".jpg draws gallery");
  check((await read(page, "spreadsheet")).tileIcon === "chart", ".xlsx draws chart");
  check((await read(page, "override-type")).tileIcon === "gallery", "fileType overrides a name without an extension");
  await ctx.close();
}

section("ACTIONS");
{
  const { ctx, page } = await open(browser, FIX);
  const a = await read(page, "actions");
  check(a.actions.map((x) => x.name).join(" | ") === "View medical-report.pdf | Download medical-report.pdf | Remove medical-report.pdf", `actions named with the file: ${a.actions.map((x) => x.name).join(" | ")}`);
  check(a.actions.every((x) => x.h === 36 && x.tag === "BUTTON"), "actions are 36-tall buttons (Button sm)");
  for (const [i, what] of [[0, "view"], [1, "download"], [2, "remove"]]) {
    await page.click(`[data-case="actions"] [data-part="actions"] [data-rssb="button"] >> nth=${i}`);
    check((await page.getAttribute('[data-case="actions"]', "data-last")) === what, `pressing ${what} calls on${what[0].toUpperCase()}${what.slice(1)}`);
  }
  await page.focus('[data-case="actions"] [data-part="actions"] [data-rssb="button"]');
  await page.keyboard.press("Tab");
  check((await page.evaluate(() => document.activeElement.getAttribute("aria-label"))) === "Download medical-report.pdf", "Tab moves from View to Download");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  check((await page.getAttribute('[data-case="actions"]', "data-last")) === "remove", "Enter on Remove calls onRemove");
  const t = await read(page, "translated");
  check(t.actions[0].name === "Examiner rapport-medical.pdf" && t.badge.text === "Examiné", "translated: View's name follows the translated word; status words translate");
  const d = await read(page, "download-link");
  check(d.actions.length === 1 && d.actions[0].tag === "A" && d.actions[0].download && d.actions[0].href === "#download", "downloadHref: a link with the download attribute");
  await ctx.close();
}

section("REVIEW EXAMPLE: APPROVE DISABLED UNTIL ALL REVIEWED");
{
  const { ctx, page } = await open(browser, "/components/document-item");
  const ex = '[data-example="review"]';
  const approve = page.locator(`${ex} button:has-text("Approve")`);
  const count = page.locator(`${ex} [role="status"]`);
  check((await approve.isDisabled()) && (await count.textContent()) === "1 of 3 documents reviewed", "Approve disabled at 1 of 3, the count says so");
  check((await approve.getAttribute("aria-describedby")) === (await count.getAttribute("id")), "the count describes Approve");
  const reviews = page.locator(`${ex} [data-part="actions"] button`);
  await reviews.nth(1).click();
  check(await approve.isDisabled(), "still disabled at 2 of 3");
  await reviews.nth(2).click();
  check(!(await approve.isDisabled()) && (await count.textContent()) === "All 3 documents reviewed", "enabled once every document is reviewed");
  await ctx.close();
}

section("390");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 844, colorScheme });
  const r = await page.evaluate(() => {
    const row = document.querySelector('[data-case="actions"] [data-rssb="document-item"]');
    const text = row.querySelector('[data-part="name"]').getBoundingClientRect();
    const actions = row.querySelector('[data-part="actions"]').getBoundingClientRect();
    return { below: actions.top >= text.bottom, left: Math.abs(actions.left - text.left) < 1, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  check(r.below && r.left, `${colorScheme} 390: actions drop under the text, lined up with it`);
  const long = await read(page, "long");
  check(long.overflow <= 0 && r.overflow <= 0, `${colorScheme} 390: the long name wraps; no overflow`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/document-item");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/document-item");
await axe(browser, FIX);

await browser.close();
done("Document item");
