/**
 * Understanding a request without AI: what a person typed becomes a (page, section) of the docs by
 * matching its words against the site's map (index-server.ts), with a small map of verbs to
 * sections. Plurals and near misspellings count ("checkboxes", "chekbox"). When the best page is not
 * clearly best, the helper offers the top three instead of guessing; when nothing matches, it says so.
 *
 * Request shapes (each is tested in scripts/tests/guide.test.mjs):
 *   "<component>"                         the page              "checkbox", "date picker"
 *   "<verb> <component>"                  the page's section    "install checkboxes", "checkbox props"
 *   "I need to <verb> <component>"        the same, with filler "I need to install checkboxes"
 *   misspelt or plural or split names     the page              "chekbox", "check boxes", "tabs"
 *   "<verb> this" on a component page     this page's section   "install this", "show examples"
 *   a section's own words                 that section          "set up my AI tools" (Installation)
 *   a word several pages share            three choices          "picker"
 *   nothing the site knows                "couldn't find"        "banana bread"
 */
import type { GuideAnswer, GuideSuggestion } from "@/registry/ui/guide";
import { sectionsOf, type HelperIndex, type HelperPage } from "./types";

/** Words that carry no meaning for finding a page. */
const STOP = new Set(
  "i im i'm id need needs needed to want wanna would like how do does did the a an my me please where is are can could for of on in with it its this that these those some find about page pages component components help what which you your there go take let someone thing things way should get got see look at from and or be will rssb system design".split(" "),
);

/** Verbs and nouns that name a section rather than a page, in the order they are tried. */
const SECTION_WORDS: [RegExp, string[]][] = [
  [/^(install|installation|installing|add|adding|setup|copy|import|download)$/, ["installation", "set-up-a-product", "add-a-component"]],
  [/^(example|show|demo|showcase|looks?|preview|variant)$/, ["examples"]],
  [/^(props?|api|reference|parameters?|attributes?|options)$/, ["api-reference"]],
  [/^(keyboard|accessibility|accessible|a11y|aria|reader|focus)$/, ["accessibility"]],
  [/^(use|usage|using|code|implement|build)$/, ["usage"]],
  [/^(dont|donts|avoid|mistakes?|wrong)$/, ["donts"]],
];

/** "checkboxes" -> "checkbox", "colours" -> "colour", "entries" -> "entry". */
export function singular(w: string) {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 4 && /(ses|xes|zes|ches|shes)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
  return w;
}

const words = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((w) => (STOP.has(w) ? w : singular(w)));

/** Edit distance, stopping early past 2. */
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    let rowMin = prev[0];
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
      rowMin = Math.min(rowMin, prev[j]);
    }
    if (rowMin > 2) return 3;
  }
  return prev[b.length];
}

/** How well one typed word matches one word of a page: 3 the same, 2 near (a start, a typo), 0 not. */
function sim(q: string, w: string) {
  if (q === w) return 3;
  // A start counts when it is most of the word ("check" in "checkbox", not "bread" in "breadcrumb").
  if (q.length >= 4 && w.length >= 4 && ((w.startsWith(q) && q.length >= w.length * 0.6) || (q.startsWith(w) && w.length >= q.length * 0.6))) return 2;
  const d = distance(q, w);
  if (d <= 1 && q.length >= 4) return 2;
  if (d <= 2 && q.length >= 7) return 2;
  return 0;
}

/** A page's words: its title (each word, and the title run together: "check box" also "checkbox") and its keywords. */
function pageWords(p: HelperPage) {
  const title = words(p.t);
  const keys = (p.k ?? []).flatMap((k) => {
    const w = words(k);
    return w.length > 1 ? [...w, w.join("")] : w;
  });
  return { title: [...title, ...(title.length > 1 ? [title.join("")] : [])], titleWords: title, keys };
}

type Scored = { page: HelperPage; score: number; section?: [string, string] };

/** The section a request names on a page: one whose title it shares words with, else the one its verb names. */
function sectionFor(page: HelperPage, terms: string[], verbs: string[][]): { section?: [string, string]; score: number } {
  const all = sectionsOf(page);
  let best: { section?: [string, string]; score: number } = { score: 0 };
  for (const s of all) {
    const tw = words(s[1]).filter((w) => !STOP.has(w));
    let score = 0;
    for (const q of terms) score += Math.max(0, ...tw.map((w) => (sim(q, w) >= 2 ? sim(q, w) : 0)));
    if (score > best.score) best = { section: s, score };
  }
  if (best.section) return best;
  for (const ids of verbs) {
    const hit = ids.map((id) => all.find((s) => s[0] === id)).find(Boolean);
    if (hit) return { section: hit, score: 0 };
  }
  return { score: 0 };
}

