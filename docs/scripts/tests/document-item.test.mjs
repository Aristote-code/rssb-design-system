// DocumentItem checks, run by npm run test:components (--only document-item).
// Fixtures: /components/document-item/fixtures, one [data-case] per status, file type, slot and
// action, a long French name and an actions harness. Checks: row edge, radius and padding; tile
// icon per type; Badge per status; note colour; action names, sizes and presses; the download link;
// the review example's disabled Approve; 390 layout; console; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/document-item/fixtures";
section("SOURCE");
await registryUsesPreset("document-item");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const read = (page, c) =>
  page.evaluate((c) => {
    const row = document.querySelector(`[data-case="${c}"] [data-rssb="document-item"]`);
    const cs = getComputedStyle(row);
    const part = (p) => row.querySelector(`[data-part="${p}"]`);
    const name = (el) => {
      const ids = el.getAttribute("aria-labelledby");
      return ids ? ids.split(" ").map((id) => document.getElementById(id).textContent).join(" ") : el.getAttribute("aria-label") ?? el.textContent;
    };
    const actions = [...row.querySelectorAll('[data-part="actions"] [data-rssb="button"]')].map((b) => ({ tag: b.tagName, name: name(b), h: b.getBoundingClientRect().height, download: b.hasAttribute("download"), href: b.getAttribute("href") }));
    return {
      radius: cs.borderTopLeftRadius,
      border: cs.borderTopWidth,
      pad: cs.paddingTop,
      bg: cs.backgroundColor,
      edge: cs.borderTopColor,
      tileIcon: part("tile").querySelector("svg").dataset.icon,
      tileBulk: part("tile").querySelector("svg").dataset.variant,
      tileHidden: part("tile").getAttribute("aria-hidden"),
      tileSize: part("tile").getBoundingClientRect().width,
      name: part("name").textContent,
      badge: part("status") ? { text: part("status").textContent, variant: part("status").dataset.variant } : null,
      meta: part("meta")?.textContent ?? null,
      note: part("note") ? { text: part("note").textContent, colour: getComputedStyle(part("note")).color } : null,
      actions,
      overflow: row.scrollWidth - row.clientWidth,
    };
  }, c);
const colour = (page, token, p) =>
  page.evaluate(
    ([t, p]) => {
      const d = document.createElement("div");
      document.body.append(d);
      d.style[p] = `var(--rssb-${t})`;
      const c = getComputedStyle(d)[p];
      d.remove();
      return c;
    },
    [token, p],
  );

section("ROW, TILE, STATUS");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const surface = await colour(page, "bg-surface", "backgroundColor");
  const edge = await colour(page, "border-default", "borderTopColor");
  const error = await colour(page, "text-error", "color");
  const p = await read(page, "plain");
  check(p.bg === surface && p.edge === edge && p.border === "1px" && p.pad === "16px" && p.radius !== "0px", `${colorScheme}: bg-surface row, border-default edge, padding 16, rounded`);
  check(p.tileIcon === "document-text" && p.tileBulk === "bulk" && p.tileHidden === "true" && p.tileSize === 40, `${colorScheme}: 40 tile, bulk document-text, hidden`);
  check(p.meta === "PDF, 85 KB·12 Nov 2026" && p.badge === null && p.actions.length === 0, `${colorScheme}: meta "PDF, 85 KB · 12 Nov 2026", no badge, no actions`);
  for (const [c, text, variant] of [["to-review", "To review", "warning"], ["reviewed", "Reviewed", "success"], ["rejected", "Rejected", "error"]]) {
    const r = await read(page, c);
    check(r.badge?.text === text && r.badge?.variant === variant, `${colorScheme}: status ${c} is a ${variant} Badge "${text}"`);
  }
  const rej = await read(page, "rejected");
  check(rej.note?.text.startsWith("The scan is blurred") && rej.note.colour === error, `${colorScheme}: the rejection note is in text-error`);
  await ctx.close();
}

section("FILE TYPES");
{
  const { ctx, page } = await open(browser, FIX);
  check((await read(page, "reviewed")).tileIcon === "gallery", ".jpg draws gallery");
  check((await read(page, "spreadsheet")).tileIcon === "document", ".xlsx draws the plain file icon");
  check((await read(page, "override-type")).tileIcon === "gallery", "fileType overrides a name without an extension");
  await ctx.close();
}

