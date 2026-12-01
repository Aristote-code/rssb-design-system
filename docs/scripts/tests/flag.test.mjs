// Flag checks, run by npm run test:components (or node scripts/tests/flag.test.mjs [baseUrl]).
// Sizes 16 and 20 (icon-16, icon-20), round, a drawing for every listed country with the hairline
// ring (border-flag-ring) over it, decorative by default; a country with no drawing shows its two
// letters in the same space; a label makes it role="img"; both themes; 390 wide.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/flag/fixtures";

section("SOURCE");
await registryUsesPreset("flag");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIXTURES");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const r = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.cssText = "transition:none;color:var(--rssb-border-flag-ring)";
    document.body.append(probe);
    const ring = getComputedStyle(probe).color;
    probe.remove();
    const flags = (sel) =>
      [...document.querySelectorAll(`${sel} [data-rssb="flag"]`)].map((f) => {
        const b = f.getBoundingClientRect();
        const cs = getComputedStyle(f);
        const edge = f.querySelector(":scope > span:last-child");
        return {
          code: f.dataset.code,
          w: Math.round(b.width),
          h: Math.round(b.height),
          round: cs.borderTopLeftRadius,
          svg: !!f.querySelector("svg"),
          shapes: f.querySelectorAll("svg *").length,
          hidden: f.getAttribute("aria-hidden"),
          ring: edge ? getComputedStyle(edge).borderTopColor : null,
          ringW: edge ? getComputedStyle(edge).borderTopWidth : null,
          fallback: f.hasAttribute("data-fallback"),
          text: f.textContent,
        };
      });
    const labelled = document.querySelector('[data-case="labelled"] [data-rssb="flag"]');
    return {
      ring,
      s16: flags('[data-case="size-16"]'),
      s20: flags('[data-case="size-20"]'),
      fb: flags('[data-case="fallback"]'),
      labelled: { role: labelled.getAttribute("role"), name: labelled.getAttribute("aria-label"), hidden: labelled.getAttribute("aria-hidden") },
      lower: document.querySelector('[data-case="lower"] [data-rssb="flag"]').dataset.code,
    };
  });
  check(r.s16.length === 14 && r.s16.every((f) => f.w === 16 && f.h === 16), `${colorScheme}: 14 listed flags at 16 (${r.s16.map((f) => f.w).join(",")})`);
  check(r.s20.length === 14 && r.s20.every((f) => f.w === 20 && f.h === 20), `${colorScheme}: and at 20`);
  check([...r.s16, ...r.s20].every((f) => f.svg && f.shapes > 0 && f.round !== "0px"), `${colorScheme}: every listed country has a round drawing`);
  check([...r.s16, ...r.s20].every((f) => f.ring === r.ring && f.ringW === "1px"), `${colorScheme}: a 1 pixel hairline ring in border-flag-ring over each (${r.ring})`);
  check([...r.s16, ...r.s20].every((f) => f.hidden === "true"), `${colorScheme}: decorative by default (aria-hidden)`);
  check(r.fb.length === 2 && r.fb.every((f) => f.fallback && !f.svg && f.text === "GH") && r.fb[0].w === 20 && r.fb[1].w === 16, `${colorScheme}: a country with no drawing shows its two letters in the same space (${JSON.stringify(r.fb.map((f) => [f.text, f.w]))})`);
  check(r.labelled.role === "img" && r.labelled.name === "Rwanda" && r.labelled.hidden === null, `${colorScheme}: a label makes it an image named by the country (${JSON.stringify(r.labelled)})`);
  check(r.lower === "KE", `${colorScheme}: a lower-case code is read as upper case (${r.lower})`);
  await ctx.close();
}

section("390 WIDE");
{
  const { ctx, page } = await open(browser, "/components/flag", { width: 390, height: 844 });
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!sideways, "the Flag page does not scroll sideways at 390");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/flag");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/flag");

await browser.close();
done("Flag");
