// RichTextEditor checks, run by npm run test:components (or: npm run test:components -- --only rich-text-editor).
// Fixtures: /components/rich-text-editor/fixtures. Covers: the textbox named by the label; typing
// gives HTML; Ctrl+B / the Bold button wrap and unwrap the selection in <strong>; a pending bold
// wraps what is typed next; Italic; List and Numbered turn paragraphs into ul / ol and back; Enter
// on an empty item leaves the list; Link adds a safe <a>, a bad address is refused; paste is plain
// text; undo and redo; the toolbar is one tab stop with arrow keys and aria-pressed; sanitising of
// a seeded value (script, javascript: links, b, div); the count and the over-limit state; error and
// disabled; light and dark; 390; console and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/rich-text-editor/fixtures";
section("SOURCE");
await registryUsesPreset("rich-text-editor");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const MOD = process.platform === "darwin" ? "Meta" : "Control";

section("EDITING");
{
  const { ctx, page } = await open(browser, FIX);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
  const c = page.locator('[data-case="edit"]');
  const box = c.locator('[role="textbox"]');
  const out = c.locator('[data-part="html"]');
  const name = await box.evaluate((el) => document.getElementById(el.getAttribute("aria-labelledby")).textContent);
  check(name === "Comment" && (await box.getAttribute("aria-multiline")) === "true", `a multi-line textbox named by the label (${name})`);
  await box.click();
  await page.keyboard.type("Report received");
  check((await out.textContent()) === "<p>Report received</p>", `typing gives HTML (${await out.textContent()})`);
  // Select "received" and bold it with the shortcut.
  await page.keyboard.down("Shift");
  for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowLeft");
  await page.keyboard.up("Shift");
  await page.keyboard.press(`${MOD}+b`);
  check((await out.textContent()) === "<p>Report <strong>received</strong></p>", `Ctrl/Cmd+B wraps the selection in strong (${await out.textContent()})`);
  const pressed = await c.locator('button[aria-label="Bold"]').getAttribute("aria-pressed");
  check(pressed === "true", "the Bold button reads pressed inside bold text");
  await c.locator('button[aria-label="Bold"]').click();
  check((await out.textContent()) === "<p>Report received</p>", `the Bold button unwraps it (${await out.textContent()})`);
  await page.keyboard.press("ArrowRight");
  await c.locator('button[aria-label="Italic"]').click();
  await page.keyboard.type(" today");
  check((await out.textContent()) === "<p>Report received<em> today</em></p>", `Italic with nothing selected wraps what is typed next (${await out.textContent()})`);
  await page.keyboard.press(`${MOD}+z`);
  await page.keyboard.press(`${MOD}+z`);
  const undone = await out.textContent();
  check(!undone.includes("today"), `undo takes the typing back (${undone})`);
  await page.keyboard.press(`${MOD}+Shift+z`);
  await page.keyboard.press(`${MOD}+Shift+z`);
  check((await out.textContent()).includes("today"), `redo puts it back (${await out.textContent()})`);

  // Lists.
  await box.click();
  await page.keyboard.press(`${MOD}+a`);
  await page.keyboard.press("Backspace");
  await page.keyboard.type("Accident report");
  await c.locator('button[aria-label="Bulleted list"]').click();
  await page.keyboard.press("Enter");
  await page.keyboard.type("National ID");
  check((await out.textContent()) === "<ul><li>Accident report</li><li>National ID</li></ul>", `List makes a ul, Enter adds an item (${await out.textContent()})`);
  check((await c.locator('button[aria-label="Bulleted list"]').getAttribute("aria-pressed")) === "true", "the List button reads pressed in a list");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Thanks");
  check((await out.textContent()) === "<ul><li>Accident report</li><li>National ID</li></ul><p>Thanks</p>", `Enter on an empty item leaves the list (${await out.textContent()})`);
  await page.keyboard.press(`${MOD}+a`);
  await c.locator('button[aria-label="Numbered list"]').click();
  check((await out.textContent()) === "<ol><li>Accident report</li><li>National ID</li><li>Thanks</li></ol>", `Numbered turns every selected block into one ol (${await out.textContent()})`);
  await c.locator('button[aria-label="Numbered list"]').click();
  check((await out.textContent()) === "<p>Accident report</p><p>National ID</p><p>Thanks</p>", `Numbered again turns them back into paragraphs (${await out.textContent()})`);

  // Links.
  await box.click();
  await page.keyboard.press(`${MOD}+a`);
  await page.keyboard.press("Backspace");
  await page.keyboard.type("See the rules");
  await page.keyboard.down("Shift");
  for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowLeft");
  await page.keyboard.up("Shift");
  await page.keyboard.press(`${MOD}+k`);
  const field = c.locator('[data-part="link-row"] input');
  await field.fill("javascript:alert(1)");
  await field.press("Enter");
  check(/Enter a web address/.test(await c.locator('[data-part="link-row"]').textContent()), "a javascript: address is refused with a message");
  await field.fill("rssb.rw/benefits");
  await field.press("Enter");
  check((await out.textContent()) === '<p>See the <a href="https://rssb.rw/benefits">rules</a></p>', `Link wraps the selection in a safe a, https added (${await out.textContent()})`);

  // Paste.
  await box.click();
  await page.keyboard.press(`${MOD}+a`);
  await page.keyboard.press("Backspace");
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.setData("text/plain", "Line one\nLine two");
    dt.setData("text/html", "<h1 style='color:red'>Line one</h1>");
    document.querySelector('[data-case="edit"] [role="textbox"]').dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  check((await out.textContent()) === "<p>Line one<br>Line two</p>", `paste keeps the words only (${await out.textContent()})`);
  const hidden = await c.locator('input[type="hidden"][name="comment"]').inputValue();
  check(hidden === "<p>Line one<br>Line two</p>", "the HTML goes with the form in the hidden input");
  await ctx.close();
}