section("ACTIONS");
{
  const { ctx, page } = await open(browser, FIX);
  const a = await read(page, "actions");
  check(a.actions.map((x) => x.name).join(" | ") === "View medical-report.pdf | Download medical-report.pdf | Remove medical-report.pdf", `actions named with the file: ${a.actions.map((x) => x.name).join(" | ")}`);
  check(a.actions.every((x) => x.h === 36 && x.tag === "BUTTON"), "actions are 36-tall buttons (Button sm)");
  for (const [i, what] of [[0, "view"], [1, "download"], [2, "remove"]]) {
    await page.click(`[data-case="actions"] [data-part="actions"] [data-rssb="button"] >> nth=${i}`);
    check((await page.getAttribute('[data-case="actions"]', "data-last")) === what, `pressing ${what} calls on${what[0].toUpperCase()}${what.slice(1)}`);
  }
  await page.focus('[data-case="actions"] [data-part="actions"] [data-rssb="button"]');
  await page.keyboard.press("Tab");
  check((await page.evaluate(() => document.activeElement.getAttribute("aria-label"))) === "Download medical-report.pdf", "Tab moves from View to Download");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  check((await page.getAttribute('[data-case="actions"]', "data-last")) === "remove", "Enter on Remove calls onRemove");
  const t = await read(page, "translated");
  check(t.actions[0].name === "Examiner rapport-medical.pdf" && t.badge.text === "Examiné", "translated: View's name follows the translated word; status words translate");
  const d = await read(page, "download-link");
  check(d.actions.length === 1 && d.actions[0].tag === "A" && d.actions[0].download && d.actions[0].href === "#download", "downloadHref: a link with the download attribute");
  await ctx.close();
}

