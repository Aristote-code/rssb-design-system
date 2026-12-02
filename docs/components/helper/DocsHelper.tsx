"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Guide, type GuideAnswer, type GuideContextInfo, type GuideMoment, type GuidePanelSlotProps, type GuideVerdict } from "@/registry/ui/guide";
import { GuidePanel, type GuideSearchResult } from "@/registry/ui/guide-panel";
import { useNav } from "@/components/shell/NavContext";
import { answerRemote, HELPER_URL, judgeRemote, speakRemote, transcribeRemote, understandRemote } from "./brain";
import { flowKey, flowOf, FLOWS, helpFlows, planFor, suggestionsFor } from "./plans";
import { createRecorder } from "./recorder";
import type { HelperIndex } from "./types";
import { planKey, understandRequest } from "./understand";
import { UPDATES } from "./updates";

/**
 * The docs site's helper: the RSSB Guide wired to the site's map (index-server.ts), its plans and
 * flows (plans.ts, functions/helper/flows.json) and its request matching (understand.ts). It wraps
 * the whole site from the root layout so a goal survives page changes. It is drawn on every docs
 * page, and not on the pattern screens (/screens/*, real-page previews), the test fixtures or the
 * Figma frame pages.
 *
 * With NEXT_PUBLIC_HELPER_URL set, the helper's brain (functions/helper-brain.mjs) understands
 * requests and judges what the person does while a goal waits, from the recorder's lines
 * (recorder.ts); without it, or whenever it does not answer in time, the rule-based helper answers.
 */
