// Pattern screens: every app/screens/<pattern>/<example> route (each pattern's _screens.ts) is a real
// product page. Run by npm run test:components (or alone: npm run test:components -- --only screens).
//
// 1. Each screen, light and dark, at 1440 and 390: no console errors; one <main>, the shell's skip
//    link first and pointing at it, one h1 inside main, a banner and a named navigation; none of the
//    docs site's chrome (its sidebar, top bar and skip link) is shown; the side menu starts with the
//    RSSB logo; at 1440 the Top bar's breadcrumb names the menu's selected item and the page is the
//    radius-xl panel 12 from the window's end, at 390 neither shows; exactly one way back, the
//    breadcrumb's parent (the trail's link at 1440, its short form at 390), never a back link of the
//    page's own; the trail never repeats the visible title, a cut current page keeps 160, and the
//    menu's selected item is a level of the trail; noindex.
// 1b. At 1440, 1920 and 2240 (list page, staff dashboard, a record): the breadcrumb starts 40 from the
//    panel's start and the chip ends on the panel's end; the content fills the panel 40 from each
//    edge, and at 2240 is 1600 wide, centred (equal room either side); the search sits on the strip's
//    true centre, 24 or more from the trail (also on the longest trail) and the end group.
// 2. Not in the nav, llms.txt or the markdown twins.
// 3. The docs previews: a pattern page draws its screens in frames, the desktop one at 0.7 or more
//    at 1440, with an "Open full page" link to the route; no crop (the frame is as tall as the page).
// 4. axe on every screen, light and dark, at its own width (AXE_PATH).
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, routes, screenRoutes, section } from "./_lib.mjs";

