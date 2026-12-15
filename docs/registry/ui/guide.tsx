"use client";

/**
 * RSSB Guide: a helper that shows a person where to click. Asked "I need to install checkboxes", it
 * flies to the right menu item, rings it, says one short sentence in a small cloud, waits for the
 * person's own click, then shows them the part of the next page they need. It never acts for the
 * person unless they press "Take me there", and never on payments, deletions or submissions.
 *
 *   <Guide pathname={pathname} resolvePlan={planFor} understand={understand} suggestions={pills}>
 *     {app}
 *   </Guide>
 *
 * The engine: a PLAN is a list of STEPS. A step names one target (a stable selector: data-rssb,
 * data-part, an id, an href; data-guide="…" only where nothing stable exists), one sentence (about
 * 12 words at most), what it waits for (click: the person's own click on the target; route: the
 * page changing to step.path; visible: the target in view; manual: a "Next" in the cloud) and,
 * when it helps, a "Take me there" action and where the orb should sit. A step is done when the
 * real thing happened, never on a timer. Plans are found by key (resolvePlan), so the active plan
 * and step live in sessionStorage and a reload resumes or cleanly ends. Escape, Stop, starting
 * another plan or leaving for a page the plan does not cover stop it; focus goes back to the orb.
 *
 * The parts: GuideOrb (the indigo orb with two eyes: its states are data-state, and renderOrb
 * replaces the drawing, for a Rive file later), the cloud (the Popover surface: raised fill,
 * border-default edge, shadow-float, radius-lg, an arrow toward the orb; one caption sentence, the
 * step count, Stop and "Take me there"), the spotlight (a ring in the focus colour around the
 * target with a soft pulse; it never blocks the pointer and never dims the page) and the ask box
 * (three small suggestions and one short field over the resting orb; press, keyboard focus and
 * hover open it). One polite live region says each sentence once.
 *
 * Placement: the orb rests BESIDE the target (end side first, then start, above, below), 8 to 12
 * away, never over it, never off screen; the cloud sits on the orb's side away from the target and
 * never over the target or the orb. Travel is a gentle arc of three duration-fast steps on
 * ease-standard; under reduced motion the orb fades out and in at the new place, and nothing
 * pulses, breathes or nudges. When a modal <dialog> is open (a menu drawer) the helper is drawn
 * inside it, so it stays above and usable.
 *
 * Needs: React 19, react-dom (portal), RSSB Button and Input (beside guide.tsx, with icon.tsx,
 * icon-data.ts and field.tsx), the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs),
 * Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { BorderBeam } from "border-beam";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { useGlide } from "./tooltip";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token
 * of the same name. default: the bubble and the ask box on their own dark surface (bg-guide, white
 * words, a border-guide edge), so the helper speaking never reads as part of the page; pill: its
 * reply pills and field, one shade lighter; muted: its quiet glyphs and placeholder. raised: the
 * same bubble on the light raised surface (surface="raised"), with raisedPill and raisedMuted. orb:
 * the solid indigo body (bg-primary) with its eyes in text-on-primary. beam: the 1 pixel edge
 * round the target (the travelling light is border-guide-light). loops: the speech loops round the
 * orb.
 */
const colours: Record<"default" | "pill" | "muted" | "raised" | "raisedPill" | "raisedMuted" | "orb" | "beam" | "loops", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-guide",
    fg: "text-on-guide",
    border: "border-transparent",
  },
  pill: {
    bg: "bg-guide-pill",
    fg: "text-on-guide",
    border: "border-transparent",
  },
  muted: {
    bg: "bg-guide",
    fg: "text-on-guide-muted",
    border: "border-transparent",
  },
  raised: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  raisedPill: {
    bg: "bg-subtle",
    fg: "text-primary",
    border: "border-transparent",
  },
  raisedMuted: {
    bg: "bg-raised",
    fg: "text-secondary",
    border: "border-transparent",
  },
  orb: {
    bg: "bg-primary",
    fg: "text-on-primary",
    border: "border-transparent",
  },
  beam: {
    bg: "bg-transparent",
    fg: "text-primary",
    border: "border-guide-beam",
  },
  loops: {
    bg: "bg-transparent",
    fg: "text-link",
    border: "border-transparent",
  },
};

/** The bubble's surface: the dark helper chip, or the light raised surface. */
export type GuideSurface = "inverse" | "raised";

/* The cloud's arrow offset, written by the overlay as it places the cloud. Listed so lint:usage knows
   it is defined: it is not an RSSB token. */
const GUIDE_VARS: Record<string, string> = {
  "--guide-arrow": "where along the cloud's edge the arrow points at the orb",
};
void GUIDE_VARS;

/* ---- Types --------------------------------------------------------------------------------------- */

/** What a step waits for before the guide moves on ("manual" is kept for products that need it; the cloud has no Next). */
export type GuideWait = "click" | "route" | "visible" | "manual";
/** Where the orb sits beside the target; it tries this side first, then the others in order. */
export type GuidePlace = "end" | "start" | "above" | "below";
/** The orb's states, written as data-state on the orb (a Rive file reads the same names). */
export type GuideOrbState = "resting" | "listening" | "thinking" | "travelling" | "pointing" | "pleased" | "unsure" | "speaking";

export type GuideStep = {
  /** A short id for the step, unique in its plan ("menu-item"). */
  id: string;
  /** The one thing the step points at: a CSS selector, or a function that finds it. */
  target: string | (() => Element | null);
  /** One sentence, about 12 words at most, in the person's words ("Click Checkbox."). */
  say: string;
  /** What finishes the step: the person's click on the target, the page changing to path, the target in view, or "Next". */
  waitFor: GuideWait;
  /** The page this step happens on. The guide waits for it (after a click that navigates) before it looks for the target. */
  path?: string;
  /** Opens what hides the target (a collapsed menu group). Never acts on anything else. */
  reveal?: () => void | Promise<void>;
  /** An explicit shortcut in the cloud. Pressing it does the step for the person. Never for payments, deletions or submissions. */
  takeMeThere?: { label?: string; run: () => void };
  /** Where the orb sits when the default (end, start, above, below) is wrong. */
  place?: GuidePlace;
  /** Rest beside this element for a moment first (the page title after arriving on a page). */
  pauseAt?: string;
  /** Point at the text inside the target rather than its whole box (a heading as wide as the page). */
  tight?: boolean;
  /** Said when the target cannot be found. */
  missing?: string;
  /** Other ways to the same place (a selector: the search field, a direct link). Pressing one is on the way, not wandering. */
  also?: string;
  /** The waypoint this step is, by id (what the judge calls it). */
  waypoint?: string;
  /** Skipped, not "can't find", when the target is not on the page (a page without that control). */
  optional?: boolean;
};

export type GuidePlan = {
  /** The key resolvePlan rebuilds this plan from (stored for a reload). */
  key: string;
  /** The key that rebuilds the goal from wherever the person is now (after they wandered to another page). */
  goal?: string;
  /** What the person wants, by name, for the guide's sentences ("Checkbox"). */
  name?: string;
  steps: GuideStep[];
  /** The pages the plan covers; leaving for any other page stops it. Leave out: every page. */
  covers?: (pathname: string) => boolean;
  /** Said when the whole goal is done (then "Anything else?" is part of it). Leave out: words.done. */
  done?: string;
};

/**
 * A moment worth judging, while a goal waits on a step: a press on something that is not the target
 * (a wrong item, a copy of something else), a page that is not the next one, or the pointer settled
 * far from the target for a while. The judge (a function the app passes) answers with a verdict or
 * null; with null the guide uses its own written reply at once.
 */
export type GuideMoment = { kind: "press" | "page" | "settled"; plan: GuidePlan; step: GuideStep; done: string[]; pathname: string; name?: string; quiet?: boolean };
/** What the judge decided: say something and come to the person, a waypoint done (advance), the goal done (finish), or nothing (on the way: stay quiet). */
export type GuideVerdict = { speak: boolean; say?: string; advance?: string; finish?: boolean };
/** The guide's recorder hooks: started when a goal starts, stopped (and emptied) when the helper goes home. */
export type GuideWatch = { start: (pathname: string) => void; stop: () => void; note: (line: string) => void };

/** A suggestion: a label, a few words (the panel's rows show them) and the key of the plan it starts. */
export type GuideSuggestion = { label: string; plan: string; hint?: string };

/**
 * What understand returns: a new goal (plan), a short list to choose from, something to say (an
 * answer about where the person is), stop (drop the goal), again (show me the way back), take (take
 * me there: the one time it navigates for the person), or nothing understood.
 */
export type GuideAnswer = { plan: string } | { choices: GuideSuggestion[] } | { say: string; replies?: string[]; offer?: GuideSuggestion } | { stop: true; say?: string } | { again: true } | { take: true } | { none: true };

/**
 * What the guide knows when the person types or says something: the goal by name (or null), the
 * last thing they pressed while it waited (by its visible name and kind, never a value they typed),
 * and the last two exchanges.
 */
export type GuideContextInfo = { goal: string | null; plan?: string | null; event?: { kind: string; name: string } | null; history?: { person: string; helper: string }[] };

export type GuideWords = {
  helper: string;
  ask: string;
  go: string;
  stop: string;
  reply: string;
  send: string;
  none: string;
  notSure: string;
  choose: string;
  missing: string;
  hide: string;
  suggestions: string;
  onTheWay: string;
  done: string;
  anythingElse: string;
  astray: string;
  astrayHover: string;
  nearAbove: string;
  nearBelow: string;
  wrongPage: string;
  offscreen: string;
  idle: string;
  showMe: string;
  stayHere: string;
  stay: string;
  mute: string;
  unmute: string;
  talk: string;
  stopTalk: string;
  listening: string;
  /** The orb's name while it is out helping (pressing it opens the reply field). */
  talkTo: string;
  /** Said once when the person comes back on track after "I'll stay". */
  welcomeBack: string;
  /** Tiny remarks as things happen, two to five words, never the same twice in a row. */
  remarks: GuideRemarks;
};

/** The helper's small talk: found (the pointer reached the target), right (the right press), loading (a page loads), arrived, lower and higher (scrolling the right way), hesitate, back (after straying). */
export type GuideRemarks = Record<"found" | "right" | "loading" | "arrived" | "lower" | "higher" | "hesitate" | "back", string[]>;

/** The guide's words. {thing} is what the person pressed, {goal} what they asked for, {page} the page they are on. */
export const defaultGuideWords: GuideWords = {
  helper: "Helper",
  ask: "What do you need?",
  go: "Show me",
  stop: "Stop helping",
  reply: "Type or say something",
  send: "Send",
  none: "I couldn't find that. Try the name of a component.",
  notSure: "I'm not sure what you mean. Try the name of a component.",
  choose: "Which one did you mean?",
  missing: "I can't find that on this page.",
  hide: "Hide the helper",
  suggestions: "Suggestions",
  onTheWay: "Yes, that's it.",
  done: "That's it. Anything else?",
  anythingElse: "Anything else?",
  astray: "That's {thing}, not {goal}. Want me to take you back?",
  astrayHover: "That's {thing}. Still looking for {goal}?",
  nearAbove: "So close: {goal} is just above.",
  nearBelow: "So close: {goal} is just below.",
  wrongPage: "This is the {page} page, not {goal}. Want me to take you back?",
  offscreen: "{goal} is out of view now. Want me to show you?",
  idle: "Still want {goal}?",
  showMe: "Show me",
  stayHere: "I'll stay",
  stay: "No problem. I'm here if you need me.",
  mute: "Mute the helper",
  unmute: "Let the helper talk",
  talk: "Talk",
  stopTalk: "Done",
  listening: "Listening…",
  talkTo: "Reply to the helper",
  welcomeBack: "Welcome back.",
  remarks: {
    found: ["Yes, that one.", "That's the one.", "Right there."],
    right: ["Nice.", "Yes, that's it.", "Lovely.", "Good."],
    loading: ["One sec.", "Opening it…", "Nearly there."],
    arrived: ["Here we are.", "We're here.", "This is it."],
    lower: ["Keep going, a little lower.", "A bit further down."],
    higher: ["A little higher.", "Back up a bit."],
    hesitate: ["Just there.", "Go on, that one."],
    back: ["Welcome back.", "There you are."],
  },
};

export type GuideOrbRenderProps = { state: GuideOrbState; size: number };

/** What the helper said back in its panel: a sentence, choices to pick from, quick replies, or an offer to show the page it named. */
export type GuidePanelNote = { text: string; choices?: GuideSuggestion[]; replies?: string[]; offer?: GuideSuggestion };
/** One line of this session's exchange (the panel's Messages): what the person asked, what the helper said, and its "Show me" when it offered one. Kept in memory only. */
export type GuideMessage = { id: number; from: "person" | "helper"; text: string; offer?: GuideSuggestion };
/** The microphone control, when listening is available. */
export type GuideListen = { recording: boolean; busy: boolean; toggle: () => void; talk: string; stop: string; listening: string };

/**
 * What the Guide hands its panel slot (GuidePanel in guide-panel.tsx, or a product's own): whether it
 * is open, the elements the engine measures to fly its one orb (the launcher's seat, the header's
 * orb place) and folds (the panel), the words, this session's exchange, the current goal and the
 * handlers. The engine flies the orb; the panel draws everything else.
 */
export type GuidePanelSlotProps = {
  open: boolean;
  /** Folding back into the launcher (inert while it folds). */
  closing: boolean;
  /** A still sample in the page flow (docs): nothing is fixed, the orb is drawn in the header. */
  inline?: boolean;
  surface: GuideSurface;
  words: { helper: string };
  refs: {
    panel: React.Ref<HTMLElement> | null;
    launcher: React.Ref<HTMLButtonElement> | null;
    seat: React.Ref<HTMLSpanElement> | null;
    orbSlot: React.Ref<HTMLSpanElement> | null;
  };
  onToggle: () => void;
  onClose: () => void;
  /** A press that may start sound (the browser needs one before audio). */
  onPress?: () => void;
  /** The orb is out helping: the launcher's seat shows as an empty ring. */
  orbAway: boolean;
  /** Show this tab (Messages when the panel opens mid-goal). */
  tabRequest: { tab: "home" | "messages" | "help" | "updates"; n: number } | null;
  /** Three suggestions for this page. */
  suggestions: GuideSuggestion[];
  /** Starts a goal by its plan key (a suggestion, a flow, a search result, an update): the orb leaps out to it. */
  onStart: (plan: string) => void;
  /** Runs what the person typed or said. */
  onAsk: (text: string) => void;
  canType: boolean;
  note: GuidePanelNote | null;
  clearNote: () => void;
  /** Shows a sentence of the panel's own (a flow that needs a thing first: "Which component?"). */
  setNote: (text: string) => void;
  messages: GuideMessage[];
  goal: { name: string; paused: boolean } | null;
  onKeepGoing: () => void;
  onStopGoal: () => void;
  onHide: () => void;
  listen?: GuideListen;
  heard?: { text: string; n: number } | null;
};

