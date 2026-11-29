// Prompt to layout: steps 1 and 2 of the resolution procedure in specs/prompt-to-layout.md. A
// request is matched to the closest intent of the catalogue by what the person does (find, decide,
// enter, pay, book), not by its nouns alone; the intent names the layout, the pattern and the
// components. A weak match still answers with the closest intent, and says to leave an RSSB-GAP marker.
import { loadRules } from "./rules.mjs";

// What a person does, in the words people use for it. A request's verbs pull towards the patterns
// listed for them (from the "Choose a pattern" table of patterns-overview.md).
const ACTIONS = [
  [/\b(queue|list|lists|listing|table|admin|manage|browse|search|find all|overview of all|backlog|inbox|waiting|pending|assign)\b/, ["list-page", "master-detail"]],
  [/\b(one by one|without leaving|side by side|split view|next case)\b/, ["master-detail"]],
  [/\b(approve|approval|approving|review|reviewing|decide|decision|verify|validate|check(er)?|sign off|reject|maker)\b/, ["review-and-decide"]],
  [/\b(duplicate|duplicates|compare|conflict|reconcile|match|same)\b/, ["reconciliation"]],
  [/\b(apply|application form|register|registration|request|claim form|report an?|submit a|enrol|enroll|onboard|wizard|steps?)\b/, ["form-wizard", "task-list-hub"]],
  [/\b(long form|assessment|investigation|questionnaire|survey|inspection form|sections)\b/, ["long-form"]],
  [/\b(pay|payment|top up|top-up|deposit|contribute|penalty|mobile money|momo)\b/, ["payment-flow"]],
  [/\b(book|booking|schedule|appointment|slot|visit)\b/, ["appointment-booking"]],
  [/\b(declare|declaration|payroll|csv|upload (a |the )?file|bulk)\b/, ["monthly-declaration"]],
  [/\b(dashboard|home|overview|summary|at a glance|landing|kpi|stats|metrics|figures)\b/, ["dashboard"]],
  [/\b(settings|preferences|notifications?|turns? (on|off)|switch(es)? on|consent|consents|accounts?)\b/, ["settings"]],
  [/\b(statement|report|reports|analytics|export|history|monthly figures|chart)\b/, ["statements"]],
  [/\b(details?|record|profile|file|status of|track|timeline|calculation)\b/, ["record-detail"]],
  [/\b(caller|call[- ]centre|call center|support|help desk|note|notes|log a call|phone call)\b/, ["support-record"]],
  [/\b(lookup|look up|check (a|the) (patient|member|number)|eligib|cover|verify (an? )?id)\b/, ["lookup"]],
  [/\b(sign in|log in|login|password|otp|verify (a |the )?code|forgot)\b/, ["auth-layout"]],
  [/\b(404|not found|error page|not allowed|forbidden|system down|offline|maintenance)\b/, ["error-page"]],
  [/\b(print|certificate|pdf|printable)\b/, ["print-document"]],
  [/\b(confirmation|receipt|thank you|success page|after (submitting|paying|sending))\b/, ["confirmation"]],
  [/\b(empty|nothing yet|first time|first run|no data|welcome)\b/, ["first-run"]],
  [/\b(one thing|single|change my|update my (phone|number)|life certificate|selfie|photo)\b/, ["single-task"]],
  [/\b(task list|checklist|in any order|to-?do)\b/, ["task-list-hub"]],
];
const STOP = new Set("a an the of for to and or in on my our your their with by from at as is be it this that these those me we you i new nice page screen screens view ui build make create show want need some something let lets please can could would should".split(" "));
const stem = (w) => w.replace(/(ings|ing|ers|er|ies|es|s|ed)$/, (m) => (m === "ies" ? "y" : "")).replace(/e$/, "");
const words = (s) => s.toLowerCase().replace(/[^a-z0-9 -]+/g, " ").split(/[\s-]+/).filter((w) => w && !STOP.has(w)).map(stem);