export const planKey = (href: string, section?: string) => `go|${href}|${section ?? ""}`;

/** Replies that are not a page: stop, the way back, take me there, where am I, why. */
const STOP_RE = /^(stop|cancel|never ?mind|no thanks?|leave it|quit|exit|that'?s all|i'?m (fine|good|done))\b/;
const AGAIN_RE = /^(yes|yeah|yep|ok(ay)?|sure|show me|go back|take me back|back|again|where\??|i (can'?t|cannot) (find|see) it|no,? the other one|the other one)( please)?$/;
const TAKE_RE = /\btake me there\b|^(just )?go there\b/;
const WHERE_RE = /\b(where am i|what('?s| is) (this|here)( page)?|which page)\b/;
const WHY_RE = /^why\b/;

/** The pages the last request touched, best first: what the brain may choose from (remote.ts). */
export const lastRanked: { pages: HelperPage[] } = { pages: [] };

/** The answer for a typed or said request on the page at pathname, knowing the current goal. */
export function understandRequest(text: string, index: HelperIndex, pathname: string, context: { goal: string | null } = { goal: null }): GuideAnswer {
  lastRanked.pages = [];
  const plain = text.toLowerCase().replace(/[’]/g, "'").replace(/[.!]+$/g, "").trim();
  const here = index.find((p) => p.h === pathname);
  if (STOP_RE.test(plain)) return { stop: true };
  if (context.goal && TAKE_RE.test(plain)) return { take: true };
  if (context.goal && AGAIN_RE.test(plain)) return { again: true };
  if (WHERE_RE.test(plain)) {
    const where = here ? `This is the ${here.t} page.` : "This page is not in the menu.";
    return { say: context.goal ? `${where} We're looking for ${context.goal}.` : where };
  }
  if (WHY_RE.test(plain)) return { say: context.goal ? `You asked for ${context.goal}, and this is the way there.` : "Ask me for a component and I'll show you where it is." };
  const raw = words(text.slice(0, 200));
  const verbs: string[][] = [];
  const terms: string[] = [];
  for (const w of raw) {
    const v = SECTION_WORDS.find(([re]) => re.test(w));
    if (v) verbs.push(v[1]);
    else if (!STOP.has(w) && w.length > 1) terms.push(w);
  }
  // Two typed words that are one name run together ("check boxes" -> "checkbox") count as that
  // name alone; any other pair also counts run together.
  const names = new Set(index.flatMap((p) => pageWords(p).title));
  const query: string[] = [];
  for (let i = 0; i < terms.length; i++) {
    const pair = i + 1 < terms.length ? singular(terms[i] + terms[i + 1]) : "";
    if (pair && names.has(pair)) {
      query.push(pair);
      i++;
    } else {
      query.push(terms[i]);
      if (pair) query.push(pair);
    }
  }

  if (query.length === 0) {
    // Only a verb ("install this", "show examples"): the section of this page.
    if (here && verbs.length) {
      const { section } = sectionFor(here, [], verbs);
      if (section) return { plan: planKey(here.h, section[0]) };
    }
    return { none: true };
  }

  const scored: Scored[] = index.map((page) => {
    const pw = pageWords(page);
    let score = 0;
    const covered = new Set<string>();
    for (const q of query) {
      const t = Math.max(0, ...pw.title.map((w) => sim(q, w)));
      const k = Math.max(0, ...pw.keys.map((w) => sim(q, w)));
      score += Math.max(t * 1.5, k);
      for (const w of pw.titleWords) if (sim(q, w) >= 2) covered.add(w);
      if (pw.titleWords.length > 1 && sim(q, pw.titleWords.join("")) >= 2) pw.titleWords.forEach((w) => covered.add(w));
    }
    // Every word of the title was asked for: the page is named, not just touched.
    if (score > 0 && pw.titleWords.every((w) => covered.has(w))) score += 2;
    const sec = sectionFor(page, query, verbs);
    // A section's words count double on a page the request names, and once on any other (a foundation's "Button sizes" is not the Button page).
    return { page, score: score > 0 ? score + sec.score * 2 : sec.score, section: sec.section };
  });

  lastRanked.pages = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 11).map((s) => s.page);
  const ranked = scored.filter((s) => s.score >= 3).sort((a, b) => b.score - a.score);
  if (!ranked.length) return { none: true };
  const [first, second] = ranked;
  const clear = !second || second.score < first.score * 0.8 || first.score - second.score >= 3;
  if (clear) return { plan: planKey(first.page.h, first.section?.[0]) };
  const choices: GuideSuggestion[] = ranked.slice(0, 3).map((s) => ({ label: s.page.t, plan: planKey(s.page.h, s.section?.[0]) }));
  return { choices };
}