export type GuideProps = {
  /** The app (the provider wraps it). */
  children?: React.ReactNode;
  /** The current path, from the router: a plan follows it across client-side page changes. */
  pathname: string;
  /** Builds a plan from its key: the plan a suggestion, an answer or a stored step names. Return null for an unknown key. */
  resolvePlan: (key: string) => GuidePlan | null;
  /** Turns what the person typed or said into an answer, knowing the current goal. Leave out to show suggestions only. */
  understand?: (text: string, pathname: string, context: GuideContextInfo) => GuideAnswer | Promise<GuideAnswer>;
  /** The name of the page at a path ("Radio"), so the guide can say where the person is. */
  describePage?: (pathname: string) => string | null;
  /** The page title, where the orb waits on arrival and comes to on a wrong page. */
  titleSelector?: string;
  /** The three most useful things on this page, as small buttons over the resting orb. */
  suggestions?: GuideSuggestion[];
  /** false: nothing is drawn (pages the helper does not cover). The provider still wraps the app. */
  enabled?: boolean;
  /** Replaces the orb's drawing (a Rive file later). Gets the state and the size; the button around it stays. */
  renderOrb?: (props: GuideOrbRenderProps) => React.ReactNode;
  /** Every word the guide shows, from the translation files. */
  words?: Partial<GuideWords>;
  /** sessionStorage key of the active plan and step. */
  storageKey?: string;
  /** The bubble's surface: the dark helper chip (default) or the light raised surface. */
  surface?: GuideSurface;
  /** Speech for one sentence (a short audio file), or null. With it the helper talks: on after the person's first press, with a mute control in the bubble that is remembered. */
  speakText?: (text: string, signal: AbortSignal) => Promise<Blob | null | "refused">;
  /** Words from a short recording, or null. With it (and a microphone the browser allows) the fields get a Talk control; the heard words are put in the field to check, never run unseen. */
  transcribe?: (audio: Blob) => Promise<string | null>;
  /** Judges a moment while a goal waits (see GuideMoment); null: the guide's own reply. Leave out: rule-based only. */
  judge?: (moment: GuideMoment) => Promise<GuideVerdict | null>;
  /** The recorder: started with a goal, told what the helper and the person said, stopped when the helper goes home. */
  watch?: GuideWatch;
  /**
   * The helper's home (GuidePanel from guide-panel.tsx): a launcher at the bottom end corner that
   * opens a panel the orb leaps out of. Leave out: the orb rests in the corner with its small ask box.
   */
  panel?: (slot: GuidePanelSlotProps) => React.ReactNode;
};

type GuideContextValue = {
  /** Starts the plan with this key (stops any other). */
  start: (key: string) => void;
  /** Stops the active plan; focus goes back to the orb. */
  stop: () => void;
  /** Runs a request as if it was typed in the ask box. */
  ask: (text: string) => void;
  /** The key of the active plan, or null. */
  active: string | null;
  /** Opens the helper's panel (when the Guide has one); the orb rises into it. */
  open: () => void;
  /** The orb is hidden for this visit. */
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
};

const GuideContext = React.createContext<GuideContextValue | null>(null);

/** The guide's controls, for a page that starts a plan itself ("Show me"). Null outside a Guide. */
export function useGuide() {
  return React.useContext(GuideContext);
}

/* ---- Geometry ------------------------------------------------------------------------------------ */

type Box = { x: number; y: number; w: number; h: number };
type Side = "end" | "start" | "above" | "below";

/* The orb's button: 44 (its touch target), drawing 40. The gaps: 10 between the orb and the target
   (8 to 12 asked), 8 between the orb and the cloud (the arrow sits in it), 8 kept clear of the
   window's edge. */
const ORB = 44;
const GAP = 10;
const CLOUD_GAP = 12;
const EDGE = 8;

