/**
 * What the helper notices while it is helping (and only then): a rolling list of the last 30 or so
 * things that happened, each one compact line with the seconds since the goal began. The judge
 * (functions/helper-brain.mjs) reads these lines; nothing is kept after the helper goes home.
 *
 * Noticed: page changes (from, to, and how: side menu, a link in the text, a search result, back or
 * forward, "On this page"); presses on anything with a name (its role, its visible or accessible
 * name, and where: side menu, top bar, a named section, an example's Preview or Code tab, a package
 * tab; a copy control and what it copies: its label); the site search (the words, when the person
 * pauses, the first five results, the result chosen, or that it was closed); the section in view
 * and for how long; a quick back-and-forth between pages; a long pause; what the person said to the
 * helper and what it said.
 * Never: what a person types into an example's fields or any form on a page (only "typed in an
 * example field"), the clipboard, anything about another site or tab. The listeners are passive
 * and stop completely when the helper goes home; nothing runs on scroll beyond one observer.
 */

const MAX = 30;
const SEARCH_INPUT = 'input[aria-label="Search pages"]';
const NAMED = 'a[href], button, [role="button"], [role="tab"], [role="link"], [role="menuitem"], [role="option"], summary, label';

const clip = (s: string, n = 60) => {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const q = (s: string) => `"${clip(s).replace(/"/g, "'")}"`;

/** Where an element is: side menu, top bar, On this page, the search, a named section, a page title. */
export function whereOf(el: Element): string {
  if (el.closest('[aria-label="Pages"], [role="dialog"] input[aria-label="Search pages"]')) return "search";
  if (el.closest(".docs-sidebar, dialog nav[aria-label='Documentation']")) return "side menu";
  if (el.closest(".docs-rail")) return "on this page";
  if (el.closest("header")) return "top bar";
  const tablist = el.closest('[role="tablist"]');
  if (tablist) {
    const l = tablist.getAttribute("aria-label") ?? "";
    if (l === "Package manager") return "package tab";
    if (/ example$/.test(l)) return `example ${q(l.replace(/ example$/, ""))}`;
  }
  const main = el.closest("main");
  if (main) {
    let title = "";
    for (const h of Array.from(main.querySelectorAll("h2[id]"))) {
      if (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) title = h.textContent ?? "";
      else break;
    }
    return title ? `section ${q(title)}` : "page top";
  }
  return "page";
}

const nameOf = (el: Element) => clip(el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.textContent || "", 60);
const roleOf = (el: Element) => el.getAttribute("role") ?? (el.tagName === "A" ? "link" : el.tagName.toLowerCase());

export type Recorder = {
  start: (path: string) => void;
  stop: () => void;
  active: () => boolean;
  lines: () => string[];
  /** A line from the helper's own side: what it said, what the person said to it. */
  note: (line: string) => void;
  /** The route changed (from the docs' pathname). */
  page: (from: string, to: string) => void;
};

export function createRecorder(): Recorder {
  let list: string[] = [];
  let t0 = 0;
  let on = false;
  let lastAt = 0;
  let lastPress: { how: string; at: number } | null = null;
  let popAt = 0;
  const visits: { path: string; at: number }[] = [];
  const cleanups: (() => void)[] = [];
  const now = () => Math.round((performance.now() - t0) / 1000);
  const push = (line: string) => {
    if (!on) return;
    const t = performance.now();
    // A long pause is a line of its own (said when something happens next).
    if (lastAt && t - lastAt > 15000) list.push(`${now()}s pause ${Math.round((t - lastAt) / 1000)}s`);
    lastAt = t;
    list.push(`${now()}s ${line}`);
    if (list.length > MAX) list = list.slice(-MAX);
  };

  const onClick = (e: Event) => {
    const t = e.target;
    if (!(t instanceof Element) || t.closest('[data-rssb="guide"]')) return;
    const el = t.closest(NAMED);
    if (!el) return;
    const where = whereOf(el);
    const name = nameOf(el);
    if (!name) return;
    if (el.matches('[role="option"]') && where === "search") {
      push(`search result chosen: ${clip(name, 40)}`);
      lastPress = { how: "search result", at: performance.now() };
      return;
    }
    if (/^copy\b/i.test(name)) {
      push(`copy ${q(name)} in ${where}`);
      return;
    }
    push(`press ${roleOf(el)} ${q(name)} in ${where}`);
    if (el.matches("a[href]")) lastPress = { how: where === "side menu" ? "side menu" : where === "on this page" ? "on this page" : "link", at: performance.now() };
  };

  // The search: the words once the person pauses (never while they type each letter), its results.
  let searchTimer: number | undefined;
  let lastQuery = "";
  const onInput = (e: Event) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) || t.closest('[data-rssb="guide"]')) return;
    if (t.matches(SEARCH_INPUT)) {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        const words = clip(t.value, 60);
        if (!words || words === lastQuery) return;
        lastQuery = words;
        const shown = Array.from(document.querySelectorAll('[role="listbox"][aria-label="Pages"] [role="option"]'))
          .slice(0, 5)
          .map((o) => clip(o.textContent ?? "", 30));
        push(`search ${q(words)} shows${shown.length ? `: ${shown.join(", ")}` : " nothing"}`);
      }, 700);
      return;
    }
    // Any other field: only that something was typed, and where. Never the value.
    if (t.closest("main")) {
      const where = whereOf(t);
      const line = `typed in an example field in ${where}`;
      if (!list[list.length - 1]?.endsWith(line)) push(line);
    }
  };
  const onKey = (e: KeyboardEvent) => {
    const t = e.target;
    if (e.key === "Enter" && t instanceof HTMLInputElement && t.matches(SEARCH_INPUT)) {
      const active = document.querySelector('[role="listbox"][aria-label="Pages"] [aria-selected="true"]');
      if (active) {
        push(`search result chosen: ${clip(active.textContent ?? "", 40)}`);
        lastPress = { how: "search result", at: performance.now() };
      }
    }
  };
  // The search closing without a choice.
  let searchOpen = false;
  const onMutate = () => {
    const open = Boolean(document.querySelector(SEARCH_INPUT));
    if (searchOpen && !open && !(lastPress && lastPress.how === "search result" && performance.now() - lastPress.at < 1500)) push("search closed");
    if (!open) lastQuery = "";
    searchOpen = open;
  };
  const onPop = () => (popAt = performance.now());

  // The section in view, and for how long (said when it changes, if it was there 3 s or more).
  let io: IntersectionObserver | null = null;
  let current: { title: string; since: number } | null = null;
  const watchSections = () => {
    io?.disconnect();
    io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!top) return;
        const title = clip(top.target.textContent ?? "", 40);
        if (current?.title === title) return;
        if (current && performance.now() - current.since >= 3000) push(`in view: section ${q(current.title)} for ${Math.round((performance.now() - current.since) / 1000)}s`);
        current = { title, since: performance.now() };
      },
      { rootMargin: "0px 0px -55% 0px" },
    );
    document.querySelectorAll("main h2[id]").forEach((h) => io?.observe(h));
  };

  return {
    start(path) {
      if (on) return;
      on = true;
      list = [];
      t0 = performance.now();
      lastAt = 0;
      visits.length = 0;
      visits.push({ path, at: t0 });
      document.addEventListener("click", onClick, true);
      document.addEventListener("input", onInput, true);
      document.addEventListener("keydown", onKey, true);
      window.addEventListener("popstate", onPop);
      const mo = new MutationObserver(onMutate);
      mo.observe(document.body, { childList: true, subtree: true });
      watchSections();
      cleanups.push(
        () => document.removeEventListener("click", onClick, true),
        () => document.removeEventListener("input", onInput, true),
        () => document.removeEventListener("keydown", onKey, true),
        () => window.removeEventListener("popstate", onPop),
        () => mo.disconnect(),
        () => io?.disconnect(),
        () => window.clearTimeout(searchTimer),
      );
    },
    stop() {
      on = false;
      cleanups.splice(0).forEach((c) => c());
      // Nothing the person did is kept after the helper goes home.
      list = [];
      current = null;
      lastPress = null;
      visits.length = 0;
    },
    active: () => on,
    lines() {
      if (!on) return [];
      // The section in view right now, if it has been there a while.
      const extra = current && performance.now() - current.since >= 3000 ? [`${now()}s in view: section ${q(current.title)} for ${Math.round((performance.now() - current.since) / 1000)}s`] : [];
      return [...list, ...extra].slice(-MAX);
    },
    note(line) {
      push(line);
    },
    page(from, to) {
      if (!on || from === to) return;
      const t = performance.now();
      const how = t - popAt < 1500 ? "back or forward" : lastPress && t - lastPress.at < 2500 ? lastPress.how : "address or script";
      lastPress = null;
      push(`page ${from} -> ${to} via ${how}`);
      visits.push({ path: to, at: t });
      const [a, b, c] = visits.slice(-3);
      if (a && b && c && a.path === c.path && c.at - a.at < 10000) push(`back and forth: ${a.path} -> ${b.path} -> ${c.path}`);
      current = null;
      // The new page's sections, once it has drawn.
      window.setTimeout(() => on && watchSections(), 400);
    },
  };
}