const screens = screenRoutes();
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section(`STRUCTURE (${screens.length} screens)`);
check(screens.length >= 30, `every pattern example is a screen (${screens.length})`);
for (const { url, device } of screens) {
  for (const colorScheme of ["light", "dark"])
    for (const width of [1440, 390]) {
      const { ctx, page } = await open(browser, url, { width, colorScheme });
      const m = await page.evaluate(() => {
        const visible = (el) => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
        const main = document.querySelectorAll("main");
        const first = [...document.querySelectorAll("a[href]")].find((a) => a.closest("[data-screen]"));
        const nav = [...document.querySelectorAll("nav[aria-label]")].filter(visible);
        const menu = visible(document.querySelector('[data-part="side-navigation-trigger"]'));
        const logo = document.querySelector('[data-screen] [data-rssb="side-navigation"] [data-part="logo"] img[src="/rssb-logo.svg"]');
        const crumbs = document.querySelector('[data-screen] [data-rssb="top-bar"] [data-rssb="breadcrumbs"]');
        const selected = [...document.querySelectorAll('[data-screen] nav[data-rssb="side-navigation"] [aria-current="page"]')].map((a) => a.textContent.trim().replace(/\d+( new)?$/, "").trim());
        return {
          mains: main.length,
          h1: main[0] ? main[0].querySelectorAll("h1").length : 0,
          h1Total: [...document.querySelectorAll("h1")].filter(visible).length,
          skip: first?.textContent?.trim(),
          skipTarget: first?.getAttribute("href"),
          mainId: main[0]?.id,
          banner: [...document.querySelectorAll("[data-screen] header")].filter(visible).length,
          nav: nav.length,
          menu,
          chrome: [".docs-sidebar", ".docs-frame > header"].some((s) => visible(document.querySelector(s))) || visible(document.querySelector('body > a[href="#main"]:not([data-rssb])')),
          logo: Boolean(logo),
          robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
          crumbs: crumbs && visible(crumbs.querySelector('[data-part="trail"]')) ? [...crumbs.querySelectorAll("li")].map((li) => li.textContent.trim()) : null,
          /* The trail never repeats the page's visible title, and a current page is never cut below 160. */
          repeat: (() => {
            const h1 = document.querySelector("main h1");
            const last = crumbs?.querySelector('[data-part="trail"] > li:last-child');
            if (!h1 || !last || !visible(h1)) return false;
            const r = h1.getBoundingClientRect();
            if (r.width <= 1 || r.height <= 1) return false;
            return last.textContent.trim() === h1.textContent.trim();
          })(),
          lastCut: (() => {
            const label = crumbs?.querySelector('[data-part="trail"] > li:last-child [aria-current] [data-part="label"]');
            if (!label || !visible(label)) return null;
            return { cut: label.scrollHeight > label.clientHeight + 1, w: Math.round(label.closest("li").getBoundingClientRect().width) };
          })(),
          selected: selected[0] ?? null,
          /* The page's ways back: the trail's parent (a link in the visible trail), the trail's short
             form, and any back link the page draws itself. Exactly one must show where there is a parent. */
          ways: (() => {
            const lis = crumbs ? [...crumbs.querySelectorAll('[data-part="trail"] > li')] : [];
            /* A trail that ends at the current page: its parent is the item before it. A trail that ends
               at the parent (a page that shows its own title): the last item is the parent. */
            const endsAtParent = lis.length > 0 && !lis[lis.length - 1].querySelector("[aria-current]");
            const parentA = endsAtParent ? lis[lis.length - 1].querySelector("a") : lis.length > 1 ? lis[lis.length - 2].querySelector("a") : null;
            const shortA = crumbs?.querySelector('[data-part="back"] a');
            const own = [...document.querySelectorAll('[data-screen] main [data-rssb="page-header"] [data-part="back"]')].filter(visible).length;
            return {
              parent: parentA ? { text: parentA.textContent.trim(), href: parentA.getAttribute("href"), shown: visible(parentA) } : null,
              short: shortA ? { text: shortA.textContent.trim(), href: shortA.getAttribute("href"), shown: visible(shortA) } : null,
              own,
            };
          })(),
          canvas: (() => {
            const panel = document.querySelector('[data-screen] [data-part="panel"]');
            if (!panel) return null;
            const b = panel.getBoundingClientRect();
            return { radius: getComputedStyle(panel).borderTopLeftRadius, end: Math.round(innerWidth - b.right) };
          })(),
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      const tag = `${url} ${colorScheme} ${width}`;
      check(m.mains === 1 && m.h1 === 1 && m.h1Total === 1, `${tag}: one main, one h1 in it (${m.mains}, ${m.h1}, ${m.h1Total})`);
      check(m.skip === "Skip to main content" && m.skipTarget === `#${m.mainId}`, `${tag}: the shell's skip link comes first and targets main (${m.skip} ${m.skipTarget})`);
      check(m.banner >= 1 && (m.nav >= 1 || m.menu), `${tag}: a banner, and a named navigation or the Menu button that opens it (${m.banner}, ${m.nav}, ${m.menu})`);
      check(!m.chrome, `${tag}: none of the docs site's chrome shows`);
      if (width === 1440) check(m.logo, `${tag}: the side menu starts with the RSSB logo`);
      if (width === 1440) check(Array.isArray(m.crumbs) && m.crumbs.length >= 1, `${tag}: the Top bar's breadcrumb says where you are (${JSON.stringify(m.crumbs)}, menu: ${m.selected})`);
      if (width === 1440) check(!m.repeat, `${tag}: the trail does not repeat the page's visible title (${JSON.stringify(m.crumbs)})`);
      if (width === 1440 && m.lastCut) check(!m.lastCut.cut || m.lastCut.w >= 160, `${tag}: the current page keeps at least 160 if it is cut (${JSON.stringify(m.lastCut)})`);
      if (width === 1440 && colorScheme === "light") {
        /* The menu and the trail agree: the selected item is a level of the trail (opening the fold if there is one). */
        const more = page.locator('[data-screen] [data-rssb="top-bar"] [data-part="trail"] button[aria-haspopup="menu"]').first();
        let hidden = [];
        if ((await more.count()) && (await more.getAttribute("aria-label"))?.startsWith("Show")) {
          await more.click();
          await page.waitForTimeout(200);
          hidden = await page.locator('[role="menu"] [role="menuitem"]').allTextContents();
          await page.keyboard.press("Escape");
        }
        const levels = [...m.crumbs, ...hidden.map((t) => t.trim())];
        check(levels.includes(m.selected), `${tag}: the menu's selected item is a level of the trail (${m.selected} in ${JSON.stringify(levels)})`);
      }
      {
        const w = m.ways;
        const shown = (w.parent?.shown ? 1 : 0) + (w.short?.shown ? 1 : 0) + w.own;
        const ok = w.parent
          ? shown === 1 && (width === 1440 ? w.parent.shown : w.short?.shown && w.short.text === w.parent.text && w.short.href === w.parent.href)
          : shown === 0;
        check(ok, `${tag}: exactly one way back, the breadcrumb's parent (${JSON.stringify(w)})`);
      }
      if (width === 1440) check(m.canvas && m.canvas.radius === "16px" && m.canvas.end === 12, `${tag}: the page is the radius-xl panel, space-12 from the window's end (${JSON.stringify(m.canvas)})`);
      if (width === 390) check(m.crumbs === null && m.canvas && m.canvas.radius === "0px" && m.canvas.end === 0, `${tag}: below 1024 no canvas and no full trail (${JSON.stringify(m.crumbs)} ${JSON.stringify(m.canvas)})`);
      check(/noindex/.test(m.robots), `${tag}: noindex (${m.robots})`);
      // The page is drawn for its own window (device); at the other width an overflow is reported, not failed.
      if ((device === "phone") === (width === 390)) check(m.over <= 0, `${tag}: no sideways scroll at its own width (${m.over})`);
      else if (m.over > 0) console.log(`info  ${tag}: ${m.over} sideways overflow (a ${device} page at ${width})`);
      await ctx.close();
    }
}

section("WIDE WINDOWS (content fills the panel, then centres; the strip follows the panel)");
for (const url of ["/screens/list-page/staff-queue", "/screens/dashboard/staff", "/screens/record-detail/staff-member", "/screens/long-form/investigation"])
  for (const width of [1440, 1920, 2240]) {
    const { ctx, page } = await open(browser, url, { width, height: 900 });
    const m = await page.evaluate(() => {
      const panel = document.querySelector('[data-screen] [data-part="panel"]').getBoundingClientRect();
      const main = document.querySelector("main");
      const ms = getComputedStyle(main);
      const crumbs = document.querySelector('[data-screen] [data-rssb="top-bar"] [data-rssb="breadcrumbs"] ol').getBoundingClientRect();
      const chip = document.querySelector('[data-screen] [data-rssb="user-chip"]').getBoundingClientRect();
      const first = [...main.children].find((c) => c.getClientRects().length && !c.matches('[data-rssb="page-header"][class*="sr-only"]'))?.getBoundingClientRect();
      const mb = main.getBoundingClientRect();
      const strip = document.querySelector('[data-screen] [data-rssb="top-bar"]').getBoundingClientRect();
      const search = document.querySelector('[data-screen] [data-rssb="top-bar-search"]').getBoundingClientRect();
      const trail = document.querySelector('[data-screen] [data-rssb="top-bar"] [data-rssb="breadcrumbs"] ol').getBoundingClientRect();
      const actions = document.querySelector('[data-screen] [data-rssb="top-bar"] [data-part="actions"]').getBoundingClientRect();
      const centre = { search: (search.left + search.right) / 2, strip: (strip.left + strip.right) / 2, gapStart: Math.round(search.left - trail.right), gapEnd: Math.round(actions.left - search.right), w: Math.round(search.width) };
      return { centre, panelX: Math.round(panel.left), panelEnd: Math.round(panel.right), crumbs: Math.round(crumbs.left), first: Math.round(first.left), contentEnd: Math.round(mb.right - parseFloat(ms.paddingRight)), chipEnd: Math.round(chip.right) };
    });
    /* A page for filling in (measure="form") keeps 944 of content; every other page caps at 1600. */
    const cap = url.includes("long-form") ? 944 : 1600;
    const capped = m.panelEnd - m.panelX - 80 > cap;
    const content = capped
      ? m.contentEnd - m.first === cap && Math.abs(m.first - m.panelX - (m.panelEnd - m.contentEnd)) <= 1
      : m.first === m.panelX + 40 && m.contentEnd === m.panelEnd - 40;
    check(m.crumbs === m.panelX + 40 && m.chipEnd === m.panelEnd, `${url} at ${width}: breadcrumb x = panel x + 40; chip ends on the panel's end (${JSON.stringify(m)})`);
    const c = m.centre;
    check(Math.abs(c.search - c.strip) <= 1 && Math.abs(c.strip - (m.panelX + m.panelEnd) / 2) <= 1 && c.gapStart >= 24 && c.gapEnd >= 24 && c.w === 320, `${url} at ${width}: the search on the strip's true centre (the panel's), 320 wide, at least 24 from the trail and the end group (${JSON.stringify(c)})`);
    check(content, `${url} at ${width}: ${capped ? `content ${cap} wide, centred in the panel (equal room either side, within 1px)` : "content fills the panel, 40 from each edge"} (${JSON.stringify(m)})`);
    await ctx.close();
  }

section("NOT IN THE NAV, LLMS OR TWINS");
{
  check(!routes().some((r) => r.startsWith("/screens")), "no /screens route in the nav");
  const llms = await (await fetch(`${base}/llms.txt`)).text();
  check(!llms.includes("/screens/"), "llms.txt lists no screen");
  const twin = await fetch(`${base}${screens[0].url}.md`);
  check(!twin.ok || !(await twin.text()).startsWith("# "), `${screens[0].url}.md is not a markdown twin (${twin.status})`);
}

section("DOCS PREVIEWS");
for (const [pattern, width] of [["list-page", 1440], ["dashboard", 1440], ["list-page", 1920]]) {
  const { ctx, page } = await open(browser, `/components/${pattern}`, { width, height: 1000 });
  await page.locator('[data-screen-frame="desktop"]').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);
  const m = await page.evaluate(() => {
    const box = document.querySelector('[data-screen-frame="desktop"]');
    const frame = box.querySelector("iframe");
    const doc = frame.contentDocument;
    const block = box.closest("[data-preview-block]");
    const link = block.querySelector("[data-full-page]");
    const main = doc?.querySelector("[data-rssb=app-shell] [data-part=main]");
    const last = main?.lastElementChild?.getBoundingClientRect().bottom ?? 0;
    return {
      scale: Number(box.dataset.scale),
      boxW: Math.round(box.getBoundingClientRect().width),
      boxH: Math.round(box.getBoundingClientRect().height),
      frameH: frame.offsetHeight,
      contentBottom: Math.ceil(last),
      link: link?.getAttribute("href"),
      target: link?.getAttribute("target"),
      src: frame.getAttribute("src"),
      innerScroll: doc ? doc.documentElement.scrollHeight - doc.documentElement.clientHeight : -1,
      lazy: frame.getAttribute("loading"),
    };
  });
  check(width === 1440 ? m.scale >= 0.7 : m.scale >= 0.7, `/components/${pattern} at ${width}: the desktop screen is drawn at ${m.scale} (${m.boxW} wide)`);
  check(m.link === m.src && m.target === "_blank", `"Open full page" opens the screen in a new tab (${m.link})`);
  check(m.frameH >= 900 && m.frameH >= m.contentBottom && m.innerScroll <= 0, `the whole page shows: frame ${m.frameH} tall, content ends at ${m.contentBottom}, no inner scroll (${m.innerScroll})`);
  check(m.lazy === "lazy", "the frame loads lazily");
  await ctx.close();
}

section("CONSOLE AND AXE");
for (const { url, device } of screens) {
  await noConsoleErrors(browser, url);
  await axe(browser, url, { widths: [device === "phone" ? 390 : 1440] });
}

await browser.close();
done("Pattern screens");
