// QrCode checks, run by npm run test:components (or: npm run test:components -- --only qr-code).
// Fixtures: /components/qr-code/fixtures. Covers: plate sizes 128 / 160 / 200; the plate white with
// near-black modules in light AND dark; the quiet zone (viewBox = modules + 8); the svg named by
// label and value; the value as text; Copy writes the clipboard, reads Copied and announces it;
// Download saves a PNG with downloadName; a too-long value shows the note; inline layout from 640;
// Kinyarwanda at 390 without overflow; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/qr-code/fixtures";
section("SOURCE");
await registryUsesPreset("qr-code");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const plate = (page, sel) =>
  page.locator(`${sel} [data-part="plate"]`).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const svg = el.querySelector("svg");
    return { w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, fg: s.color, role: svg.getAttribute("role"), name: svg.getAttribute("aria-label"), viewBox: svg.getAttribute("viewBox") };
  });

for (const scheme of ["light", "dark"]) {
  section(`PLATE (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const d = await plate(page, '[data-case="default"]');
  check(d.bg === "rgb(255, 255, 255)" && d.fg === "rgb(16, 22, 29)", `plate bg-qr white, modules text-qr neutral-900 in ${scheme} (${d.bg}, ${d.fg})`);
  check(d.role === "img" && d.name === "QR code for Payment reference PAY-2026-118734", `svg role=img named by label and value (${d.name})`);
  check(d.viewBox === "0 0 33 33", `15 bytes at M is version 2 (25 modules) plus a 4-module quiet zone each side (${d.viewBox})`);
  const sizes = await page.locator('[data-case="sizes"] [data-part="plate"]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  check(sizes.join() === "128,160,200", `sizes sm 128, md 160, lg 200 (${sizes.join()})`);
  const levels = await page.locator('[data-case="levels"] svg').evaluateAll((els) => els.map((e) => e.getAttribute("viewBox")));
  check(levels[0] !== levels[1], `level H is denser than L for the same link (${levels.join(" / ")})`);
  await ctx.close();
}

section("TEXT, COPY AND DOWNLOAD");
{
  const { ctx, page } = await open(browser, FIX);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  const value = await page.locator('[data-case="default"] [data-part="value"]').textContent();
  check(value === "PAY-2026-118734", `the value shows as text (${value})`);
  const shown = await page.locator('[data-case="display"] [data-part="value"]').textContent();
  check(shown === "RCT-2026-118734", `displayValue is shown in place of the encoded link (${shown})`);
  const copy = page.locator('[data-case="default"] [data-rssb="button"]', { hasText: "Copy" });
  await copy.click();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  const status = await page.locator('[data-case="default"] [role="status"]').textContent();
  const label = await page.locator('[data-case="default"] [data-rssb="button"]').first().textContent();
  check(clip === "PAY-2026-118734" && label.includes("Copied") && status === "Payment reference copied", `Copy writes the clipboard, reads Copied and announces it (${clip}, ${label.trim()}, ${status})`);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator('[data-case="default"] [data-rssb="button"]', { hasText: "Download" }).click()]);
  check(dl.suggestedFilename() === "pay.png", `Download saves a PNG named downloadName (${dl.suggestedFilename()})`);
  const tooLong = await page.locator('[data-case="too-long"]').evaluate((el) => ({ plate: !!el.querySelector('[data-part="plate"]'), note: el.querySelector('[data-part="too-long"]')?.textContent }));
  check(!tooLong.plate && /too long/.test(tooLong.note ?? ""), "a value too long for version 40 shows the note in place of the code");
  const inline = await page.locator('[data-case="inline"] [data-rssb="qr-code"]').evaluate((el) => getComputedStyle(el).flexDirection);
  check(inline === "row", `inline: text beside the code from 640 (${inline})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const inline = await page.locator('[data-case="inline"] [data-rssb="qr-code"]').evaluate((el) => getComputedStyle(el).flexDirection);
  check(inline === "column", `inline stacks below 640 (${inline})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/qr-code");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/qr-code");
await axe(browser, FIX);

await browser.close();
done("QR code");
