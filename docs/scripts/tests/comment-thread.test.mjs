// Comment thread checks, run by npm run test:components (or: npm run test:components -- --only comment-thread).
// Fixtures: /components/comment-thread/fixtures. Covers: the composer (labelled Textarea, Post
// note, the Internal Checkbox with allowInternal); an empty post shows the error; posting (keyboard)
// adds the note newest first with the Internal badge and announces it; the notes are the Timeline's
// <ol> named by label with Avatar, author and role, <time>, " · Edited", the words in the bg-subtle
// comment box; Edit and Delete only on own notes, named after the note; Edit (pointer) focuses the
// editor, Escape cancels back to Edit, Save changes the words and marks Edited; Delete asks in place
// with Keep note focused, Keep returns to Delete, Delete note removes the note and focuses the
// composer; empty state with illustration; read only; light and dark; 390; console errors and axe.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIX = "/components/comment-thread/fixtures";
section("SOURCE");
await registryUsesPreset("comment-thread");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const T = '[data-case="thread"]';
const notes = (page, k = "thread") =>
  page.locator(`[data-case="${k}"] [data-rssb="timeline-item"]`).evaluateAll((els) =>
    els.map((li) => ({
      title: li.querySelector('[data-part="title"]').textContent,
      time: li.querySelector("time")?.textContent,
      body: li.querySelector('[data-part="note"]')?.textContent ?? null,
      internal: Boolean(li.querySelector('[data-part="internal"]')),
      avatar: Boolean(li.querySelector('[data-rssb="avatar"]')),
      own: [...li.querySelectorAll('[data-part="own-actions"] button')].map((b) => b.getAttribute("aria-label")),
    })),
  );
const focused = (page) => page.evaluate(() => ({ tag: document.activeElement.tagName, label: document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent, id: document.activeElement.id }));

for (const scheme of ["light", "dark"]) {
  section(`THREAD (1440, ${scheme})`);
  const { ctx, page } = await open(browser, FIX, { colorScheme: scheme });
  const list = await page.locator(`${T} [data-rssb="timeline"]`).evaluate((el) => ({ tag: el.tagName, name: el.getAttribute("aria-label") }));
  check(list.tag === "OL" && list.name === "Case notes", `the notes are an <ol> named by label (${JSON.stringify(list)})`);
  let n = await notes(page);
  check(n[0].title.includes("Mugisha Patrick, Claims officer") && n[0].internal && n[0].avatar && n[0].time === "10:42", `author and role, Avatar, time, Internal badge (${n[0].title})`);
  check(n[1].time === "Yesterday · Edited" && !n[1].internal, `edited notes say so after the time (${n[1].time})`);
  check(n[0].own.join() === "Edit note from 10:42,Delete note from 10:42" && n[1].own.length === 0, `Edit and Delete only on own notes, named after the note (${n[0].own} / ${n[1].own})`);
  const box = await page.locator(`${T} [data-part="note"]`).first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  check(box === "12px", "the words sit in the Timeline comment box (radius-lg)");
  // Empty post: the error, never a disabled button.
  const post = page.getByRole("button", { name: "Post note" }).first();
  check(!(await post.isDisabled()), "Post note is never disabled");
  await post.click();
  await page.waitForTimeout(100);
  check(/Enter a note before posting/.test(await page.locator(`${T} [data-part="composer"]`).textContent()), "an empty post shows \"Enter a note before posting\"");
  // Keyboard post with Internal ticked.
  const composer = page.locator(`${T} [data-part="composer"] textarea`);
  await composer.focus();
  await page.keyboard.type("Asked finance to confirm the payment date.");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  n = await notes(page);
  const status = await page.locator(`${T} [role="status"]`).last().textContent();
  check(n.length === 3 && n[0].body === "Asked finance to confirm the payment date." && n[0].internal && status === "Note posted" && (await composer.inputValue()) === "", `keyboard: write, tick Internal, Post: the note is first, internal, announced, the box emptied (${n[0].body}, ${status})`);
  // Edit (pointer), Escape cancels back to Edit.
  await page.getByRole("button", { name: "Edit note from Just now" }).click();
  await page.waitForTimeout(100);
  let f = await focused(page);
  check(f.tag === "TEXTAREA", "Edit focuses the editor");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(100);
  f = await focused(page);
  check(f.label === "Edit note from Just now", `Escape cancels and returns focus to Edit (${f.label})`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type("Finance confirmed 14 Nov.");
  await page.getByRole("button", { name: "Save note" }).click();
  await page.waitForTimeout(150);
  n = await notes(page);
  check(n[0].body === "Finance confirmed 14 Nov." && n[0].time === "Just now · Edited", `Save changes the words and marks Edited (${n[0].body} / ${n[0].time})`);
  // Delete asks in place; Keep returns to Delete; Delete note removes.
  await page.getByRole("button", { name: "Delete note from 10:42" }).click();
  await page.waitForTimeout(100);
  f = await focused(page);
  const q = await page.locator(`${T} [data-part="delete-question"]`).textContent();
  check(f.label === "Keep note" && /Delete note\? It is removed for everyone/.test(q) && (await page.locator('[role="dialog"], [role="alertdialog"]').count()) === 0, `Delete asks in place, Keep note focused, nothing opens on top (${f.label})`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  f = await focused(page);
  check(f.label === "Delete note from 10:42", `Keep note returns focus to Delete (${f.label})`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(100);
  await page.getByRole("button", { name: "Delete note", exact: true }).click();
  await page.waitForTimeout(150);
  n = await notes(page);
  f = await focused(page);
  check(n.length === 2 && !n.some((x) => x.time === "10:42") && f.tag === "TEXTAREA", `Delete note removes it and focuses the composer (${n.length}, ${f.tag})`);
  // Empty and read only.
  const empty = await page.locator('[data-case="empty"]').evaluate((el) => ({ es: Boolean(el.querySelector('[data-rssb="empty-state"]')), svg: Boolean(el.querySelector('[data-rssb="empty-state"] svg')), title: el.querySelector("h3")?.textContent }));
  check(empty.es && empty.svg && empty.title === "No notes yet", `no notes: an EmptyState with the illustration (${JSON.stringify(empty)})`);
  const ro = await page.locator('[data-case="read-only"]').evaluate((el) => ({ composer: Boolean(el.querySelector('[data-part="composer"]')), own: el.querySelectorAll('[data-part="own-actions"]').length, avatar: Math.round(el.querySelector('[data-rssb="avatar"]').getBoundingClientRect().width) }));
  check(!ro.composer && ro.own === 0 && ro.avatar === 32, `read only: no composer, no Edit or Delete even on own notes; sm 32 avatars (${JSON.stringify(ro)})`);
  const rw = await page.locator('[data-case="rw"]').getByRole("button", { name: "Ohereza inyandiko" }).count();
  check(rw === 1, "translated words");
  await ctx.close();
}

section("390");
{
  const { ctx, page } = await open(browser, FIX, { width: 390 });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over <= 0, `no horizontal overflow at 390 with long Kinyarwanda (${over})`);
  await ctx.close();
  const p2 = await open(browser, "/components/comment-thread", { width: 390 });
  const over2 = await p2.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(over2 <= 0, `the page has no horizontal overflow at 390 (${over2})`);
  await p2.ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/comment-thread");
await noConsoleErrors(browser, FIX);
section("AXE");
await axe(browser, "/components/comment-thread");
await axe(browser, FIX);

await browser.close();
done("Comment thread");
