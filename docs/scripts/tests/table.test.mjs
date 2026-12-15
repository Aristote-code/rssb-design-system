// Table checks, run by npm run test:components (or: npm run test:components -- --only table).
//
// 0. Source: table.tsx styles itself with RSSB preset classes only.
// 1. Structure: <table> with <caption>, th scope="col", a focusable role="region" named by the caption.
// 2. Density: rows at least 56 (comfortable) and 44 (compact); the header row 48 (comfortable) or as
//    tall as the rows (compact).
// 3. Colours: no fill band in the header (bg-surface), caption-medium text-secondary over a
//    border-default hairline; no line under the last row; row hover bg-subtle; selected row
//    bg-primary-subtle; radius-xl frame.
// 4. Sorting: the sort button toggles aria-sort ascending / descending.
// 5. Row actions: the more Button is named for its row and opens a menu (Escape closes it).
// 6. Expandable rows: aria-expanded / aria-controls; Enter opens and closes the detail row.
// 6b. Selection (useTableSelection): select-all and the mixed state, Shift-click ranges, the bulk bar.
// 6c. useTableSort: aria-sort, the sorted order (empty values last), the announcement.
// 6d. Context menu: right-click on a row opens the row menu at the pointer; links keep the browser
//     menu; disabled rows open nothing; Escape closes; Shift+F10 opens on the first item.
// 6e. Sticky header: the header stays at the top of the scrolled region with its bottom edge.
// 7. States: loading (aria-busy, aria-hidden Skeleton rows, status text), empty and error rows span every column.
// 7b. Stack from 768 (1440): a stacked table is an ordinary table: header row, cells, heights and
//     padding as the scroll table's (the card rules apply below 768 only).
// 8. Phones (390): scroll keeps the page from scrolling sideways; stack turns rows into cards with labels;
//    the row actions take the card's last line, from its start, as full touch targets (48 on touch).
// 9. Page: no-results Clear search refocuses the field; Try again loads rows; no console errors; axe.
import { axe, base, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const PAGE = "/components/table";
const FIXTURES = "/components/table/fixtures";

section("SOURCE");
await registryUsesPreset("table");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const tokenColour = (page, token, prop = "color") =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [token, prop],
  );

