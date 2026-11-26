// Opens every menu on the Dropdown menu docs page with the keyboard (Enter on the trigger) and runs
// axe on the open menu: light and dark, 1440 and 390. Also collects console errors.
import { createRequire } from "node:module";
const require = createRequire("/Users/ariga/.claude/skills/extract-site/node_modules/");
const { chromium } = require("playwright");
const AXE = "/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js";
const URL = "http://localhost:3310/components/dropdown-menu";
const MENU = '[data-rssb="dropdown-menu"]';
const b = await chromium.launch();
let fails = 0, total = 0;
for (const colorScheme of ["light", "dark"]) for (const width of [1440, 390]) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, colorScheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(m.text().slice(0, 160)));
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.addScriptTag({ path: AXE });
  const triggers = p.locator('main button[aria-haspopup="menu"]');
  const n = await triggers.count();
  let opened = 0;
  for (let i = 0; i < n; i++) {
    const t = triggers.nth(i);
    if (!(await t.isVisible()) || (await t.isDisabled())) continue;
    const name = (await t.getAttribute("aria-label")) ?? (await t.innerText()).trim();
    const section = await t.evaluate((el) => el.closest("section[aria-labelledby]")?.getAttribute("aria-labelledby") ?? "hero");
    await t.focus();
    await p.keyboard.press("Enter");
    await p.locator(MENU).waitFor();
    await p.waitForTimeout(250);
    const res = await p.evaluate(async (sel) => {
      const r = await window.axe.run({ include: [[sel]] }, { resultTypes: ["violations"], rules: { "scrollable-region-focusable": { enabled: false } } });
      const m = document.querySelector(sel).getBoundingClientRect();
      return { v: r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0]?.target}`), inView: m.left >= 0 && m.right <= innerWidth && m.top >= 0 && m.bottom <= innerHeight };
    }, MENU);
    total++; opened++;
    if (res.v.length || !res.inView) { fails++; console.log(`FAIL ${colorScheme} ${width} [${section}] ${name}: ${res.v.join("; ")} inView=${res.inView}`); }
    await p.keyboard.press("Escape");
    await p.waitForTimeout(80);
  }
  console.log(`${colorScheme} ${width}: ${opened} menus opened by keyboard, console errors/warnings: ${errors.length}`, errors.slice(0, 3));
  await ctx.close();
}
console.log(`axe on open menus: ${total - fails}/${total} clean`);
await b.close();
process.exit(fails ? 1 : 0);
