// Icon checks: the source uses preset classes; on the fixture page each size draws its box
// (16 / 20 / 24, the icon-* tokens) with the stroke scaled from 1.5 on the 24 grid; a named icon is
// role="img" with its label, the rest are hidden. Then console and axe on the Icons page.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

section("SOURCE");
await registryUsesPreset("icon");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("FIXTURES");
{
  const { ctx, page } = await open(browser, "/components/button/fixtures");
  const icons = await page.$$eval('[data-case="icons"] svg', (els) =>
    els.map((s) => {
      const r = s.getBoundingClientRect();
      return { w: r.width, h: r.height, stroke: s.getAttribute("stroke-width"), hidden: s.getAttribute("aria-hidden"), role: s.getAttribute("role"), label: s.getAttribute("aria-label") };
    }),
  );
  const sizes = icons.map((i) => `${i.w}x${i.h}`);
  check(sizes.join() === "16x16,20x20,24x24,20x20", `Icon sizes 16, 20, 24 and the default 20 (${sizes.join(", ")})`);
  check(icons.every((i) => i.stroke === "1.5"), "every icon draws the 1.5 stroke on its 24 grid (scales with the box)");
  check(icons.slice(0, 3).every((i) => i.hidden === "true") && icons[3].role === "img" && icons[3].label === "Search", "decorative icons are aria-hidden; a labelled icon is role=img with its name");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/foundations/icons");
section("AXE");
await axe(browser, "/foundations/icons");

await browser.close();
done("Icon");