function readSpace(name: string, fallback: number) {
  if (typeof document === "undefined") return fallback;
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--rssb-${name}`));
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

const overlaps = (a: Box, b: Box, pad = 0) => a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
const inside = (a: Box, vw: number, vh: number) => a.x >= EDGE && a.y >= EDGE && a.x + a.w <= vw - EDGE && a.y + a.h <= vh - EDGE;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function orbAt(t: Box, side: Side, rtl: boolean, vh: number, vw: number): Box {
  const physical = rtl ? (side === "end" ? "start" : side === "start" ? "end" : side) : side;
  const cy = clamp(t.y + t.h / 2 - ORB / 2, EDGE, vh - EDGE - ORB);
  const cx = clamp(t.x + Math.min(t.w, ORB * 2) / 2 - ORB / 2, EDGE, vw - EDGE - ORB);
  if (physical === "end") return { x: t.x + t.w + GAP, y: cy, w: ORB, h: ORB };
  if (physical === "start") return { x: t.x - GAP - ORB, y: cy, w: ORB, h: ORB };
  if (physical === "above") return { x: cx, y: t.y - GAP - ORB, w: ORB, h: ORB };
  return { x: cx, y: t.y + t.h + GAP, w: ORB, h: ORB };
}

/** Physical side of the cloud from the orb: right, left, top, bottom. */
type CloudSide = "right" | "left" | "top" | "bottom";

/** Where a side cloud lines up with the orb: centred on it, or with its foot (lift) or its top (drop) level with the orb's. */
type CloudAlign = "centre" | "lift" | "drop";
function cloudAt(o: Box, side: CloudSide, cw: number, ch: number, vw: number, vh: number, align: CloudAlign = "centre"): Box {
  const sideY = align === "lift" ? o.y + o.h - ch : align === "drop" ? o.y : o.y + o.h / 2 - ch / 2;
  if (side === "right") return { x: o.x + o.w + CLOUD_GAP, y: clamp(sideY, EDGE, vh - EDGE - ch), w: cw, h: ch };
  if (side === "left") return { x: o.x - CLOUD_GAP - cw, y: clamp(sideY, EDGE, vh - EDGE - ch), w: cw, h: ch };
  const x = clamp(o.x + o.w / 2 - cw / 2, EDGE, vw - EDGE - cw);
  if (side === "top") return { x, y: o.y - CLOUD_GAP - ch, w: cw, h: ch };
  return { x, y: o.y + o.h + CLOUD_GAP, w: cw, h: ch };
}

export type GuideLayout = { orb: Box; cloud: Box | null; cloudSide: CloudSide; side: Side };

/**
 * Where the orb and its cloud go for a target: the orb beside the target (the preferred side, then
 * end, start, above, below), the cloud on the orb's side away from the target, then the other sides.
 * Neither may cover the target or the other, or leave the window. When nothing fits (a target
 * larger than the window), the orb takes the window's edge nearest the target.
 */
export function placeGuide(target: Box, cloud: { w: number; h: number } | null, vw: number, vh: number, opts: { prefer?: Side; rtl?: boolean; keep?: Side; avoid?: Box[] } = {}): GuideLayout {
  const rtl = Boolean(opts.rtl);
  const order: Side[] = [...new Set([opts.keep, opts.prefer, "end", "start", "above", "below"].filter(Boolean) as Side[])];
  const away = (side: Side): CloudSide[] => {
    const right: CloudSide = "right";
    const left: CloudSide = "left";
    const endSide = rtl ? left : right;
    const startSide = rtl ? right : left;
    if (side === "end") return [endSide, "top", "bottom"];
    if (side === "start") return [startSide, "top", "bottom"];
    if (side === "above") return ["top", endSide, startSide];
    return ["bottom", endSide, startSide];
  };
  // What the person needs beside the target (its controls, the heading, the first paragraph) is never
  // covered when another place fits: the first place that covers none of it wins, else the one that
  // covers least (in the order above).
  const avoid = opts.avoid ?? [];
  const covers = (b: Box) => avoid.reduce((n, a) => n + (overlaps(b, a) ? 1 : 0), 0);
  let best: (GuideLayout & { cost: number }) | null = null;
  for (const side of order) {
    const orb = orbAt(target, side, rtl, vh, vw);
    if (!inside(orb, vw, vh) || overlaps(orb, target, 2)) continue;
    if (!cloud) {
      const cost = covers(orb);
      if (!cost) return { orb, cloud: null, cloudSide: "top", side };
      if (!best || cost < best.cost) best = { orb, cloud: null, cloudSide: "top", side, cost };
      continue;
    }
    for (const cs of away(side)) {
      // With things to keep clear, a side cloud may also rise or drop to the orb's edge (into the empty margin above or below the line).
      for (const align of (avoid.length && (cs === "left" || cs === "right") ? ["centre", "lift", "drop"] : ["centre"]) as CloudAlign[]) {
        const c = cloudAt(orb, cs, cloud.w, cloud.h, vw, vh, align);
        if (inside(c, vw, vh) && !overlaps(c, target, 2) && !overlaps(c, orb)) {
          const cost = covers(orb) + covers(c);
          if (!cost) return { orb, cloud: c, cloudSide: cs, side };
          if (!best || cost < best.cost) best = { orb, cloud: c, cloudSide: cs, side, cost };
        }
      }
    }
  }
  if (best) {
    const { cost: _cost, ...l } = best;
    void _cost;
    return l;
  }
  // Nothing fits: the target fills the window or is off it. Keep the orb on screen, at the edge
  // nearest the target, and the cloud beside it.
  const orb = { x: clamp(target.x + target.w + GAP, EDGE, vw - EDGE - ORB), y: clamp(target.y + target.h / 2 - ORB / 2, EDGE, vh - EDGE - ORB), w: ORB, h: ORB };
  if (!cloud) return { orb, cloud: null, cloudSide: "top", side: "end" };
  const sides: CloudSide[] = ["top", "bottom", "left", "right"];
  const cs = sides.find((s) => inside(cloudAt(orb, s, cloud.w, cloud.h, vw, vh), vw, vh)) ?? "top";
  return { orb, cloud: cloudAt(orb, cs, cloud.w, cloud.h, vw, vh), cloudSide: cs, side: "end" };
}

/** A loop round the centre: radius r plus a wobble that depends on the angle. */
function circlePath(r: number, wobble: (angle: number) => number) {
  let d = "";
  for (let k = 0; k <= 48; k++) {
    const a = (k / 48) * Math.PI * 2;
    const rr = r + wobble(a);
    d += `${k ? "L" : "M"}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`;
  }
  return `${d}Z`;
}

/** The loudness the loops follow, 0 to 1: the playing sound's when there is one (guideLevel), else a gentle scripted wave while talking, and a small steady lean while listening. */
export const guideLevel = { current: -1 };
function level0(now: number, talking: boolean, listening: boolean) {
  if (guideLevel.current >= 0 && (talking || listening)) return Math.min(1, guideLevel.current);
  if (talking) return 0.45 + 0.35 * Math.abs(Math.sin(now / 170)) * Math.abs(Math.sin(now / 410));
  if (listening) return 0.25;
  return 0;
}

/** The box of an element, or of the text inside it (tight). */
function boxOf(el: Element, tight?: boolean): Box {
  let r = el.getBoundingClientRect();
  if (tight) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const t = range.getBoundingClientRect();
    if (t.width > 0 && t.height > 0) r = t;
  }
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

/**
 * A calm place to wait between waypoints: the section heading in view nearest the thing just done
 * (the orb sits after its words, at the content column, never over text). Null: stay where it is.
 */
function calmSpot(near: Element): Element | null {
  const vh = window.innerHeight;
  const heads = Array.from(document.querySelectorAll("main h2[id], main h1")).filter((h) => {
    const r = h.getBoundingClientRect();
    return r.height > 0 && r.top >= 64 && r.bottom <= vh - 96;
  });
  if (!heads.length) return null;
  const n = near.getBoundingClientRect();
  const y = n.top + n.height / 2;
  heads.sort((a, b) => Math.abs(a.getBoundingClientRect().top - y) - Math.abs(b.getBoundingClientRect().top - y));
  return heads[0];
}

/** Light or dark, as the page says (data-theme on the root element), else as the system says; follows changes. */
function usePageTheme(): "light" | "dark" {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  React.useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const read = () => {
      const said = root.getAttribute("data-theme");
      setTheme(said === "dark" || said === "light" ? said : media.matches ? "dark" : "light");
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    media.addEventListener("change", read);
    return () => {
      watch.disconnect();
      media.removeEventListener("change", read);
    };
  }, []);
  return theme;
}

/** Whether the person asked for less motion; follows changes. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(media.matches);
    read();
    media.addEventListener("change", read);
    return () => media.removeEventListener("change", read);
  }, []);
  return reduced;
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** duration-fast and ease-standard, read from the tokens (the WAAPI animations the classes cannot start). */
function motion() {
  const root = getComputedStyle(document.documentElement);
  return { fast: parseFloat(root.getPropertyValue("--rssb-duration-fast")) || 150, easing: root.getPropertyValue("--rssb-ease-standard").trim() || "ease" };
}

/** The guide's own motion tokens (the leap, the panel), with the system's duration-fast and ease-standard. */
function guideMotion() {
  const root = getComputedStyle(document.documentElement);
  const ms = (n: string, f: number) => parseFloat(root.getPropertyValue(`--rssb-${n}`)) || f;
  const ease = (n: string, f: string) => root.getPropertyValue(`--rssb-${n}`).trim() || f;
  const base = motion();
  return {
    ...base,
    gather: ms("duration-guide-gather", 120),
    open: ms("duration-guide-open", 300),
    fold: ms("duration-guide-fold", 250),
    leap: ms("duration-guide-leap", 560),
    settle: ms("duration-guide-settle", 220),
    leapEasing: ease("ease-guide-leap", base.easing),
    openEasing: ease("ease-guide-open", base.easing),
    settleEasing: ease("ease-guide-settle", base.easing),
  };
}

const isFocusable = (el: Element) => el instanceof HTMLElement && (el.matches("a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])") || el.tabIndex >= 0);

/* ---- Waiting helpers (each ends when the signal aborts) ------------------------------------------ */

class Stopped extends Error {}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new Stopped());
    const t = window.setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (window.clearTimeout(t), reject(new Stopped())), { once: true });
  });
}

const findEl = (target: GuideStep["target"]) => {
  try {
    return typeof target === "string" ? document.querySelector(target) : target();
  } catch {
    return null;
  }
};

/** Waits for the target to be in the document (an observer, not a poll), up to timeout. */
function waitForTarget(target: GuideStep["target"], signal: AbortSignal, timeout = 6000) {
  return new Promise<Element | null>((resolve, reject) => {
    if (signal.aborted) return reject(new Stopped());
    const now = findEl(target);
    if (now) return resolve(now);
    const observer = new MutationObserver(() => {
      const el = findEl(target);
      if (el) finish(el);
    });
    const t = window.setTimeout(() => finish(null), timeout);
    const onAbort = () => (cleanup(), reject(new Stopped()));
    const cleanup = () => (observer.disconnect(), window.clearTimeout(t), signal.removeEventListener("abort", onAbort));
    const finish = (el: Element | null) => (cleanup(), resolve(el));
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "data-state", "hidden"] });
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

/** Resolves once the element's box has stopped moving (after a smooth scroll), at most max ms. */
function settle(el: Element, signal: AbortSignal, max = 900) {
  return new Promise<void>((resolve, reject) => {
    let last = "";
    let still = 0;
    const started = performance.now();
    const tick = () => {
      if (signal.aborted) return reject(new Stopped());
      const r = el.getBoundingClientRect();
      const key = `${Math.round(r.left)},${Math.round(r.top)}`;
      still = key === last ? still + 1 : 0;
      last = key;
      if (still >= 3 || performance.now() - started > max) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ---- The orb ------------------------------------------------------------------------------------- */

export type GuideOrbProps = {
  /** What the orb is doing; drawn as data-state (eyes and small body motion only). */
  state?: GuideOrbState;
  /** Where the eyes look, -1 to 1 on each axis (toward the target or the way it travels). */
  look?: { x: number; y: number };
  /** Replaces the drawing (a Rive file later). */
  render?: (props: GuideOrbRenderProps) => React.ReactNode;
  className?: string;
};

/* The eyes, in the drawing's 40 by 40 units: two upright pills, 7 by 14, 15 apart. Each state moves
   and reshapes them; the body only leans or breathes. */
const EYE = { w: 7, h: 14, gap: 15, y: 13 };
type EyeShape = { sy: number; dy: number; dx: number; squint: boolean; left: number; right: number; tilt: number; reach?: number };
const SHAPES: Record<GuideOrbState, EyeShape> = {
  resting: { sy: 0.85, dy: 1, dx: 0, squint: false, left: 1, right: 1, tilt: 0 },
  listening: { sy: 1.2, dy: -2, dx: 0, squint: false, left: 1.12, right: 1.12, tilt: 0 },
  thinking: { sy: 0.8, dy: -2.5, dx: 2.5, squint: false, left: 0.9, right: 0.9, tilt: 0 },
  travelling: { sy: 0.9, dy: 0, dx: 0, squint: false, left: 1, right: 1, tilt: 0 },
  pointing: { sy: 0.95, dy: 0, dx: 0, squint: false, left: 1, right: 1, tilt: 0, reach: 1.6 } as EyeShape,
  pleased: { sy: 1, dy: 0, dx: 0, squint: true, left: 1, right: 1, tilt: 0 },
  unsure: { sy: 0.85, dy: 1.5, dx: -1, squint: false, left: 1, right: 0.7, tilt: -8 },
  speaking: { sy: 1, dy: 0, dx: 0, squint: false, left: 1, right: 1, tilt: 0 },
};

/**
 * The orb's drawing: a solid indigo body (bg-primary) and two eyes in text-on-primary. No glow, no
 * gradient, no trail. Decorative: the button around it carries the name. Its state is data-state,
 * so a stylesheet or a Rive file can replace the look without touching the engine.
 */
export const GuideOrb = React.forwardRef<HTMLSpanElement, GuideOrbProps>(function GuideOrb({ state = "resting", look = { x: 0, y: 0 }, render, className }, ref) {
  const body = React.useRef<HTMLSpanElement | null>(null);
  const eyes = React.useRef<SVGGElement | null>(null);
  const s = SHAPES[state];

  /* The small motions: a slow breath and a blink at rest, a glance while thinking, a nudge toward
     the target while pointing, a gentle pulse while speaking. None under reduced motion. */
  React.useEffect(() => {
    if (render || prefersReducedMotion() || !body.current || typeof body.current.animate !== "function") return;
    const { fast, easing } = motion();
    const anims: Animation[] = [];
    const b = body.current;
    if (state === "resting" || state === "listening") {
      anims.push(b.animate([{ transform: "scale(1)" }, { transform: "scale(1.035)" }, { transform: "scale(1)" }], { duration: fast * 24, iterations: Infinity, easing: "ease-in-out" }));
    }
    if (state === "pointing") {
      const dx = look.x * 3;
      const dy = look.y * 3;
      anims.push(b.animate([{ transform: "translate(0, 0)" }, { transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], { duration: fast * 6, iterations: Infinity, easing }));
    }
    if (state === "speaking") {
      anims.push(b.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: fast * 4, iterations: Infinity, easing: "ease-in-out" }));
    }
    let blink: number | undefined;
    if ((state === "resting" || state === "listening" || state === "pointing") && eyes.current) {
      const e = eyes.current;
      const once = () => {
        e.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0.1)" }, { transform: "scaleY(1)" }], { duration: fast, easing });
        blink = window.setTimeout(once, 2800 + Math.random() * 2400);
      };
      blink = window.setTimeout(once, 1200 + Math.random() * 1200);
    }
    if (state === "thinking" && eyes.current) {
      anims.push(eyes.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)" }], { duration: fast * 8, iterations: Infinity, easing: "ease-in-out" }));
    }
    return () => {
      anims.forEach((a) => a.cancel());
      window.clearTimeout(blink);
    };
  }, [state, render, look.x, look.y]);

  if (render) {
    return (
      <span ref={ref} data-part="orb" data-state={state} aria-hidden="true" className={cn("relative inline-flex size-avatar-40 shrink-0", className)}>
        {render({ state, size: 40 })}
      </span>
    );
  }

  const reach = s.reach ?? 1;
  const lx = state === "pleased" ? 0 : clamp(look.x, -1, 1) * 3 * reach + s.dx;
  const ly = state === "pleased" ? 0 : clamp(look.y, -1, 1) * 2.5 * reach + s.dy;
  const lean = state === "travelling" ? clamp(look.x, -1, 1) * 10 : s.tilt;
  const left = 20 - EYE.gap / 2;
  const right = 20 + EYE.gap / 2;

  return (
    <span
      ref={ref}
      data-part="orb"
      data-state={state}
      aria-hidden="true"
      className={cn("relative inline-flex size-avatar-40 shrink-0 transition-transform duration-fast ease-standard motion-reduce:transition-none", className)}
      style={{ transform: `rotate(${lean}deg)` }}
    >
      <span ref={body} data-part="orb-body" className={cn("absolute inset-0 rounded-full", colours.orb.bg, colours.orb.fg)}>
        <svg viewBox="0 0 40 40" className="absolute inset-0 size-full" focusable="false">
          <g ref={eyes} style={{ transformOrigin: "center", transformBox: "fill-box" }}>
            <g className="transition-transform duration-fast ease-standard motion-reduce:transition-none" style={{ transform: `translate(${lx}px, ${ly}px)` }}>
              {s.squint ? (
                <g fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
                  <path d={`M${left - 3.5} ${EYE.y + 7} Q${left} ${EYE.y + 1.5} ${left + 3.5} ${EYE.y + 7}`} />
                  <path d={`M${right - 3.5} ${EYE.y + 7} Q${right} ${EYE.y + 1.5} ${right + 3.5} ${EYE.y + 7}`} />
                </g>
              ) : (
                <g fill="currentColor">
                  {[
                    { cx: left, k: s.left },
                    { cx: right, k: s.right },
                  ].map(({ cx, k }) => {
                    const h = EYE.h * s.sy * k;
                    const w = EYE.w * k;
                    return <rect key={cx} x={cx - w / 2} y={EYE.y + EYE.h / 2 - h / 2} width={w} height={h} rx={w / 2} className="transition-[height,y,width,x] duration-fast ease-standard motion-reduce:transition-none" />;
                  })}
                </g>
              )}
            </g>
          </g>
        </svg>
      </span>
    </span>
  );
});

/* ---- The provider and its overlay ---------------------------------------------------------------- */

type Run = { plan: GuidePlan; index: number };
/** A move of the orb: fly (beside a target on the page), home (to its seat), leap (out of the open panel to a target, the panel folding as it clears the edge), open (from its seat up into the panel's header), close (out of the header: to its seat, or back to a paused goal). */
type FlightKind = "fly" | "home" | "leap" | "open" | "close";
type Flight = { n: number; kind: FlightKind };
type PanelState = "closed" | "open" | "closing";
/** The panel as the overlay sees it: the drawn slot, its state and the elements the flights measure. */
type OverlayPanel = {
  node: React.ReactNode;
  state: PanelState;
  el: React.MutableRefObject<HTMLElement | null>;
  seat: React.MutableRefObject<HTMLSpanElement | null>;
  slot: React.MutableRefObject<HTMLSpanElement | null>;
  onFolded: () => void;
  onClose: () => void;
};
/** What the cloud shows: one sentence, at most two quick replies, and (when the person pressed the orb or the cloud) the reply field. */
type CloudContent = { text: string; replies?: { label: string; run: () => void }[] };
type Stored = { plan: string; index: number };
type TargetView = { el: Element; tight?: boolean; place?: GuidePlace; ring?: boolean };

/**
 * How the guide watches, in one place (milliseconds and CSS pixels). Tuned so it never feels jumpy:
 * it moves only on a classified event, at most once per MOVE_COOLDOWN, and rests while the person
 * reads or types.
 */
export const GUIDE_TIMING = {
  /** The pointer must rest this long on another control before it counts as wandering. */
  POINTER_REST: 1800,
  /** ...and that control must be at least this far (centre to centre) from the target. */
  ASTRAY_DISTANCE: 160,
  /** Nothing happening for this long while a target waits: one nudge; the same again: home. */
  IDLE: 12000,
  /** The orb leaves its post at most once in this time. */
  MOVE_COOLDOWN: 2500,
  /** After the nudge it parks quietly near the content; nothing at all for this long, and it goes home. */
  PARKED: 300000,
  /** The target out of view for this long counts as wandering. */
  OFFSCREEN: 1500,
  /** A click on a link, then a page change within this time: one event, not two. */
  LINK_TO_PAGE: 2000,
  /** With a judge: the pointer settled far from the target this long is a moment worth judging. */
  SETTLED_JUDGE: 8000,
  /** The goal done: it stays a quiet moment beside the last thing ("Anything else?"), then goes home. */
  DONE_REST: 3500,
};

const INTERACTIVE = 'a[href], button, [role="button"], [role="tab"], [role="link"], [role="menuitem"], [role="option"], input, select, textarea, summary, label';
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
/** The visible name of a control, short. */
function nameOf(el: Element) {
  const label = el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.textContent || "";
  const t = label.replace(/\s+/g, " ").trim();
  return t.length > 40 ? `${t.slice(0, 38)}…` : t;
}
const isTyping = () => {
  const a = document.activeElement;
  return a instanceof HTMLElement && (a.isContentEditable || (a.tagName === "INPUT" && !["checkbox", "radio", "button", "submit"].includes((a as HTMLInputElement).type)) || a.tagName === "TEXTAREA");
};

/**
 * The guide: wraps the app, draws the orb, the cloud, the spotlight and the ask box, and keeps one
 * goal at a time. Every word comes from words (the translation files).
 */
export function Guide({ children, pathname, resolvePlan, understand, describePage, suggestions = [], enabled = true, renderOrb, words: wordsProp, storageKey = "rssb-guide", titleSelector = "main h1", surface = "inverse", speakText, transcribe, judge, watch, panel: panelSlot }: GuideProps) {
  const words = React.useMemo(() => ({ ...defaultGuideWords, ...wordsProp }), [wordsProp]);
  const [mounted, setMounted] = React.useState(false);
  const [hidden, setHiddenState] = React.useState(false);
  const [run, setRun] = React.useState<Run | null>(null);
  const [orbState, setOrbState] = React.useState<GuideOrbState>("resting");
  const [target, setTarget] = React.useState<TargetView | null>(null);
  const [flight, setFlight] = React.useState<Flight>({ n: 0, kind: "fly" });
  const [cloud, setCloudState] = React.useState<CloudContent | null>(null);
  const [replyOpen, setReplyOpen] = React.useState(false);
  const [said, setSaid] = React.useState("");
  const [ask, setAsk] = React.useState<"closed" | "peek" | "open">("closed");
  const [askNote, setAskNote] = React.useState<GuidePanelNote | null>(null);
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);

  const pathRef = React.useRef(pathname);
  const pathWaiters = React.useRef(new Set<() => void>());
  const abort = React.useRef<AbortController | null>(null);
  const runRef = React.useRef<Run | null>(null);
  const resolveRef = React.useRef(resolvePlan);
  resolveRef.current = resolvePlan;
  const describeRef = React.useRef(describePage);
  describeRef.current = describePage;
  const orbButton = React.useRef<HTMLButtonElement | null>(null);
  const flightDone = React.useRef<(() => void) | null>(null);
  /** The waiting step's handlers for a reply: show the target again, drop the goal, take me there, say. */
  const stepCtl = React.useRef<{ again: () => void; take: () => boolean } | null>(null);
  const lastMove = React.useRef(0);
  const lastEvent = React.useRef<{ kind: string; name: string } | null>(null);
  const history = React.useRef<{ person: string; helper: string }[]>([]);
  const homeTimer = React.useRef<number | undefined>(undefined);
  const judgeRef = React.useRef(judge);
  judgeRef.current = judge;
  const watchRef = React.useRef(watch);
  watchRef.current = watch;
  const replyOpenRef = React.useRef(false);

  /* ---- The panel (the helper's home), when there is one ---- */
  const [panel, setPanelState] = React.useState<PanelState>("closed");
  const panelRef = React.useRef<PanelState>("closed");
  const setPanel = React.useCallback((v: PanelState) => {
    panelRef.current = v;
    setPanelState(v);
  }, []);
  /** A goal paused while the panel is open over it (the orb sits in the header; the beam stays, faint). */
  const pausedRef = React.useRef(false);
  const [paused, setPaused] = React.useState(false);
  const [tabRequest, setTabRequest] = React.useState<GuidePanelSlotProps["tabRequest"]>(null);
  const [messages, setMessages] = React.useState<GuideMessage[]>([]);
  const messageId = React.useRef(0);
  /** This session's exchange, for the panel's Messages (memory only; never stored). */
  const log = React.useCallback((from: GuideMessage["from"], text: string, offer?: GuideSuggestion) => {
    if (!text) return;
    setMessages((m) => {
      const last = m[m.length - 1];
      if (last && last.from === from && last.text === text && !offer) return m;
      return [...m, { id: ++messageId.current, from, text, offer }].slice(-40);
    });
  }, []);
  const launcherRef = React.useRef<HTMLButtonElement | null>(null);
  const seatRef = React.useRef<HTMLSpanElement | null>(null);
  const slotRef = React.useRef<HTMLSpanElement | null>(null);
  const panelEl = React.useRef<HTMLElement | null>(null);
  /** Where focus goes home to: the launcher when there is a panel, else the orb. */
  const homeFocus = React.useCallback(() => (launcherRef.current ?? orbButton.current)?.focus({ preventScroll: true }), []);

  React.useEffect(() => {
    setMounted(true);
    try {
      setHiddenState(window.sessionStorage.getItem(`${storageKey}-hidden`) === "1");
    } catch {
      /* storage blocked */
    }
  }, [storageKey]);

  const save = React.useCallback(
    (value: Stored | null) => {
      try {
        if (value) window.sessionStorage.setItem(storageKey, JSON.stringify(value));
        else window.sessionStorage.removeItem(storageKey);
      } catch {
        /* storage blocked: the goal lasts for this page view */
      }
    },
    [storageKey],
  );

  /** The sentence the bubble returns to after a remark. */
  const mainRef = React.useRef<CloudContent | null>(null);
  const remarkTimer = React.useRef<number | undefined>(undefined);
  const lastRemark = React.useRef("");

  /** Says one sentence in the bubble; announce: also once in the live region (remarks and "One sec." are not). */
  const speak = React.useCallback((content: CloudContent | null, announce = true) => {
    window.clearTimeout(homeTimer.current);
    window.clearTimeout(remarkTimer.current);
    mainRef.current = content;
    setCloudState(content);
    setReplyOpen(false);
    if (content && announce) {
      setSaid("");
      requestAnimationFrame(() => setSaid(content.text));
      watchRef.current?.note(`helper said: "${content.text}"`);
      log("helper", content.text);
    }
    // Only the sentences that matter are spoken (what to do, a correction, a question, the end);
    // "One sec." and the small remarks are shown, never spoken.
    if (content && announce) void speakRef.current?.(content.text);
    else if (!content) playing.current?.stop();
  }, [log]);

  /** A tiny remark, varied, shown for a moment; then the bubble goes back to its sentence. Any new event replaces it. */
  const remark = React.useCallback(
    (kind: keyof GuideRemarks, ms = 1600) => {
      const list = words.remarks[kind] ?? [];
      const options = list.filter((r) => r !== lastRemark.current);
      const text = options[Math.floor(Math.random() * options.length)] ?? list[0];
      if (!text) return;
      lastRemark.current = text;
      window.clearTimeout(remarkTimer.current);
      setCloudState({ text });
      remarkTimer.current = window.setTimeout(() => setCloudState(mainRef.current), ms);
    },
    [words.remarks],
  );

  /* ---- Voice: talking (after the first press, mutable, remembered) and listening ---- */
  const armed = React.useRef(false);
  const [soundOn, setSoundOn] = React.useState(true);
  /** Speaking is really available: there is a voice and it has not been refused for this visit (terms, limits). */
  const [voiceOk, setVoiceOk] = React.useState(true);
  const playing = React.useRef<{ stop: () => void } | null>(null);
  React.useEffect(() => {
    try {
      setSoundOn(window.sessionStorage.getItem(`${storageKey}-sound`) !== "off");
    } catch {
      /* storage blocked */
    }
  }, [storageKey]);
  const hush = React.useCallback(() => {
    playing.current?.stop();
    playing.current = null;
    guideLevel.current = -1;
  }, []);
  const toggleSound = React.useCallback(() => {
    setSoundOn((on) => {
      const next = !on;
      try {
        window.sessionStorage.setItem(`${storageKey}-sound`, next ? "on" : "off");
      } catch {
        /* storage blocked */
      }
      if (!next) hush();
      return next;
    });
  }, [storageKey, hush]);
  const soundRef = React.useRef(soundOn);
  soundRef.current = soundOn;
  const voiceOkRef = React.useRef(voiceOk);
  voiceOkRef.current = voiceOk;
  /** Says a sentence aloud: never before a press, never when muted, never over itself; skipped when its audio is not ready within 1.5 s. */
  const voice = React.useCallback(
    async (text: string) => {
      hush();
      if (!speakText || !voiceOkRef.current || !armed.current || !soundRef.current || !text) return;
      const controller = new AbortController();
      let stopped = false;
      const stop = () => {
        stopped = true;
        controller.abort();
      };
      playing.current = { stop };
      const got = await Promise.race([speakText(text, controller.signal).catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
      if (got === "refused") {
        // The provider refused (terms, limits): the speaker control goes away, quietly; the words stay written.
        setVoiceOk(false);
        return;
      }
      const blob = got;
      if (stopped || !blob) return;
      try {
        const ctx = new AudioContext();
        const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
        if (stopped) return void ctx.close();
        const source = ctx.createBufferSource();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        source.buffer = buffer;
        source.connect(analyser);
        analyser.connect(ctx.destination);
        const data = new Uint8Array(analyser.fftSize);
        let frame = 0;
        const read = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) sum += ((v - 128) / 128) ** 2;
          guideLevel.current = Math.min(1, Math.sqrt(sum / data.length) * 4);
          frame = requestAnimationFrame(read);
        };
        const close = () => {
          cancelAnimationFrame(frame);
          guideLevel.current = -1;
          void ctx.close().catch(() => {});
        };
        source.onended = () => {
          close();
          if (playing.current?.stop === stop) playing.current = null;
        };
        playing.current = {
          stop: () => {
            stopped = true;
            try {
              source.stop();
            } catch {
              /* not started */
            }
            close();
          },
        };
        source.start();
        read();
      } catch {
        guideLevel.current = -1;
      }
    },
    [speakText, hush],
  );
  // Any press or key stops the voice at once: it never talks over the person.
  React.useEffect(() => {
    const onInput = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-rssb="guide"] [data-part="orb-wrap"]')) return;
      hush();
    };
    document.addEventListener("pointerdown", onInput, true);
    document.addEventListener("keydown", onInput, true);
    return () => {
      document.removeEventListener("pointerdown", onInput, true);
      document.removeEventListener("keydown", onInput, true);
    };
  }, [hush]);
  const speakRef = React.useRef(voice);
  speakRef.current = voice;

  // Listening: the browser asks for the microphone only at the first press of Talk.
  const [micState, setMicState] = React.useState<"idle" | "recording" | "working" | "denied">("idle");
  const [heard, setHeard] = React.useState<{ text: string; n: number } | null>(null);
  const recorder = React.useRef<{ stop: () => void } | null>(null);
  const canListen = Boolean(transcribe) && micState !== "denied" && typeof window !== "undefined" && typeof window.MediaRecorder === "function" && Boolean(navigator.mediaDevices?.getUserMedia);
  const toggleListen = React.useCallback(async () => {
    armed.current = true;
    hush();
    if (recorder.current) {
      recorder.current.stop();
      return;
    }
    if (!transcribe) return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicState("denied");
      return;
    }
    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let frame = 0;
    const read = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      guideLevel.current = Math.min(1, Math.sqrt(sum / data.length) * 5);
      frame = requestAnimationFrame(read);
    };
    read();
    const cap = window.setTimeout(() => rec.state === "recording" && rec.stop(), 15000);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      window.clearTimeout(cap);
      cancelAnimationFrame(frame);
      guideLevel.current = -1;
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close().catch(() => {});
      recorder.current = null;
      setMicState("working");
      setOrbState((s) => (s === "listening" ? "thinking" : s));
      const text = await transcribe(new Blob(chunks, { type: rec.mimeType || "audio/webm" })).catch(() => null);
      setMicState("idle");
      setOrbState((s) => (s === "thinking" ? "resting" : s));
      // The heard words go in the field for the person to see and correct, then run with Enter.
      if (text) setHeard({ text, n: Date.now() });
    };
    recorder.current = { stop: () => rec.state === "recording" && rec.stop() };
    rec.start();
    setMicState("recording");
    setOrbState("listening");
  }, [transcribe, hush]);

  /** Flies the orb (the overlay animates it) and waits for it to land. */
  const fly = React.useCallback((el: Element | null, signal: AbortSignal, opts: Omit<TargetView, "el"> = {}) => {
    return new Promise<void>((resolve, reject) => {
      if (signal.aborted) return reject(new Stopped());
      const fallback = window.setTimeout(() => done(), 1200);
      const done = () => {
        window.clearTimeout(fallback);
        flightDone.current = null;
        resolve();
      };
      // With the panel open: a target means the leap out of it (the panel folds as the orb clears
      // its edge); no target means it stays in the header.
      const open = panelRef.current === "open";
      if (open && !el) return done();
      const kind: FlightKind = open ? "leap" : el ? "fly" : "home";
      if (kind === "leap") {
        pausedRef.current = false;
        setPaused(false);
        setPanel("closing");
      }
      flightDone.current = done;
      setTarget(el ? { ring: true, ...opts, el } : null);
      setFlight((f) => ({ n: f.n + 1, kind }));
      signal.addEventListener("abort", () => (window.clearTimeout(fallback), reject(new Stopped())), { once: true });
    });
  }, [setPanel]);

  /** Ends the goal. stopped: Escape or Stop (focus back on the orb). quiet: home with no word. With a farewell: says it at home, then the cloud closes. */
  const end = React.useCallback(
    (how: "stopped" | "finished" | "quiet", farewell?: string) => {
      abort.current?.abort();
      if (how === "stopped") hush();
      abort.current = null;
      runRef.current = null;
      // Home: the recorder stops and forgets everything.
      watchRef.current?.stop();
      stepCtl.current = null;
      setRun(null);
      setTarget(null);
      pausedRef.current = false;
      setPaused(false);
      setFlight((f) => ({ n: f.n + 1, kind: "home" }));
      setOrbState(how === "finished" ? "pleased" : "resting");
      save(null);
      if (farewell) {
        speak({ text: farewell });
        homeTimer.current = window.setTimeout(() => {
          setCloudState(null);
          setOrbState("resting");
        }, 2600);
      } else {
        setCloudState(null);
        setReplyOpen(false);
        if (how === "finished") homeTimer.current = window.setTimeout(() => setOrbState("resting"), 600);
      }
      if (how === "stopped") {
        setSaid("");
        requestAnimationFrame(homeFocus);
      }
    },
    [save, speak, hush, homeFocus],
  );

  const execute = React.useCallback(
    async (plan: GuidePlan, from: number) => {
      abort.current?.abort();
      window.clearTimeout(homeTimer.current);
      const controller = new AbortController();
      abort.current = controller;
      const { signal } = controller;
      const reduced = prefersReducedMotion();
      const goal = plan.name ?? "";
      pausedRef.current = false;
      setPaused(false);
      /** After "I'll stay": it keeps the goal, judges silently and speaks only when asked or when the person comes back on track. */
      let quiet = false;
      let arrivedFrom = pathRef.current;
      // The recorder runs while the helper is with the person (it ignores a second start).
      watchRef.current?.start(pathRef.current);
      /** The waypoints done so far (for the judge). */
      const done = plan.steps.slice(0, from).map((s) => s.waypoint).filter(Boolean) as string[];
      let lastEl: Element | null = null;
      let lastTight = false;
      try {
        for (let i = from; i < plan.steps.length; i++) {
          const step = plan.steps[i];
          const nextPath = plan.steps[i + 1]?.path;
          runRef.current = { plan, index: i };
          setRun({ plan, index: i });
          save({ plan: plan.key, index: i });
          // A step on another page: wait for it (the click that navigates was the last step).
          if (step.path && pathRef.current !== step.path) {
            setOrbState("thinking");
            const list = words.remarks.loading;
            speak({ text: list[Math.floor(Math.random() * list.length)] ?? "" }, false);
            const arrived = await new Promise<boolean>((resolve, reject) => {
              const check = () => {
                if (pathRef.current === step.path) finish(true);
              };
              const t = window.setTimeout(() => finish(false), 10000);
              const finish = (ok: boolean) => (pathWaiters.current.delete(check), window.clearTimeout(t), resolve(ok));
              pathWaiters.current.add(check);
              signal.addEventListener("abort", () => (pathWaiters.current.delete(check), window.clearTimeout(t), reject(new Stopped())), { once: true });
            });
            if (!arrived) return end("quiet");
          }
          await step.reveal?.();
          const el = await waitForTarget(step.target, signal);
          if (!el && step.optional) {
            // A control this page does not have: that waypoint is simply not needed here.
            if (step.waypoint) done.push(step.waypoint);
            continue;
          }
          if (!el) {
            // Not found: say so, never a stuck state.
            setOrbState("unsure");
            await fly(null, signal);
            return end("quiet", step.missing ?? words.missing);
          }
          el.scrollIntoView({ block: "center", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
          await settle(el, signal);
          // Arriving on a new page: rest beside its title a moment, then go on.
          if (step.pauseAt && arrivedFrom !== pathRef.current) {
            const title = document.querySelector(step.pauseAt);
            if (title) {
              setOrbState("travelling");
              await fly(title, signal, { tight: true, ring: false });
              setOrbState("resting");
              remark("arrived", 900);
              await sleep(700, signal);
              el.scrollIntoView({ block: "center", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
              await settle(el, signal);
            }
          }
          arrivedFrom = pathRef.current;

          let strayed = false;
          /** Points at the target and says the step's sentence. */
          const point = async () => {
            setOrbState("travelling");
            await fly(el, signal, { tight: step.tight, place: step.place });
            lastMove.current = performance.now();
            setOrbState("pointing");
            speak({ text: step.say });
            if (isFocusable(el) && step.waitFor === "click") (el as HTMLElement).focus({ preventScroll: true });
          };
          await point();

          // Wait for the real thing, and watch what the person does meanwhile. The events, each in one
          // named handler (a recorder or a judge can hook in here): onPressed (a click or tap anywhere),
          // onPageChange (the route), onPointerMove then onPointerSettled (where the pointer rests),
          // onScrollTalk (scrolling toward the target), onIdle (nothing for GUIDE_TIMING.IDLE), and
          // wander (the one place that decides the person went astray).
          const outcome = await new Promise<"done" | "again" | "finish" | number>((resolve, reject) => {
            const cleanups: (() => void)[] = [];
            const finish = (o: "done" | "again" | "finish" | number) => (cleanups.forEach((c) => c()), resolve(o));
            const stepPath = pathRef.current;
            let astray = false;
            let nudged = 0;
            let idle: number | undefined;
            let linkClickAt = 0;
            let pendingHref: string | null = null;
            let pendingOption = false;
            let restTimer: number | undefined;
            let restEl: Element | null = null;
            let hesitated = false;
            let offSince = 0;
            let parked = false;

            const resetIdle = () => {
              window.clearTimeout(idle);
              idle = window.setTimeout(onIdle, parked ? GUIDE_TIMING.PARKED : GUIDE_TIMING.IDLE);
            };
            const onIdle = () => {
              if (pausedRef.current) return resetIdle();
              if (parked) {
                // Five minutes with nothing at all: home, quietly.
                cleanups.forEach((c) => c());
                void fly(null, signal).catch(() => {});
                end("quiet");
              } else if (nudged === 0 && !astray && !quiet) {
                nudged = 1;
                setOrbState("pointing");
                speak({ text: fill(words.idle, { goal }) });
                resetIdle();
              } else {
                // One nudge only: then it parks quietly beside the content and stays with the goal.
                parked = true;
                speak(null);
                setOrbState("resting");
                const spot = calmSpot(el);
                if (spot) void fly(spot, signal, { tight: true, ring: false }).catch(() => {});
                resetIdle();
              }
            };
            const canMove = () => performance.now() - lastMove.current >= GUIDE_TIMING.MOVE_COOLDOWN;

            /** Wandering: leave the post, come beside where the person is, say what happened, offer the way back. */
            /** late: the words come with the flight, not after it (after waiting for a judge that did not answer). */
            const wander = async (near: Element | null, text: string, late = false) => {
              if (pausedRef.current) return;
              astray = true;
              // After "I'll stay" it does not speak up on its own.
              if (quiet) return;
              strayed = true;
              lastMove.current = performance.now();
              const say = () =>
                speak({
                  text,
                  replies: [
                    { label: words.showMe, run: () => stepCtl.current?.again() },
                    {
                      label: words.stayHere,
                      run: () => {
                        // Keeps the goal and goes quiet: one friendly line, then silence beside the person.
                        quiet = true;
                        speak({ text: words.stay });
                        setOrbState("resting");
                        homeTimer.current = window.setTimeout(() => setCloudState(null), 2600);
                      },
                    },
                  ],
                });
              setOrbState("travelling");
              if (late) say();
              await fly(near && near.isConnected ? near : null, signal, { ring: false }).catch(() => {});
              if (signal.aborted) return;
              setOrbState("unsure");
              if (!late) say();
            };

            /**
             * A moment worth judging: ask the judge (it answers within 2.5 s or not at all); on no
             * answer, the written reply at once. Only the newest moment counts.
             */
            let moment = 0;
            const consult = async (kind: GuideMoment["kind"], near: () => Element | null | Promise<Element | null>, ruleText: string, name?: string) => {
              if (pausedRef.current) return;
              if (!judgeRef.current) return void wander(await near(), ruleText);
              const mine = ++moment;
              const before = astray;
              astray = true;
              setOrbState("thinking");
              const verdict = await judgeRef.current({ kind, plan, step, done: [...done], pathname: pathRef.current, name, quiet }).catch(() => null);
              if (mine !== moment || signal.aborted) return;
              astray = before;
              if (!verdict) return void wander(await near(), ruleText, true);
              if (verdict.finish) return finish("finish");
              if (verdict.advance) {
                const k = plan.steps.findIndex((s, j) => j >= i && s.waypoint === verdict.advance);
                if (k === i) return finish("done");
                if (k > i) return finish(k);
              }
              if (verdict.speak && verdict.say) return void wander(await near(), verdict.say);
              // On the way, or a valid detour: quiet. The orb goes on pointing.
              setOrbState(quiet ? "resting" : astray ? "unsure" : "pointing");
            };

            stepCtl.current = {
              again: async () => {
                // A pressed link is still opening its page: wait for it, then start the way back from there.
                if (pendingHref && pendingHref !== stepPath && pathRef.current === stepPath) {
                  const until = performance.now() + 4000;
                  while (pathRef.current === stepPath && performance.now() < until && !signal.aborted) await new Promise((r) => setTimeout(r, 100));
                }
                if ((pathRef.current !== stepPath || !el.isConnected) && plan.goal) {
                  // Another page now, or the step's target is gone from this one (a Selection bar's
                  // action after the selection was cleared): the way back starts from here, so the
                  // plan is built again from what the page shows now.
                  const again = resolveRef.current(plan.goal);
                  cleanups.forEach((c) => c());
                  if (again) void execute(again, 0);
                  return;
                }
                astray = false;
                nudged = 0;
                resetIdle();
                el.scrollIntoView({ block: "center", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
                void settle(el, signal)
                  .then(point)
                  .then(() => remark("back", 1200))
                  .catch(() => {});
              },
              take: () => {
                if (!step.takeMeThere) return false;
                step.takeMeThere.run();
                finish("done");
                return true;
              },
            };
            cleanups.push(() => (stepCtl.current = null));

            const inGuide = (t: EventTarget | null) => t instanceof Element && Boolean(t.closest('[data-rssb="guide"]'));
            const onPressed = (e: Event) => {
              const t = e.target;
              if (!(t instanceof Element) || inGuide(t)) return;
              resetIdle();
              if (step.waitFor === "click" && el.contains(t)) return finish("done");
              if (pausedRef.current) return;
              const control = t.closest(INTERACTIVE);
              if (!control) return;
              // Another way to the same place (the search, a direct link): on the way.
              if (step.also && control.closest(step.also)) return;
              // A choice in a list that opens a page (the site search's results): judged when the page opens.
              if (judgeRef.current && control.matches('[role="option"]')) {
                pendingOption = true;
                linkClickAt = performance.now();
                return;
              }
              const href = control instanceof HTMLAnchorElement ? new URL(control.href, location.href).pathname : null;
              if (href && nextPath && href === nextPath) return;
              if (href) {
                linkClickAt = performance.now();
                pendingHref = href;
              }
              const mine = el.closest("li");
              const theirs = control.closest("li");
              let text = fill(words.astray, { thing: nameOf(control), goal });
              if (mine && theirs && mine.parentElement === theirs.parentElement) {
                if (theirs.nextElementSibling === mine) text = fill(words.nearBelow, { goal });
                else if (theirs.previousElementSibling === mine) text = fill(words.nearAbove, { goal });
              }
              lastEvent.current = { kind: control.getAttribute("role") ?? (control.tagName === "A" ? "link" : control.tagName.toLowerCase()), name: nameOf(control) };
              void consult("press", () => control, text, nameOf(control));
            };
            document.addEventListener("click", onPressed, true);
            cleanups.push(() => document.removeEventListener("click", onPressed, true));

            const onPageChange = () => {
              if (step.waitFor === "route" && pathRef.current === step.path) return finish("done");
              if (nextPath && pathRef.current === nextPath) return finish("done");
              if (pathRef.current === stepPath || pausedRef.current) return;
              const page = describeRef.current?.(pathRef.current) ?? "";
              const text = page ? fill(words.wrongPage, { page, goal }) : fill(words.astray, { thing: document.title, goal });
              const title = () => waitForTarget(titleSelector, signal, 3000).catch(() => null);
              // A search result chosen: judged now that its page is open, and the orb comes to that page.
              if (pendingOption) {
                pendingOption = false;
                return void consult("page", title, text, page);
              }
              // The page the pressed link leads to: the same event, already judged or said.
              if (pendingHref === pathRef.current || performance.now() - linkClickAt < GUIDE_TIMING.LINK_TO_PAGE) return;
              void consult("page", title, text, page);
            };
            pathWaiters.current.add(onPageChange);
            cleanups.push(() => pathWaiters.current.delete(onPageChange));

            if (step.waitFor === "visible") {
              // In view: then a moment to read it before the next thing (pacing, not the check).
              const io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                  io.disconnect();
                  const t = window.setTimeout(() => finish("done"), 1400 + step.say.split(" ").length * 120);
                  cleanups.push(() => window.clearTimeout(t));
                }
              });
              io.observe(el);
              cleanups.push(() => io.disconnect());
            } else {
              // The pointer resting on another control, far from the target: wandering (once per control).
              const onPointerMove = (e: PointerEvent) => {
                if (e.pointerType !== "mouse") return;
                resetIdle();
                window.clearTimeout(restTimer);
                const x = e.clientX;
                const y = e.clientY;
                const judged = Boolean(judgeRef.current);
                restTimer = window.setTimeout(function onPointerSettled() {
                  if (astray || isTyping() || !canMove() || pausedRef.current) return;
                  const under = document.elementFromPoint(x, y);
                  if (!under || inGuide(under) || el.contains(under)) return;
                  const control = under.closest(INTERACTIVE);
                  const b = el.getBoundingClientRect();
                  // Resting near the target without pressing: a word of encouragement, once.
                  if (!hesitated && Math.hypot(x - (b.x + b.width / 2), y - (b.y + b.height / 2)) < GUIDE_TIMING.ASTRAY_DISTANCE / 2) {
                    hesitated = true;
                    remark("hesitate", 1400);
                    return;
                  }
                  if (!control || control === restEl) return;
                  const a = control.getBoundingClientRect();
                  if (Math.hypot(a.x + a.width / 2 - (b.x + b.width / 2), a.y + a.height / 2 - (b.y + b.height / 2)) < GUIDE_TIMING.ASTRAY_DISTANCE) return;
                  restEl = control;
                  if (judged) void consult("settled", () => control, fill(words.astrayHover, { thing: nameOf(control), goal }), nameOf(control));
                  else void wander(control, fill(words.astrayHover, { thing: nameOf(control), goal }));
                }, judged ? GUIDE_TIMING.SETTLED_JUDGE : GUIDE_TIMING.POINTER_REST);
              };
              document.addEventListener("pointermove", onPointerMove, true);
              cleanups.push(() => (document.removeEventListener("pointermove", onPointerMove, true), window.clearTimeout(restTimer)));
              // The target scrolled far out of view.
              const check = window.setInterval(() => {
                const r = el.getBoundingClientRect();
                const off = r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > document.documentElement.clientWidth;
                if (!off || astray || pausedRef.current) return (offSince = 0);
                if (!offSince) offSince = performance.now();
                else if (performance.now() - offSince > GUIDE_TIMING.OFFSCREEN && canMove()) void wander(null, fill(words.offscreen, { goal }));
              }, 500);
              cleanups.push(() => window.clearInterval(check));
            }
            // Small talk: the pointer reaching the target, hesitating near it, scrolling toward it.
            let found = false;
            const onEnter = () => {
              if (found || astray) return;
              found = true;
              remark("found", 1400);
            };
            el.addEventListener("pointerenter", onEnter);
            cleanups.push(() => el.removeEventListener("pointerenter", onEnter));
            let lastGap = Infinity;
            let lastScrollTalk = 0;
            const onScrollTalk = () => {
              if (astray || performance.now() - lastScrollTalk < GUIDE_TIMING.MOVE_COOLDOWN) return;
              const r = el.getBoundingClientRect();
              const below = r.top > window.innerHeight;
              const above = r.bottom < 0;
              const gap = below ? r.top - window.innerHeight : above ? -r.bottom : 0;
              if ((below || above) && gap < lastGap - 40) {
                lastScrollTalk = performance.now();
                remark(below ? "lower" : "higher", 1400);
              }
              lastGap = gap;
            };
            window.addEventListener("scroll", onScrollTalk, { passive: true, capture: true });
            cleanups.push(() => window.removeEventListener("scroll", onScrollTalk, { capture: true }));
            const onActivity = () => resetIdle();
            for (const type of ["keydown", "wheel", "scroll", "pointerdown"]) {
              document.addEventListener(type, onActivity, { capture: true, passive: true });
              cleanups.push(() => document.removeEventListener(type, onActivity, { capture: true }));
            }
            resetIdle();
            cleanups.push(() => window.clearTimeout(idle));
            signal.addEventListener("abort", () => (cleanups.forEach((c) => c()), reject(new Stopped())), { once: true });
          });
          if (outcome === "again") return;
          lastEl = el;
          lastTight = Boolean(step.tight);
          if (step.waypoint) done.push(step.waypoint);
          if (outcome === "finish") break;
          if (typeof outcome === "number") {
            // A later waypoint is already done: on from there.
            for (const s of plan.steps.slice(i + 1, outcome + 1)) if (s.waypoint) done.push(s.waypoint);
            i = outcome;
          }
          const last = i === plan.steps.length - 1;
          setOrbState("pleased");
          if (quiet) {
            // Back on track after "I'll stay": said once, then it helps as before.
            quiet = false;
            speak({ text: words.welcomeBack });
          }
          if (!last) {
            remark(strayed ? "back" : "right", 2000);
            // Between waypoints it waits at a calm place beside the section the person is reading,
            // never over text, then goes on to the next thing.
            const calm = !reduced && step.waitFor === "click" && plan.steps[i + 1]?.path === pathRef.current ? calmSpot(el) : null;
            if (calm) {
              await fly(calm, signal, { tight: true, ring: false });
              setOrbState("resting");
              await sleep(1100, signal);
            } else await sleep(reduced ? 400 : 900, signal);
          }
        }
        // Done: it says so beside the last thing, asks "Anything else?", and goes home after a quiet moment.
        const doneText = plan.done ? `${plan.done} ${words.anythingElse}` : words.done;
        // Beside the last thing (by its words, as when it pointed at it: a heading is as wide as the column).
        // A control (a copy button at the column's edge) gives way to the section heading in view.
        const spot = lastEl?.isConnected ? (lastTight ? lastEl : (calmSpot(lastEl) ?? lastEl)) : null;
        if (spot) await fly(spot, signal, { ring: false, tight: spot !== lastEl || lastTight });
        setOrbState("pleased");
        speak({ text: doneText });
        await sleep(GUIDE_TIMING.DONE_REST, signal);
        while (replyOpenRef.current) await sleep(1000, signal);
        setOrbState("travelling");
        await fly(null, signal);
        end("finished");
      } catch (e) {
        if (!(e instanceof Stopped)) throw e;
      }
    },
    [end, fly, save, speak, remark, titleSelector, words],
  );

  const start = React.useCallback(
    (key: string) => {
      const plan = resolveRef.current(key);
      setAsk("closed");
      setAskNote(null);
      if (!plan || plan.steps.length === 0) {
        setOrbState("unsure");
        setAskNote({ text: words.none });
        setAsk("open");
        return;
      }
      void execute(plan, 0);
    },
    [execute, words.none],
  );

  const stop = React.useCallback(() => end("stopped"), [end]);

  /** A request or a reply: typed in the ask box, the cloud's field, or said. */
  const askText = React.useCallback(
    async (text: string) => {
      const t = text.trim().slice(0, 200);
      if (!t || !understand) return;
      armed.current = true;
      const r = runRef.current;
      watchRef.current?.note(`person said to helper: "${t}"`);
      log("person", t);
      setOrbState("thinking");
      let answer: GuideAnswer;
      try {
        answer = await understand(t, pathRef.current, { goal: r?.plan.name ?? null, plan: r?.plan.key ?? null, event: lastEvent.current, history: history.current.slice(-2) });
      } catch {
        answer = { none: true };
      }
      const said = "say" in answer && answer.say ? answer.say : "";
      history.current = [...history.current, { person: t, helper: said }].slice(-2);
      if ("plan" in answer) return start(answer.plan);
      if ("stop" in answer) return r ? end("quiet", answer.say ?? words.stay) : (setAsk("closed"), setOrbState("resting"));
      if ("again" in answer && stepCtl.current) return stepCtl.current.again();
      if ("take" in answer && stepCtl.current?.take()) return;
      // An answer that names a page offers to go there ("Show me"): pressing it starts the goal.
      const offer = "say" in answer ? answer.offer : undefined;
      if ("say" in answer) log("helper", answer.say, offer);
      if (r && panelRef.current !== "open") {
        // During a goal, the answer is said in the cloud; the goal stays.
        setOrbState(r ? "pointing" : "resting");
        if ("say" in answer) return speak({ text: answer.say, replies: offer ? [{ label: offer.label, run: () => start(offer.plan) }] : answer.replies?.slice(0, 2).map((label) => ({ label, run: () => void askText(label) })) });
        if ("choices" in answer && answer.choices.length) return speak({ text: words.choose, replies: answer.choices.slice(0, 2).map((c) => ({ label: c.label, run: () => start(c.plan) })) });
        return speak({ text: words.notSure });
      }
      setOrbState(r ? "listening" : "unsure");
      if ("say" in answer) setAskNote({ text: answer.say, replies: offer ? undefined : answer.replies?.slice(0, 2), offer });
      else if ("choices" in answer && answer.choices.length) {
        log("helper", words.choose);
        setAskNote({ text: words.choose, choices: answer.choices.slice(0, 3) });
      } else {
        log("helper", words.none);
        setAskNote({ text: words.none });
      }
      setAsk("open");
    },
    // askText calls itself for a quick reply.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [understand, start, end, speak, words, log],
  );

  // Path changes: wake whatever waits for a page; leaving the pages a plan covers ends it quietly.
  React.useEffect(() => {
    pathRef.current = pathname;
    pathWaiters.current.forEach((w) => w());
    const r = runRef.current;
    if (r && r.plan.covers && !r.plan.covers(pathname)) end("quiet");
    setAsk("closed");
    setAskNote(null);
    // A page opened from inside the panel (a link) or behind it: the panel folds away.
    if (panelRef.current === "open") {
      pausedRef.current = false;
      setPaused(false);
      setPanel("closing");
      setFlight((f) => ({ n: f.n + 1, kind: "close" }));
    }
  }, [pathname, end, setPanel]);

  // Resume a stored goal after a full reload, or end it cleanly.
  React.useEffect(() => {
    if (!mounted || !enabled) return;
    let stored: Stored | null = null;
    try {
      stored = JSON.parse(window.sessionStorage.getItem(storageKey) ?? "null");
    } catch {
      stored = null;
    }
    if (!stored || typeof stored.plan !== "string") return;
    const plan = resolveRef.current(stored.plan);
    if (!plan || !(stored.index >= 0 && stored.index < plan.steps.length) || (plan.covers && !plan.covers(pathRef.current))) {
      save(null);
      return;
    }
    void execute(plan, stored.index);
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, enabled]);

  // Not drawn (a page the helper does not cover): no goal runs either.
  React.useEffect(() => {
    if (!enabled && runRef.current) {
      abort.current?.abort();
      runRef.current = null;
      setRun(null);
      setCloudState(null);
      setTarget(null);
    }
  }, [enabled]);

  const setHidden = React.useCallback(
    (h: boolean) => {
      if (h) end("quiet");
      setAsk("closed");
      setHiddenState(h);
      try {
        if (h) window.sessionStorage.setItem(`${storageKey}-hidden`, "1");
        else window.sessionStorage.removeItem(`${storageKey}-hidden`);
      } catch {
        /* storage blocked */
      }
    },
    [end, storageKey],
  );

  /** Opens the panel: the orb rises into its header. Mid-goal the goal pauses and Messages shows it. */
  const openPanel = React.useCallback(() => {
    if (panelRef.current === "open") return;
    armed.current = true;
    hush();
    window.clearTimeout(homeTimer.current);
    if (runRef.current) {
      pausedRef.current = true;
      setPaused(true);
      setTabRequest({ tab: "messages", n: Date.now() });
    }
    setReplyOpen(false);
    setPanel("open");
    setOrbState((st) => (st === "pointing" || st === "unsure" || st === "pleased" ? "resting" : st));
    setFlight((f) => ({ n: f.n + 1, kind: "open" }));
  }, [hush, setPanel]);

  /** Closes the panel: it folds into the launcher; the orb drops into its seat, or flies back to the paused goal. */
  const closePanel = React.useCallback(
    (focusBack = true) => {
      if (panelRef.current !== "open") return;
      pausedRef.current = false;
      setPaused(false);
      setAskNote(null);
      setPanel("closing");
      setOrbState(runRef.current ? "pointing" : "resting");
      setFlight((f) => ({ n: f.n + 1, kind: "close" }));
      if (focusBack && !runRef.current) requestAnimationFrame(homeFocus);
    },
    [setPanel, homeFocus],
  );
  const folded = React.useCallback(() => {
    if (panelRef.current === "closing") setPanel("closed");
  }, [setPanel]);

  const value = React.useMemo<GuideContextValue>(
    () => ({ start, stop, ask: (t: string) => void askText(t), active: run?.plan.key ?? null, hidden, setHidden, open: () => (panelSlot ? openPanel() : setAsk("open")) }),
    [start, stop, askText, run, hidden, setHidden, panelSlot, openPanel],
  );

  replyOpenRef.current = replyOpen;
  const shownState: GuideOrbState = (ask === "open" || replyOpen || panel === "open") && orbState === "resting" ? "listening" : orbState;

  const slot: GuidePanelSlotProps | null = panelSlot
    ? {
        open: panel === "open",
        closing: panel === "closing",
        surface,
        words: { helper: words.helper },
        refs: { panel: panelEl, launcher: launcherRef, seat: seatRef, orbSlot: slotRef },
        onToggle: () => (panelRef.current === "open" ? closePanel() : openPanel()),
        onClose: () => closePanel(),
        onPress: () => (armed.current = true),
        orbAway: Boolean(run) || Boolean(target),
        tabRequest,
        suggestions,
        onStart: (key) => start(key),
        onAsk: (t) => void askText(t),
        canType: Boolean(understand),
        note: askNote,
        clearNote: () => setAskNote(null),
        setNote: (text) => setAskNote({ text }),
        messages,
        goal: run ? { name: run.plan.name ?? "", paused } : null,
        onKeepGoing: () => closePanel(false),
        onStopGoal: () => end("stopped"),
        onHide: () => setHidden(true),
        listen: canListen ? { recording: micState === "recording", busy: micState === "working", toggle: toggleListen, talk: words.talk, stop: words.stopTalk, listening: words.listening } : undefined,
        heard,
      }
    : null;

  return (
    <GuideContext.Provider value={value}>
      {/* The helper's place in the page: first, so the orb comes early in the Tab order. Its parts
          are fixed, so this box takes no room (display: contents). */}
      <div ref={setRoot} data-guide-root="" className="contents" />
      {children}
      {mounted && enabled && !hidden && root ? (
        <GuideOverlay
          root={root}
          surface={surface}
          words={words}
          state={shownState}
          target={target}
          flight={flight}
          flightDone={flightDone}
          cloud={cloud}
          replyOpen={replyOpen}
          setReplyOpen={setReplyOpen}
          said={said}
          running={Boolean(run)}
          ask={ask}
          setAsk={setAsk}
          askNote={askNote}
          clearAskNote={() => {
            setAskNote(null);
            if (!run) setOrbState("resting");
          }}
          suggestions={suggestions}
          canType={Boolean(understand)}
          onSuggestion={start}
          onAsk={(t) => void askText(t)}
          onStop={stop}
          onHide={() => setHidden(true)}
          onPress={() => (armed.current = true)}
          voice={{ canSpeak: Boolean(speakText) && voiceOk, soundOn, toggleSound, canListen, micState, toggleListen, heard }}
          orbButton={orbButton}
          renderOrb={renderOrb}
          panel={slot ? { node: panelSlot!(slot), state: panel, el: panelEl, seat: seatRef, slot: slotRef, onFolded: folded, onClose: () => closePanel() } : null}
        />
      ) : null}
    </GuideContext.Provider>
  );
}

/** The same component under the name its role reads as: the provider at the app's root. */
export const GuideProvider = Guide;

/* ---- The overlay: orb, cloud, spotlight, ask box, live region ------------------------------------ */

type OverlayProps = {
  root: HTMLElement;
  surface: GuideSurface;
  words: GuideWords;
  state: GuideOrbState;
  target: TargetView | null;
  flight: Flight;
  flightDone: React.MutableRefObject<(() => void) | null>;
  cloud: CloudContent | null;
  replyOpen: boolean;
  setReplyOpen: (open: boolean) => void;
  said: string;
  running: boolean;
  ask: "closed" | "peek" | "open";
  setAsk: (a: "closed" | "peek" | "open") => void;
  askNote: GuidePanelNote | null;
  clearAskNote: () => void;
  suggestions: GuideSuggestion[];
  canType: boolean;
  onSuggestion: (key: string) => void;
  onAsk: (text: string) => void;
  onStop: () => void;
  onHide: () => void;
  onPress: () => void;
  voice: { canSpeak: boolean; soundOn: boolean; toggleSound: () => void; canListen: boolean; micState: "idle" | "recording" | "working" | "denied"; toggleListen: () => void; heard: { text: string; n: number } | null };
  orbButton: React.MutableRefObject<HTMLButtonElement | null>;
  renderOrb?: (props: GuideOrbRenderProps) => React.ReactNode;
  panel: OverlayPanel | null;
};

/** The open modal <dialog> on top, if any: the helper is drawn inside it so it stays above and usable. */
function topModal(): HTMLElement | null {
  const open = Array.from(document.querySelectorAll("dialog[open]")).filter((d) => {
    try {
      return d.matches(":modal");
    } catch {
      return false;
    }
  });
  return (open[open.length - 1] as HTMLElement | undefined) ?? null;
}

function GuideOverlay(props: OverlayProps) {
  const { root, surface, words, state, target, flight, flightDone, cloud, replyOpen, setReplyOpen, said, running, ask, setAsk, askNote, clearAskNote, suggestions, canType, onSuggestion, onAsk, onStop, onHide, onPress, voice, orbButton, renderOrb, panel } = props;
  const panelOpen = panel?.state === "open";
  /** The orb is in the air: the beam and the bubble wait for it to land. */
  const flying = React.useRef(false);
  const scaleRef = React.useRef<HTMLSpanElement | null>(null);
  const squashRef = React.useRef<HTMLSpanElement | null>(null);
  const [host, setHost] = React.useState<HTMLElement | null>(null);
  const [look, setLook] = React.useState({ x: 0, y: 0 });
  const orbWrap = React.useRef<HTMLDivElement | null>(null);
  const cloudRef = React.useRef<HTMLDivElement | null>(null);
  const ring = React.useRef<HTMLDivElement | null>(null);
  const beamLight = React.useRef<HTMLDivElement | null>(null);
  const [beamRadius, setBeamRadius] = React.useState(4);
  const beamTheme = usePageTheme();
  const reducedMotion = useReducedMotion();
  const loopsRef = React.useRef<SVGSVGElement | null>(null);
  // The bubble is drawn again when the helper moves into or out of a modal dialog (the search): a new
  // key then measures the new element, so its size follows its words again.
  const glide = useGlide(cloud ? (host && host !== root ? "cloud-in-dialog" : "cloud") : null);
  const askRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const replyRef = React.useRef<HTMLInputElement | null>(null);
  const pos = React.useRef<{ x: number; y: number } | null>(null);
  const side = React.useRef<Side | undefined>(undefined);
  const [text, setText] = React.useState("");
  const peekTimer = React.useRef<number | undefined>(undefined);
  const askId = React.useId();
  const cloudId = React.useId();

  // Where to draw: the body, or the open modal dialog on top.
  React.useEffect(() => {
    const update = () => setHost(topModal() ?? root);
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    return () => observer.disconnect();
  }, [root]);

  /** Home: the launcher's seat when there is a panel; else the bottom end corner, 16 in on a phone and 24 from 640. */
  const home = React.useCallback(() => {
    const seat = panel?.seat.current;
    if (seat) {
      const r = seat.getBoundingClientRect();
      return { x: r.left + r.width / 2 - ORB / 2, y: r.top + r.height / 2 - ORB / 2 };
    }
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const inset = vw >= 640 ? readSpace("space-24", 24) : readSpace("space-16", 16);
    const rtl = document.documentElement.dir === "rtl";
    return { x: rtl ? inset : vw - inset - ORB, y: vh - inset - ORB };
  }, []);

  /**
   * What must stay clear around a target: the controls, headings and paragraphs in view near it (never
   * the target itself or the helper). Measured again only when the target, its place or the bubble's
   * size changes, not every frame.
   */
  const avoidCache = React.useRef<{ key: string; boxes: Box[] }>({ key: "", boxes: [] });
  const avoidNear = React.useCallback((el: Element, box: Box) => {
    const c = cloudRef.current;
    const key = `${Math.round(box.x)},${Math.round(box.y)},${Math.round(box.w)},${c?.offsetWidth},${c?.offsetHeight},${window.innerWidth},${window.innerHeight}`;
    if (avoidCache.current.key === key) return avoidCache.current.boxes;
    const reach = 320;
    const boxes: Box[] = [];
    for (const n of Array.from(document.querySelectorAll(`${INTERACTIVE}, h1, h2, h3, main p`))) {
      if (n === el || el.contains(n) || n.contains(el) || n.closest('[data-rssb="guide"]')) continue;
      const r = n.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < box.y - reach || r.top > box.y + box.h + reach || r.right < box.x - reach * 1.5 || r.left > box.x + box.w + reach * 1.5) continue;
      // A paragraph is kept clear by its words only (its box can span the column).
      if (n.tagName === "P") {
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const t of Array.from(range.getClientRects()).slice(0, 3)) boxes.push({ x: t.left, y: t.top, w: t.width, h: t.height });
      } else boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height });
      if (boxes.length > 80) break;
    }
    avoidCache.current = { key, boxes };
    return boxes;
  }, []);

  /** The layout for the current target, read now. */
  const layout = React.useCallback(() => {
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const c = cloudRef.current;
    const size = c ? { w: c.offsetWidth, h: c.offsetHeight } : null;
    // The panel is open: the orb sits in its header, the bubble waits, the beam stays faint on a paused goal's target.
    const slotEl = panelOpen ? panel?.slot.current : null;
    if (slotEl) {
      const r = slotEl.getBoundingClientRect();
      const orb = { x: r.left + r.width / 2 - ORB / 2, y: r.top + r.height / 2 - ORB / 2, w: ORB, h: ORB };
      const box = target && target.el.isConnected && target.ring !== false ? boxOf(target.el, target.tight) : null;
      return { orb, cloud: null, cloudSide: "top" as CloudSide, box, faint: true, header: true };
    }
    if (!target || !target.el.isConnected) {
      const h = home();
      const orb = { x: h.x, y: h.y, w: ORB, h: ORB };
      if (!size) return { orb, cloud: null, cloudSide: "top" as CloudSide, box: null };
      const cloudBox = cloudAt(orb, "top", size.w, size.h, vw, vh);
      return { orb, cloud: cloudBox, cloudSide: "top" as CloudSide, box: null };
    }
    const box = boxOf(target.el, target.tight);
    const l = placeGuide(box, size, vw, vh, { prefer: target.place, rtl: document.documentElement.dir === "rtl", keep: side.current, avoid: target.el.closest("main") ? avoidNear(target.el, box) : undefined });
    side.current = l.side;
    // The target's own focus ring already shows (focus moved to it from the keyboard): the
    // spotlight keeps only its pulse, so the two rings never stack.
    const focused = target.el instanceof HTMLElement && target.el.matches(":focus-visible");
    const radius = target.tight ? 0 : Math.min(parseFloat(getComputedStyle(target.el).borderTopLeftRadius) || 0, readSpace("space-8", 8));
    return { ...l, box: target.ring === false ? null : box, look: box, focused, radius };
  }, [target, home, panelOpen, panel?.slot]);

  /** Writes a layout to the DOM (no React render per frame). */
  const paint = React.useCallback(
    (l: ReturnType<typeof layout>, moveOrb: boolean) => {
      const w = orbWrap.current;
      if (w && moveOrb) {
        w.style.left = `${l.orb.x}px`;
        w.style.top = `${l.orb.y}px`;
        pos.current = { x: l.orb.x, y: l.orb.y };
      }
      const sc = scaleRef.current;
      if (sc) sc.style.transform = "header" in l && l.header ? "scale(1.4)" : "";
      const c = cloudRef.current;
      if (c && !l.cloud) c.style.visibility = "hidden";
      if (c && l.cloud) {
        c.style.left = `${l.cloud.x}px`;
        c.style.top = `${l.cloud.y}px`;
        c.dataset.side = l.cloudSide;
        const along = l.cloudSide === "top" || l.cloudSide === "bottom" ? l.orb.x + l.orb.w / 2 - l.cloud.x : l.orb.y + l.orb.h / 2 - l.cloud.y;
        c.style.setProperty("--guide-arrow", `${Math.round(along)}px`);
        c.style.visibility = flying.current ? "hidden" : "visible";
      }
      const r = ring.current;
      if (r) {
        if (l.box) {
          const pad = readSpace("space-4", 4) - 1;
          const w = l.box.w + pad * 2;
          const h = l.box.h + pad * 2;
          r.style.display = "block";
          // Faint while the panel is open over a paused goal; hidden while the orb is in the air.
          r.style.opacity = "faint" in l && l.faint ? "0.35" : "";
          r.style.visibility = flying.current && !("faint" in l && l.faint) ? "hidden" : "visible";
          r.style.left = `${l.box.x - pad}px`;
          r.style.top = `${l.box.y - pad}px`;
          r.style.width = `${w}px`;
          r.style.height = `${h}px`;
          // A small radius: the target's own, else radius-sm; never a big rounded box.
          r.style.borderRadius = "radius" in l && l.radius ? `${l.radius}px` : "var(--rssb-radius-sm)";
          // The beam takes the same corner as the edge.
          const corner = "radius" in l && l.radius ? l.radius : readSpace("radius-sm", 4);
          setBeamRadius((was) => (was === corner ? was : corner));
        } else r.style.display = "none";
      }
      const seen = "look" in l && l.look ? l.look : l.box;
      if (seen) {
        const dx = seen.x + seen.w / 2 - (l.orb.x + ORB / 2);
        const dy = seen.y + seen.h / 2 - (l.orb.y + ORB / 2);
        const len = Math.hypot(dx, dy) || 1;
        const nx = Math.round((dx / len) * 10) / 10;
        const ny = Math.round((dy / len) * 10) / 10;
        setLook((p) => (p.x === nx && p.y === ny ? p : { x: nx, y: ny }));
      } else setLook((p) => (p.x === 0 && p.y === 0 ? p : { x: 0, y: 0 }));
    },
    [],
  );

  // A flight: from where the orb is to its new place. One orb element throughout: its place is set to
  // the destination and it is drawn back to where it was (a transform) and let go, so it never jumps.
  // fly: a gentle arc of three duration-fast steps on ease-standard. leap: it gathers itself (a small
  // squash, the eyes on where it goes), hops out over the panel's edge on an arc, and the panel folds
  // into the launcher the moment the orb clears it; it lands with a small settle. open: the panel grows
  // out of the launcher and the orb rises into its header a beat later. close and home: back to the
  // seat (or to a paused goal) with a settle. Under reduced motion: no flight, no squash, no growing;
  // the orb fades in where it should be.
  React.useLayoutEffect(() => {
    const w = orbWrap.current;
    if (!w) return;
    side.current = undefined;
    const kind = flight.kind;
    const reduced = prefersReducedMotion();
    const m = guideMotion();
    const panelNode = panel?.el.current ?? null;
    // Where the orb is seen now (mid-flight too), before anything moves.
    const seen = w.getBoundingClientRect();
    const from = pos.current ? (w.getAnimations().length ? { x: seen.left, y: seen.top } : pos.current) : null;
    w.getAnimations().forEach((a) => a.cancel());
    squashRef.current?.getAnimations().forEach((a) => a.cancel());
    if (kind === "open") panelNode?.getAnimations().forEach((a) => a.cancel());
    const panelBox = panelNode?.getBoundingClientRect() ?? null;
    const l = layout();
    flying.current = false;
    paint(l, true);
    const to = { x: l.orb.x, y: l.orb.y };
    const finish = () => {
      flying.current = false;
      flightDone.current?.();
    };
    let raf = 0;
    let timer: number | undefined;
    const canAnimate = typeof w.animate === "function";
    let foldStarted = false;
    const fold = () => {
      if (foldStarted) return;
      foldStarted = true;
      if (!panelNode || reduced || !canAnimate) return panel?.onFolded();
      const a = panelNode.animate([{ opacity: 1, transform: "none" }, { opacity: 0.35, transform: "scale(0.45)", offset: 0.55 }, { opacity: 0, transform: "scale(0.12)" }], { duration: m.fold, easing: m.easing, fill: "forwards" });
      a.onfinish = () => panel?.onFolded();
    };
    const cleanup = () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
    // The panel grows out of the launcher, or folds back into it.
    if (kind === "open" && panelNode && !reduced && canAnimate) panelNode.animate([{ opacity: 0, transform: "scale(0.12)" }, { opacity: 1, transform: "none" }], { duration: m.open, easing: m.openEasing });
    if (kind === "close") fold();
    if (!from || (Math.abs(from.x - to.x) < 1 && Math.abs(from.y - to.y) < 1) || !canAnimate) {
      if (kind === "leap") fold();
      finish();
      return cleanup;
    }
    if (reduced) {
      if (kind === "leap") fold();
      const a = w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: m.fast, easing: m.easing });
      a.onfinish = finish;
      return cleanup;
    }
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    const dist = Math.hypot(dx, dy);
    flying.current = true;
    paint(l, true);
    // The eyes lead: they look the way it goes first.
    setLook({ x: Math.round((-dx / (dist || 1)) * 10) / 10, y: Math.round((-dy / (dist || 1)) * 10) / 10 });
    if (kind === "fly") {
      const lift = Math.min(80, dist * 0.25);
      const a = w.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: `translate(${dx / 2}px, ${dy / 2 - lift}px)`, offset: 0.5 },
          { transform: "translate(0, 0)" },
        ],
        { duration: m.fast * 3, easing: m.easing, delay: 60, fill: "backwards" },
      );
      a.onfinish = finish;
      return cleanup;
    }
    // An arc: a quadratic curve whose top is above both ends (over the panel's edge), sampled densely
    // so the one easing runs along the whole path.
    const lift = kind === "open" ? Math.min(24, dist * 0.2) : clamp(dist * 0.2, 40, 120);
    const cx = dx / 2;
    const cy = Math.min(dy, 0) - lift;
    const frames: Keyframe[] = [];
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      const x = (1 - t) * (1 - t) * dx + 2 * (1 - t) * t * cx;
      const y = (1 - t) * (1 - t) * dy + 2 * (1 - t) * t * cy;
      frames.push({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`, offset: t });
    }
    const leap = kind === "leap";
    const duration = kind === "open" ? m.open : clamp(m.leap * (0.6 + (0.5 * dist) / 1000), 360, m.leap * 1.4);
    const delay = leap ? m.gather : kind === "open" ? 60 : 0;
    // The size (56 in the header, 40 elsewhere) changes along the flight, not before it.
    const sc = scaleRef.current;
    if (sc) {
      sc.style.transitionDelay = `${delay}ms`;
      sc.style.transitionDuration = `${Math.round(kind === "open" ? duration : duration * 0.7)}ms`;
    }
    const squash = squashRef.current;
    if (squash && leap) {
      // Gathers itself: a few percent of squash toward the ground, then a stretch as it pushes off.
      squash.animate(
        [
          { transform: "scale(1, 1)" },
          { transform: "scale(1.07, 0.92)", offset: m.gather / (m.gather + duration * 0.4) },
          { transform: "scale(0.95, 1.05)", offset: (m.gather + duration * 0.15) / (m.gather + duration * 0.4) },
          { transform: "scale(1, 1)" },
        ],
        { duration: m.gather + duration * 0.4, easing: "ease-out" },
      );
    }
    const a = w.animate(frames, { duration, delay, easing: kind === "open" ? m.openEasing : m.leapEasing, fill: "backwards" });
    a.onfinish = () => {
      // Lands: a small settle, then the beam and the bubble.
      if (squash && kind !== "open") squash.animate([{ transform: "scale(1.06, 0.94)" }, { transform: "scale(1, 1)" }], { duration: m.settle, easing: m.settleEasing });
      finish();
    };
    if (leap && panelBox) {
      // The panel folds as the orb clears its edge (and at the latest a little past half way).
      const watch = () => {
        const r = w.getBoundingClientRect();
        if (!overlaps({ x: r.left, y: r.top, w: r.width, h: r.height }, { x: panelBox.left, y: panelBox.top, w: panelBox.width, h: panelBox.height })) return fold();
        raf = requestAnimationFrame(watch);
      };
      raf = requestAnimationFrame(watch);
      timer = window.setTimeout(fold, delay + duration * 0.6);
    } else if (leap) fold();
    return cleanup;
    // A flight is asked for by flight changing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flight, host]);

  // Follow the target on scroll and resize, and keep the cloud placed (no flight, no animation).
  React.useEffect(() => {
    let frame = 0;
    let last = "";
    const tick = () => {
      const l = layout();
      const key = `${l.orb.x},${l.orb.y},${l.cloud?.x},${l.cloud?.y},${l.cloud?.w},${l.cloud?.h},${l.box?.x},${l.box?.y},${l.box?.w},${l.box?.h},${"focused" in l ? l.focused : ""},${flying.current},${"header" in l ? l.header : ""}`;
      if (key !== last) {
        const animating = orbWrap.current?.getAnimations().length;
        paint(l, !animating);
        last = key;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [layout, paint, cloud]);

  // The beam is the target's highlight: its own focus ring does not show at the same time.
  React.useEffect(() => {
    const el = target && target.ring !== false && target.el instanceof HTMLElement ? target.el : null;
    if (!el) return;
    const before = el.style.outline;
    el.style.outline = "none";
    return () => {
      el.style.outline = before;
    };
  }, [target]);

  // The speech loops: one or two thin lines round the orb that wobble while it speaks (with the
  // sound's loudness when there is sound, else a gentle scripted wobble while the words are new)
  // and lean in while it listens; they settle to nothing within 300 ms. A steady thin ring under
  // reduced motion.
  const talkUntil = React.useRef(0);
  const lastText = React.useRef("");
  React.useEffect(() => {
    const t = cloud?.text ?? "";
    if (t && t !== lastText.current) talkUntil.current = performance.now() + 500 + t.split(/\s+/).length * 220;
    lastText.current = t;
  }, [cloud?.text]);
  React.useEffect(() => {
    const svg = loopsRef.current;
    if (!svg) return;
    const paths = Array.from(svg.querySelectorAll("path"));
    const reduced = prefersReducedMotion();
    let frame = 0;
    let amount = 0;
    const draw = (now: number) => {
      const listening = state === "listening";
      const talking = now < talkUntil.current || state === "speaking";
      const level = level0(now, talking, listening);
      const goal = talking || listening ? 1 : 0;
      amount += (goal - amount) * (goal ? 0.18 : 0.25);
      paths.forEach((p, i) => {
        if (amount < 0.02) {
          p.setAttribute("opacity", "0");
          return;
        }
        const r = (listening ? 22 : 24) + i * 3;
        if (reduced) {
          p.setAttribute("d", circlePath(r, () => 0));
          p.setAttribute("opacity", String(0.6 * amount));
          return;
        }
        const t = now / 1000;
        p.setAttribute("d", circlePath(r + level * 2, (a) => amount * level * (1.1 * Math.sin(3 * a + t * (2.1 + i)) + 0.6 * Math.sin(5 * a - t * (1.3 + i * 0.7)))));
        p.setAttribute("opacity", String((0.7 - i * 0.35) * amount));
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [state]);

  // Escape stops the plan or closes the ask box; focus goes back to the orb.
  React.useEffect(() => {
    if (!running && ask === "closed" && !panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // The panel open: Escape closes it (a paused goal goes on) and focus returns to the launcher.
      if (panelOpen && panel) {
        panel.onClose();
        requestAnimationFrame(() => (document.querySelector('[data-rssb="guide"] [data-part="launcher"]') as HTMLElement | null)?.focus({ preventScroll: true }));
        return;
      }
      if (running) onStop();
      else {
        setAsk("closed");
        clearAskNote();
        orbButton.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [running, ask, onStop, setAsk, clearAskNote, orbButton, panelOpen, panel]);

  // A press outside the open ask box closes it.
  React.useEffect(() => {
    if (ask !== "open" || panel) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (askRef.current?.contains(t) || orbWrap.current?.contains(t)) return;
      setAsk("closed");
      clearAskNote();
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [ask, setAsk, clearAskNote, panel]);

  React.useEffect(() => {
    if (ask === "open") requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, [ask]);
  React.useEffect(() => {
    if (replyOpen) requestAnimationFrame(() => replyRef.current?.focus({ preventScroll: true }));
  }, [replyOpen]);
  // What the microphone heard goes in the field, to see and correct before Enter.
  React.useEffect(() => {
    if (!voice.heard) return;
    setText(voice.heard.text);
    requestAnimationFrame(() => (replyRef.current ?? inputRef.current)?.focus({ preventScroll: true }));
  }, [voice.heard]);

  if (!host) return null;

  const atHome = !target && !running;
  const openPeek = () => {
    window.clearTimeout(peekTimer.current);
    if (atHome && ask === "closed") setAsk("peek");
  };
  const closePeek = () => {
    window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => {
      if (ask === "peek") setAsk("closed");
    }, 300);
  };
  const showAsk = !panel && atHome && ask !== "closed" && !cloud;
  const pills = askNote?.choices ?? (askNote?.offer ? [askNote.offer] : suggestions);
  /** With a panel, the orb is a control only while it is out helping (then pressing it opens the reply field); in its seat or the header the launcher is the control. */
  const free = !panel || (!panelOpen && (running || Boolean(target)));
  const s = bubbleColours[surface];

  return createPortal(
    <div data-rssb="guide" data-surface={surface} className="font-sans">
      {/* The helper's home (the panel slot): its launcher and panel, drawn under the orb. */}
      {panel?.node}
      {/* The orb: a button named "Helper", 44 across (40 drawn), with its speech loops. With a panel it is one element with three homes: the launcher's seat, the panel's header (drawn 56) and the page. */}
      <div ref={orbWrap} data-part="orb-wrap" data-home={panelOpen ? "panel" : running || target ? "page" : "seat"} className={cn("fixed z-toast", free ? "" : "pointer-events-none")} style={{ left: home().x, top: home().y }}>
        <svg ref={loopsRef} data-part="loops" aria-hidden="true" viewBox="-36 -36 72 72" className={cn("pointer-events-none absolute -inset-16 overflow-visible", colours.loops.fg)} focusable="false">
          <path data-loop="0" fill="none" stroke="currentColor" strokeWidth={1.25} opacity={0} />
          <path data-loop="1" fill="none" stroke="currentColor" strokeWidth={1} opacity={0} />
        </svg>
        <span ref={scaleRef} className="block [transition:transform_var(--rssb-duration-guide-open)_var(--rssb-ease-guide-open)] motion-reduce:transition-none">
        <span ref={squashRef} className="block origin-bottom">
        <button
          ref={orbButton}
          type="button"
          inert={!free || undefined}
          aria-label={panel ? words.talkTo : words.helper}
          aria-expanded={!panel && atHome ? ask === "open" : undefined}
          aria-controls={showAsk ? askId : cloud ? cloudId : undefined}
          aria-haspopup={!panel && atHome ? "dialog" : undefined}
          data-state={state}
          onClick={() => {
            onPress();
            if (running || cloud) {
              setReplyOpen(true);
              return;
            }
            if (ask === "open") {
              setAsk("closed");
              clearAskNote();
            } else setAsk("open");
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && !panel) openPeek();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse" && !panel) closePeek();
          }}
          onFocus={(e) => {
            if (!panel && e.currentTarget.matches(":focus-visible")) openPeek();
          }}
          onBlur={(e) => {
            if (ask === "peek" && !askRef.current?.contains(e.relatedTarget as Node)) closePeek();
          }}
          className="relative flex size-[calc(var(--rssb-space-40)+var(--rssb-space-4))] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 focus-visible:focus-ring"
        >
          <GuideOrb state={state} look={look} render={renderOrb} />
        </button>
        </span>
        </span>
      </div>

      {/* The ask box: the bubble's small language: three small pills and one line to type in. */}
      {showAsk ? (
        <div
          ref={askRef}
          id={askId}
          data-part="ask"
          role="dialog"
          aria-label={words.helper}
          onPointerEnter={openPeek}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") closePeek();
          }}
          className={cn(
            "fixed bottom-[calc(var(--rssb-space-16)+var(--rssb-space-48)+var(--rssb-space-4))] end-16 z-toast flex w-max max-w-[min(calc(var(--rssb-space-48)*5+var(--rssb-space-32)),calc(100vw-var(--rssb-space-32)))] flex-col gap-8 rounded-md border px-12 py-8 sm:bottom-[calc(var(--rssb-space-24)+var(--rssb-space-48)+var(--rssb-space-4))] sm:end-24",
            s.bg,
            s.fg,
            s.border,
          )}
        >
          {askNote ? (
            <p data-part="note" role="status" className="m-0 text-label-sm">
              {askNote.text}
            </p>
          ) : null}
          {askNote?.replies?.length ? (
            <div data-part="replies" className="flex flex-wrap gap-4">
              {askNote.replies.map((r) => (
                <Pill key={r} surface={surface} onClick={() => onAsk(r)}>
                  {r}
                </Pill>
              ))}
            </div>
          ) : null}
          {pills.length && !askNote?.replies?.length ? (
            <ul data-part="suggestions" aria-label={words.suggestions} className="m-0 flex list-none flex-wrap gap-4 p-0">
              {pills.map((p) => (
                <li key={p.plan}>
                  <Pill surface={surface} onClick={() => onSuggestion(p.plan)}>
                    {p.label}
                  </Pill>
                </li>
              ))}
            </ul>
          ) : null}
          {ask === "open" && canType ? (
            <LineField
              ref={inputRef}
              surface={surface}
              listen={voice.canListen ? { recording: voice.micState === "recording", busy: voice.micState === "working", toggle: voice.toggleListen, talk: words.talk, stop: words.stopTalk, listening: words.listening } : undefined}
              label={words.ask}
              send={words.send}
              value={text}
              onChange={(v) => {
                setText(v);
                if (askNote) clearAskNote();
              }}
              onSubmit={() => {
                if (text.trim()) onAsk(text);
              }}
            />
          ) : null}
          {ask === "open" ? (
            <button type="button" onClick={onHide} className={cn("self-end rounded-sm border-0 bg-transparent p-0 text-label-xs underline focus-visible:focus-ring", s.muted)}>
              {words.hide}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* The bubble: one small box for the whole exchange; it changes size smoothly as its words change. */}
      {cloud && !panelOpen ? (
        <div ref={cloudRef} id={cloudId} data-part="cloud" role="dialog" aria-label={words.helper} className="group/cloud invisible fixed z-toast">
          <BubbleArrow surface={surface} />
          <div
            ref={glide.frameRef as React.RefObject<HTMLDivElement>}
            data-part="bubble"
            style={glide.style}
            onClick={(e) => {
              if (!(e.target as Element).closest("button, input, form")) setReplyOpen(true);
            }}
            className={cn("relative overflow-hidden rounded-md border transition-[width,height] duration-fast ease-standard motion-reduce:transition-none", s.bg, s.fg, s.border)}
          >
            <div ref={glide.contentRef as React.RefObject<HTMLDivElement>} className={cn("flex w-max flex-col gap-8 px-12 py-8", BUBBLE_MAX)}>
              <div className="flex items-start gap-4">
                <p data-part="say" className="m-0 min-w-0 flex-1 text-label-sm">
                  {cloud.text}
                </p>
                {voice.canSpeak ? (
                  <button
                    type="button"
                    data-part="sound"
                    aria-label={voice.soundOn ? words.mute : words.unmute}
                    aria-pressed={!voice.soundOn}
                    onClick={voice.toggleSound}
                    className={cn("-my-4 inline-flex size-24 shrink-0 items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:focus-ring", s.muted)}
                  >
                    <Icon name={voice.soundOn ? "volume-high" : "volume-slash"} size={16} />
                  </button>
                ) : null}
                {running ? (
                  <button type="button" aria-label={words.stop} onClick={onStop} className={cn("-my-4 -me-8 inline-flex size-24 shrink-0 items-center justify-center rounded-sm border-0 bg-transparent p-0 focus-visible:focus-ring", s.muted)}>
                    <Icon name="close" size={16} />
                  </button>
                ) : null}
              </div>
              {cloud.replies?.length ? (
                <div data-part="replies" className="flex gap-4">
                  {cloud.replies.slice(0, 2).map((r) => (
                    <Pill key={r.label} surface={surface} onClick={r.run}>
                      {r.label}
                    </Pill>
                  ))}
                </div>
              ) : null}
              {replyOpen && canType ? (
                <LineField
                  ref={replyRef}
                  part="reply"
                  surface={surface}
                  listen={voice.canListen ? { recording: voice.micState === "recording", busy: voice.micState === "working", toggle: voice.toggleListen, talk: words.talk, stop: words.stopTalk, listening: words.listening } : undefined}
                  label={words.reply}
                  send={words.send}
                  value={text}
                  onChange={setText}
                  onSubmit={() => {
                    if (text.trim()) {
                      onAsk(text);
                      setText("");
                    }
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* The beam: light from behind the target. A 1 pixel soft edge, and the border-beam library's travelling
          light on it (its blue and violet palette, colours held still), cut so that only the edge and what
          spills outside it show: nothing is drawn over the target. It never blocks the pointer and never
          dims the page. Reduced motion and forced colours: the edge only, with a still halo. */}
      <div ref={ring} data-part="spotlight" aria-hidden="true" className={cn("pointer-events-none fixed z-toast hidden border forced-colors:border-[Highlight] shadow-guide-beam-aura motion-reduce:shadow-guide-beam-halo forced-colors:shadow-none", colours.beam.border)}>
        <div ref={beamLight} data-part="beam-light" className="absolute -inset-32 motion-reduce:hidden forced-colors:hidden" style={BEAM_CUT}>
          {target && target.ring !== false && !reducedMotion ? (
            <BorderBeam size="md" colorVariant="ocean" staticColors theme={beamTheme} borderRadius={beamRadius} duration={2.8} css={BEAM_OUTWARD} style={BEAM_BOX}>
              <div style={BEAM_FILL} />
            </BorderBeam>
          ) : null}
        </div>
      </div>

      {/* One polite live region: each sentence once (remarks are not read out). */}
      <p data-part="live" role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {said}
      </p>
    </div>,
    host,
  );
}

/** The travelling light's own box: exactly the edge, inside a wrapper that reaches space-32 outside it. */
const BEAM_BOX: React.CSSProperties = { position: "absolute", inset: "var(--rssb-space-32)", display: "block" };

/** The glow, outside. The library keeps its glow inside the box it wraps; a highlight here must never
    fall on the target. So its inner glow is switched off and its bloom layer is turned outward: the layer
    is made space-24 larger than the edge and carries a soft shadow that hugs the edge from outside, in the
    helper's light colours (shadow-guide-beam-glow); the library's own turning angle sweeps it round with
    the travelling line. A faint still aura (shadow-guide-beam-aura, on the edge itself) stays all the way
    round, and the still halo (shadow-guide-beam-halo) replaces both under reduced motion. `{id}` is the library's placeholder for the instance. */
const BEAM_SWEEP = "conic-gradient(from var(--beam-angle-{id}), transparent 0%, transparent 34%, var(--rssb-text-primary) 64%, var(--rssb-text-primary) 76%, transparent 96%, transparent 100%)";
const BEAM_OUTWARD = `
[data-beam="{id}"] { overflow: visible !important; --beam-inner-opacity: 0; --beam-bloom-opacity: 2.94; }
[data-beam="{id}"]::after { clip-path: none !important; }
[data-beam="{id}"] [data-beam-bloom] {
  inset: calc(-1 * var(--rssb-space-24)) !important;
  padding: 0 !important;
  background: none !important;
  filter: none !important;
  clip-path: none !important;
  -webkit-mask: ${BEAM_SWEEP} !important;
  mask: ${BEAM_SWEEP} !important;
}
[data-beam="{id}"] [data-beam-bloom]::before {
  content: "";
  position: absolute;
  inset: var(--rssb-space-24);
  border-radius: inherit;
  box-shadow: var(--rssb-shadow-guide-beam-glow);
}
`;

/** The library wraps something: an empty, see-through box the size of the edge. */
const BEAM_FILL: React.CSSProperties = { width: "100%", height: "100%", borderRadius: "inherit" };

/** Keeps the light to the edge line and everything outside it: the inside of the edge is cut away, so the
    library's inner glow never falls on the target. */
const BEAM_CUT: React.CSSProperties = {
  padding: "calc(var(--rssb-space-32) + var(--rssb-border-width))",
  WebkitMask: "linear-gradient(var(--rssb-text-primary) 0 0) content-box, linear-gradient(var(--rssb-text-primary) 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(var(--rssb-text-primary) 0 0) content-box exclude, linear-gradient(var(--rssb-text-primary) 0 0)",
};

/* ---- The bubble's small parts ---------------------------------------------------------------------- */

/** At most 220 wide (48 x 4 + 24 + 4), less the window's 32 on a phone. */
const BUBBLE_MAX = "max-w-[min(calc(var(--rssb-space-48)*4+var(--rssb-space-24)+var(--rssb-space-4)-var(--rssb-space-2)),calc(100vw-var(--rssb-space-32)))]";

/** The bubble on its dark surface (default) or on the light raised surface. */
const bubbleColours: Record<GuideSurface, { bg: string; fg: string; border: string; pill: string; muted: string }> = {
  // The dark bubble's edge (border-guide) is decorative: the same as its fill in light, a lit line
  // in dark so the chip holds on a dark page. Not a control's edge, so not in the contrast table.
  inverse: { bg: colours.default.bg, fg: colours.default.fg, border: "border-guide", pill: cn(colours.pill.bg, colours.pill.fg), muted: colours.muted.fg },
  raised: { bg: colours.raised.bg, fg: colours.raised.fg, border: colours.raised.border, pill: cn(colours.raisedPill.bg, colours.raisedPill.fg), muted: colours.raisedMuted.fg },
};

/** A really small pill: 24 high, label-sm, with a 44 hit area on touch. */
function Pill({ surface, onClick, children }: { surface: GuideSurface; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative inline-flex h-24 shrink-0 items-center whitespace-nowrap rounded-full border-0 px-8 text-label-sm focus-visible:focus-ring",
        "[@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:inset-x-0 [@media(pointer:coarse)]:after:-inset-y-[calc(var(--rssb-space-8)+var(--rssb-space-2))] [@media(pointer:coarse)]:after:content-['']",
        bubbleColours[surface].pill,
      )}
    >
      {children}
    </button>
  );
}

/** One line to type in, 24 high, with a small send arrow inside (Enter sends). */
type ListenControl = { recording: boolean; busy: boolean; toggle: () => void; talk: string; stop: string; listening: string };
const LineField = React.forwardRef<HTMLInputElement, { surface: GuideSurface; label: string; send: string; value: string; onChange: (v: string) => void; onSubmit: () => void; part?: string; listen?: ListenControl }>(function LineField({ surface, label, send, value, onChange, onSubmit, part, listen }, ref) {
  const c = bubbleColours[surface];
  return (
    <form
      data-part={part}
      className={cn("flex h-24 min-w-0 items-center gap-4 rounded-full ps-8", c.pill)}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <input
        ref={ref}
        aria-label={label}
        placeholder={listen?.recording ? listen.listening : label}
        value={value}
        maxLength={200}
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        className={cn("h-24 min-w-0 flex-1 border-0 bg-transparent p-0 text-label-sm outline-none", surface === "inverse" ? "placeholder:text-on-guide-muted" : "placeholder:text-muted")}
      />
      {listen ? (
        <button
          type="button"
          data-part="talk"
          aria-label={listen.talk}
          aria-pressed={listen.recording}
          disabled={listen.busy}
          onClick={listen.toggle}
          className={cn("inline-flex size-24 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 focus-visible:focus-ring", c.muted)}
        >
          <Icon name="microphone" size={16} variant={listen.recording ? "bold" : "linear"} />
        </button>
      ) : null}
      <button type="submit" aria-label={send} className={cn("inline-flex size-24 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 focus-visible:focus-ring", c.muted)}>
        <Icon name="arrow-right" size={16} />
      </button>
    </form>
  );
});

/** The bubble's tiny arrow toward the orb, in the bubble's fill and edge. */
function BubbleArrow({ surface }: { surface: GuideSurface }) {
  const c = bubbleColours[surface];
  return (
    <span
      data-part="arrow"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute z-[1] size-8 rotate-45 rounded-[calc(var(--rssb-space-2)/2)] border",
        c.bg,
        c.border,
        "group-data-[side=top]/cloud:-bottom-4 group-data-[side=top]/cloud:left-[var(--guide-arrow)] group-data-[side=top]/cloud:-translate-x-1/2 group-data-[side=top]/cloud:border-l-0 group-data-[side=top]/cloud:border-t-0",
        "group-data-[side=bottom]/cloud:-top-4 group-data-[side=bottom]/cloud:left-[var(--guide-arrow)] group-data-[side=bottom]/cloud:-translate-x-1/2 group-data-[side=bottom]/cloud:border-b-0 group-data-[side=bottom]/cloud:border-r-0",
        "group-data-[side=right]/cloud:-left-4 group-data-[side=right]/cloud:top-[var(--guide-arrow)] group-data-[side=right]/cloud:-translate-y-1/2 group-data-[side=right]/cloud:border-r-0 group-data-[side=right]/cloud:border-t-0",
        "group-data-[side=left]/cloud:-right-4 group-data-[side=left]/cloud:top-[var(--guide-arrow)] group-data-[side=left]/cloud:-translate-y-1/2 group-data-[side=left]/cloud:border-b-0 group-data-[side=left]/cloud:border-l-0",
      )}
    />
  );
}

export type GuideBubbleProps = {
  /** The dark helper chip (default) or the light raised surface. */
  surface?: GuideSurface;
  text: string;
  /** Up to two small replies. */
  replies?: string[];
  /** Shows the one-line reply field. */
  field?: boolean;
  /** The close control. */
  closable?: boolean;
  className?: string;
};

/** The bubble drawn on its own (a design review, the docs): the same parts the guide draws, standing still. */
export function GuideBubble({ surface = "inverse", text, replies, field, closable = true, className }: GuideBubbleProps) {
  const c = bubbleColours[surface];
  return (
    <div data-part="bubble-sample" data-surface={surface} className={cn("relative w-max", className)}>
      <div className={cn("flex w-max flex-col gap-8 rounded-md border px-12 py-8", BUBBLE_MAX, c.bg, c.fg, c.border)}>
        <div className="flex items-start gap-4">
          <p className="m-0 min-w-0 flex-1 text-label-sm">{text}</p>
          {closable ? (
            <span aria-hidden="true" className={cn("-my-4 -me-8 inline-flex size-24 shrink-0 items-center justify-center", c.muted)}>
              <Icon name="close" size={16} />
            </span>
          ) : null}
        </div>
        {replies?.length ? (
          <div className="flex gap-4">
            {replies.slice(0, 2).map((r) => (
              <Pill key={r} surface={surface} onClick={() => {}}>
                {r}
              </Pill>
            ))}
          </div>
        ) : null}
        {field ? <LineField surface={surface} label={defaultGuideWords.reply} send={defaultGuideWords.send} value="" onChange={() => {}} onSubmit={() => {}} /> : null}
      </div>
    </div>
  );
}