section("TOOLBAR KEYBOARD");
{
  const { ctx, page } = await open(browser, FIX);
  const tb = page.locator('[data-case="edit"] [role="toolbar"]');
  const stops = await tb.locator('button[tabindex="0"]').count();
  check(stops === 1 && (await tb.getAttribute("aria-label")) === "Formatting", `role=toolbar named Formatting, one tab stop (${stops})`);
  await tb.locator("button").first().focus();
  await page.keyboard.press("ArrowRight");
  const f1 = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  await page.keyboard.press("End");
  const f2 = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  await page.keyboard.press("ArrowRight");
  const f3 = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  check(f1 === "Italic" && f2 === "Link" && f3 === "Bold", `arrows move along the toolbar and wrap; End goes last (${f1}, ${f2}, ${f3})`);
  const ring = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check(ring !== "none", "the focused toolbar button shows the focus ring");
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  section(`SANITISING, COUNT AND STATES (${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const seeded = await page.locator('[data-case="seeded"] [role="textbox"]').evaluate((el) => el.innerHTML);
  check(!/script|javascript|alert/i.test(seeded) && /<strong>bold<\/strong>/.test(seeded) && /href="https:\/\/rssb.rw\/"/.test(seeded) && /<p>Loose div<\/p>/.test(seeded), `a seeded value is cleaned: no script or javascript: link, b becomes strong, div becomes p (${seeded})`);
  const over = await page.locator('[data-case="over"]').evaluate((el) => {
    const probe = (t) => {
      const d = document.createElement("div");
      d.style.color = `var(--rssb-${t})`;
      document.body.append(d);
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    };
    const box = el.querySelector('[role="textbox"]').parentElement;
    const count = el.querySelector('[data-part="count"]');
    return { count: count.firstElementChild.textContent, sr: count.lastElementChild.textContent, red: getComputedStyle(count).color === probe("text-error"), edge: getComputedStyle(box).borderTopColor === probe("border-error"), invalid: el.querySelector('[role="textbox"]').getAttribute("aria-invalid") };
  });
  check(over.count === "43/20" && over.sr === "You have 23 characters too many" && over.red && over.edge && over.invalid === "true", `over the limit: 43/20 in text-error, words for screen readers, border-error, aria-invalid (${JSON.stringify(over)})`);
  const err = await page.locator('[data-case="error"]').evaluate((el) => ({ msg: !!el.querySelector('[data-rssb="field-error"]'), desc: el.querySelector('[role="textbox"]').getAttribute("aria-describedby").includes(el.querySelector('[data-rssb="field-error"]').id) }));
  check(err.msg && err.desc, "error: the message under the box, linked with aria-describedby");
  const dis = await page.locator('[data-case="disabled"]').evaluate((el) => ({ ce: el.querySelector('[role="textbox"]').getAttribute("contenteditable"), buttons: [...el.querySelectorAll('[role="toolbar"] button')].every((b) => b.disabled) }));
  check(dis.ce === "false" && dis.buttons, "disabled: not editable, toolbar unavailable");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390, Kinyarwanda included (${over})`);
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/rich-text-editor");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/rich-text-editor");
await axe(browser, FIX);

await browser.close();
done("Rich text editor");