section("STRUCTURE AND DENSITY");
{
  const { ctx, page } = await open(browser, FIXTURES);
  for (const [cse, min] of [
    ["comfortable-scroll", 56],
    ["compact-scroll", 44],
  ]) {
    const r = await page.evaluate((cse) => {
      const root = document.querySelector(`[data-case="${cse}"]`);
      const region = root.querySelector('[role="region"]');
      const caption = root.querySelector("caption");
      const th = [...root.querySelectorAll("thead th")];
      const rows = [...root.querySelectorAll("tbody tr")].map((tr) => tr.getBoundingClientRect().height);
      const head = root.querySelector("thead tr").getBoundingClientRect().height;
      return {
        named: region?.getAttribute("aria-labelledby") === caption?.id && region?.tabIndex === 0,
        scope: th.every((x) => x.getAttribute("scope") === "col"),
        rows,
        head,
      };
    }, cse);
    check(r.named, `${cse}: the scrolling region is focusable and named by the caption`);
    check(r.scope, `${cse}: every header cell is th scope="col"`);
    check(r.rows.every((h) => h >= min - 0.5), `${cse}: body rows at least ${min} (${r.rows.map(Math.round).join(", ")})`);
    const headWant = cse.startsWith("comfortable") ? 48 : 44;
    check(Math.abs(r.head - headWant) <= 0.5, `${cse}: header row ${Math.round(r.head)} tall (want ${headWant})`);
  }
  const headBg = await page.locator('[data-case="comfortable-scroll"] thead th').first().evaluate((el) => getComputedStyle(el).backgroundColor);
  const head = await page.locator('[data-case="comfortable-scroll"] thead th').nth(1).evaluate((el) => {
    const s = getComputedStyle(el);
    return { fg: s.color, type: `${s.fontSize}/${s.fontWeight}`, line: [s.borderBottomWidth, s.borderBottomColor] };
  });
  check(headBg === (await tokenColour(page, "bg-surface", "backgroundColor")), "no fill band in the header: bg-surface, as the rows");
  check(head.fg === (await tokenColour(page, "text-secondary")) && head.type === "14px/500", `header label is caption-medium text-secondary (${head.type})`);
  check(head.line[0] === "1px" && head.line[1] === (await tokenColour(page, "border-default", "borderBottomColor")), "a border-default hairline under the header row");
  const last = await page.locator('[data-case="comfortable-scroll"] tbody tr:last-child td').first().evaluate((el) => getComputedStyle(el).borderBottomWidth);
  check(last === "0px", `no hairline under the last row (${last})`);
  const frame = await page.locator('[data-case="comfortable-scroll"] [data-rssb="table"]').evaluate((el) => [getComputedStyle(el).borderTopLeftRadius, getComputedStyle(el).boxShadow]);
  check(frame[0] === "16px" && frame[1] === "none", `the frame is a page-level card: radius-xl, no shadow (${frame})`);
  const row = page.locator('[data-case="comfortable-scroll"] tbody tr:not([data-selected])').first();
  await row.hover();
  await page.waitForTimeout(250);
  const hoverBg = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
  check(hoverBg === (await tokenColour(page, "bg-subtle", "backgroundColor")), "row hover: bg-subtle across the row");
  await page.mouse.move(0, 0);
  const selBg = await page.locator('[data-case="comfortable-scroll"] tbody tr[data-selected]').evaluate((el) => getComputedStyle(el).backgroundColor);
  check(selBg === (await tokenColour(page, "bg-primary-subtle", "backgroundColor")), "selected row is bg-primary-subtle");
  const amount = await page.locator('[data-case="comfortable-scroll"] tbody td[data-align="end"]').first().evaluate((el) => ({ a: getComputedStyle(el).textAlign, n: getComputedStyle(el).fontVariantNumeric }));
  check(amount.a === "end" || amount.a === "right", `align="end" cells are right-aligned (${amount.a})`);
  check(amount.n.includes("tabular-nums"), "amount cells use tabular figures");

  section("SORTING");
  const th = page.locator('[data-case="sortable"] thead th[data-align="end"]');
  check((await th.getAttribute("aria-sort")) === null, "an unsorted sortable column has no aria-sort");
  await th.locator("button").click();
  check((await th.getAttribute("aria-sort")) === "ascending", "pressing the sort button sorts ascending");
  await th.locator("button").press("Enter");
  check((await th.getAttribute("aria-sort")) === "descending", "Enter on it sorts descending");

  section("ROW ACTIONS");
  const more = page.getByRole("button", { name: "More actions for claim CLM-0142" }).first();
  check((await more.count()) > 0, "the more Button is named for its row");
  await more.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  check((await page.getByRole("menu").count()) === 1, "Enter opens the row's menu");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  check((await page.getByRole("menu").count()) === 0, "Escape closes it");

  section("EXPANDABLE ROWS");
  const expand = page.getByRole("button", { name: "Show details of Uwimana Claudine" });
  check((await expand.getAttribute("aria-expanded")) === "false" && (await expand.getAttribute("aria-controls")) === "fixture-detail", "expand button: aria-expanded false, aria-controls the detail row");
  check(await page.locator("#fixture-detail").isHidden(), "the detail row is hidden while closed");
  await expand.focus();
  await page.keyboard.press("Enter");
  check((await expand.getAttribute("aria-expanded")) === "true" && (await page.locator("#fixture-detail").isVisible()), "Enter opens the detail row");
  const span = await page.locator("#fixture-detail td").getAttribute("colspan");
  check(span === "3", `the detail cell spans every column (colspan ${span})`);
  await page.keyboard.press("Space");
  check(await page.locator("#fixture-detail").isHidden(), "Space closes it again");

  section("SELECTION");
  {
    const root = page.locator('[data-case="selection"]');
    const all = root.getByRole("checkbox", { name: "Select all claims" });
    const row = (id) => root.getByRole("checkbox", { name: `Select claim ${id}` });
    check((await all.count()) === 1 && (await row("CLM-0142").count()) === 1, "TableSelectAll and TableSelectRow are named from text (Select all claims / Select claim CLM-0142)");
    await row("CLM-0141").click();
    check(await row("CLM-0141").isChecked(), "a row Checkbox ticks its row");
    check((await all.evaluate((el) => el.indeterminate)) === true, "the header Checkbox shows the mixed state when some rows are ticked");
    check((await root.locator('tbody tr[data-selected]').count()) === 1, "TableRow selected follows the selection");
    const bulk = await root.locator('[data-part="bulk"]').textContent();
    check(bulk?.includes("1 selected"), `the toolbar becomes the bulk bar with the count ("${bulk?.slice(0, 20)}")`);
    await all.click();
    check((await root.locator('tbody input[type="checkbox"]:checked').count()) === 3 && (await all.isChecked()), "select-all ticks every row shown");
    await all.click();
    check((await root.locator('tbody input[type="checkbox"]:checked').count()) === 0, "select-all again clears them");
    await row("CLM-0142").click();
    await row("CLM-0139").click({ modifiers: ["Shift"] });
    check((await root.locator('tbody input[type="checkbox"]:checked').count()) === 3, "Shift-click ticks every row between the last one pressed and this one");
    await row("CLM-0141").focus();
    await page.keyboard.press("Space");
    check(!(await row("CLM-0141").isChecked()), "Space on a focused row Checkbox clears it");
    await root.getByRole("button", { name: "Clear selection" }).click();
    check((await root.locator('tbody tr[data-selected]').count()) === 0 && (await root.locator('[data-part="bulk"]').count()) === 0, "Clear selection clears the rows and the toolbar returns");
  }

  section("SORT HOOK");
  {
    const root = page.locator('[data-case="sort-hook"]');
    const names = () => root.locator("tbody tr td:first-child").allTextContents();
    const before = await names();
    check(before[0] === "Uwase Aline", "rows keep their own order before any sort");
    await root.getByRole("button", { name: "Patient" }).click();
    const asc = await names();
    check(JSON.stringify(asc) === JSON.stringify([...asc].sort((a, b) => a.localeCompare(b))), `ascending by name (${asc.join(", ")})`);
    check((await root.locator("thead th").first().getAttribute("aria-sort")) === "ascending", "the sorted header has aria-sort ascending");
    await page.waitForTimeout(100);
    const said = await root.locator('[role="status"]').first().textContent();
    check(said === "Sorted by Patient, ascending", `the table announces the sort ("${said}")`);
    await root.getByRole("button", { name: "Amount (RWF)" }).click();
    await root.getByRole("button", { name: "Amount (RWF)" }).click();
    const amounts = await root.locator("tbody tr td:last-child").allTextContents();
    check(amounts[0] === "184,500" && amounts[amounts.length - 1].includes("None"), `descending by amount, the empty amount last (${amounts.join(" | ")})`);
    check((await root.locator("thead th").first().getAttribute("aria-sort")) === null, "only the sorted column has aria-sort");
  }

  section("CONTEXT MENU");
  {
    const root = page.locator('[data-case="context-menu"]');
    const rows = root.locator("tbody tr");
    const name = rows.nth(0).locator('[data-part="plain"]');
    await name.scrollIntoViewIfNeeded();
    const box = await name.boundingBox();
    await page.mouse.click(box.x + 4, box.y + 4, { button: "right" });
    await page.waitForTimeout(200);
    const menu = page.getByRole("menu");
    check((await menu.count()) === 1, "a right-click on the row opens its menu");
    const items = await menu.getByRole("menuitem").allTextContents();
    check(items.join("|") === "View claim|Download receipt", `with the same items as the more Button (${items.join(", ")})`);
    const mbox = await menu.boundingBox();
    check(Math.abs(mbox.x - (box.x + 4)) <= 12 && Math.abs(mbox.y - (box.y + 4)) <= 12, `the menu opens at the pointer (${Math.round(mbox.x)}, ${Math.round(mbox.y)} vs ${Math.round(box.x + 4)}, ${Math.round(box.y + 4)})`);
    check((await menu.getAttribute("aria-labelledby")) && (await page.evaluate(() => document.getElementById(document.querySelector('[role="menu"]').getAttribute("aria-labelledby"))?.textContent)) === "More actions for claim CLM-0142", "the menu is named like the more Button");
    check((await rows.nth(0).getAttribute("data-context-menu-open")) === "", "the row is marked open");
    const fill = await rows.nth(0).evaluate((el) => getComputedStyle(el).backgroundColor);
    check(fill === (await tokenColour(page, "bg-subtle", "backgroundColor")), "the row keeps its hover fill (bg-subtle) while the menu is open");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    check((await menu.count()) === 0 && (await root.locator('[data-part="chosen"]').textContent()) === "View CLM-0142", "choosing an item runs it and closes the menu");
    check((await rows.nth(0).getAttribute("data-context-menu-open")) === null, "the row is no longer marked open");
    // A link keeps the browser's menu: the page's handler does not cancel the event.
    const linkPrevented = await root.locator("tbody tr a").first().evaluate((a) => {
      const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 10, clientY: 10 });
      a.dispatchEvent(e);
      return e.defaultPrevented;
    });
    check(!linkPrevented && (await page.getByRole("menu").count()) === 0, "a right-click on the record link keeps the browser's menu");
    const lastBox = await rows.nth(2).locator('[data-part="plain"]').boundingBox();
    await page.mouse.click(lastBox.x + 4, lastBox.y + 4, { button: "right" });
    await page.waitForTimeout(150);
    check((await page.getByRole("menu").count()) === 0, "a row whose actions are disabled opens no menu");
    // Keyboard: Shift+F10 on the focused more Button fires contextmenu; the menu opens on its first item.
    const more = root.getByRole("button", { name: "More actions for claim CLM-0141" });
    await more.focus();
    await more.evaluate((el) => {
      el.dispatchEvent(new KeyboardEvent("keydown", { key: "F10", shiftKey: true, bubbles: true }));
      el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 0, clientY: 0 }));
    });
    await page.waitForTimeout(200);
    const first = await page.evaluate(() => document.activeElement?.getAttribute("role") === "menuitem" && document.activeElement.textContent);
    check(first === "View claim", `Shift+F10 opens the menu on its first item (${first})`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    check((await page.getByRole("menu").count()) === 0 && (await more.evaluate((el) => document.activeElement === el)), "Escape closes it and focus goes back to the more Button");
  }

  section("STICKY HEADER");
  {
    const r = await page.evaluate(async () => {
      const root = document.querySelector('[data-case="sticky"]');
      const region = root.querySelector('[role="region"]');
      region.scrollTop = 400;
      await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const th = root.querySelector("thead th");
      return {
        capped: region.scrollHeight > region.clientHeight,
        top: Math.round(th.getBoundingClientRect().top - region.getBoundingClientRect().top),
        edge: getComputedStyle(th).borderBottomWidth,
        separate: getComputedStyle(root.querySelector("table")).borderCollapse,
      };
    });
    check(r.capped, "the rows area is capped and scrolls inside the frame");
    check(Math.abs(r.top) <= 1, `the header stays at the top of the scrolled region (${r.top})`);
    check(r.edge === "1px" && r.separate === "separate", `the header keeps its bottom edge while stuck (${r.edge}, ${r.separate})`);
  }

  section("STATES");
  const loading = await page.evaluate(() => {
    const root = document.querySelector('[data-case="loading"]');
    return {
      busy: root.querySelector("tbody").getAttribute("aria-busy"),
      hidden: [...root.querySelectorAll('tbody tr[data-part="loading-row"]')].every((tr) => tr.getAttribute("aria-hidden") === "true"),
      count: root.querySelectorAll('tbody tr[data-part="loading-row"]').length,
      status: root.querySelector('[role="status"]').textContent,
    };
  });
  check(loading.busy === "true", "loading: the body is aria-busy");
  check(loading.hidden && loading.count === 3, `loading: ${loading.count} Skeleton rows, all aria-hidden`);
  check(loading.status === "Loading claims", `loading: the status region says "${loading.status}"`);
  for (const cse of ["empty", "error"]) {
    const s = await page.locator(`[data-case="${cse}"] tbody td`).first().getAttribute("colspan");
    check(s === "6", `${cse}: one cell spanning all 6 columns (colspan ${s})`);
  }
  await ctx.close();
}