section("TO UPLOAD");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme });
  const subtle = await colour(page, "bg-subtle", "backgroundColor");
  const iconDefault = await colour(page, "icon-default", "color");
  const u = await page.evaluate(() => {
    const row = document.querySelector('[data-case="to-upload"] [data-rssb="document-item"]');
    const cs = getComputedStyle(row);
    const icon = row.querySelector('[data-part="icon"]');
    const svg = icon.querySelector("svg");
    const btn = row.querySelector('[data-part="actions"] [data-rssb="button"]');
    const name = btn.getAttribute("aria-labelledby").split(" ").map((id) => document.getElementById(id).textContent).join(" ");
    const input = row.querySelector('input[type="file"]');
    return { bg: cs.backgroundColor, border: cs.borderTopWidth, borderColour: cs.borderTopColor, pad: cs.paddingTop, icon: svg.dataset.icon, variant: svg.dataset.variant ?? "linear", w: svg.getBoundingClientRect().width, iconColour: getComputedStyle(icon).color, hidden: icon.getAttribute("aria-hidden"), name, h: btn.getBoundingClientRect().height, text: row.querySelector('[data-part="name"]').textContent, hint: row.querySelector('[data-part="hint"]').textContent, badge: row.querySelector('[data-part="status"]') !== null, accept: input.accept, inputTab: input.tabIndex };
  });
  if (colorScheme === "light") check(u.bg === subtle && (u.border === "0px" || u.borderColour === "rgba(0, 0, 0, 0)") && u.pad === "16px", `${colorScheme}: to-upload is a bg-subtle tile with no visible edge, padding 16 (${u.bg}, ${u.border} ${u.borderColour})`);
  else {
    // In dark bg-subtle equals bg-surface, so the row shows the border-default hairline instead.
    const edge = await colour(page, "border-default", "color");
    check(u.bg === subtle && u.border === "1px" && u.borderColour === edge && u.pad === "16px", `${colorScheme}: to-upload is a bg-subtle tile with the border-default hairline, padding 16 (${u.bg}, ${u.border} ${u.borderColour})`);
  }
  {
    // Seen on each surface it sits on: its fill or its edge differs from the surface.
    for (const surface of ["bg-page", "bg-surface"]) {
      const s = await colour(page, surface, "backgroundColor");
      const seen = u.bg !== s || (u.border !== "0px" && u.borderColour !== "rgba(0, 0, 0, 0)" && u.borderColour !== s);
      check(seen, `${colorScheme}: the to-upload row stands apart from ${surface} (fill ${u.bg}, edge ${u.borderColour}, surface ${s})`);
    }
  }
  check(u.icon === "document-upload" && u.variant === "bulk" && u.w === 20 && u.iconColour === iconDefault && u.hidden === "true", `${colorScheme}: a 20 bulk document-upload icon in icon-default, hidden (${u.icon} ${u.variant} ${u.w})`);
  check(u.text === "Work cease letter" && u.hint === "PDF or photo, up to 1 KB" && !u.badge, `${colorScheme}: the name (required: no mark), the accepted line, no Badge`);
  check(u.name === "Upload Work cease letter" && u.h === 36, `${colorScheme}: one Upload Button sm named "${u.name}"`);
  check(u.accept === ".pdf,image/*" && u.inputTab === -1, `${colorScheme}: the hidden file input takes accept and is out of the tab order`);
  if (colorScheme === "light") {
    const opt = await page.evaluate(() => document.querySelector('[data-case="to-upload-optional"] [data-part="name"]').textContent.replace(/\s+/g, " ").trim());
    check(opt === "Letter from your bank (Optional)", `not required: "${opt}"`);
    const up = await page.evaluate(() => {
      const row = document.querySelector('[data-case="uploading"] [data-rssb="document-item"]');
      const bar = row.querySelector('[role="progressbar"]');
      return { bar: Boolean(bar), now: bar?.getAttribute("aria-valuenow"), button: row.querySelector('[data-part="actions"]') !== null, label: bar ? (bar.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ") || bar.getAttribute("aria-label") : null };
    });
    check(up.bar && up.now === "40" && !up.button && up.label?.includes("Work cease letter"), `while sent: the name over a progress bar at 40, Upload hidden (${JSON.stringify(up)})`);

    // A file the checks take, one too large, one of the wrong type: FileUpload's words.
    const input = page.locator('[data-case="to-upload"] input[type="file"]');
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.click('[data-case="to-upload"] [data-part="actions"] [data-rssb="button"]')]);
    check(Boolean(chooser), "Upload opens the file picker");
    await chooser.setFiles({ name: "cease-letter.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(500) });
    check((await page.getAttribute('[data-case="to-upload"]', "data-uploaded")) === "cease-letter.pdf", "a PDF under the size goes to onUpload");
    await input.setInputFiles({ name: "big.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(4096) });
    const big = await page.evaluate(() => {
      const row = document.querySelector('[data-case="to-upload"]');
      return { shown: row.querySelector('[data-part="refused"]')?.textContent, said: row.querySelector('[role="status"]')?.textContent, uploaded: row.dataset.uploaded };
    });
    check(big.shown === "big.pdf is larger than 1 KB. Choose a smaller file" && big.said === big.shown && big.uploaded === "cease-letter.pdf", `too large: FileUpload's message shown and said politely, not uploaded ("${big.shown}")`);
    await input.setInputFiles({ name: "letter.docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", buffer: Buffer.alloc(100) });
    const wrong = await page.evaluate(() => document.querySelector('[data-case="to-upload"] [data-part="refused"]')?.textContent);
    check(wrong?.startsWith("letter.docx is not a type of file you can add here"), `wrong type: "${wrong}"`);

    const starts = await page.evaluate(() =>
      ["to-upload", "rejected-upload", "reviewed"].map((c) => {
        const row = document.querySelector(`[data-case="${c}"] [data-rssb="document-item"]`);
        const slot = row.querySelector('[data-part="icon"],[data-part="tile"]').getBoundingClientRect();
        return [Math.round((row.querySelector('[data-part="name"]').getBoundingClientRect().left - row.getBoundingClientRect().left) * 10) / 10, slot.width, Math.round((slot.left - row.getBoundingClientRect().left) * 10) / 10];
      }),
    );
    check(starts.every((s) => s[0] === starts[0][0] && s[1] === 40 && s[2] === starts[0][2]), `every row's 40 slot and name start on one line: to-upload, rejected, reviewed (${JSON.stringify(starts)})`);
    const rej = await page.evaluate(() => {
      const row = document.querySelector('[data-case="rejected-upload"] [data-rssb="document-item"]');
      return [...row.querySelectorAll('[data-part="actions"] [data-rssb="button"]')].map((b) => (b.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ") || b.getAttribute("aria-label"));
    });
    check(rej[0] === "Upload again last-payslip.jpg" && rej[1] === "View last-payslip.jpg", `rejected with onUpload: "Upload again" first, named with the file (${rej.join(" | ")})`);
    // The rejection reason on its own line, across the row under the name and facts; buttons at the end of the first line.
    const reason = await page.evaluate(() => {
      const row = document.querySelector('[data-case="rejected-upload"] [data-rssb="document-item"]');
      const r = row.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(row).paddingRight) + parseFloat(getComputedStyle(row).borderRightWidth);
      const note = row.querySelector('[data-part="note"]');
      const n = note.getBoundingClientRect();
      const box = row.querySelector('[data-part="reason"]').getBoundingClientRect();
      const meta = row.querySelector('[data-part="meta"]').getBoundingClientRect();
      const name = row.querySelector('[data-part="name"]').getBoundingClientRect();
      const actions = row.querySelector('[data-part="actions"]').getBoundingClientRect();
      const lines = Math.round(n.height / parseFloat(getComputedStyle(note).lineHeight));
      return { start: Math.round(n.left - name.left), end: Math.round(r.right - pad - box.right), gap: Math.round(n.top - meta.bottom), lines, buttonsTop: Math.round(actions.top - r.top), under: n.top >= actions.bottom - 0.5 };
    });
    check(reason.start === 0 && reason.end <= 1 && reason.gap === 4 && reason.under && reason.lines <= 2 && reason.buttonsTop <= 18, `rejected with Upload again: the reason starts under the name and has the row's width to its end (at most 2 lines in a 400 column), 4 under the facts, buttons on the first line (${JSON.stringify(reason)})`);
    await page.locator('[data-case="rejected-upload"] input[type="file"]').setInputFiles({ name: "payslip-clear.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(300) });
    check((await page.getAttribute('[data-case="rejected-upload"]', "data-uploaded")) === "payslip-clear.jpg", "Upload again sends the new file to onUpload");
  }
  await ctx.close();
}

section("REVIEW EXAMPLE: APPROVE DISABLED UNTIL ALL REVIEWED");
{
  const { ctx, page } = await open(browser, "/components/document-item");
  const ex = '[data-example="review"]';
  const approve = page.locator(`${ex} button:has-text("Approve")`);
  const count = page.locator(`${ex} [role="status"]`);
  check((await approve.isDisabled()) && (await count.textContent()) === "1 of 3 documents reviewed", "Approve disabled at 1 of 3, the count says so");
  check((await approve.getAttribute("aria-describedby")) === (await count.getAttribute("id")), "the count describes Approve");
  const reviews = page.locator(`${ex} [data-part="actions"] button`);
  await reviews.nth(1).click();
  check(await approve.isDisabled(), "still disabled at 2 of 3");
  await reviews.nth(2).click();
  check(!(await approve.isDisabled()) && (await count.textContent()) === "All 3 documents reviewed", "enabled once every document is reviewed");
  await ctx.close();
}

section("390");
for (const colorScheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { width: 390, height: 844, colorScheme });
  const r = await page.evaluate(() => {
    const row = document.querySelector('[data-case="actions"] [data-rssb="document-item"]');
    const text = row.querySelector('[data-part="name"]').getBoundingClientRect();
    const actions = row.querySelector('[data-part="actions"]').getBoundingClientRect();
    return { below: actions.top >= text.bottom, left: Math.abs(actions.left - text.left) < 1, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  check(r.below && r.left, `${colorScheme} 390: actions drop under the text, lined up with it`);
  const long = await read(page, "long");
  check(long.overflow <= 0 && r.overflow <= 0, `${colorScheme} 390: the long name wraps; no overflow`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/document-item");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/document-item");
await axe(browser, FIX);

await browser.close();
done("Document item");
