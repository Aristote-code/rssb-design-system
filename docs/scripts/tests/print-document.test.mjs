// PrintDocument checks, run by npm run test:components (or: npm run test:components -- --only print-document).
// Fixtures: /components/print-document/fixtures. Covers: the A4 sheet on screen (at most 210mm wide,
// edge and shadow, h1, header, meta, footer, QR); print media: no edge, shadow or padding; a
// PrintButton prints the sheet alone (data-printing, window.print called, everything else
// display:none, the sheet's ancestors without layout) and is not printed itself; before printing a
// dark page switches to the light theme and switches back after; the PDF is A4 and the statement
// runs to two pages; 390 without overflow; light and dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/print-document/fixtures";
section("SOURCE");
await registryUsesPreset("print-document");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const R = "#receipt-RCT-2026-118734";
const S = "#statement-10467015E-2025";
const sheet = (page, sel) =>
  page.locator(sel).evaluate((el) => {
    const s = getComputedStyle(el);
    return { w: Math.round(el.getBoundingClientRect().width), border: s.borderTopWidth, shadow: s.boxShadow !== "none", pad: s.paddingTop, h1: el.querySelector("h1")?.textContent, parts: ["header", "meta", "body", "footer"].filter((p) => el.querySelector(`[data-part="${p}"]`)), qr: !!el.querySelector('[data-rssb="qr-code"]') };
  });

for (const scheme of ["light", "dark"]) {
  section(`SCREEN (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const s = await sheet(page, R);
  check(s.w === 794 && s.border === "1px" && s.shadow && s.pad === "48px", `an A4 sheet: 210mm (794) wide, edge, shadow, space-48 inside (${JSON.stringify(s)})`);
  check(s.h1 === "Payment receipt" && s.parts.join() === "header,meta,body,footer" && s.qr, `title as h1; header, meta, body, footer and a QR code (${s.parts.join()})`);
  await ctx.close();
}

section("PRINT MEDIA");
{
  const { ctx, page } = await open(browser, FIX, { colorScheme: "dark" });
  await page.evaluate(() => {
    window.__printed = 0;
    window.print = () => { window.__printed++; };
  });
  await page.locator('[data-case="statement"] [data-rssb="button"]', { hasText: "Print statement" }).click();
  const flagged = await page.evaluate((sel) => ({ printed: window.__printed, printing: document.querySelector(sel).hasAttribute("data-printing") }), S);
  check(flagged.printed === 1 && flagged.printing, `PrintButton marks the sheet and opens the print dialog (${JSON.stringify(flagged)})`);
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  const theme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  await page.emulateMedia({ media: "print" });
  const p = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const s = getComputedStyle(el);
    const vis = (q) => { const n = document.querySelector(q); return n ? getComputedStyle(n).display !== "none" : null; };
    return { border: s.borderTopWidth, shadow: s.boxShadow, pad: s.paddingTop, bg: s.backgroundColor, other: vis("#receipt-RCT-2026-118734"), button: vis('[data-case="statement"] [data-rssb="button"]'), sidebar: vis("aside, nav[aria-label]") };
  }, S);
  check(theme === "light" && p.bg === "rgb(255, 255, 255)", `before printing a dark page switches to the light theme: the sheet prints on white (${theme}, ${p.bg})`);
  check(p.border === "0px" && (p.shadow === "none" || !/rgba?\((?!0, 0, 0, 0\))/.test(p.shadow)) && p.pad === "0px", `printed: no edge, shadow or padding (${p.border}, ${p.shadow}, ${p.pad})`);
  check(p.other === false && p.button === false && p.sidebar === false, `printing alone: the other sheet, the PrintButton and the docs chrome are left out (${JSON.stringify(p)})`);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  const text = pdf.toString("latin1");
  const pages = (text.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  const box = (text.match(/\/MediaBox\s*\[([^\]]*)\]/) ?? [])[1]?.trim().split(/\s+/).map((n) => Math.round(+n));
  check(box?.[2] === 595 && box?.[3] === 842 && pages === 2, `the PDF is A4 (595 x 842 pt) and the statement runs to 2 pages (${box?.join(" ")}, ${pages})`);
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  const after = await page.evaluate((sel) => ({ theme: document.documentElement.getAttribute("data-theme"), printing: document.querySelector(sel).hasAttribute("data-printing") }), S);
  check(after.theme === null && !after.printing, `after printing, the reader's theme and the page come back (${JSON.stringify(after)})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const s = await sheet(page, R);
  check(s.pad === "24px", `space-24 inside below 640 (${s.pad})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/print-document");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/print-document");
await axe(browser, FIX);

await browser.close();
done("Print layout");
