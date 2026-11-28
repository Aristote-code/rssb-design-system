// Timeline checks, run by npm run test:components (or: npm run test:components -- --only timeline).
// Fixtures: /components/timeline/fixtures. Covers: an <ol> named by aria-label with <li> events;
// indicator column 32 (sm) / 40 (md) with Avatar or FeaturedIcon of that size, 12 to the text; title
// caption-bold text-primary, <time dateTime> label-sm text-muted, body caption-regular text-secondary;
// the 1px line between events (none after the last, border-primary after a complete stage); stage
// marks and their words (English and translated); unread dot; comment box; not focusable; light and
// dark; 390 with long Kinyarwanda; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/timeline/fixtures";
section("SOURCE");
await registryUsesPreset("timeline");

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
const events = (page, k) =>
  page.locator(`[data-case="${k}"] [data-rssb="timeline-item"]`).evaluateAll((els) =>
    els.map((li) => {
      const ind = li.querySelector('[data-part="indicator"]');
      const first = ind.firstElementChild;
      const line = li.querySelector('[data-part="line"]');
      const title = li.querySelector('[data-part="title"]');
      const time = li.querySelector('[data-part="time"]');
      const body = li.querySelector('[data-part="body"]');
      const content = li.querySelector('[data-part="content"]');
      const ls = getComputedStyle(line);
      return {
        tag: li.tagName,
        col: Math.round(ind.getBoundingClientRect().width),
        gap: Math.round(content.getBoundingClientRect().left - ind.getBoundingClientRect().right),
        kind: first.dataset.rssb ?? first.dataset.part,
        indW: Math.round(first.getBoundingClientRect().width),
        line: ls.display === "none" ? null : `${ls.borderLeftWidth} ${ls.borderLeftColor}`,
        title: title && { size: getComputedStyle(title).fontSize, weight: getComputedStyle(title).fontWeight, color: getComputedStyle(title).color },
        time: time && { tag: time.tagName, dt: time.getAttribute("datetime"), size: getComputedStyle(time).fontSize, color: getComputedStyle(time).color },
        body: body && { size: getComputedStyle(body).fontSize, color: getComputedStyle(body).color },
        mark: li.querySelector('[data-part="mark"]')?.dataset.status,
        words: li.querySelector('[data-part="mark"] .sr-only')?.textContent,
        markColor: li.querySelector('[data-part="mark"]') && getComputedStyle(li.querySelector('[data-part="mark"]')).color,
        unread: li.querySelector('[data-part="unread"] .sr-only')?.textContent ?? null,
        focusable: li.querySelectorAll("a,button,[tabindex]").length,
      };
    }),
  );

for (const scheme of ["light", "dark"]) {
  section(`ANATOMY (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const list = await page.locator('[data-case="size-md"] [data-rssb="timeline"]').evaluate((el) => ({ tag: el.tagName, name: el.getAttribute("aria-label") }));
  check(list.tag === "OL" && list.name === "Claim history md", `an <ol> named by aria-label (${list.tag}, ${list.name})`);
  const border = await colourOf(page, "border-default", "borderLeftColor");
  for (const [s, w] of [["sm", 32], ["md", 40]]) {
    const ev = await events(page, `size-${s}`);
    check(ev.slice(0, 2).every((e) => e.tag === "LI" && e.col === w && e.gap === 12), `${s}: <li> events, a ${w} indicator column, 12 to the text (${ev.map((e) => `${e.col}/${e.gap}`)})`);
    check(ev[0].kind === "avatar" && ev[0].indW === w && ev[1].kind === "featured-icon" && ev[1].indW === w, `${s}: Avatar and FeaturedIcon at ${w} (${ev[0].kind} ${ev[0].indW}, ${ev[1].kind} ${ev[1].indW})`);
    check(ev[0].line === `1px ${border}` && ev[1].line === `1px ${border}` && ev[2].line === null, `${s}: a 1px border-default line between events, none after the last`);
  }
  const ev = await events(page, "size-md");
  check(ev[0].title.size === "14px" && ev[0].title.weight === "700" && ev[0].title.color === (await colourOf(page, "text-primary")), `title: caption-bold text-primary (${JSON.stringify(ev[0].title)})`);
  check(ev[0].time.tag === "TIME" && ev[0].time.dt === "2026-11-28T08:40" && ev[0].time.size === "12px" && ev[0].time.color === (await colourOf(page, "text-muted")), `time: <time dateTime>, label-sm text-muted (${JSON.stringify(ev[0].time)})`);
  check(ev[0].body.size === "14px" && ev[0].body.color === (await colourOf(page, "text-secondary")), "what happened: caption-regular text-secondary");
  const comment = await page.locator('[data-case="size-md"] [data-rssb="timeline-comment"]').evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, color: getComputedStyle(el).color, r: getComputedStyle(el).borderTopLeftRadius }));
  check(comment.bg === (await colourOf(page, "bg-subtle", "backgroundColor")) && comment.color === (await colourOf(page, "text-primary")) && comment.r === "12px", "comment: text-primary on bg-subtle, radius-lg");
  const st = await events(page, "stages");
  check(st.every((e) => e.col === 24 && e.gap === 12), `stages: a 24 column for the 24 mark, 12 to the text (${st.map((e) => e.col)})`);
  check(st.map((e) => e.mark).join() === "complete,error,current,upcoming", `stage marks in order (${st.map((e) => e.mark)})`);
  check(st.map((e) => e.words).join() === "Completed,Failed,In progress,Not started", `each mark is read in words (${st.map((e) => e.words)})`);
  check(st[0].markColor === (await colourOf(page, "text-success")) && st[1].markColor === (await colourOf(page, "text-error")), "complete in text-success, error in text-error");
  check(st[0].line === `1px ${await colourOf(page, "border-primary", "borderLeftColor")}` && st[2].line === `1px ${border}`, "the line after a complete stage is border-primary");
  const up = await page.locator('[data-case="stages"] [data-rssb="timeline-item"]').nth(3).locator('[data-part="title"]').evaluate((e) => getComputedStyle(e).color);
  check(up === (await colourOf(page, "text-muted")), "an upcoming stage's title is text-muted");
  const un = await events(page, "unread");
  check(un[0].unread === "Unread" && un[1].unread === null, "unread: a dot read as \"Unread\" only on unseen events");
  const rw = await events(page, "rw");
  check(rw[0].words === "Byarangiye" && rw[1].words === "Birakorwa", `translated words for the marks (${rw.map((e) => e.words)})`);
  check(ev.every((e) => e.focusable === 0), "the events themselves take no focus");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 with long Kinyarwanda titles (${over})`);
  await ctx.close();
  const p2 = await open(browser, "/components/timeline", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/timeline");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/timeline");
await axe(browser, FIX);

await browser.close();
done("Timeline");
