// File upload checks in a real browser, plus a static check of its source. Run by
// npm run test:components (or alone: npm run test:components -- --only file-upload).
//
// 1. Wiring: label points at Choose file, its name includes the label, described by the hint
//    (and the error); the native input is hidden and out of the tab order.
// 2. Files: chosen and dropped files are checked against accept and maxSize; good ones reach
//    onFilesChange and are announced; refused ones show which file and why.
// 3. One file: without multiple the row stands in for the zone; Remove brings it back.
// 4. Rows: uploading / complete / error with ProgressBar, Cancel / Remove / Try again names.
// 5. Look: dashed edge, radius-lg, padding 32; dragging and error edges; 390 wrap; console; axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/file-upload/fixtures";
section("SOURCE");
await registryUsesPreset("file-upload");
const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("WIRING");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const c = document.querySelector('[data-case="main"]');
    const btn = c.querySelector('[data-part="zone"] button');
    const name = (btn.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    const desc = (btn.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    const file = c.querySelector('input[type="file"]');
    const e = document.querySelector('[data-case="error"] [data-part="zone"] button');
    return {
      labelFor: document.querySelector(`label[for="${btn.id}"]`)?.textContent,
      name,
      desc,
      fileHidden: file.tabIndex === -1 && file.getAttribute("aria-hidden") === "true" && file.multiple && file.accept === ".pdf,.png",
      errDesc: (e.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" "),
      errInvalid: e.getAttribute("aria-invalid"),
      disabled: document.querySelector('[data-case="disabled"] [data-part="zone"] button').disabled,
    };
  });
  check(r.labelFor === "Medical report", "the label points at Choose file");
  check(r.name === "Choose files Medical report", `Choose file named with the label (${r.name})`);
  check(r.desc.includes("PDF or PNG, up to 1 KB"), "described by the hint (types and size)");
  check(r.fileHidden, "native file input hidden, out of the tab order, accept and multiple passed");
  check(r.errDesc.includes("Add the birth certificate") && r.errInvalid === "true", "error: described and aria-invalid");
  check(r.disabled, "disabled: the Button is disabled");
  await ctx.close();
}

