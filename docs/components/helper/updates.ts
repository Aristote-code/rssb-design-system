/**
 * What changed in the design system, newest first: the helper panel's Updates tab. Each entry starts
 * a goal that shows the change ("show me what changed"), by the same plan keys the helper's flows
 * and pages use (plans.ts). Add a new entry at the top; the tab's dot shows until the person opens it.
 */
import type { GuideUpdate } from "@/registry/ui/guide-panel";
import { flowKey } from "./plans";
import { planKey } from "./understand";

export const UPDATES: GuideUpdate[] = [
  {
    id: "helper",
    date: "2026-12-02",
    title: "The helper",
    line: "Ask for a component or a task and it shows you where to go, then stays with you until it is done.",
    plan: planKey("/components/guide", "usage"),
  },
  {
    id: "gradients",
    date: "2026-12-02",
    title: "Gradients without a visible end",
    line: "Every gradient now fades along an ease curve; the hero and promo gradients were removed.",
    plan: flowKey("what-changed", "/foundations/gradients"),
  },
  {
    id: "main-button",
    date: "2026-12-02",
    title: "The main button takes the action gradient",
    line: "Every primary Button is drawn with the action gradient, as in the member portal.",
    plan: flowKey("what-changed", "/components/button"),
  },
  {
    id: "phone-flags",
    date: "2026-12-02",
    title: "Flags in the phone input",
    line: "The phone input shows each country's flag beside its calling code.",
    plan: planKey("/components/phone-input", "examples"),
  },
  {
    id: "messages",
    date: "2026-12-02",
    title: "Emails and text messages",
    line: "Write and preview RSSB emails and text messages from the same parts.",
    plan: flowKey("write-message", "/components/email"),
  },
];
