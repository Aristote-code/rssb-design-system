/**
 * The helper's plans on the docs site, rebuilt from a key (so a reload can resume one):
 *
 *   go|<href>|<section>   (1) on a phone, "Open the menu"; (2) the page in the side menu, its group
 *                         opened and scrolled into view: "Click Checkbox." (or "Take me there");
 *                         (3) on the page, a moment beside its title, then the section heading;
 *                         (4) the one control that matters there (the first install step's Copy,
 *                         the first example's Code tab, the first row of the props). Steps 1 and 2
 *                         are left out when the person is already on the page.
 *   search                the search field: "Search for any component here."
 */
import type { GuidePlan, GuideStep, GuideSuggestion } from "@/registry/ui/guide";
import flowsFile from "@/functions/helper/flows.json";
import { sectionsOf, type HelperIndex } from "./types";
import { planKey } from "./understand";

/** A flow from functions/helper/flows.json: a goal with a real end, made of waypoints. */
export type Flow = {
  id: string;
  name: string;
  goal: string;
  thing?: string;
  sections?: Record<string, string>;
  waypoints: { id: string; kind: "page" | "section" | "copy" | "code"; page: string; section?: string; optional?: boolean }[];
  done: string;
};
export const FLOWS = flowsFile.flows as Flow[];
/** The key of a flow's plan: flow|<id>|<thing> (the page and device are added when it starts). */
export const flowKey = (id: string, thing?: string | null) => `flow|${id}|${thing ?? ""}`;

export type PlanContext = { index: HelperIndex; pathname: string; push: (href: string) => void };

const isPhone = () => typeof window !== "undefined" && !window.matchMedia("(min-width: 1024px)").matches;
const visible = (el: Element | null) => (el && el.getClientRects().length > 0 ? el : null);

/** The side menu's link to a page: in the open menu drawer on a phone, in the sidebar from 1024. */
const menuLink = (href: string) => () => {
  const scope = document.querySelector('dialog[open] nav[aria-label="Documentation"]') ?? document.querySelector('.docs-sidebar nav[aria-label="Documentation"]');
  return scope?.querySelector(`a[href="${CSS.escape(href)}"]`) ?? null;
};

/** Opens the closed menu groups around the link (the menu's own disclosure buttons). */
const openGroups = (href: string) => async () => {
  const link = menuLink(href)();
  if (!link) return;
  let opened = false;
  for (let g = link.parentElement?.closest("[data-nav-group]"); g; g = g.parentElement?.closest("[data-nav-group]")) {
    const body = g.querySelector(":scope > .accordion-body");
    if (body?.getAttribute("data-state") === "closed") {
      g.querySelector<HTMLButtonElement>(":scope > button")?.click();
      opened = true;
    }
  }
  if (opened) await new Promise((r) => setTimeout(r, 320));
};

/** The first element matching selector after the heading with this id, in page order. */
const after = (id: string, selector: string, test?: (el: Element) => boolean) => () => {
  const h = document.querySelector(`main [id="${CSS.escape(id)}"]`);
  if (!h) return null;
  for (const el of Array.from(document.querySelectorAll(`main ${selector}`))) {
    if (h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && (!test || test(el))) return el;
  }
  return null;
};

const SECTION_SAY: Record<string, string> = {
  installation: "Here's how to install it.",
  usage: "Here's how to use it.",
  examples: "Here are the examples.",
  accessibility: "This is what keeps it accessible.",
  "api-reference": "These are its props.",
  "set-up-a-product": "Start here: set up your product.",
  "add-a-component": "Then add components like this.",
  "ai-tools": "Here's how to set up your AI tools.",
  "check-your-work": "This checks your code.",
  checker: "And this is what the checker does.",
  catalogue: "Find your request in this list.",
  semantic: "Use these: the semantic tokens.",
  gradients: "Here are the gradients.",
  scale: "Here's the spacing scale.",
  "same-as-figma": "Here's where ours differs from Figma.",
  write: "Write one here.",
};

/** The search, on a phone or from 1024: another way to any page, so pressing it is on the way. */
const SEARCH = 'button[aria-label="Quick search documentation"], button[aria-label="Search documentation"]';

