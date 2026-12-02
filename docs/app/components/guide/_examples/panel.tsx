"use client";

import type { GuideSurface } from "@/registry/ui/guide";
import { GuidePanelSample, type GuidePanelTab, type GuidePanelText, type GuideSearchResult } from "@/registry/ui/guide-panel";

const SUGGESTIONS = [
  { label: "Install this", hint: "Copy Checkbox into your product", plan: "install" },
  { label: "See examples", hint: "Live examples with their code", plan: "examples" },
  { label: "Check accessibility", hint: "Keyboard, screen readers and focus", plan: "a11y" },
];
const RESULTS: GuideSearchResult[] = [
  { title: "Switch", hint: "Related to this page", plan: "switch" },
  { title: "Radio", hint: "Related to this page", plan: "radio" },
  { title: "Field", hint: "Related to this page", plan: "field" },
];
const search = () => RESULTS;
const FLOWS = [
  { label: "Install a component and use it", hint: "Copy it into your product and use it", plan: "a" },
  { label: "Set up a product from nothing", hint: "Tokens, the preset and the helpers", plan: "b" },
  { label: "Set up my AI tools", hint: "The MCP server and the skill in your editor", plan: "c" },
];
const UPDATES = [
  { id: "helper", date: "2026-12-02", title: "The helper", line: "Ask for a component or a task and it shows you where to go.", plan: "h" },
  { id: "gradients", date: "2026-12-02", title: "Gradients without a visible end", line: "Every gradient now fades along an ease curve.", plan: "g" },
];
const MESSAGES = [
  { id: 1, from: "person" as const, text: "how do I let someone pick several options?" },
  { id: 2, from: "helper" as const, text: "Use a Checkbox to let someone pick several options.", offer: { label: "Show me", plan: "x" } },
];

/** The helper's panel standing still, on one surface and tab. */
export function PanelSample({ surface, tab = "home", name, text }: { surface: GuideSurface; tab?: GuidePanelTab; name?: string; text?: Partial<GuidePanelText> }) {
  return (
    <GuidePanelSample
      name={name}
      text={text}
      surface={surface}
      tab={tab}
      suggestions={SUGGESTIONS}
      search={search}
      flows={FLOWS}
      updates={UPDATES}
      messages={MESSAGES}
      goal={tab === "messages" ? { name: "Checkbox", paused: true } : null}
      noticesHref="/components/guide#what-it-notices"
    />
  );
}

/** Both surfaces side by side, for choosing: the dark helper surface (the default) and the light one. */
export function PanelSurfaces({ tab = "home" }: { tab?: GuidePanelTab }) {
  return (
    <div className="flex w-full min-w-0 flex-wrap items-start justify-center gap-32">
      <div data-case={`panel-inverse-${tab}`} className="flex w-[calc(var(--rssb-space-48)*8+var(--rssb-space-16))] max-w-full flex-col gap-12">
        <span className="text-caption-medium text-secondary">Dark</span>
        <PanelSample surface="inverse" tab={tab} />
      </div>
      <div data-case={`panel-raised-${tab}`} className="flex w-[calc(var(--rssb-space-48)*8+var(--rssb-space-16))] max-w-full flex-col gap-12">
        <span className="text-caption-medium text-secondary">Light</span>
        <PanelSample surface="raised" tab={tab} />
      </div>
    </div>
  );
}

/** French words, which run long, and a named greeting: everything wraps, nothing is cut. */
const FRENCH: Partial<GuidePanelText> = {
  greeting: "Comment puis-je vous aider ?",
  greetingNamed: "Bonjour {name}. Comment puis-je vous aider aujourd’hui ?",
  askPlaceholder: "Posez une question ou cherchez",
  suggestionsTitle: "Pour cette page",
  searchTitle: "Chercher de l’aide",
  searchPlaceholder: "Chercher des pages",
  home: "Accueil",
  messages: "Messages",
  help: "Aide",
  updates: "Nouveautés",
};
export function PanelLongText() {
  return (
    <div lang="fr" className="w-[calc(var(--rssb-space-48)*8+var(--rssb-space-16))] max-w-full">
      <PanelSample surface="inverse" name="Marie-Claire Uwimana" text={FRENCH} />
    </div>
  );
}
