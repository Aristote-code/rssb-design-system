// Lookup checks, run by npm run test:components (or: npm run test:components -- --only lookup).
// Fixtures: /components/lookup/fixtures. Covers: the form is role=search; the Button level with the
// field box at 1440 and full width under it at 390; an empty submit is a field error; a lookup shows
// loading then the result, announced in one line; eligible, ineligible and not-found panels (Badge
// and Alert tones, Confirm only when eligible); light and dark; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/lookup/fixtures";
section("SOURCE");
await registryUsesPreset("lookup");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const I = '[data-case="interactive"]';

section("FORM (1440)");
{
  const { ctx, page } = await open(browser, FIX);
  const form = await page.locator(`${I} form`).evaluate((f) => {
    const box = f.querySelector('[data-rssb="field-box"], input').closest("[data-rssb=field-box]") ?? f.querySelector("input");
    const b = f.querySelector('[data-rssb="button"]').getBoundingClientRect();
    const r = box.getBoundingClientRect();
    return { role: f.getAttribute("role"), dy: Math.round(b.top - r.top), bh: Math.round(b.height), ih: Math.round(r.height) };
  });
  check(form.role === "search", "the form is role=search");
  check(form.dy === 0 && form.bh === form.ih, `the Button is level with the field box, same height (${form.dy}, ${form.bh}/${form.ih})`);
  await page.locator(`${I} input:not([type=hidden])`).fill("");
  await page.locator(`${I} input:not([type=hidden])`).press("Enter");
  const err = await page.locator(`${I} [data-rssb="field-error"]`).textContent();
  check(/Enter a National ID/.test(err), `an empty lookup is the field's own error (${err})`);
  await page.locator(`${I} input:not([type=hidden])`).fill("1199580023450022");
  await page.locator(`${I} [data-rssb="button"]`, { hasText: "Look up" }).click();
  const loading = await page.locator(`${I} [data-rssb="lookup-result"]`).getAttribute("data-status");
  check(loading === "loading", `loading first (${loading})`);
  await page.locator(`${I} [data-rssb="lookup-result"][data-status="eligible"]`).waitFor();
  const line = await page.locator(`${I} [data-rssb="lookup"] > p[role="status"]`).textContent();
  check(line === "Uwase Diane: Covered", `the result is announced in one line (${line})`);
  await page.locator(`${I} [data-rssb="button"]`, { hasText: "Confirm visit" }).click();
  const alert = await page.locator(`${I} [data-rssb="lookup-result"]`).textContent();
  check(/Visit confirmed/.test(alert), "Confirm says what happened");
  await page.locator(`${I} [data-rssb="button"]`, { hasText: "Check another member" }).click();
  await page.locator(`${I} input:not([type=hidden])`).fill("10388211C");
  await page.locator(`${I} input:not([type=hidden])`).press("Enter");
  await page.locator(`${I} [data-rssb="lookup-result"][data-status="ineligible"]`).waitFor();
  await page.locator(`${I} input:not([type=hidden])`).fill("1199080012345012");
  await page.locator(`${I} input:not([type=hidden])`).press("Enter");
  await page.locator(`${I} [data-rssb="lookup-result"][data-status="not-found"]`).waitFor();
  check(true, "a lookup reaches ineligible and not-found results");
  // idKind: a malformed number is the field's error from checkIdNumber; a grouped one is looked up clean.
  await page.locator(`${I} input:not([type=hidden])`).fill("999");
  await page.locator(`${I} input:not([type=hidden])`).press("Enter");
  const len = await page.locator(`${I} [data-rssb="field-error"]`).textContent();
  check(/You entered 3/.test(len), `idKind: a wrong length is the field's error (${len})`);
  await page.locator(`${I} input:not([type=hidden])`).fill("1 1995 8 0023450 0 22");
  await page.locator(`${I} input:not([type=hidden])`).press("Enter");
  await page.locator(`${I} [data-rssb="lookup-result"][data-status="eligible"]`).waitFor();
  check(true, "idKind: a grouped National ID is looked up as the clean number");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`RESULTS (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const res = (k) =>
    page.locator(`[data-case="${k}"] [data-rssb="lookup-result"]`).evaluate((el) => ({
      badge: el.querySelector('[data-rssb="badge"]')?.getAttribute("data-variant"),
      alert: el.querySelector('[data-rssb="alert"]')?.getAttribute("data-variant"),
      confirm: [...el.querySelectorAll('[data-rssb="button"]')].some((b) => /Confirm/.test(b.textContent)),
      empty: !!el.querySelector('[data-rssb="empty-state"]'),
      name: el.getAttribute("aria-labelledby") ? document.getElementById(el.getAttribute("aria-labelledby"))?.textContent : null,
    }));
  const e = await res("eligible");
  check(e.badge === "success" && e.alert === "success" && e.confirm && e.name === "Mukeshimana Claudine", `eligible: success Badge and Alert, Confirm, named by the member (${JSON.stringify(e)})`);
  const n = await res("ineligible");
  check(n.badge === "warning" && n.alert === "warning" && !n.confirm, `ineligible: warning Badge and Alert, no Confirm (${JSON.stringify(n)})`);
  const f = await res("not-found");
  check(f.empty, "not-found: an EmptyState");
  const l = await page.locator('[data-case="loading"] [data-rssb="lookup-result"]').getAttribute("aria-busy");
  check(l === "true", "loading: aria-busy");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const b = await page.locator(`${I} form`).evaluate((f) => {
    const btn = f.querySelector('[data-rssb="button"]').getBoundingClientRect();
    const input = f.querySelector("input").getBoundingClientRect();
    return { below: btn.top > input.bottom, w: Math.round(btn.width), fw: Math.round(f.getBoundingClientRect().width) };
  });
  check(b.below && b.w === b.fw, `the Button goes under the field, full width (${JSON.stringify(b)})`);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, French included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/lookup");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/lookup");
await axe(browser, FIX);

await browser.close();
done("Lookup");