section("STACK FROM 768 (1440)");
{
  // From 768 a stacked table is an ordinary table: the header row is a table row of header cells
  // (the select-all cell too), as tall as the scroll table's, its columns over the body's columns,
  // and the cells padded as the scroll table's (the below-768 card rules must not leak upwards).
  const { ctx, page } = await open(browser, FIXTURES);
  for (const d of ["comfortable", "compact"]) {
    const r = await page.evaluate((d) => {
      const read = (cse) => {
        const root = document.querySelector(`[data-case="${d}-${cse}"]`);
        const head = root.querySelector("thead tr");
        const th = [...head.cells];
        const td = [...root.querySelector("tbody tr").cells];
        return {
          headRow: getComputedStyle(head).display,
          th: th.map((c) => getComputedStyle(c).display),
          headH: Math.round(head.getBoundingClientRect().height),
          rowH: Math.round(root.querySelector("tbody tr").getBoundingClientRect().height),
          lefts: th.map((c, i) => Math.round(c.getBoundingClientRect().left) - Math.round(td[i].getBoundingClientRect().left)),
          pad: [...th, ...td].map((c) => getComputedStyle(c).padding),
        };
      };
      return { scroll: read("scroll"), stack: read("stack") };
    }, d);
    check(r.stack.headRow === "table-row", `${d} stack at 1440: the header row is a table row (${r.stack.headRow})`);
    check(r.stack.th.every((x) => x === "table-cell"), `${d} stack at 1440: every header cell is a table cell (${r.stack.th.join(", ")})`);
    check(r.stack.headH === r.scroll.headH, `${d} stack at 1440: the header row is as tall as the scroll table's (${r.stack.headH} vs ${r.scroll.headH})`);
    check(r.stack.rowH === r.scroll.rowH, `${d} stack at 1440: a body row is as tall as the scroll table's (${r.stack.rowH} vs ${r.scroll.rowH})`);
    check(r.stack.lefts.every((x) => x === 0), `${d} stack at 1440: each header cell starts over its column (${r.stack.lefts.join(", ")})`);
    check(r.stack.pad.join("|") === r.scroll.pad.join("|"), `${d} stack at 1440: the cells are padded as the scroll table's`);
  }
  await ctx.close();
}