section("FILES");
{
  const { ctx, page } = await open(browser, FIX);
  const input = page.locator('[data-case="main"] input[type="file"]');
  await input.setInputFiles([
    { name: "report.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(500) },
    { name: "scan.png", mimeType: "image/png", buffer: Buffer.alloc(800) },
  ]);
  await page.waitForTimeout(150);
  check((await page.getByTestId("result").textContent()).startsWith("report.pdf,scan.png|"), "chosen files reach onFilesChange");
  check((await page.locator('[data-case="main"] [role="status"]').last().textContent()) === "2 files added", "files added are announced");
  check((await page.locator('[data-case="main"] [data-rssb="file-upload-item"]').count()) === 2, "a row per file");
  await input.setInputFiles([{ name: "big.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(4000) }]);
  await page.waitForTimeout(100);
  const e1 = await page.locator('[data-case="main"] [data-rssb="field-error"]').textContent();
  check(e1?.includes("big.pdf is larger than 1 KB") && (await page.getByTestId("result").textContent()).includes("big.pdf:size"), `too large refused with its name and size (${e1})`);
  // Drop a wrong type.
  await page.evaluate(() => {
    const zone = document.querySelector('[data-case="main"] [data-part="zone"]');
    const dt = new DataTransfer();
    dt.items.add(new File(["x"], "notes.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
    zone.dispatchEvent(new DragEvent("dragenter", { dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForTimeout(50);
  const dragging = await page.locator('[data-case="main"] [data-part="zone"]').getAttribute("data-dragging");
  check(dragging === "" && (await page.locator('[data-case="main"] [data-part="title"]').textContent()) === "Drop to add", "dragging state and words");
  await page.evaluate(() => {
    const zone = document.querySelector('[data-case="main"] [data-part="zone"]');
    const dt = new DataTransfer();
    dt.items.add(new File(["x"], "notes.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
    zone.dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForTimeout(100);
  const e2 = await page.locator('[data-case="main"] [data-rssb="field-error"]').textContent();
  check(e2?.includes("notes.docx is not a type of file") && (await page.locator('[data-case="main"] [data-part="zone"]').getAttribute("data-dragging")) === null, "a dropped file of the wrong type is refused with its name");
  // Choose file opens the chooser (a filechooser event).
  const chooser = page.waitForEvent("filechooser", { timeout: 3000 }).then(() => true).catch(() => false);
  await page.locator('[data-case="main"] [data-part="zone"] button').focus();
  await page.keyboard.press("Enter");
  check(await chooser, "Enter on Choose file opens the file chooser");
  await page.locator('[data-case="main"] [aria-label="Remove report.pdf"]').click();
  check((await page.getByTestId("result").textContent()).endsWith("|1"), "Remove is named with the file and calls onRemove");
  await ctx.close();
}

section("ONE FILE");
{
  const { ctx, page } = await open(browser, FIX);
  const c = page.locator('[data-case="single"]');
  await c.locator('input[type="file"]').setInputFiles({ name: "payroll.csv", mimeType: "text/csv", buffer: Buffer.from("a,b\n1,2\n") });
  await c.locator('[aria-label="Remove payroll.csv"]').waitFor();
  const inPlace = await c.evaluate((el) => ({
    zone: el.querySelector('[data-part="zone"]') === null,
    list: document.getElementById(el.querySelector('[data-part="files"]')?.getAttribute("aria-labelledby") ?? "")?.textContent?.startsWith("Payroll file") ?? false,
    icon: el.querySelector('[data-rssb="file-upload-item"] [data-part="tile"] svg') !== null,
  }));
  check(inPlace.zone && inPlace.list && inPlace.icon, `without multiple the row replaces the zone and the list is named by the label (${JSON.stringify(inPlace)})`);
  await c.locator('[aria-label="Remove payroll.csv"]').click();
  check((await c.locator('[data-part="zone"] button').count()) === 1, "Remove brings the zone back");
  await ctx.close();
}

section("ROWS");
{
  const { ctx, page } = await open(browser, FIX);
  const r = await page.evaluate(() => {
    const row = (id) => document.querySelector(`[data-testid="${id}"]`);
    const bar = (id) => row(id).querySelector('[role="progressbar"]');
    const nameOf = (el) => document.getElementById(el.getAttribute("aria-labelledby"))?.textContent;
    return {
      up: [nameOf(bar("uploading")), bar("uploading").getAttribute("aria-valuenow"), row("uploading").textContent.includes("879 KB of 1.9 MB · About 10 seconds left"), row("uploading").querySelector('button[aria-label="Cancel upload of national-id-front.jpg"]') !== null],
      done: [bar("complete").getAttribute("aria-valuenow"), row("complete").textContent.includes("Uploaded, 340 KB"), row("complete").querySelector('button[aria-label="Remove birth-certificate.pdf"]') !== null],
      fail: [row("failed").textContent.includes("The upload stopped"), !!row("failed").querySelector("button[aria-label^='Try again']"), getComputedStyle(row("failed")).borderTopColor !== getComputedStyle(row("complete")).borderTopColor],
    };
  });
  check(r.up[0] === "national-id-front.jpg" && r.up[1] === "45" && r.up[2] && r.up[3], `uploading: bar named by the file, 45, sent and time left, Cancel named (${JSON.stringify(r.up)})`);
  check(r.done.every((x) => x === true || x === "100"), `complete: 100, "Uploaded, 340 KB", Remove named (${JSON.stringify(r.done)})`);
  check(r.fail.every(Boolean), "error: the reason, Try again, error edge");
  await ctx.close();
}

section("LOOK");
for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const r = await page.evaluate(() => {
    const z = getComputedStyle(document.querySelector('[data-case="main"] [data-part="zone"]'));
    const e = getComputedStyle(document.querySelector('[data-case="error"] [data-part="zone"]'));
    const probe = (t, prop) => {
      const s = document.createElement("span");
      s.style[prop] = `var(--rssb-${t})`;
      document.body.append(s);
      const v = getComputedStyle(s)[prop];
      s.remove();
      return v;
    };
    return {
      zone: z.borderTopStyle === "dashed" && z.paddingTop === "32px" && z.borderTopLeftRadius === probe("radius-lg", "borderTopLeftRadius") && z.borderTopColor === probe("border-soft", "color"),
      error: e.borderTopColor === probe("border-error", "color"),
      btn: Math.round(document.querySelector('[data-case="main"] [data-part="zone"] button').getBoundingClientRect().height),
    };
  });
  check(r.zone, `${scheme}: dashed border-soft zone, radius-lg, padding 32`);
  check(r.error, `${scheme}: error zone has border-error`);
  check(r.btn === 36, `${scheme}: Choose file is a Button sm, 36 (${r.btn})`);
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const ok = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  check(ok, "no horizontal scroll at 390 (long file names and French label wrap)");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/file-upload");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/file-upload");
await axe(browser, FIX);

await browser.close();
done("File upload");
