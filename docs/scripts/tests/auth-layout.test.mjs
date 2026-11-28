// AuthLayout checks, run by npm run test:components (or: npm run test:components -- --only auth-layout).
// Fixtures: /components/auth-layout/fixtures. Covers: the card 440 wide with border-default,
// radius-xl and shadow-subtle on bg-subtle from 640; no edge and full width below; one h1; the
// language switcher before the form in the DOM; National ID or phone switches the field; fields
// carry autocomplete; error Alert above the fields; the locked state replaces the form; light and
// dark; Kinyarwanda and French at 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/auth-layout/fixtures";
section("SOURCE");
await registryUsesPreset("auth-layout");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const tok = (page, t, prop) => page.evaluate(([t, p]) => { const s = document.createElement("span"); s.style[p] = `var(--rssb-${t})`; document.body.append(s); const c = getComputedStyle(s)[p]; s.remove(); return c; }, [t, prop]);
const card = (page, k) =>
  page.locator(`[data-case="${k}"] [data-part="card"]`).evaluate((el) => {
    const s = getComputedStyle(el);
    const root = el.closest('[data-rssb="auth-layout"]');
    return { w: Math.round(el.getBoundingClientRect().width), border: s.borderTopWidth, borderColor: s.borderTopColor, radius: s.borderTopLeftRadius, shadow: s.boxShadow !== "none", page: getComputedStyle(root).backgroundColor, h1: root.querySelectorAll("h1, h2").length };
  });

for (const scheme of ["light", "dark"]) {
  section(`CARD (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const c = await card(page, "sign-in");
  check(c.w === 440 && c.border === "1px" && c.borderColor === (await tok(page, "border-default", "borderTopColor")) && c.shadow, `440 wide, border-default edge, shadow (${JSON.stringify(c)})`);
  check(c.radius === (await tok(page, "radius-xl", "borderTopLeftRadius")) && c.page === (await tok(page, "bg-subtle", "backgroundColor")) && c.h1 === 1, `radius-xl on bg-subtle, one h1 (${c.radius}, ${c.page})`);
  await ctx.close();
}

section("FORM");
{
  const { ctx, page } = await open(browser, FIX);
  const order = await page.locator('[data-case="sign-in"] [data-rssb="auth-layout"]').evaluate((el) => {
    const lang = el.querySelector('[data-part="language"]');
    const input = el.querySelector("input");
    return !!(lang.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  check(order, "the language switcher comes before the form");
  const ac = await page.locator('[data-case="sign-in"] input').evaluateAll((els) => els.map((e) => e.getAttribute("autocomplete")).filter(Boolean));
  check(ac.includes("username") && ac.includes("current-password"), `fields carry autocomplete (${ac.join(", ")})`);
  await page.locator('[data-case="sign-in"] input[value="phone"]').check();
  const phone = await page.locator('[data-case="sign-in"] [data-rssb="phone-input"]').count();
  check(phone === 1, "Phone number switches the field to a PhoneInput");
  const err = await page.locator('[data-case="error"] [data-part="body"]').evaluate((b) => b.firstElementChild?.getAttribute("data-rssb"));
  check(err === "alert", `a failed sign-in: the Alert comes first, above the fields (${err})`);
  const locked = await page.locator('[data-case="locked"]').evaluate((el) => ({ inputs: el.querySelectorAll("input").length, icon: !!el.querySelector('[data-rssb="featured-icon"]') }));
  check(locked.inputs === 0 && locked.icon, "locked: the form is replaced by the state, with its icon");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const c = await card(page, "sign-in");
  check(c.border === "0px" && !c.shadow && c.w === 390 - 48, `no card edge, full width less the gutters (${c.border}, ${c.w})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda and French included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/auth-layout");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/auth-layout");
await axe(browser, FIX);

await browser.close();
done("Sign-in pages");