export function planFor(key: string, ctx: PlanContext): GuidePlan | null {
  if (key === "search") {
    return {
      key,
      name: "the search",
      steps: [
        {
          id: "search",
          target: () => visible(document.querySelector('button[aria-label="Quick search documentation"]')) ?? visible(document.querySelector('button[aria-label="Search documentation"]')),
          say: "Type a name here and you'll find it.",
          waitFor: "click",
        },
      ],
    };
  }
  if (key.startsWith("flow|")) return flowPlan(key.split("|"), ctx);
  // The key gains the page the plan started on and the device ("go|href|section|start|phone"), so a
  // reload rebuilds the same steps.
  const [kind, href, sectionId, startPart, devicePart] = key.split("|");
  if (kind !== "go" || !href) return null;
  const page = ctx.index.find((p) => p.h === href);
  if (!page) return null;
  const section = sectionId ? sectionsOf(page).find((s) => s[0] === sectionId) : undefined;
  const start = startPart || ctx.pathname;
  const phone = devicePart ? devicePart === "phone" : isPhone();
  const fullKey = [kind, href, sectionId ?? "", start, phone ? "phone" : "desktop"].join("|");
  const steps: GuideStep[] = [];

  if (start !== href) {
    if (phone) {
      steps.push({ id: "open-menu", target: () => visible(document.querySelector('button[aria-label="Open navigation"]')), say: "Open the menu first: it's right here.", waitFor: "click", path: start, also: SEARCH });
    }
    steps.push({
      id: "menu-item",
      target: menuLink(href),
      reveal: openGroups(href),
      say: `${page.t} is right here: give it a click.`,
      // On a phone the menu row is as wide as the window: point at its words, so the orb sits after them.
      tight: phone,
      also: SEARCH,
      waitFor: "click",
      path: start,
      takeMeThere: { run: () => ctx.push(href) },
      missing: `I can't find ${page.t} in the menu.`,
    });
  }

  if (section) {
    steps.push({
      id: "section",
      target: () => document.querySelector(`main [id="${CSS.escape(section[0])}"]`),
      say: SECTION_SAY[section[0]] ?? `Here is ${section[1]}.`,
      waitFor: "visible",
      path: href,
      tight: true,
      pauseAt: "main h1",
    });
    if (section[0] === "installation" && page.c) {
      steps.push({ id: "control", target: after("installation", 'button[aria-label^="Copy"]'), say: page.n ? "Copy this command, and you're set." : "Copy this file into your project.", waitFor: "click", path: href });
    } else if (section[0] === "usage" && page.c) {
      steps.push({ id: "control", target: after("usage", 'button[aria-label^="Copy"]'), say: "Copy this code to start.", waitFor: "click", path: href });
    } else if (section[0] === "examples") {
      steps.push({ id: "control", target: after("examples", '[role="tab"]', (el) => el.textContent?.trim() === "Code"), say: "Open the code to see how it's built.", waitFor: "click", path: href });
    } else if (section[0] === "api-reference") {
      steps.push({ id: "control", target: after("api-reference", "tbody tr"), say: "Each row is one prop.", waitFor: "visible", path: href });
    }
  } else {
    steps.push({ id: "title", target: "main h1", say: `This is ${page.t}.`, waitFor: "visible", path: href, tight: true });
  }

  return { key: fullKey, goal: [kind, href, sectionId ?? ""].join("|"), name: page.t, steps };
}

/** A flow's plan: one step per waypoint, with the menu (and on a phone, opening it) before each page. */
function flowPlan(parts: string[], ctx: PlanContext): GuidePlan | null {
  const [, id, thingPart, startPart, devicePart] = parts;
  const flow = FLOWS.find((f) => f.id === id);
  if (!flow) return null;
  const thing = thingPart || null;
  if (flow.thing && !thing) return null;
  const start = startPart || ctx.pathname;
  const phone = devicePart ? devicePart === "phone" : isPhone();
  const steps: GuideStep[] = [];
  let at = start;
  let arrived = false;
  const titleOf = (href: string) => ctx.index.find((p) => p.h === href)?.t ?? href;
  for (const w of flow.waypoints) {
    const href = w.page === "{thing}" ? thing : w.page;
    if (!href || !ctx.index.some((p) => p.h === href)) return null;
    const sectionId = w.section === "{section}" ? flow.sections?.[href] : w.section;
    const page = ctx.index.find((p) => p.h === href)!;
    const section = sectionId ? sectionsOf(page).find((s) => s[0] === sectionId) : undefined;
    if (w.kind === "page") {
      if (at === href) continue;
      if (phone) steps.push({ id: `${w.id}-menu`, target: () => visible(document.querySelector('button[aria-label="Open navigation"]')), say: "Open the menu first: it's right here.", waitFor: "click", path: at, also: SEARCH });
      steps.push({ id: w.id, waypoint: w.id, target: menuLink(href), reveal: openGroups(href), say: `${titleOf(href)} is right here: give it a click.`, tight: phone, also: SEARCH, waitFor: "click", path: at, takeMeThere: { run: () => ctx.push(href) }, missing: `I can't find ${titleOf(href)} in the menu.` });
      at = href;
      arrived = true;
      continue;
    }
    if (!section) {
      if (w.optional) continue;
      return null;
    }
    if (w.kind === "section") {
      steps.push({ id: w.id, waypoint: w.id, target: () => document.querySelector(`main [id="${CSS.escape(section[0])}"]`), say: SECTION_SAY[section[0]] ?? `Here's ${section[1]}.`, waitFor: "visible", path: href, tight: true, ...(arrived ? { pauseAt: "main h1" } : {}) });
      arrived = false;
    } else if (w.kind === "copy") {
      steps.push({ id: w.id, waypoint: w.id, target: after(section[0], 'button[aria-label^="Copy"]'), say: page.n && section[0] === "installation" ? "Copy this command, and you're set." : "Copy this, and you're set.", waitFor: "click", path: href, optional: w.optional });
    } else {
      steps.push({ id: w.id, waypoint: w.id, target: after(section[0], '[role="tab"]', (el) => el.textContent?.trim() === "Code"), say: "Open the code to see how it's built.", waitFor: "click", path: href, optional: w.optional });
    }
  }
  if (!steps.length) return null;
  const fullKey = ["flow", id, thing ?? "", start, phone ? "phone" : "desktop"].join("|");
  return { key: fullKey, goal: flowKey(id, thing), name: thing ? titleOf(thing) : flow.name, steps, done: flow.done };
}

