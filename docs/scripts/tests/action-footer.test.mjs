// ActionFooter checks, run by npm run test:components (or: npm run test:components -- --only action-footer).
// Fixtures: /components/action-footer/fixtures. Covers: the border-default line and space-24 (inline);
// the actions at the end, primary last, 12 apart; the start slot at the start; align="between";
// sticky at the bottom of a scrolling box on bg-surface with z-sticky; Tab order safe action first;
// below 640 every Button full width, primary on top; light and dark; long Kinyarwanda at 390;
// console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/action-footer/fixtures";
section("SOURCE");
await registryUsesPreset("action-footer");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const colourOf = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const el = document.createElement("span");
      el.style[p] = `var(--rssb-${t})`;
      document.body.append(el);
      const c = getComputedStyle(el)[p];
      el.remove();
      return c;
    },
    [token, prop],
  );
const layout = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="action-footer"]`).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const btns = [...el.querySelectorAll('[data-rssb="button"]')].map((b) => {
      const br = b.getBoundingClientRect();
      return { text: b.textContent.trim(), x: Math.round(br.left - r.left), right: Math.round(r.right - br.right), y: Math.round(br.top - r.top), w: Math.round(br.width), h: Math.round(br.height) };
    });
    return { w: Math.round(r.width), line: `${s.borderTopWidth} ${s.borderTopColor}`, pt: s.paddingTop, bg: s.backgroundColor, position: s.position, z: s.zIndex, btns };
  });

for (const scheme of ["light", "dark"]) {
  section(`LAYOUT (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const border = await colourOf(page, "border-default", "borderTopColor");
  const inl = await layout(page, "inline");
  check(inl.line === `1px ${border}` && inl.pt === "24px", `inline: a 1px border-default line, space-24 above the buttons (${inl.line}, ${inl.pt})`);
  const [cancel, submit] = inl.btns;
  check(submit.right === 0 && cancel.x > inl.w / 2, `the actions sit at the end (${cancel.x}, ${submit.right})`);
  check(submit.x - (cancel.x + cancel.w) === 12 && cancel.y === submit.y, `safe action then primary on one row, 12 apart (${submit.x - (cancel.x + cancel.w)})`);
  const st = await layout(page, "start");
  check(st.btns[0].text === "Save draft" && st.btns[0].x === 0 && st.btns.at(-1).right === 0, "start: the quiet action at the start, the primary at the end");
  const bt = await layout(page, "between");
  check(bt.btns[0].x === 0 && bt.btns[1].right === 0, "between: Back at the start, Continue at the end");
  const stat = await page.locator('[data-case="status"] [role="status"]').evaluate((e) => getComputedStyle(e.parentElement).color);
  check(stat === (await colourOf(page, "text-secondary")), "a status in the start slot is text-secondary");
  await ctx.close();
}

section("STICKY");
{
  const { ctx, page } = await open(browser, FIX);
  const before = await layout(page, "sticky");
  check(before.position === "sticky" && before.bg === (await colourOf(page, "bg-surface", "backgroundColor")) && Number(before.z) === 10, `sticky: position sticky, bg-surface, z-sticky (${before.position}, ${before.z})`);
  const pinned = await page.locator('[data-case="sticky"] [data-part="viewport"]').evaluate((vp) => {
    const f = vp.querySelector('[data-rssb="action-footer"]');
    const gap = () => Math.round(vp.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom);
    const top = gap();
    vp.scrollTop = 120;
    return { top, mid: gap(), scrolls: vp.scrollHeight > vp.clientHeight };
  });
  check(pinned.scrolls && pinned.top <= 1 && pinned.mid <= 1, `the footer stays at the bottom of the scrolling box (${JSON.stringify(pinned)})`);
  await ctx.close();
}

section("KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  await page.locator('[data-case="inline"] [data-rssb="button"]').first().focus();
  const first = await page.evaluate(() => document.activeElement.textContent.trim());
  await page.keyboard.press("Tab");
  const second = await page.evaluate(() => document.activeElement.textContent.trim());
  check(first === "Cancel" && second === "Submit claim", `Tab reaches the safe action, then the primary (${first}, ${second})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const inl = await layout(page, "inline");
  const [cancel, submit] = inl.btns;
  check(submit.y < cancel.y && submit.w === inl.w && cancel.w === inl.w, `stacked: full-width Buttons, the primary on top (${submit.y} < ${cancel.y}, ${submit.w}/${inl.w})`);
  const rw = await layout(page, "rw");
  check(rw.btns.every((b) => b.w === rw.w && b.h === 40), "Kinyarwanda: every Button full width, one line");
  check(rw.btns[0].text.startsWith("Bika") && rw.btns[0].y > rw.btns[1].y, "the start slot goes under the actions");
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/action-footer");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/action-footer");
await axe(browser, FIX);

await browser.close();
done("Action footer");
