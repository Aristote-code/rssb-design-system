// EmailPreview checks in a real browser (npm run test:components, or node scripts/tests/email-preview.test.mjs [baseUrl]).
// The head (From, Subject, First line as a description list); the email in a sandboxed iframe (no
// scripts, no navigation) named by the subject, 600 wide on desktop and 360 on phone, as tall as the
// email; the Width and View switches by keyboard; the plain-text view; colorScheme dark shows the
// email's own dark colours; both themes; no sideways scroll at 390; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/email-preview/fixtures";

section("SOURCE");
await registryUsesPreset("email-preview");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("ANATOMY AND WIDTHS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const sel = '[data-case="application-received"] [data-rssb="email-preview"]';
  await page.waitForFunction((s) => {
    const f = document.querySelector(`${s} iframe`);
    return f && f.contentDocument && f.contentDocument.readyState === "complete" && f.getBoundingClientRect().height > 300;
  }, sel);
  const r = await page.evaluate((s) => {
    const p = document.querySelector(s);
    const f = p.querySelector("iframe");
    const terms = [...p.querySelectorAll("dt")].map((d) => d.textContent);
    return {
      tag: p.tagName,
      terms,
      subject: p.querySelector('[data-part="subject"] dd')?.textContent,
      sandbox: f.getAttribute("sandbox"),
      title: f.getAttribute("title"),
      w: Math.round(f.getBoundingClientRect().width),
      h: Math.round(f.getBoundingClientRect().height),
      content: Math.ceil(f.contentDocument.documentElement.scrollHeight),
    };
  }, sel);
  check(r.tag === "FIGURE" && r.terms.join() === "From,Subject,First line", `${colorScheme}: a figure; the head reads From, Subject, First line (${r.terms})`);
  check(r.sandbox === "allow-same-origin" && r.title === `Email: ${r.subject}`, `${colorScheme}: a sandboxed iframe (no scripts, forms or navigation) named by the subject (${r.title})`);
  check(r.w === 600 && Math.abs(r.h - r.content) <= 2, `${colorScheme}: desktop shows the email 600 wide and as tall as it is (${r.w} x ${r.h}, content ${r.content})`);
  // Phone by keyboard: focus the Width control's checked option, Left arrow chooses Phone.
  await page.locator(`${sel} [role="radiogroup"][aria-label="Width"] input:checked`).focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(300);
  const phone = await page.evaluate((s) => Math.round(document.querySelector(`${s} iframe`).getBoundingClientRect().width), sel);
  check(phone === 360, `${colorScheme}: the arrow keys switch to Phone: 360 wide (${phone})`);
  // Plain text.
  await page.locator(`${sel} [role="radiogroup"][aria-label="View"] input:checked`).focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(200);
  const t = await page.evaluate((s) => ({ pre: document.querySelector(`${s} [data-part="text"]`)?.textContent ?? "", frame: !!document.querySelector(`${s} iframe`) }), sel);
  check(!t.frame && t.pre.includes("PA2502A014") && t.pre.includes("https://www.rssb.rw/applications/PA2502A014"), `${colorScheme}: Plain text shows the twin, with the reference and the address`);
  // A press on the email's button does not navigate (sandbox).
  await page.locator(`${sel} [role="radiogroup"][aria-label="View"] input`).first().focus();
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(300);
  const before = page.url();
  const frame = page.frameLocator(`${sel} iframe`);
  await frame.locator("td[bgcolor] > a").click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  check(page.url() === before, "a press on the email's button navigates nowhere (shown, never live)");
  // Dark: the email's own dark colours, whatever the device prefers.
  const dark = await page.evaluate(() => {
    const f = document.querySelector('[data-case="dark"] iframe');
    const light = document.querySelector('[data-case="payment-sent"] iframe');
    return { dark: getComputedStyle(f.contentDocument.body).backgroundColor, light: getComputedStyle(light.contentDocument.body).backgroundColor };
  });
  if (colorScheme === "light") check(dark.dark !== dark.light && dark.dark === "rgb(11, 16, 21)", `colorScheme="dark" shows the email's dark page colour (${dark.dark} against ${dark.light})`);
  await ctx.close();
}

section("390 WIDE");
for (const url of ["/components/email-preview", "/components/email"]) {
  const { ctx, page } = await open(browser, url, { width: 390, height: 844 });
  await page.waitForTimeout(500);
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!sideways, `${url}: no sideways scroll at 390`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/email-preview");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/email-preview");
await axe(browser, "/components/email");

await browser.close();
done("Email preview");