function patternVotes(prompt) {
  const p = prompt.toLowerCase();
  const votes = new Map();
  for (const [re, pats] of ACTIONS) if (re.test(p)) pats.forEach((x, i) => votes.set(x, (votes.get(x) ?? 0) + (i === 0 ? 1 : 0.6)));
  return votes;
}

/**
 * Resolve a prompt. Returns { prompt, match: { intent, layout, pattern, components, score },
 * confidence (0..1), gap (true when weak), alternatives, rewrite (a vague-prompt rewrite when one
 * fits), steps, pattern: { name, donts } }.
 */
export function findLayout(prompt) {
  const R = loadRules();
  const q = words(prompt);
  const qs = new Set(q);
  const votes = patternVotes(prompt);
  const df = new Map();
  const docs = R.intents.map((it) => {
    const pat = R.patterns.find((p) => p.id === it.pattern);
    const bag = [...words(it.prompt), ...words(it.patternName), ...words(pat?.want ?? "")];
    new Set(bag).forEach((w) => df.set(w, (df.get(w) ?? 0) + 1));
    return { it, bag: new Set(bag), own: new Set(words(it.prompt)) };
  });
  const N = docs.length;
  const idf = (w) => Math.log(1 + N / (df.get(w) ?? 0.5));
  const scored = docs.map(({ it, bag, own }) => {
    let s = 0;
    for (const w of qs) {
      if (own.has(w)) s += 1.6 * idf(w);
      else if (bag.has(w)) s += 0.8 * idf(w);
    }
    s += (votes.get(it.pattern) ?? 0) * 2.2;
    return { it, s };
  });
  scored.sort((a, b) => b.s - a.s);
  // A vague prompt the guide rewrites ("an admin page to manage claims"): its layout and pattern win.
  const rewrite0 = R.rewrites
    .map((r) => ({ r, s: [...qs].filter((w) => words(r.prompt).includes(w)).length / Math.max(words(r.prompt).length, 1) }))
    .filter((x) => x.s >= 0.6)
    .sort((a, b) => b.s - a.s)[0]?.r ?? null;
  const rwPattern = rewrite0 ? R.patterns.find((p) => rewrite0.build.startsWith(`${p.name} pattern`))?.id : null;
  if (rwPattern) {
    const i = scored.findIndex((x) => x.it.pattern === rwPattern && x.it.layout === rewrite0.layout);
    if (i > 0) scored.unshift(...scored.splice(i, 1));
  }
  const best = scored[0];
  const maxPossible = [...qs].reduce((a, w) => a + 1.6 * idf(w), 0) + 2.2;
  const confidence = Math.max(0, Math.min(1, best.s / Math.max(maxPossible, 1)));
  const rewrite = rewrite0;
  const pat = R.patterns.find((p) => p.id === best.it.pattern) ?? null;
  // weak: little of the request matched and none of its verbs points at the intent's pattern
  const gap = !rwPattern && (confidence < 0.25 && !votes.has(best.it.pattern)) || best.s < 2.5;
  const layoutInfo = R.layouts.find((l) => l.code === best.it.layout) ?? null;
  return {
    prompt,
    match: { intent: best.it.prompt, layout: `${best.it.layout} ${best.it.layoutName}`, pattern: best.it.pattern, patternName: best.it.patternName, components: best.it.components, score: Number(best.s.toFixed(2)) },
    confidence: Number(confidence.toFixed(2)),
    gap,
    gapRule: gap ? "No intent fits well: take this closest intent anyway, and put an RSSB-GAP marker where the screen needs more ({/* RSSB-GAP: <what is missing> */}). Never a new layout." : null,
    alternatives: scored.slice(1, 4).filter((x) => x.s > 0).map((x) => ({ intent: x.it.prompt, layout: x.it.layout, pattern: x.it.pattern, score: Number(x.s.toFixed(2)) })),
    rewrite,
    layoutParts: layoutInfo?.parts ?? [],
    pattern: pat ? { id: pat.id, name: pat.name, source: pat.source, donts: pat.rules.map((id) => ({ id, kind: R.byId.get(id)?.kind, text: R.byId.get(id)?.text })) } : null,
    steps: R.steps,
  };
}