section("PHONES (390)"); // stack-empty-cell: an empty cell prints no label line
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 390 });
  const scroll = await page.evaluate(() => {
    const region = document.querySelector('[data-case="comfortable-scroll"] [role="region"]');
    return { scrolls: region.scrollWidth > region.clientWidth, page: document.documentElement.scrollWidth <= window.innerWidth };
  });
  check(scroll.scrolls, "scroll: the region scrolls sideways at 390");
  check(scroll.page, "the page itself does not scroll sideways at 390");
  const stack = await page.evaluate(() => {
    const root = document.querySelector('[data-case="comfortable-stack"]');
    const tr = root.querySelector("tbody tr");
    const cells = [...tr.cells];
    const amount = cells.find((c) => c.dataset.align === "end");
    return {
      display: getComputedStyle(tr).display,
      label: amount ? getComputedStyle(amount, "::before").content : "",
      hidden: getComputedStyle(cells[2]).display,
      fits: root.getBoundingClientRect().width <= window.innerWidth,
    };
  });
  check(stack.display === "flex", `stack: each row is a card (${stack.display})`);
  check(stack.label.includes("Amount (RWF)"), `stack: values carry their column label (${stack.label})`);
  check(stack.hidden === "none", "stack: hideInStack leaves the Patient column out");
  check(stack.fits, "stack: the cards fit at 390");
  // A cell with nothing in it prints no label line in the card (an action only some rows have).
  const empty = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-case="stack-empty-cell"] tbody tr')];
    return rows.map((tr) => getComputedStyle(tr.cells[2]).display);
  });
  check(empty[0] !== "none" && empty[1] === "none", `stack: an empty cell has no label line, a filled one keeps it (${empty.join(", ")})`);
  // Row actions in a card: their own line at the end, over nothing else; the first labelled Button
  // pulled back by its own inline padding (button-sm-padding-x) so its label starts where the values'
  // labels start; the same gap above it as between the label lines; every Button a full touch
  // target (40 square with a fine pointer).
  const acts = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('[data-case="stack-row-actions"] tbody tr')];
    const tr = rows[0];
    const box = (el) => el.getBoundingClientRect();
    const cell = tr.querySelector('[data-rssb="table-row-actions"]').closest("td");
    const actions = cell.querySelector('[data-rssb="table-row-actions"]');
    const others = [...tr.cells].filter((c) => c !== cell && getComputedStyle(c).display !== "none");
    const card = box(tr);
    const pad = parseFloat(getComputedStyle(tr).paddingLeft) + parseFloat(getComputedStyle(tr).borderLeftWidth);
    const a = box(cell);
    const overlaps = others.filter((c) => {
      const b = box(c);
      return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    });
    const buttons = [...actions.querySelectorAll('[data-rssb="button"]')].map((b) => ({ w: Math.round(box(b).width), h: Math.round(box(b).height), text: b.textContent.trim() || b.getAttribute("aria-label") }));
    return {
      position: getComputedStyle(cell).position,
      below: others.every((c) => box(c).bottom <= a.top + 0.5),
      last: Math.round(card.bottom - a.bottom - pad),
      start: (() => {
        const first = actions.firstElementChild;
        const range = document.createRange();
        range.selectNodeContents(first);
        const text = [...range.getClientRects()].filter((r) => r.width > 0).reduce((m, r) => Math.min(m, r.left), Infinity);
        const probe = document.createElement("span");
        probe.style.width = "var(--rssb-button-sm-padding-x)";
        probe.style.position = "absolute";
        document.body.append(probe);
        const padX = probe.getBoundingClientRect().width;
        probe.remove();
        const content = card.left + pad;
        // the label lines' text starts where their ::before label starts: the card's content start
        return { label: Math.round(text - content), box: Math.round(box(first).left - (content - padX)), padX };
      })(),
      gap: (() => {
        // the gap between two label lines' content boxes, and between the last one and the actions
        const inner = (c) => { const b = box(c), st = getComputedStyle(c); return { top: b.top + parseFloat(st.paddingTop), bottom: b.bottom - parseFloat(st.paddingBottom) }; };
        const lines = others;
        const between = inner(lines[1]).top - inner(lines[0]).bottom;
        const above = box(actions).top - inner(lines[lines.length - 1]).bottom;
        return { between: Math.round(between), above: Math.round(above) };
      })(),
      full: Math.round(a.width) === Math.round(card.width - 2 * pad),
      overlaps: overlaps.length,
      label: getComputedStyle(cell, "::before").content,
      buttons,
      emptyRow: getComputedStyle(rows[1].cells[3]).display,
    };
  });
  check(acts.position !== "absolute", `stack: the row actions are not pinned over the card (${acts.position})`);
  check(acts.below && acts.overlaps === 0, `stack: the row actions sit on their own line under every other line, over nothing (${acts.overlaps} overlaps)`);
  check(acts.full && Math.abs(acts.last) <= 1, `stack: the actions line is the card's last line, full width (bottom gap ${acts.last})`);
  check(Math.abs(acts.start.label) <= 1, `stack: the first action's label starts where the values' labels start (${acts.start.label})`);
  check(Math.abs(acts.start.box) <= 1, `stack: its box is pulled back by its own inline padding, button-sm-padding-x ${acts.start.padX} (${acts.start.box})`);
  check(acts.gap.above === acts.gap.between, `stack: the gap above the actions line is the gap between the label lines (${acts.gap.above} vs ${acts.gap.between})`);
  check(acts.label === "none" || acts.label === "normal", `stack: the actions line has no column label (${acts.label})`);
  check(acts.buttons.length === 2 && acts.buttons.every((b) => b.h >= 40 && b.w >= 40), `stack: every row action is a full touch target, 40 or more (${acts.buttons.map((b) => `${b.text} ${b.w}x${b.h}`).join(", ")})`);
  check(acts.emptyRow === "none", `stack: a row without actions prints no actions line (${acts.emptyRow})`);
  await ctx.close();
}
{
  // Under a coarse pointer (a phone) the row actions grow to 48.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(base + FIXTURES, { waitUntil: "networkidle", timeout: Number(process.env.PAGE_TIMEOUT ?? 120000) });
  const sizes = await page.evaluate(() =>
    [...document.querySelectorAll('[data-case="stack-row-actions"] [data-rssb="table-row-actions"] [data-rssb="button"]')].map((b) => {
      const r = b.getBoundingClientRect();
      return [Math.round(r.width), Math.round(r.height)];
    }),
  );
  const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  if (coarse) check(sizes.length === 2 && sizes.every(([w, h]) => w >= 48 && h >= 48), `stack, touch: row actions are 48 or more (${sizes.map((s) => s.join("x")).join(", ")})`);
  else console.log("skip  stack, touch: this browser does not report a coarse pointer");
  await ctx.close();
}
{
  const { ctx, page } = await open(browser, FIXTURES, { width: 1440 });
  const empty = await page.evaluate(() => [...document.querySelectorAll('[data-case="stack-empty-cell"] tbody tr')].map((tr) => getComputedStyle(tr.cells[2]).display));
  check(empty.every((d) => d === "table-cell"), `stack from 768: an empty cell stays a table cell, so the columns line up (${empty.join(", ")})`);
  await ctx.close();
}

