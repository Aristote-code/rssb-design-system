// Month status checks, run by npm run test:components (--only month-status).
// Fixtures: /components/month-status/fixtures, one [data-case] each for twelve months, every state,
// links, six, twenty-four and an own sentence.
// 1. Cells: a 40 square, radius-md, the state's fill and icon (tick, clock, cross; none has none),
//    the month name under it in label-sm (text-muted for none); every state readable without colour
//    (distinct icons); each cell named in words; the fill and month name hidden.
// 2. The sentence: built from the months, names the missed and due months, counts out none; summary
//    replaces it; it describes the strip, which is a group named by label.
// 3. Links: a month with href is a link named by its words, reached by Tab with the focus ring;
//    without href nothing is focusable.
// 4. Layout: twelve in one row at 1440 and 640, two rows of six at 390 and 639; six in one row;
//    twenty-four grouped by year with the year label, January in the first column; no sideways
//    scroll at 390.
// 5. The key: only the states that appear, with their words; hidden from screen readers.
// 6. Console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/month-status";
const FIX = "/components/month-status/fixtures";

section("SOURCE");
await registryUsesPreset("month-status");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const tokenColour = (page, token, prop) =>
  page.evaluate(
    ([t, p]) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[p] = `var(--rssb-${t})`;
      const c = getComputedStyle(d)[p];
      d.remove();
      return c;
    },
    [token, prop],
  );

const cells = (page, c) =>
  page.evaluate((c) => {
    const root = document.querySelector(`[data-case="${c}"] [data-rssb="month-status"]`);
    return [...root.querySelectorAll("li[data-month]")].map((li) => {
      const cell = li.querySelector('[data-part="cell"]');
      const month = li.querySelector('[data-part="month"]');
      const r = cell.getBoundingClientRect();
      const cs = getComputedStyle(cell);
      return {
        month: li.dataset.month,
        state: li.dataset.state,
        w: r.width,
        h: r.height,
        x: Math.round(r.x),
        y: Math.round(r.y),
        radius: cs.borderTopLeftRadius,
        bg: cs.backgroundColor,
        fg: cs.color,
        icon: cell.querySelector("svg[data-icon]")?.dataset.icon ?? null,
        iconW: cell.querySelector("svg")?.getBoundingClientRect().width ?? null,
        hidden: cell.getAttribute("aria-hidden") === "true" && month.getAttribute("aria-hidden") === "true",
        name: li.querySelector(".sr-only")?.textContent,
        label: month.textContent,
        labelColour: getComputedStyle(month).color,
        labelFont: getComputedStyle(month).fontSize,
        link: li.querySelector("a")?.getAttribute("href") ?? null,
      };
    });
  }, c);

// ---- 1. Cells -----------------------------------------------------------------------------------
section("CELLS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const want = {
    paid: ["bg-success-subtle", "text-success", "status-success"],
    due: ["bg-warning-subtle", "text-warning", "clock"],
    missed: ["bg-error-subtle", "text-error", "close-circle"],
    none: ["bg-subtle", null, null],
  };
  const all = await cells(page, "states");
  const muted = await tokenColour(page, "text-muted", "color");
  const secondary = await tokenColour(page, "text-secondary", "color");
  for (const [state, [bg, fg, icon]] of Object.entries(want)) {
    const c = all.find((x) => x.state === state);
    const bgOk = c.bg === (await tokenColour(page, bg, "backgroundColor"));
    const fgOk = fg ? c.fg === (await tokenColour(page, fg, "color")) : true;
    check(bgOk && fgOk && c.icon === icon && c.w === 40 && c.h === 40 && c.radius === "8px", `${colorScheme}: ${state} is a 40 square, radius 8, ${bg}${icon ? ` with ${icon} in ${fg}` : ", no icon"} (${c.bg}, ${c.icon})`);
    check(c.labelColour === (state === "none" ? muted : secondary), `${colorScheme}: ${state} month name in ${state === "none" ? "text-muted" : "text-secondary"}`);
  }
  if (colorScheme === "light") {
    const icons = new Set(all.filter((c) => c.state !== "none").map((c) => `${c.state}:${c.icon}`));
    check(icons.size === 3 && all.filter((c) => c.icon).every((c) => c.iconW === 20), `each state has its own 20 icon, readable without colour (${[...icons].join(", ")})`);
    check(all.every((c) => c.hidden), "the fill and the month name are hidden from screen readers");
    const mar = (await cells(page, "twelve")).find((c) => c.month === "2026-03");
    check(mar.name === "March 2026: missed" && mar.label === "Mar", `each cell is named in words ("${mar.name}"), the short name shows ("${mar.label}")`);
  }
  await ctx.close();
}