/** The flow and its thing in a plan key, for the judge: null for a plan that is not a flow. */
export function flowOf(key: string | null | undefined): { flow: string; thing: string | null } | null {
  if (!key) return null;
  const [kind, id, thing, , ] = key.split("|");
  if (kind === "flow") return { flow: id, thing: thing || null };
  // A plain "go" plan is the install-and-use or choose flow by another name.
  if (kind === "go") return { flow: id === "/installation" ? "set-up-product" : "choose-component", thing: id === "/installation" ? null : id };
  return null;
}

/** The three most useful things on a page: on a component page, its own sections; elsewhere, the three most used. */
export function suggestionsFor(pathname: string, index: HelperIndex): GuideSuggestion[] {
  const page = index.find((p) => p.h === pathname);
  if (page?.c) {
    return [
      { label: "Install this", hint: `Copy ${page.t} into your product`, plan: planKey(page.h, "installation") },
      page.c.includes("e") ? { label: "See examples", hint: "Live examples with their code", plan: planKey(page.h, "examples") } : { label: "See how to use it", hint: "The rules and a first example", plan: planKey(page.h, "usage") },
      page.c.includes("a") ? { label: "Check accessibility", hint: "Keyboard, screen readers and focus", plan: planKey(page.h, "accessibility") } : { label: "See its props", hint: "Every prop and its values", plan: planKey(page.h, "api-reference") },
    ];
  }
  return [
    { label: "Install the system", hint: "Tokens, the preset and the first component", plan: planKey("/installation", "set-up-a-product") },
    { label: "Find a component", hint: "Search every page of the system", plan: "search" },
    { label: "Set up my AI tools", hint: "The RSSB rules in your editor", plan: planKey("/installation", "ai-tools") },
  ];
}

/** Short words for each flow on the helper panel's Help tab. */
const FLOW_HINTS: Record<string, string> = {
  "install-and-use": "Copy it into your product and use it",
  "set-up-product": "Tokens, the preset and the helpers",
  "ai-tools": "The MCP server and the skill in your editor",
  "choose-component": "Which component does what you need",
  "build-screen": "From a request to a layout and a pattern",
  "copy-token": "A colour, a gradient or a spacing value",
  "check-a11y": "What keeps a component accessible",
  checker: "The command that checks your code",
  "write-message": "An RSSB email or text message",
  "what-changed": "Where ours differs from Figma, and why",
};
/** A flow's thing when the person is not on such a page: a sensible first page, or none (then the panel asks). */
const FLOW_DEFAULT: Record<string, string> = {
  "copy-token": "/foundations/colour",
  "write-message": "/components/email",
  "what-changed": "/foundations/gradients",
};

/** The flows for the Help tab: each starts its goal, from this page when it fits. A flow that needs a component, on a page that is not one, asks which. */
export function helpFlows(pathname: string, index: HelperIndex): { label: string; hint?: string; plan: string | null; prompt?: string }[] {
  const page = index.find((p) => p.h === pathname);
  return FLOWS.map((f) => {
    const hint = FLOW_HINTS[f.id];
    if (!f.thing) return { label: f.name, hint, plan: flowKey(f.id) };
    if (f.thing === "component" && page?.c) return { label: f.name, hint, plan: flowKey(f.id, page.h) };
    if (f.sections && pathname in f.sections) return { label: f.name, hint, plan: flowKey(f.id, pathname) };
    if (FLOW_DEFAULT[f.id]) return { label: f.name, hint, plan: flowKey(f.id, FLOW_DEFAULT[f.id]) };
    return { label: f.name, hint, plan: null, prompt: f.thing === "component" ? "Which component? Type its name above." : "What would you like to build? Say it in a few words above." };
  });
}
