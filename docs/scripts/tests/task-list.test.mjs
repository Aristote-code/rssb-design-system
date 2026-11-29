// Task list checks, run by npm run test:components (or: npm run test:components -- --only task-list).
// Fixtures: /components/task-list/fixtures. Covers: a <ul> named by its h2 title (no landmark);
// the summary counted from the items and describing the list; each status (Badge variant with its
// dot, or the muted words for cannot-start, which is not a link); the link described by its hint
// and status; rows 16 above and below with border-default lines; the whole row follows the link
// (pointer) and Tab reaches only the links (keyboard); hover bg-subtle; light and dark; 390 with
// Kinyarwanda (status under the name); console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/task-list/fixtures";
section("SOURCE");
await registryUsesPreset("task-list");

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
const rows = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="task-list-item"]`).evaluateAll((els) =>
    els.map((li) => {
      const a = li.querySelector("a");
      const badge = li.querySelector('[data-rssb="badge"]');
      const status = li.querySelector('[data-part="status"]');
      const cs = getComputedStyle(li);
      return {
        tag: li.tagName,
        status: li.dataset.status,
        link: Boolean(a),
        describedBy: a ? a.getAttribute("aria-describedby").split(" ").map((id) => document.getElementById(id)?.textContent).join(" | ") : null,
        badge: badge ? `${badge.dataset.variant}${badge.dataset.dot === "" ? "+dot" : ""}` : null,
        statusText: status.textContent,
        statusColor: getComputedStyle(status.firstElementChild).color,
        nameColor: getComputedStyle(li.querySelector('[data-part="name"]')).color,
        pad: `${cs.paddingTop} ${cs.paddingBottom}`,
        border: `${cs.borderBottomWidth} ${cs.borderBottomColor}`,
        top: Math.round(li.getBoundingClientRect().top),
        statusTop: Math.round(status.getBoundingClientRect().top),
        statusLeft: Math.round(status.getBoundingClientRect().left),
        left: Math.round(li.getBoundingClientRect().left),
      };
    }),
  );

for (const scheme of ["light", "dark"]) {
  section(`ANATOMY (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const list = await page.locator('[data-case="statuses"] [data-rssb="task-list"]').evaluate((el) => ({
    tag: el.tagName,
    name: document.getElementById(el.querySelector("ul").getAttribute("aria-labelledby"))?.textContent,
    h: el.querySelector('[data-part="title"]').tagName,
    ul: el.querySelector("ul").tagName,
    summary: el.querySelector('[data-part="summary"]').textContent,
    describes: document.getElementById(el.querySelector("ul").getAttribute("aria-describedby"))?.textContent,
    titleStyle: `${getComputedStyle(el.querySelector('[data-part="title"]')).fontSize} ${getComputedStyle(el.querySelector('[data-part="title"]')).color}`,
  }));
  check(list.tag === "DIV" && list.name === "Register your company" && list.h === "H2" && list.ul === "UL", `a <ul> named by the h2 title (no landmark) (${JSON.stringify(list)})`);
  check(list.summary === "1 of 4 tasks completed" && list.describes === list.summary, `the summary is counted from the items and describes the list (${list.summary})`);
  check(list.titleStyle === `18px ${await colourOf(page, "text-primary")}`, `title highlight-medium text-primary (${list.titleStyle})`);
  const r = await rows(page, "statuses");
  check(r.map((x) => x.badge ?? "words").join() === "success+dot,warning+dot,primary+dot,words", `Badge per status with its dot; cannot-start in words (${r.map((x) => x.badge ?? "words")})`);
  check(r.map((x) => x.statusText).join() === "Completed,In progress,Not started,Cannot start yet", `status words (${r.map((x) => x.statusText)})`);
  check(r.slice(0, 3).every((x) => x.link) && !r[3].link, "the first three are links; cannot-start is not");
  check(r[1].describedBy === "12 of 40 employees added | In progress" && r[0].describedBy === "Completed", `each link is described by its hint and status (${r[1].describedBy})`);
  const muted = await colourOf(page, "text-muted");
  check(r[3].statusColor === muted && r[3].nameColor === muted, "cannot-start: name and words in text-muted");
  const border = await colourOf(page, "border-default", "borderBottomColor");
  check(r.every((x) => x.pad === "16px 16px" && x.border === `1px ${border}`), `rows 16 above and below, a 1px border-default line (${r[0].pad}, ${r[0].border})`);
  check(r.every((x) => x.statusLeft > x.left + 200), "the status sits at the end of the row at 1440");
  // Pointer: a press on the row (away from the words) follows the link; hover tints the row.
  const row = page.locator('[data-case="statuses"] [data-rssb="task-list-item"]').nth(2);
  const box = await row.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 4);
  await page.waitForTimeout(250);
  const bg = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
  check(bg === (await colourOf(page, "bg-subtle", "backgroundColor")), `hover: the row turns bg-subtle (${bg})`);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 4);
  await page.waitForTimeout(150);
  check(page.url().endsWith("#c"), `a press anywhere on the row follows its link (${page.url().split("/").pop()})`);
  // Keyboard: Tab goes link to link, skipping the cannot-start row.
  await page.locator('[data-case="statuses"] a').first().focus();
  const order = [];
  for (let i = 0; i < 3; i++) {
    order.push(await page.evaluate(() => document.activeElement.textContent));
    await page.keyboard.press("Tab");
  }
  check(order.join() === "Company details,Add your employees,Upload documents", `Tab reaches each task's link in order (${order})`);
  const after = await page.evaluate(() => document.activeElement.closest('[data-case]')?.dataset.case);
  check(after !== "statuses", "the cannot-start task takes no focus");
  const ring = await page.locator('[data-case="statuses"] a').first().evaluate(async (a) => {
    a.focus();
    return getComputedStyle(a).outlineStyle;
  });
  check(ring !== "none", `focus ring on the link (${ring})`);
  const g = await page.locator('[data-case="grouped"] [data-rssb="task-list-summary"]').first().textContent();
  check(g === "1 of 3 tasks completed" && (await page.locator('[data-case="grouped"] [data-part="summary"]').count()) === 0, `TaskListSummary on its own; showSummary={false} hides the list's (${g})`);
  const rw = await page.locator('[data-case="rw"] [data-part="summary"]').textContent();
  const rwr = await rows(page, "rw");
  check(rw === "Imirimo 1 kuri 2 yarangiye" && rwr[0].statusText === "Byarangiye", `translated summary and status (${rw}, ${rwr[0].statusText})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const rw = await rows(page, "rw");
  check(rw.every((x) => x.statusTop > x.top + 30), "below 640 the status sits under the name");
  await ctx.close();
  const p2 = await open(browser, "/components/task-list", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/task-list");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/task-list");
await axe(browser, FIX);

await browser.close();
done("Task list");