// ---- 2. Sentence ----------------------------------------------------------------------------------
section("SENTENCE");
{
  const { ctx, page } = await open(browser, FIX);
  const s = await page.evaluate(() => {
    const root = document.getElementById("fx-twelve");
    const group = root.querySelector('[role="group"]');
    const p = document.getElementById(group.getAttribute("aria-describedby"));
    return { text: p.textContent, label: group.getAttribute("aria-label"), aboveStrip: p.getBoundingClientRect().bottom <= group.getBoundingClientRect().top };
  });
  check(s.text === "9 of 12 months paid. Missing: March and July. Due: November.", `the sentence is built from the months: "${s.text}"`);
  check(s.label === "Contributions, December 2025 to November 2026" && s.aboveStrip, "the strip is a group named by label, described by the sentence above it");
  const states = await page.evaluate(() => document.querySelector('[data-case="states"] [data-part="summary"]').textContent);
  check(states === "3 of 9 months paid. Missing: July, August and September. Due: April, May and June.", `months not expected are counted out: "${states}"`);
  const own = await page.evaluate(() => document.querySelector('[data-case="own-summary"] [data-part="summary"]').textContent);
  check(own === "Every month of 2026 is paid.", "summary replaces the built sentence");
  const two = await page.evaluate(() => document.querySelector('[data-case="twenty-four"] [data-part="summary"]').textContent);
  check(two === "22 of 23 months paid. Missing: June 2025.", `over more than twelve months the sentence names the year: "${two}"`);
  await ctx.close();
}

// ---- 3. Links ---------------------------------------------------------------------------------------
section("LINKS");
{
  const { ctx, page } = await open(browser, FIX);
  const plainFocusable = await page.evaluate(() => [...document.querySelectorAll('[data-case="twelve"] a, [data-case="twelve"] [tabindex]')].length);
  check(plainFocusable === 0, "without href no cell is focusable");
  const links = await page.evaluate(() =>
    [...document.querySelectorAll('[data-case="links"] li[data-month] a')].map((a) => ({ href: a.getAttribute("href"), name: a.textContent.replace(/^[A-Za-z]{3}/, "").trim() })),
  );
  check(links.length === 12 && links[3].name === "April 2026: missed" && links[3].href === "#m-2026-4", `a month with href is a link named by its words ("${links[3]?.name}")`);
  await page.focus('[data-case="links"] li[data-month] a');
  await page.keyboard.press("Tab");
  const f = await page.evaluate(() => {
    const a = document.activeElement;
    const cs = getComputedStyle(a);
    return { month: a.closest("li")?.dataset.month, style: cs.outlineStyle, width: cs.outlineWidth };
  });
  check(f.month === "2026-02" && f.style === "solid" && f.width === "2px", `Tab moves to the next month and shows the focus ring (${f.month}, ${f.style} ${f.width})`);
  const link = page.locator('[data-case="links"] li[data-month="2026-05"] a');
  await link.hover();
  check((await link.locator('[data-part="month"]').evaluate((e) => getComputedStyle(e).textDecorationLine)) === "underline", "hover underlines the month name");
  await ctx.close();
}

// ---- 4. Layout -----------------------------------------------------------------------------------------
section("LAYOUT");
for (const [width, rows] of [[1440, 1], [640, 1], [639, 2], [390, 2]]) {
  const { ctx, page } = await open(browser, FIX, { width });
  const c = await cells(page, "twelve");
  const ys = [...new Set(c.map((x) => x.y))];
  check(ys.length === rows, `${width}: twelve months in ${rows} row${rows > 1 ? "s" : ""} (${ys.length})`);
  if (width === 1440) {
    const gaps = c.slice(1).map((x, i) => x.x - c[i].x - 40);
    check(gaps.every((g) => g === 8), `1440: cells 8 apart (${[...new Set(gaps)].join(", ")})`);
    const six = await cells(page, "six");
    check(new Set(six.map((x) => x.y)).size === 1, "six months sit in one row");
    const two = await page.evaluate(() => {
      const root = document.querySelector('[data-case="twenty-four"] [data-rssb="month-status"]');
      const years = [...root.querySelectorAll('[data-part="year"]')].map((y) => y.textContent);
      const jan = [...root.querySelectorAll('li[data-month$="-01"]')].map((l) => Math.round(l.querySelector('[data-part="cell"]').getBoundingClientRect().x));
      const rows = new Set([...root.querySelectorAll('li[data-month] [data-part="cell"]')].map((e) => Math.round(e.getBoundingClientRect().y))).size;
      return { years, jan, rows };
    });
    check(two.years.join() === "2025,2026" && two.rows === 2 && two.jan[0] === two.jan[1], `twenty-four months: two rows of twelve under the year labels (${two.years.join(", ")}), January in the first column`);
  }
  if (width === 390) check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "390: no sideways scroll");
  await ctx.close();
}

// ---- 5. Key ----------------------------------------------------------------------------------------------
section("KEY");
{
  const { ctx, page } = await open(browser, FIX);
  const k = await page.evaluate(() =>
    Object.fromEntries(
      ["twelve", "states", "six"].map((c) => {
        const l = document.querySelector(`[data-case="${c}"] [data-part="legend"]`);
        return [c, { words: [...l.querySelectorAll("li")].map((li) => li.textContent.trim()), hidden: l.getAttribute("aria-hidden") }];
      }),
    ),
  );
  check(k.twelve.words.join() === "Paid,Due,Missed" && k.states.words.join() === "Paid,Due,Missed,Not due" && k.six.words.join() === "Paid", `the key shows only the states that appear (${k.twelve.words.join(", ")} / ${k.six.words.join(", ")})`);
  check(k.twelve.hidden === "true", "the key is hidden from screen readers (the cells say it)");
  await ctx.close();
}

