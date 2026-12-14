// Chart checks, run by npm run test:components (or: npm run test:components -- --only chart).
// Fixtures: /components/chart/fixtures. Covers: the figure is named by its title and the plot by the
// title and summary; series fills are the bg-chart tokens, gridlines border-default; bars at most 24
// thick; one Tab stop with arrow keys, Home and End, and the tooltip and focus outline on focus;
// hover shows the tooltip (and the line crosshair), and moving to the next bar glides the one tooltip there (none under reduced motion); grouped and stacked bars (legend, patterns, total
// row); horizontal bars with values at the tip; line end labels; the donut centre total and legend
// shares; the table toggle and the table view; loading, empty and the StatCard chart slot; plot
// heights per size; 390 (no overflow, horizontal bars for long names, fewer month labels); reduced
// motion; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/chart/fixtures";
section("SOURCE");
await registryUsesPreset("chart");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const at = (k) => `[data-case="${k}"]`;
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
const ready = (page) => page.waitForSelector(`${at("bar")} [data-part="plot-svg"]`);

for (const scheme of ["light", "dark"]) {
  section(`BARS (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  await ready(page);
  const bar = await page.locator(at("bar")).evaluate((root) => {
    const fig = root.querySelector('[data-rssb="chart"]');
    const svg = root.querySelector('[data-part="plot-svg"]');
    const path = root.querySelector('[data-part="category"] path');
    const grid = svg.querySelectorAll("line")[1];
    const marks = [...root.querySelectorAll('[data-part="mark"]')];
    return {
      tag: fig.tagName,
      named: document.getElementById(fig.getAttribute("aria-labelledby"))?.textContent,
      svgRole: svg.getAttribute("role"),
      described: (svg.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" | "),
      fill: getComputedStyle(path).fill,
      width: Math.round(path.getBoundingClientRect().width),
      grid: getComputedStyle(grid).stroke,
      marks: marks.length,
      tabbable: marks.filter((m) => m.getAttribute("tabindex") === "0").length,
      label: marks[2].getAttribute("aria-label"),
      ticks: root.querySelectorAll('[data-part="tick-x"]').length,
      legend: root.querySelectorAll('[data-part="legend"]').length,
      title: getComputedStyle(root.querySelector('[data-part="title"]')).fontSize,
    };
  });
  check(bar.tag === "FIGURE" && bar.named === "Monthly contributions", `the chart is a figure named by its title (${bar.named})`);
  check(bar.svgRole === "group" && bar.described.includes("Contributions rose every month.") && bar.described.includes("arrow keys"), "the plot is a group described by the summary and the keys hint");
  check(bar.fill === (await colourOf(page, "bg-chart-1")), `a single series is bg-chart-1 (${bar.fill})`);
  check(bar.width <= 24 && bar.width >= 8, `columns are at most 24 wide (${bar.width})`);
  check(bar.grid === (await colourOf(page, "border-default")), "gridlines are border-default");
  check(bar.marks === 12 && bar.tabbable === 1, `12 marks, one Tab stop (${bar.marks}, ${bar.tabbable})`);
  check(bar.label === "Mar, RWF 32B", `a mark is read with its category and value ("${bar.label}")`);
  check(bar.ticks === 12, `all 12 month labels at 1440 (${bar.ticks})`);
  check(bar.legend === 0 && bar.title === "16px", "one series has no legend; the title is content-bold");

  // Keyboard: Tab from the toggle into the plot, then arrows, Home, End.
  await page.locator(`${at("bar")} [data-part="view-toggle"]`).focus();
  await page.keyboard.press("Tab");
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute("data-mark"));
  const tipText = () => page.locator(`${at("bar")} [data-part="tooltip"]`).textContent().catch(() => null);
  check((await focused()) === "0-0", "Tab moves from the toggle to the first mark");
  check((await tipText())?.startsWith("Jan"), "the tooltip opens on focus");
  check((await page.locator(`${at("bar")} [data-part="focus"]`).count()) === 1, "a focus outline is drawn round the focused mark");
  const outline = await page.locator(`${at("bar")} [data-part="focus"]`).evaluate((el) => [getComputedStyle(el).stroke, el.getAttribute("stroke-width")]);
  check(outline[0] === (await colourOf(page, "border-focus")) && outline[1] === "2", "the focus outline is 2 border-focus");
  await page.keyboard.press("ArrowRight");
  check((await focused()) === "1-0" && (await tipText())?.startsWith("Feb"), "ArrowRight moves to the next category and the tooltip follows");
  await page.keyboard.press("End");
  check((await focused()) === "11-0", "End moves to the last mark");
  await page.keyboard.press("Home");
  check((await focused()) === "0-0", "Home moves to the first mark");
  const tabs = await page.locator(`${at("bar")} [data-part="mark"][tabindex="0"]`).count();
  check(tabs === 1, "the plot keeps one Tab stop after moving");
  await page.keyboard.press("Tab");
  check((await page.locator(`${at("bar")} [data-part="tooltip"]`).count()) === 0, "the tooltip closes when focus leaves the plot");
  const tip = await page.locator(`${at("bar")} [data-part="tooltip"]`).count();
  check(tip === 0, "no tooltip at rest");

  // Pointer.
  await page.locator(`${at("bar")} [data-mark="4-0"]`).hover();
  const hoverTip = await page.locator(`${at("bar")} [data-part="tooltip"]`).evaluate((el) => ({ t: el.textContent, bg: getComputedStyle(el).backgroundColor, hidden: el.getAttribute("aria-hidden") }));
  check(hoverTip.t.startsWith("May") && hoverTip.bg === (await colourOf(page, "bg-raised", "backgroundColor")) && hoverTip.hidden === "true", "hover opens the tooltip: bg-raised, hidden from screen readers");

  // The glide: moving to the next bar keeps the one tooltip element and slides it there.
  const TT = `${at("bar")} [data-part="tooltip"]`;
  await page.evaluate((sel) => {
    const w = window;
    w.__tt = document.querySelector(sel);
    w.__ttGone = false;
    w.__ttSamples = [];
    new MutationObserver(() => {
      if (!document.querySelector(sel)) w.__ttGone = true;
    }).observe(document.body, { childList: true, subtree: true });
    const t0 = performance.now();
    const tick = () => {
      const t = document.querySelector(sel);
      if (t) w.__ttSamples.push(t.getBoundingClientRect().left);
      if (performance.now() - t0 < 700) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, TT);
  const ttBefore = await page.locator(TT).evaluate((t) => t.getBoundingClientRect().left);
  const nextBar = await page.locator(`${at("bar")} [data-mark="5-0"]`).boundingBox();
  await page.mouse.move(nextBar.x + nextBar.width / 2, nextBar.y + nextBar.height - 4, { steps: 8 });
  await page.waitForTimeout(750);
  const glide = await page.evaluate((sel) => {
    const t = document.querySelector(sel);
    return { same: t === window.__tt, gone: window.__ttGone, count: document.querySelectorAll(sel).length, text: t?.textContent, left: t?.getBoundingClientRect().left, samples: window.__ttSamples, duration: t ? getComputedStyle(t).transitionDuration : null };
  }, TT);
  const ttBetween = glide.samples.filter((x) => x > Math.min(ttBefore, glide.left) + 0.5 && x < Math.max(ttBefore, glide.left) - 0.5);
  check(glide.same && !glide.gone && glide.count === 1, `moving to the next bar keeps one tooltip element, never removed in between (${JSON.stringify({ same: glide.same, gone: glide.gone, count: glide.count })})`);
  check(glide.text?.startsWith("Jun") && ttBetween.length >= 2 && glide.duration?.startsWith("0.15"), `the tooltip glides to June: ${ttBetween.length} frames between ${Math.round(ttBefore)} and ${Math.round(glide.left)}, transition ${glide.duration}`);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  check((await page.locator(TT).count()) === 0, "the tooltip closes once the pointer has left the plot");

  // Grouped and stacked.
  const grouped = await page.locator(at("bar-grouped")).evaluate((root) => ({ legend: root.querySelectorAll('[data-part="legend-item"]').length, marks: root.querySelectorAll('[data-part="mark"]').length, fills: [...root.querySelectorAll('[data-part="category"]')][0].querySelectorAll("g path").length }));
  check(grouped.legend === 2 && grouped.marks === 8, `grouped: a legend of 2 and 8 marks (${grouped.legend}, ${grouped.marks})`);
  await page.locator(`${at("bar-grouped")} [data-part="mark"]`).first().focus();
  await page.keyboard.press("ArrowUp");
  check((await focused()) === "0-1", "ArrowUp moves to the next series in the category");
  const stacked = await page.locator(at("bar-stacked")).evaluate((root) => ({
    patterns: [...root.querySelectorAll('[data-part="category"] path')].filter((p) => (p.getAttribute("fill") ?? "").startsWith("url(")).length,
    legendPatterns: [...root.querySelectorAll('[data-part="legend-item"] rect')].filter((r) => (r.getAttribute("fill") ?? "").startsWith("url(")).length,
  }));
  check(stacked.patterns === 16 && stacked.legendPatterns === 4, `five stacked series: patterns on series 2 to 5, in the legend too (${stacked.patterns}, ${stacked.legendPatterns})`);
  await page.locator(`${at("bar-stacked")} [data-part="mark"]`).first().focus();
  const stackTip = await page.locator(`${at("bar-stacked")} [data-part="tooltip"]`).textContent();
  check(stackTip.includes("Total") && stackTip.includes("115"), `the stacked tooltip ends with the total (${stackTip})`);

  // Horizontal.
  const h = await page.locator(at("bar-horizontal")).evaluate((root) => ({ o: root.querySelector('[data-part="plot-svg"]').getAttribute("data-orientation"), values: [...root.querySelectorAll('[data-part="value"]')].map((v) => v.textContent), names: root.querySelectorAll('[data-part="tick-y"]').length }));
  check(h.o === "horizontal" && h.names === 3 && h.values.join() === "412,870,218,340,196,115", `horizontal: names above the bars, values at the tips (${h.values})`);

  section(`LINES AND DONUT (1440, ${scheme})`);
  await page.locator(`${at("line")} [data-part="plot-svg"] > rect`).last().hover({ position: { x: 10, y: 40 } });
  const line = await page.locator(at("line")).evaluate((root) => ({ cross: root.querySelectorAll('[data-part="crosshair"]').length, tip: root.querySelector('[data-part="tooltip"]')?.textContent ?? "", stroke: root.querySelector('[data-part="series"] path:nth-child(2)').getAttribute("stroke-width"), area: root.querySelector('[data-part="series"] path').getAttribute("fill-opacity") }));
  check(line.cross === 1 && line.tip.startsWith("Jan"), `line: hover draws the crosshair and the tooltip (${line.tip})`);
  check(line.stroke === "2" && line.area === "0.1", "line: a 2 line, the area wash at 10%");
  await page.mouse.move(0, 0);
  const multi = await page.locator(at("line-multi")).evaluate((root) => ({ ends: [...root.querySelectorAll('[data-part="end-label"]')].map((e) => e.textContent), marks: root.querySelectorAll('[data-part="mark"]').length }));
  check(multi.ends.length === 3, `three lines are named at their ends (${multi.ends})`);
  check(multi.marks === 17, `a null value has no mark (${multi.marks} of 18)`);
  // yMin: the value axis starts at the given floor (80%), the ticks recomputed from there; the lowest
  // point sits above the baseline. A value below yMin pulls the axis down to it, so no mark is cut.
  const axisOf = (k) =>
    page.locator(at(k)).evaluate((root) => {
      const svg = root.querySelector('[data-part="plot-svg"]');
      const ticks = [...svg.querySelectorAll("g[aria-hidden] > g > text")].map((t) => t.textContent);
      const base = [...svg.querySelectorAll("g[aria-hidden] > g > line")].map((l) => Number(l.getAttribute("y1")));
      const dots = [...root.querySelectorAll('[data-part="mark"]')].map((m) => Number(m.getAttribute("cy")));
      return { ticks, bottom: Math.max(...base), top: Math.min(...base), lowest: Math.max(...dots), highest: Math.min(...dots) };
    });
  const ymin = await axisOf("line-ymin");
  check(ymin.ticks.join(" ") === "80% 85% 90% 95% 100%", `yMin 80: the axis reads 80 to 100% (${ymin.ticks.join(" ")})`);
  check(ymin.lowest < ymin.bottom - 20 && ymin.highest >= ymin.top, `yMin 80: 89% sits well above the baseline, 97% under the top (${ymin.lowest} / ${ymin.bottom})`);
  const below = await axisOf("line-ymin-below");
  check(below.ticks[0] !== "90%" && parseFloat(below.ticks[0]) <= 72 && below.lowest <= below.bottom, `a value under yMin extends the axis down to it (${below.ticks.join(" ")})`);
  const zero = await axisOf("line");
  check(zero.ticks[0] === "0", `without yMin the axis starts at 0 (${zero.ticks[0]})`);
  // Bars always start at 0: yMin and yMax are line only (a type error on bars, ignored if they get through).
  const bars = await page.locator(at("bar-ymin")).evaluate((root) => [...root.querySelectorAll('[data-part="plot-svg"] g[aria-hidden] > g > text')].map((t) => t.textContent));
  check(bars[0] === "0%" && bars[bars.length - 1] === "100%", `bars ignore yMin and yMax: the axis reads 0 to 100% (${bars.join(" ")})`);
  const donut = await page.locator(at("donut")).evaluate((root) => ({
    centre: root.querySelector('[data-part="centre"]').textContent,
    legend: [...root.querySelectorAll('[data-part="legend-item"]')].map((l) => l.textContent),
    icons: root.querySelectorAll('[data-part="legend-item"] svg').length,
    fill: getComputedStyle(root.querySelector('[data-part="plot-svg"] path')).fill,
    marks: root.querySelectorAll('[data-part="mark"]').length,
    label: root.querySelector('[data-part="mark"]').getAttribute("aria-label"),
  }));
  check(donut.centre === "1,000Claims", `donut: the total in the centre (${donut.centre})`);
  check(donut.legend[0] === "Paid60060%" && donut.icons === 6, `donut legend: name, status icon, value and share (${donut.legend[0]})`);
  check(donut.fill === (await colourOf(page, "bg-chart-success")), "a status part is bg-chart-success");
  check(donut.marks === 3 && donut.label === "Paid: 600, 60%", `each part is a mark read with its share (${donut.label})`);
  const seq = await page.locator(at("donut-sequential")).evaluate((root) => [...root.querySelectorAll('[data-part="plot-svg"] g > path:first-child')].map((p) => getComputedStyle(p).fill));
  check(seq[0] === (await colourOf(page, "bg-chart-sequential-1")) && seq[3] === (await colourOf(page, "bg-chart-sequential-4")), "palette sequential: the parts take the sequential steps in order");

  section(`TABLE, STATES, SIZES (1440, ${scheme})`);
  const toggle = page.locator(`${at("bar")} [data-part="view-toggle"]`);
  check((await toggle.textContent()) === "View as table", "the toggle reads View as table");
  await toggle.click();
  const table = await page.locator(at("bar")).evaluate((root) => ({ rows: root.querySelectorAll("tbody tr").length, caption: root.querySelector("caption")?.textContent, first: root.querySelector("tbody td:nth-child(2)")?.textContent, plot: root.querySelectorAll('[data-part="plot"]').length }));
  check(table.rows === 12 && table.caption === "Monthly contributions" && table.first === "RWF 30,000,000,000" && table.plot === 0, `View as table: a Table of the same numbers, full amounts (${table.first})`);
  check((await toggle.textContent()) === "View as chart", "the toggle then reads View as chart");
  await toggle.click();
  check((await page.locator(`${at("bar")} [data-part="plot"]`).count()) === 1, "View as chart brings the plot back");
  const t2 = await page.locator(at("table")).evaluate((root) => [...root.querySelectorAll("thead th")].map((th) => th.textContent).pop());
  check(t2 === "Total", "a stacked chart's table ends with a Total column");
  const loading = await page.locator(at("loading")).evaluate((root) => ({ busy: root.querySelector('[aria-busy="true"]') !== null, status: root.querySelector('[role="status"]')?.textContent, toggle: root.querySelectorAll('[data-part="view-toggle"]').length }));
  check(loading.busy && loading.status === "Loading chart" && loading.toggle === 0, "loading: a SkeletonGroup announces Loading chart; no toggle");
  const empty = await page.locator(at("empty")).evaluate((root) => ({ es: root.querySelectorAll('[data-rssb="empty-state"]').length, toggle: root.querySelectorAll('[data-part="view-toggle"]').length, h: Math.round(root.querySelector('[data-part="empty"]').getBoundingClientRect().height) }));
  check(empty.es === 1 && empty.toggle === 0 && empty.h >= 240, `empty: an EmptyState in the plot's place, no toggle (${empty.h})`);
  for (const [s, px] of [["sm", 160], ["md", 240], ["lg", 320]]) {
    const hh = await page.locator(`${at(`size-${s}`)} [data-part="plot"]`).evaluate((el) => Math.round(el.getBoundingClientRect().height));
    check(hh === px, `size ${s}: a ${px} plot (${hh})`);
  }
  const sc = await page.locator(at("stat-card")).evaluate((root) => {
    const chart = root.querySelector('[data-part="chart"] [data-rssb="chart"]');
    const figure = root.querySelector('[data-part="figure"]').getBoundingClientRect();
    const slot = root.querySelector('[data-part="chart"]').getBoundingClientRect();
    return { inCard: chart?.closest('[data-rssb="stat-card"]') !== null, hidden: getComputedStyle(chart.querySelector('[data-part="title"]').parentElement).position, gap: Math.round(slot.top - figure.bottom) };
  });
  check(sc.inCard && sc.hidden === "absolute" && sc.gap === 16, `StatCard chart slot: inside the figure tile, 16 under the figure, title visually hidden (${sc.gap})`);
  const rw = await page.locator(`${at("kinyarwanda")} [data-part="view-toggle"]`).textContent();
  check(rw === "Reba nk'imbonerahamwe", "the toggle's words come from text");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  await ready(page);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 (${over})`);
  const o = await page.locator(`${at("bar-auto-long")} [data-part="plot-svg"]`).getAttribute("data-orientation");
  check(o === "horizontal", `orientation auto turns long names into horizontal bars at 390 (${o})`);
  const o2 = await page.locator(`${at("bar-grouped")} [data-part="plot-svg"]`).getAttribute("data-orientation");
  check(o2 === "vertical", "short names stay as columns");
  const ticks = await page.locator(`${at("kinyarwanda")} [data-part="tick-x"]`).count();
  check(ticks < 12 && ticks >= 4, `month labels thin out at 390 (${ticks} of 12)`);
  const legend = await page.locator(`${at("donut")} [data-part="legend"]`).evaluate((el) => el.getBoundingClientRect().top > el.parentElement.querySelector('[data-part="plot-svg"]').getBoundingClientRect().bottom - 1);
  check(legend, "the donut legend drops under the ring on a phone");
  await ctx.close();
}

section("REDUCED MOTION");
{
  const { ctx, page } = await open(browser, FIX, { reducedMotion: "reduce" });
  await ready(page);
  const d = await page.locator(`${at("bar")} [data-part="category"] > g`).first().evaluate((el) => getComputedStyle(el).transitionDuration);
  check(parseFloat(d) < 0.01, `the hover fade has no transition under reduced motion (${d})`);
  await ctx.close();
  const { ctx: c2, page: p2 } = await open(browser, FIX);
  await ready(p2);
  const d2 = await p2.locator(`${at("bar")} [data-part="category"] > g`).first().evaluate((el) => getComputedStyle(el).transitionDuration);
  check(d2 === "0.15s", `and duration-fast otherwise (${d2})`);
  await c2.close();
}

section("CHANGE AND PIN");
{
  const { ctx, page } = await open(browser, "/components/chart");
  const ex = page.locator('[data-example="pinned"]');
  await ex.scrollIntoViewIfNeeded();
  const mark = ex.locator('[data-mark="3-0"]');
  await mark.hover();
  await page.waitForTimeout(200);
  const tip = await ex.locator('[data-part="tooltip"] [data-part="change"]').textContent().catch(() => null);
  const name = await mark.getAttribute("aria-label");
  check(tip === "-16% on September" && /-16% on September/.test(name ?? ""), `the tooltip shows the change as a Badge, and the point's name reads it (${tip}; ${name})`);
  await mark.focus();
  await page.keyboard.press("Enter");
  await page.locator('[data-rssb="popover"]').waitFor({ timeout: 3000 });
  const r = await page.evaluate(() => {
    const p = document.querySelector('[data-rssb="popover"]');
    return { wash: p.hasAttribute("data-wash"), title: document.getElementById(p.getAttribute("aria-labelledby"))?.textContent, action: p.querySelector("[data-part='footer'] button")?.textContent };
  });
  check(r.wash && r.title === "Oct 2026" && r.action === "Report issue", `Enter on a point pins it: the detail pop-over with one action (${JSON.stringify(r)})`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const back = await page.evaluate(() => document.activeElement?.getAttribute("data-mark"));
  check(back === "3-0" && (await page.locator('[data-rssb="popover"]').count()) === 0, `Escape closes it and focus returns to the point (${back})`);
  await mark.click();
  await page.locator('[data-rssb="popover"]').waitFor({ timeout: 3000 });
  check((await page.locator('[data-rssb="popover"]').count()) === 1, "a click pins a point too");
  // Where it opens: beside the point (end side, then start side) when there is room, never over the
  // bar it belongs to, the chart's title or the other bars.
  const place = async (pg) =>
    pg.evaluate(() => {
      const pop = document.querySelector('[data-rssb="popover"]').getBoundingClientRect();
      const ex = document.querySelector('[data-example="pinned"]');
      const bar = ex.querySelector('[data-mark="3-0"]').parentElement.querySelector("path").getBoundingClientRect();
      const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const title = [...ex.querySelectorAll("h2, h3, [data-part='title']")].map((t) => t.getBoundingClientRect()).filter((t) => t.width > 0);
      const bars = [...ex.querySelectorAll('[data-part="category"] path')].map((b) => b.getBoundingClientRect()).filter((b) => b.height > 0);
      return {
        side: pop.left >= bar.right ? "end" : pop.right <= bar.left ? "start" : pop.bottom <= bar.top ? "above" : pop.top >= bar.bottom ? "below" : "over",
        onBar: hit(pop, bar),
        onTitle: title.some((t) => hit(pop, t)),
        onBars: bars.filter((b) => hit(pop, b)).length,
      };
    });
  const wide = await place(page);
  check(wide.side === "end" && !wide.onBar && !wide.onTitle, `at 1440 the pinned pop-over opens beside the point, on the end side, clear of the bar and the chart's title (${JSON.stringify(wide)})`);
  await ctx.close();
  const { ctx: c3, page: p3 } = await open(browser, "/components/chart", { width: 390, height: 844 });
  const ex3 = p3.locator('[data-example="pinned"]');
  await ex3.scrollIntoViewIfNeeded();
  await ex3.locator('[data-mark="3-0"]').click();
  await p3.locator('[data-rssb="popover"]').waitFor({ timeout: 3000 });
  const narrow = await place(p3);
  check(narrow.side !== "over" && !narrow.onBar, `at 390, with no room on either side, it goes above or below and never covers its point (${JSON.stringify(narrow)})`);
  await c3.close();
}

section("GLIDE, REDUCED MOTION");
{
  const rm = await open(browser, FIX, { reducedMotion: "reduce" });
  await ready(rm.page);
  await rm.page.locator(`${at("bar")} [data-mark="4-0"]`).hover();
  await rm.page.waitForTimeout(100);
  const d = await rm.page.locator(`${at("bar")} [data-part="tooltip"]`).evaluate((t) => getComputedStyle(t).transitionDuration);
  check(d.split(",").every((v) => parseFloat(v) <= 0.001), `reduced motion: the tooltip does not move, it appears at the new place (${d})`);
  await rm.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/chart");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/chart");
await axe(browser, FIX);

await browser.close();
done("Chart");