section("PAGE BEHAVIOUR");
{
  const { ctx, page } = await open(browser, PAGE);
  // The examples are client components: wait for the long page to hydrate before pressing buttons.
  await page.waitForFunction(() => document.querySelector('[data-example="no-results"] input')?.value === "OH2607" && Object.keys(document.querySelector('[data-example="no-results"] button') ?? {}).some((k) => k.startsWith("__react")), null, { timeout: 60000 });
  const ex = page.locator('[data-example="no-results"]');
  await ex.locator('[data-rssb="empty-state"] button').click();
  check((await ex.getByRole("searchbox").evaluate((el) => document.activeElement === el && el.value === "")), "Clear search empties the field and focuses it");
  check((await ex.locator("tbody tr").count()) === 2, "the rows come back");
  const err = page.locator('[data-example="error"]');
  await err.getByRole("button", { name: "Try again" }).click();
  await page.waitForTimeout(1300);
  check((await err.locator("tbody tr").count()) === 3, "Try again loads the rows");
  const search = await page.locator('[data-example="hero"] [data-rssb="search-field"], [data-example="hero"] input[type="search"]').first().evaluate((el) => (el.closest('[data-rssb="search-field"]') ?? el).getBoundingClientRect().width);
  check(search >= 320, `the toolbar search is wide enough for its placeholder (${Math.round(search)})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, PAGE);
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, PAGE);
await axe(browser, FIXTURES);

await browser.close();
done("Table");