section("A MONTH'S DETAIL");
{
  const { ctx, page } = await open(browser, "/screens/dashboard/member-phone", { width: 1440 });
  const m = page.locator('[data-month="2026-11"] button');
  await m.focus();
  await page.keyboard.press("Enter");
  await page.locator('[data-rssb="popover"]').waitFor({ timeout: 3000 });
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="popover"]');
    return { title: document.getElementById(p.getAttribute("aria-labelledby"))?.textContent, badge: p.querySelector('[data-rssb="badge"]')?.textContent, haspopup: document.querySelector('[data-month="2026-11"] button').getAttribute("aria-haspopup") };
  });
  check(r.title === "Contribution details" && r.badge === "No contribution paid yet" && r.haspopup === "dialog", `a month with details is a button that opens its detail pop-over (${JSON.stringify(r)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const back = await page.evaluate(() => document.activeElement?.closest("[data-month]")?.getAttribute("data-month"));
  check(back === "2026-11", `Escape closes it and focus returns to the month (${back})`);
  await ctx.close();
}

section("THE DETAIL GLIDES ALONG THE MONTHS");
{
  const P = '[data-rssb="popover"]';
  const { ctx, page } = await open(browser, FIX, { width: 1440 });
  await page.locator('[data-case="details"] [data-month="2026-09"] button').click();
  await page.locator(P).waitFor({ timeout: 3000 });
  await page.waitForTimeout(300);
  const opened = await page.evaluate((sel) => {
    const p = document.querySelector(sel);
    window.__panel = p;
    window.__gone = false;
    window.__samples = [];
    new MutationObserver(() => {
      if (!document.querySelector(sel)) window.__gone = true;
    }).observe(document.body, { childList: true, subtree: true });
    return { expanded: document.querySelector('[data-case="details"] [data-month="2026-09"] button').getAttribute("aria-expanded"), focusIn: p.contains(document.activeElement), left: p.getBoundingClientRect().left, desc: document.getElementById(p.getAttribute("aria-describedby"))?.textContent };
  }, P);
  check(opened.expanded === "true" && opened.focusIn && opened.desc?.startsWith("September"), `a month opens the strip's detail pop-over, focus inside (${JSON.stringify(opened)})`);
  await page.evaluate((sel) => {
    const t0 = performance.now();
    const tick = () => {
      const p = document.querySelector(sel);
      if (p) window.__samples.push(p.getBoundingClientRect().left);
      if (performance.now() - t0 < 700) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, P);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(750);
  const moved = await page.evaluate((sel) => {
    const p = document.querySelector(sel);
    return {
      same: p === window.__panel,
      gone: window.__gone,
      left: p?.getBoundingClientRect().left,
      desc: p && document.getElementById(p.getAttribute("aria-describedby"))?.textContent,
      focusIn: Boolean(p?.contains(document.activeElement)),
      expanded: [...document.querySelectorAll('[data-case="details"] [aria-expanded="true"]')].map((b) => b.closest("[data-month]").getAttribute("data-month")),
      samples: window.__samples,
      transition: p?.parentElement?.style.transition ?? "",
    };
  }, P);
  const between = moved.samples.filter((x) => x > Math.min(opened.left, moved.left) + 0.5 && x < Math.max(opened.left, moved.left) - 0.5);
  check(moved.same && !moved.gone && moved.desc?.startsWith("October") && moved.focusIn && moved.expanded.join() === "2026-10", `ArrowRight moves the same pop-over to October, focus kept inside (${JSON.stringify({ ...moved, samples: undefined })})`);
  check(between.length >= 2 && moved.transition.includes("transform"), `it glides there: ${between.length} frames between ${Math.round(opened.left)} and ${Math.round(moved.left)} (${moved.transition})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const back = await page.evaluate(() => document.activeElement?.closest("[data-month]")?.getAttribute("data-month"));
  check(back === "2026-10" && (await page.locator(P).count()) === 0, `Escape closes it and focus returns to the month it showed (${back})`);
  await ctx.close();

  const rm = await open(browser, FIX, { width: 1440, reducedMotion: "reduce" });
  await rm.page.locator('[data-case="details"] [data-month="2026-09"] button').click();
  await rm.page.locator(P).waitFor({ timeout: 3000 });
  await rm.page.waitForTimeout(300);
  await rm.page.keyboard.press("ArrowRight");
  await rm.page.waitForTimeout(60);
  const r = await rm.page.evaluate((sel) => ({ transition: document.querySelector(sel)?.parentElement?.style.transition ?? "", desc: (() => { const p = document.querySelector(sel); return p && document.getElementById(p.getAttribute("aria-describedby"))?.textContent; })() }), P);
  check(r.transition === "" && r.desc?.startsWith("October"), `reduced motion: no glide, it appears at the next month (${JSON.stringify(r)})`);
  await rm.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, PAGE);

await browser.close();
done("Month status");