export function DocsHelper({ index, children }: { index: HelperIndex; children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const enabled = !pathname.startsWith("/screens/") && !pathname.startsWith("/figma") && !/\/fixtures(\/|$)/.test(pathname);
  const push = useCallback((href: string) => router.push(href), [router]);
  const resolvePlan = useCallback((key: string) => planFor(key, { index, pathname, push }), [index, pathname, push]);
  const titleOf = useCallback((href: string) => index.find((p) => p.h === href)?.t ?? href, [index]);

  // The recorder: on only while the helper is with the person (the Guide starts and stops it).
  const recorder = useMemo(() => createRecorder(), []);
  const last = useRef(pathname);
  useEffect(() => {
    recorder.page(last.current, pathname);
    last.current = pathname;
  }, [pathname, recorder]);
  useEffect(() => () => recorder.stop(), [recorder]);
  /** The person's own words for the goal, for the judge. */
  const goalWords = useRef<string | null>(null);

  const understand = useCallback(
    async (text: string, path: string, context: GuideContextInfo): Promise<GuideAnswer> => {
      const local = understandRequest(text, index, path, context);
      // Replies the page understands for sure (stop, show me again, take me there, where am I) stay local.
      if ("stop" in local || "again" in local || "take" in local || "say" in local || !HELPER_URL) {
        if ("plan" in local) goalWords.current = text;
        return local;
      }
      const goal = flowOf(context.plan);
      const r = await understandRemote(text, path, goal ? { ...goal, words: goalWords.current } : null);
      if (!r) return local;
      if (r.intent === "flow") {
        goalWords.current = text;
        return { plan: flowKey(r.flow, r.thing) };
      }
      if (r.intent === "clarify") return { choices: r.choices.map((c) => ({ label: c.title, plan: flowKey("choose-component", c.id) })) };
      if (r.intent === "stop") return { stop: true };
      if (r.intent === "question") {
        const a = await answerRemote(text, path, goal);
        if (!a) return local;
        // An answer that names a page offers to go there: "Show me" starts the goal (G11, part B 1).
        const page = a.target && a.target !== path ? index.find((p) => p.h === a.target) : undefined;
        // "How do I …" that names a need, answered with a component: start the choose-a-component flow
        // rather than only answering (the answer is still said, by the flow's first words).
        if (page?.c && /^\s*how (do|can|could|should|would) (i|we|you)\b/i.test(text)) {
          goalWords.current = text;
          return { plan: flowKey("choose-component", page.h) };
        }
        const offer = page ? { label: "Show me", hint: page.t, plan: page.c ? flowKey("choose-component", page.h) : planKey(page.h) } : undefined;
        return offer ? { say: a.say, offer } : { say: a.say };
      }
      return { say: r.say };
    },
    [index],
  );

  // What the judge may point at: the goal's pages in the menu, the search, and this page's sections and copy controls.
  const targetsFor = useCallback(
    (moment: GuideMoment) => {
      const goal = flowOf(moment.plan.key);
      const flow = goal && FLOWS.find((f) => f.id === goal.flow);
      const out: { id: string; name: string }[] = [];
      const pages = new Set<string>();
      for (const w of flow?.waypoints ?? []) {
        const href = w.page === "{thing}" ? goal?.thing : w.page;
        if (href) pages.add(href);
      }
      for (const href of pages) out.push({ id: `menu:${href}`, name: `${titleOf(href)} (side menu)` });
      out.push({ id: "search", name: "Search (top bar)" });
      for (const h of Array.from(document.querySelectorAll("main h2[id]")).slice(0, 12)) out.push({ id: `section:${h.id}`, name: `${(h.textContent ?? "").trim().slice(0, 40)} (heading on this page)` });
      return out.slice(0, 24);
    },
    [titleOf],
  );

  const judge = useCallback(
    async (moment: GuideMoment): Promise<GuideVerdict | null> => {
      const goal = flowOf(moment.plan.key);
      if (!goal) return null;
      // The page change itself is written by an effect that runs after the Guide's: let it land first.
      await new Promise((r) => window.setTimeout(r, 30));
      const targets = targetsFor(moment);
      const r = await judgeRemote({ page: moment.pathname, goal: { ...goal, words: goalWords.current }, done: moment.done, lines: recorder.lines(), targets, quiet: moment.quiet === true });
      if (!r) return null;
      // Belt and braces: an id this page did not offer means the answer is not used at all.
      if (r.target && !targets.some((t) => t.id === r.target)) return null;
      if (r.action === "finish" || r.verdict === "done") {
        // Done only when nothing required is left beyond the step it is on (the judge cannot skip a flow's end).
        const left = moment.plan.steps.filter((s) => s.waypoint && !s.optional && s !== moment.step && !moment.done.includes(s.waypoint));
        if (!left.length) return { speak: false, finish: true };
      }
      if (r.speak && r.say) return { speak: true, say: r.say };
      if (r.waypoint) return { speak: false, advance: r.waypoint };
      return { speak: false };
    },
    [recorder, targetsFor],
  );

  const describePage = useCallback((path: string) => index.find((p) => p.h === path)?.t ?? null, [index]);
  const suggestions = useMemo(() => suggestionsFor(pathname, index), [pathname, index]);

  // The panel's Search for help: the site search's own data and matching (the nav: a title, its
  // keywords or its group), in the nav's order. Empty: the three most useful for this page (a
  // component's related components, else the three most used pages). A result starts a goal.
  const nav = useNav();
  const search = useCallback(
    (query: string): GuideSearchResult[] => {
      const q = query.toLowerCase();
      const result = (href: string, hint?: string) => ({ title: titleOf(href), hint, plan: planKey(href) });
      if (!q) {
        const page = index.find((p) => p.h === pathname);
        const related = (page?.r ?? []).map((h) => result(h, "Related to this page"));
        const common = ["/installation", "/components/prompt-to-layout", "/foundations/colour"].filter((h) => h !== pathname).map((h) => result(h, "Most used"));
        return [...related, ...common].slice(0, 3);
      }
      return nav.flatMap((g) => g.items.filter((i) => !i.draft && (i.title.toLowerCase().includes(q) || i.keywords?.some((k) => k.includes(q)) || g.title.toLowerCase().includes(q))).map((i) => ({ title: i.title, hint: g.title, plan: planKey(i.href) })));
    },
    [nav, index, pathname, titleOf],
  );
  const flows = useMemo(() => helpFlows(pathname, index), [pathname, index]);
  const panel = useCallback((slot: GuidePanelSlotProps) => <GuidePanel {...slot} flows={flows} updates={UPDATES} search={search} noticesHref="/components/guide#what-it-notices" />, [flows, search]);
  return (
    <Guide
      pathname={pathname}
      resolvePlan={resolvePlan}
      understand={understand}
      describePage={describePage}
      suggestions={suggestions}
      enabled={enabled}
      judge={HELPER_URL ? judge : undefined}
      speakText={HELPER_URL ? speakRemote : undefined}
      transcribe={HELPER_URL ? transcribeRemote : undefined}
      watch={recorder}
      panel={panel}
    >
      {children}
    </Guide>
  );
}
