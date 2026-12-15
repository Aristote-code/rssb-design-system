// Text change checks, run by npm run test:components (or: npm run test:components -- --only text-change).
//
// 0. Source: text-change.tsx styles itself with RSSB preset classes only.
// 1. Marks: only the changed words are marked (removed in the text before, added in the text after),
//    a run of changed words is one mark, the whole texts stay readable, identical texts have no mark.
// 2. Not colour alone: <del> struck through in text-error on bg-error-subtle, <ins> in text-success on
//    bg-success-subtle with no underline (it would read as a link); screen readers hear "removed:" /
//    "added:" (or the translated words).
// 3. show: "before" and "after" draw one text and no label; "both" both, under their labels.
// 4. Dark: the tints follow the theme; no console errors on the page and fixtures.
import { axe, check, done, loadPlaywright, noConsoleErrors, open, registryUsesPreset, section } from "./_lib.mjs";

const FIXTURES = "/components/text-change/fixtures";

section("SOURCE");
await registryUsesPreset("text-change");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

const token = (page, t, prop) =>
  page.evaluate(
    ([t, p]) => {
      const probe = document.createElement("span");
      probe.style[p] = `var(--rssb-${t})`;
      document.body.append(probe);
      const c = getComputedStyle(probe)[p];
      probe.remove();
      return c;
    },
    [t, prop],
  );

const read = (page, cse) =>
  page.evaluate((cse) => {
    const root = document.querySelector(`[data-case="${cse}"] [data-rssb="text-change"]`);
    const marks = (sel) =>
      [...root.querySelectorAll(sel)].map((el) => {
        const cs = getComputedStyle(el);
        const sr = el.querySelector(".sr-only")?.textContent ?? "";
        return { text: el.textContent.slice(sr.length), sr, bg: cs.backgroundColor, fg: cs.color, line: cs.textDecorationLine };
      });
    const visible = (part) => {
      const el = root.querySelector(`[data-part="${part}"] p:last-child`);
      if (!el) return null;
      const clone = el.cloneNode(true);
      clone.querySelectorAll(".sr-only").forEach((s) => s.remove());
      return clone.textContent;
    };
    return {
      removed: marks("del"),
      added: marks("ins"),
      before: visible("before"),
      after: visible("after"),
      labels: [...root.querySelectorAll('[data-part] > p:first-child:not(:last-child)')].map((p) => p.textContent),
    };
  }, cse);

for (const colorScheme of ["light", "dark"]) {
  section(`MARKS (${colorScheme})`);
  const { ctx, page } = await open(browser, FIXTURES, { colorScheme });
  const both = await read(page, "both");
  check(both.before === "Questions? Call 4044 for help today." && both.after === "Help: call 4044 for help today.", "both: the whole texts stay readable");
  check(both.removed.length === 1 && both.removed[0].text === "Questions? Call", `both: one removed mark, the changed run only (${both.removed.map((m) => m.text).join(" | ")})`);
  check(both.added.length === 1 && both.added[0].text === "Help: call", `both: one added mark, the changed run only (${both.added.map((m) => m.text).join(" | ")})`);
  check(both.labels.join(",") === "Before,After", `both: each text under its label (${both.labels.join(", ")})`);
  const errorSubtle = await token(page, "bg-error-subtle", "backgroundColor");
  const successSubtle = await token(page, "bg-success-subtle", "backgroundColor");
  const textError = await token(page, "text-error", "color");
  const textSuccess = await token(page, "text-success", "color");
  check(both.removed[0].bg === errorSubtle && both.removed[0].line.includes("line-through") && both.removed[0].fg === textError, `removed: struck through in text-error on bg-error-subtle (${both.removed[0].fg} on ${both.removed[0].bg}, ${both.removed[0].line})`);
  check(both.added[0].bg === successSubtle && !both.added[0].line.includes("underline") && both.added[0].fg === textSuccess, `added: text-success on bg-success-subtle, no underline (${both.added[0].fg} on ${both.added[0].bg}, ${both.added[0].line})`);
  check(both.removed[0].sr.startsWith("removed:") && both.added[0].sr.startsWith("added:"), `screen readers hear "removed:" and "added:" (${both.removed[0].sr} / ${both.added[0].sr})`);

  const before = await read(page, "before");
  const after = await read(page, "after");
  check(before.after === null && before.labels.length === 0 && before.removed.map((m) => m.text).join("|") === "11|Kacyiru,", `show="before": the text before only, 11 and Kacyiru removed (${before.removed.map((m) => m.text).join(", ")})`);
  check(after.before === null && after.labels.length === 0 && after.added.map((m) => m.text).join("|") === "17|Kimihurura,", `show="after": the text after only, 17 and Kimihurura added (${after.added.map((m) => m.text).join(", ")})`);

  const phrase = await read(page, "phrase");
  check(phrase.removed.length <= 2 && phrase.added.length <= 2, `a rewritten phrase is a mark or two, not one per word (${phrase.removed.length} removed, ${phrase.added.length} added)`);
  check(phrase.before.includes("original receipt") && !phrase.removed.some((m) => m.text.includes("original receipt")), "words both texts share stay unmarked");

  const same = await read(page, "same");
  check(same.removed.length === 0 && same.added.length === 0, "identical texts: nothing marked");

  const fr = await read(page, "translated");
  check(fr.labels.join(",") === "Avant,Après" && fr.removed[0]?.sr.startsWith("supprimé") && fr.added[0]?.sr.startsWith("ajouté"), "translated: the labels and the screen-reader words come from text");
  await ctx.close();
}

section("CONSOLE");
await noConsoleErrors(browser, "/components/text-change");
await noConsoleErrors(browser, FIXTURES);
section("AXE");
await axe(browser, "/components/text-change");
await axe(browser, FIXTURES);

await browser.close();
done("Text change");
