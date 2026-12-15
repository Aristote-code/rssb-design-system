"use client";

/**
 * RSSB Guide panel: the helper's home. A round launcher at the bottom end corner holds the resting
 * orb on its seat; pressing it opens a small panel that grows out of the launcher: the orb and a
 * greeting at the top, an ask field, three suggestions for this page, "Search for help", and a tab
 * bar (Home, Messages, Help, Updates). When the person asks, the orb leaps out of the panel to what
 * they need while the panel folds back into the launcher (the Guide engine draws and flies the orb;
 * this file draws everything else). It is not a chat with a team: it starts goals, shows this
 * session's exchange with the helper, the site's flows and what changed.
 *
 *   <Guide pathname={pathname} resolvePlan={planFor} panel={(slot) => <GuidePanel {...slot} flows={flows} updates={updates} search={search} />}>
 *     {app}
 *   </Guide>
 *
 * The Guide engine passes the slot props (open, the refs it measures, words, the exchange, the
 * current goal, the handlers); the product passes its data (flows, updates, search). Without a
 * panel the Guide keeps its small ask box over the orb.
 *
 * A non-modal dialog named "Helper": focus goes to the ask field when it opens, Escape closes it and
 * returns focus to the launcher, the page behind stays usable and is not dimmed. Below 640 it is a
 * bottom sheet, full width, up to 85% of the height, with a grab handle (drag it down to close).
 * While a Selection bar floats on a phone, the launcher (and the orb on it) sits space-8 above it.
 *
 * Needs: React 19, the RSSB Guide (guide.tsx: GuideOrb and the types), Icon (icon.tsx, icon-data.ts),
 * the RSSB tokens and Tailwind preset, and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";
import { GuideOrb, type GuidePanelSlotProps, type GuideSurface } from "./guide";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token of
 * the same name. panel: the dark helper surface (bg-guide) with white words; muted: its quiet words
 * (second lines, resting tab labels, glyphs); row: a row or field, one shade lighter, a step lighter
 * again on hover and press; raised: the same panel on the light raised surface; launcher: the seat
 * the resting orb sits on, on the page: a light raised disc with a soft edge, never a dark ring.
 */
const colours: Record<"panel" | "muted" | "row" | "rowMuted" | "raised" | "raisedMuted" | "raisedRow" | "raisedRowMuted" | "launcher", { bg: string; fg: string; border: string; bgHover?: string; fgHover?: string; ring?: string; on?: string }> = {
  panel: {
    on: "bg-gradient-guide",
    bg: "bg-guide",
    fg: "text-on-guide",
    border: "border-transparent",
    ring: "focus-visible:focus-ring-inverse",
  },
  muted: {
    on: "bg-gradient-guide",
    bg: "bg-guide",
    fg: "text-on-guide-muted",
    border: "border-transparent",
    ring: "focus-visible:focus-ring-inverse",
  },
  row: {
    on: "bg-gradient-guide",
    bg: "bg-guide-pill",
    fg: "text-on-guide",
    border: "border-transparent",
    bgHover: "hover:bg-guide-row-hover",
    fgHover: "hover:text-on-guide",
    ring: "focus-visible:focus-ring-inverse",
  },
  rowMuted: {
    on: "bg-gradient-guide",
    bg: "bg-guide-pill",
    fg: "text-on-guide-muted",
    border: "border-transparent",
    bgHover: "hover:bg-guide-row-hover",
    fgHover: "hover:text-on-guide-muted",
    ring: "focus-visible:focus-ring-inverse",
  },
  raised: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-transparent",
  },
  raisedMuted: {
    bg: "bg-raised",
    fg: "text-secondary",
    border: "border-transparent",
  },
  raisedRow: {
    bg: "bg-subtle",
    fg: "text-primary",
    border: "border-transparent",
    bgHover: "hover:bg-guide-raised-hover",
    fgHover: "hover:text-primary",
  },
  raisedRowMuted: {
    bg: "bg-subtle",
    fg: "text-secondary",
    border: "border-transparent",
    bgHover: "hover:bg-guide-raised-hover",
    fgHover: "hover:text-secondary",
  },
  launcher: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-soft",
  },
};

/** Every class of one surface, in one place. */
const LOOK: Record<GuideSurface, { panel: string; header: string; muted: string; row: string; field: string; fieldFocus: string; placeholder: string; bar: string; marker: string; ring: string; handle: string }> = {
  inverse: {
    panel: cn(colours.panel.bg, colours.panel.fg, "border border-guide"),
    header: "bg-gradient-guide",
    muted: colours.muted.fg,
    row: cn(colours.row.bg, colours.row.fg, colours.row.bgHover, "active:bg-guide-row-hover"),
    field: cn(colours.row.bg, colours.row.fg),
    // A field's focus: a 1 pixel ring in the helper's own beam colour (3:1 or more on the field and the panel), not the thick white ring.
    fieldFocus: "focus-within:shadow-[0_0_0_var(--rssb-border-width)_var(--rssb-border-guide-beam)]",
    placeholder: "placeholder:text-on-guide-muted",
    bar: "border-t border-guide-divider",
    marker: "bg-guide-pill",
    ring: "focus-visible:focus-ring focus-visible:focus-ring-inverse",
    handle: "bg-guide-dot",
  },
  raised: {
    panel: cn(colours.raised.bg, colours.raised.fg, "border border-default"),
    header: "bg-gradient-guide-raised",
    muted: colours.raisedMuted.fg,
    row: cn(colours.raisedRow.bg, colours.raisedRow.fg, colours.raisedRow.bgHover, "active:bg-guide-raised-hover"),
    field: cn(colours.raisedRow.bg, colours.raisedRow.fg),
    fieldFocus: "focus-within:shadow-[0_0_0_var(--rssb-border-width)_var(--rssb-border-primary)]",
    placeholder: "placeholder:text-muted",
    bar: "border-t border-default",
    marker: "bg-subtle",
    ring: "focus-visible:focus-ring",
    handle: "bg-guide-dot",
  },
};

/* ---- Data ------------------------------------------------------------------------------------------ */

/** A flow on the Help tab: its plain name, a few words, and the plan it starts (null: ask the person what for, with prompt). */
export type GuideFlowItem = { label: string; hint?: string; plan: string | null; prompt?: string };
/** One entry on the Updates tab, newest first: an ISO date, a title, one line and the plan that shows it. */
export type GuideUpdate = { id: string; date: string; title: string; line: string; plan: string };
/** A search result: the page's title, a few words, and the plan that takes the person there. */
export type GuideSearchResult = { title: string; hint?: string; plan: string };

export type GuidePanelTab = "home" | "messages" | "help" | "updates";

/** Every word the panel shows (English by default; the product passes its translations). {name} is the person's first name. */
export type GuidePanelText = {
  greeting: string;
  greetingNamed: string;
  askPlaceholder: string;
  suggestionsTitle: string;
  searchTitle: string;
  searchPlaceholder: string;
  noResults: string;
  home: string;
  messages: string;
  help: string;
  updates: string;
  newUpdate: string;
  messagesEmpty: string;
  you: string;
  helper: string;
  goalTitle: string;
  keepGoing: string;
  stop: string;
  replyPlaceholder: string;
  helpTitle: string;
  notices: string;
  updatesTitle: string;
  close: string;
  send: string;
  hide: string;
};

export const defaultGuidePanelText: GuidePanelText = {
  greeting: "How can I help?",
  greetingNamed: "Hi {name}. How can I help?",
  askPlaceholder: "Ask or search",
  suggestionsTitle: "For this page",
  searchTitle: "Search for help",
  searchPlaceholder: "Search pages",
  noResults: "Nothing found. Try another word.",
  home: "Home",
  messages: "Messages",
  help: "Help",
  updates: "Updates",
  newUpdate: "New",
  messagesEmpty: "Nothing yet. Ask me anything and our exchange shows here.",
  you: "You",
  helper: "Helper",
  goalTitle: "Helping you with",
  keepGoing: "Keep going",
  stop: "Stop",
  replyPlaceholder: "Reply to the helper",
  helpTitle: "Things I can walk you through",
  notices: "What the helper notices",
  updatesTitle: "What changed",
  close: "Close the helper",
  send: "Send",
  hide: "Hide the helper",
};

export type GuidePanelProps = GuidePanelSlotProps & {
  /** The Help tab: the flows, each starting its goal. */
  flows?: GuideFlowItem[];
  /** The Updates tab, newest first. */
  updates?: GuideUpdate[];
  /** Search for help: the site's results for a query ("" gives the three most useful for this page). */
  search?: (query: string) => GuideSearchResult[];
  /** The person's first name, for the greeting ("Hi Aline. How can I help?"). */
  name?: string;
  /** Where "What the helper notices" links to. */
  noticesHref?: string;
  /** Every word, from the translation files. */
  text?: Partial<GuidePanelText>;
  /** localStorage key of the newest update the person has seen. */
  seenKey?: string;
};

const TABS: { id: GuidePanelTab; icon: "home-3" | "messages-3" | "message-question" | "notification" }[] = [
  { id: "home", icon: "home-3" },
  { id: "messages", icon: "messages-3" },
  { id: "help", icon: "message-question" },
  { id: "updates", icon: "notification" },
];

function reducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** 56: the launcher's target and the orb's place in the header (48 + 8). */
const SIZE_56 = "size-[calc(var(--rssb-space-48)+var(--rssb-space-8))]";
/** 52: the launcher's seat (48 + 4). */
const SIZE_52 = "size-[calc(var(--rssb-space-48)+var(--rssb-space-4))]";

/* ---- The panel ------------------------------------------------------------------------------------- */

/**
 * How far a floating Selection bar's top edge is from the bottom of the window (null without one):
 * the bar writes it to --selection-bar-offset on the page root while it shows.
 */
function useSelectionBarOffset(active: boolean) {
  const [offset, setOffset] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const read = () => {
      const value = parseFloat(root.style.getPropertyValue("--selection-bar-offset"));
      setOffset(Number.isFinite(value) ? value : null);
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["style"] });
    return () => observer.disconnect();
  }, [active]);
  return offset;
}

/**
 * The helper's home: the launcher and the panel. Draw it through the Guide's panel slot; the engine
 * opens and closes it, flies the orb between the launcher, the header and the page, and folds the
 * panel when the orb leaps out.
 */
export function GuidePanel(props: GuidePanelProps) {
  const { open, closing, surface, refs, onToggle, onClose, orbAway, tabRequest, inline } = props;
  const text = React.useMemo(() => ({ ...defaultGuidePanelText, ...props.text }), [props.text]);
  const look = LOOK[surface];
  const [tab, setTab] = React.useState<GuidePanelTab>("home");
  const askRef = React.useRef<HTMLInputElement | null>(null);
  const titleId = React.useId();
  const tabsId = React.useId();
  const barOffset = useSelectionBarOffset(!inline);

  // The engine asks for a tab (Messages when the panel opens mid-goal).
  React.useEffect(() => {
    if (tabRequest) setTab(tabRequest.tab);
  }, [tabRequest]);

  // Focus moves into the panel when it opens: to the ask field on Home, else to the active tab.
  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    if (open && !wasOpen.current && !inline) {
      requestAnimationFrame(() => {
        if (askRef.current && tab === "home") askRef.current.focus({ preventScroll: true });
        else document.getElementById(`${tabsId}-${tab}`)?.focus({ preventScroll: true });
      });
    }
    wasOpen.current = open;
  }, [open, inline, tab, tabsId]);

  // The Updates dot: something newer than the newest the person saw (remembered on this device).
  const newest = props.updates?.[0]?.date ?? "";
  const seenKey = props.seenKey ?? "rssb-guide-updates-seen";
  const [seen, setSeen] = React.useState<string | null>(null);
  React.useEffect(() => {
    try {
      setSeen(window.localStorage.getItem(seenKey) ?? "");
    } catch {
      setSeen("");
    }
  }, [seenKey]);
  React.useEffect(() => {
    if (tab !== "updates" || !open || !newest) return;
    try {
      window.localStorage.setItem(seenKey, newest);
    } catch {
      /* storage blocked: the dot shows again next visit */
    }
    setSeen(newest);
  }, [tab, open, newest, seenKey]);
  const unseen = seen !== null && Boolean(newest) && newest > seen;

  const shown = open || closing || inline;
  const [rtl, setRtl] = React.useState(false);
  React.useEffect(() => setRtl(document.documentElement.dir === "rtl"), []);
  const index = TABS.findIndex((t) => t.id === tab);

  // Screens slide and fade as the tab changes (toward the side of the new tab).
  const screenRef = React.useRef<HTMLDivElement | null>(null);
  const lastIndex = React.useRef(index);
  React.useLayoutEffect(() => {
    const el = screenRef.current;
    const from = lastIndex.current;
    lastIndex.current = index;
    if (!el || from === index || reducedMotion() || typeof el.animate !== "function") return;
    const root = getComputedStyle(document.documentElement);
    const fast = parseFloat(root.getPropertyValue("--rssb-duration-fast")) || 150;
    const easing = root.getPropertyValue("--rssb-ease-standard").trim() || "ease";
    const dx = (index > from ? 1 : -1) * (parseFloat(root.getPropertyValue("--rssb-space-16")) || 16);
    el.animate([{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: "translateX(0)" }], { duration: fast * 1.5, easing });
    el.scrollTop = 0;
  }, [index]);

  // On a phone, dragging the grab handle down closes the sheet.
  const drag = React.useRef<{ y: number; id: number } | null>(null);
  const panelEl = React.useRef<HTMLElement | null>(null);
  const setPanel = React.useCallback(
    (el: HTMLElement | null) => {
      panelEl.current = el;
      if (typeof refs.panel === "function") refs.panel(el);
      else if (refs.panel) (refs.panel as React.MutableRefObject<HTMLElement | null>).current = el;
    },
    [refs.panel],
  );

  const greeting = props.name ? text.greetingNamed.replace("{name}", props.name) : text.greeting;
  const titles: Record<GuidePanelTab, string> = { home: greeting, messages: text.messages, help: text.helpTitle, updates: text.updatesTitle };

  return (
    <>
      {shown ? (
        <section
          ref={setPanel}
          data-part="panel"
          data-surface={surface}
          data-state={closing ? "closing" : "open"}
          role={inline ? undefined : "dialog"}
          aria-modal={inline ? undefined : "false"}
          aria-label={inline ? undefined : props.words.helper}
          inert={closing || undefined}
          className={cn(
            "flex flex-col overflow-hidden font-sans shadow-float",
            inline
              ? "relative w-[min(calc(var(--rssb-space-48)*8+var(--rssb-space-16)),100%)] rounded-xl"
              : cn(
                  "fixed inset-x-0 bottom-0 z-toast max-h-[85vh] origin-bottom rounded-t-xl border-b-0",
                  "sm:inset-x-auto sm:bottom-[calc(var(--rssb-space-24)+var(--rssb-space-48)+var(--rssb-space-8)+var(--rssb-space-12))] sm:end-24 sm:max-h-[min(calc(var(--rssb-space-64)*10),calc(100vh-var(--rssb-space-24)-var(--rssb-space-48)-var(--rssb-space-8)-var(--rssb-space-12)-var(--rssb-space-16)))] sm:w-[min(calc(var(--rssb-space-48)*8+var(--rssb-space-16)),calc(100vw-var(--rssb-space-32)))] sm:origin-bottom-right sm:rounded-xl sm:border-b rtl:sm:origin-bottom-left",
                ),
            look.panel,
          )}
        >
          {/* Header: the orb's place, the greeting, and on Home the ask field. Its one gradient is a token. */}
          <div data-part="panel-header" className={cn("relative flex shrink-0 flex-col items-center gap-12 px-24 pb-16 pt-24 text-center", look.header)}>
            {inline ? null : (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 flex h-24 cursor-grab touch-none items-center justify-center sm:hidden"
                onPointerDown={(e) => {
                  drag.current = { y: e.clientY, id: e.pointerId };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (!d || !panelEl.current) return;
                  panelEl.current.style.transform = `translateY(${Math.max(0, e.clientY - d.y)}px)`;
                }}
                onPointerUp={(e) => {
                  const d = drag.current;
                  drag.current = null;
                  if (panelEl.current) panelEl.current.style.transform = "";
                  if (d && e.clientY - d.y > (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rssb-space-64")) || 64)) onClose();
                }}
              >
                <span data-part="handle" className={cn("h-4 w-40 rounded-full", look.handle)} />
              </div>
            )}
            <span ref={refs.orbSlot} data-part="panel-orb" className={cn("relative block shrink-0", SIZE_56)}>
              {/* Drawn here only in a still sample: in the live helper the engine flies its one orb into this place. */}
              {inline ? (
                <span className="absolute inset-0 flex scale-[1.4] items-center justify-center">
                  <GuideOrb state="listening" />
                </span>
              ) : null}
            </span>
            <h2 id={titleId} data-part="greeting" className="m-0 max-w-full text-highlight-medium [overflow-wrap:anywhere]">
              {titles[tab]}
            </h2>
            {tab === "home" && props.canType ? <AskField {...props} ref={askRef} surface={surface} placeholder={text.askPlaceholder} send={text.send} /> : null}
            {inline ? null : (
              <button
                type="button"
                aria-label={text.close}
                onClick={onClose}
                className={cn("absolute end-12 top-12 inline-flex size-40 items-center justify-center rounded-md border-0 bg-transparent p-0 sm:hidden", look.muted, look.ring)}
              >
                <Icon name="close" size={20} />
              </button>
            )}
          </div>

          <div ref={screenRef} data-part="screen" data-tab={tab} role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${tab}`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-16 pb-16">
            {tab === "home" ? <HomeScreen {...props} text={text} /> : null}
            {tab === "messages" ? <MessagesScreen {...props} text={text} /> : null}
            {tab === "help" ? <HelpScreen {...props} text={text} onAskFor={() => setTab("home")} /> : null}
            {tab === "updates" ? <UpdatesScreen {...props} text={text} /> : null}
          </div>

          {/* The tab bar: icon over label; the active tab's marker slides between tabs. */}
          <div role="tablist" aria-label={props.words.helper} className={cn("relative flex shrink-0 px-8 py-8", look.bar)}>
            <span
              aria-hidden="true"
              data-part="tab-marker"
              className={cn("absolute bottom-8 top-8 w-[calc((100%-var(--rssb-space-16))/4)] rounded-lg transition-transform duration-fast ease-standard motion-reduce:transition-none", look.marker)}
              style={{ insetInlineStart: "var(--rssb-space-8)", transform: `translateX(${(rtl ? -1 : 1) * index * 100}%)` }}
            />
            {TABS.map((t, i) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  id={`${tabsId}-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`${tabsId}-panel`}
                  tabIndex={active ? 0 : -1}
                  data-tab={t.id}
                  onClick={() => setTab(t.id)}
                  onKeyDown={(e) => {
                    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                    if (!step) return;
                    e.preventDefault();
                    const next = TABS[(i + step + TABS.length) % TABS.length].id;
                    setTab(next);
                    requestAnimationFrame(() => document.getElementById(`${tabsId}-${next}`)?.focus());
                  }}
                  className={cn(
                    "relative flex min-w-0 flex-1 flex-col items-center gap-4 rounded-lg border-0 bg-transparent px-4 py-8 text-label-xs transition-colors duration-fast ease-standard motion-reduce:transition-none",
                    active ? "" : look.muted,
                    look.ring,
                  )}
                >
                  <span className="relative inline-flex">
                    <Icon name={t.icon} size={20} variant={active ? "bold" : "linear"} />
                    {t.id === "updates" && unseen ? (
                      <span data-part="updates-dot" className="absolute -end-2 -top-2 size-8 rounded-full bg-guide-dot">
                        <span className="sr-only">{text.newUpdate}</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="max-w-full text-center [overflow-wrap:anywhere]">{text[t.id]}</span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* The launcher: the orb's seat. At rest the orb sits on it; with the panel open it shows a close chevron; while the orb is away helping it is hidden (an empty ring in the corner covered the page's own controls), still laid out so the orb flies back to it. */}
      {inline ? null : (
        <button
          ref={refs.launcher}
          type="button"
          data-part="launcher"
          data-orb={orbAway ? "away" : open ? "panel" : "home"}
          aria-label={props.words.helper}
          aria-expanded={open}
          aria-haspopup="dialog"
          style={barOffset !== null ? ({ "--guide-launcher-lift": `${barOffset}px` } as React.CSSProperties) : undefined}
          onClick={() => {
            props.onPress?.();
            onToggle();
          }}
          className={cn(
            // On a phone it sits space-8 above a floating Selection bar (lift: the bar's top edge from
            // the bottom of the window), else space-16 from the bottom; it moves with the bar, no
            // movement under reduced motion. From 640 the bar floats in the middle and the corner stays.
            "fixed bottom-[calc(var(--guide-launcher-lift,var(--rssb-space-8))_+_var(--rssb-space-8))] end-16 z-toast cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 font-sans focus-visible:focus-ring sm:bottom-24 sm:end-24",
            "transition-[bottom] duration-fast ease-standard motion-reduce:transition-none",
            // On a phone the open sheet covers the corner and has its own close: the launcher steps aside.
            open ? "hidden sm:inline-flex" : "inline-flex",
            orbAway && !open ? "invisible" : null,
            SIZE_56,
          )}
        >
          <span
            ref={refs.seat}
            data-part="seat"
            className={cn(
              "inline-flex items-center justify-center rounded-full transition-[background-color,box-shadow] duration-fast ease-standard motion-reduce:transition-none",
              SIZE_52,
              orbAway && !open ? "border border-guide-beam bg-transparent" : cn("border", colours.launcher.border, colours.launcher.bg, colours.launcher.fg, "shadow-float"),
            )}
          >
            {open ? <Icon name="chevron-down" size={24} className={colours.launcher.fg} /> : null}
          </span>
        </button>
      )}
    </>
  );
}

/* ---- The ask field ------------------------------------------------------------------------------------- */

type AskProps = GuidePanelSlotProps & { surface: GuideSurface; placeholder: string; send: string };

/** One line, "Ask or search": Enter sends; the microphone (Talk) when listening is available. */
const AskField = React.forwardRef<HTMLInputElement, AskProps>(function AskField({ surface, placeholder, send, onAsk, listen, heard, note, clearNote, inline }, ref) {
  const look = LOOK[surface];
  const [value, setValue] = React.useState("");
  React.useEffect(() => {
    if (heard) setValue(heard.text);
  }, [heard]);
  return (
    <form
      data-part="ask"
      role={inline ? undefined : "search"}
      className={cn("flex h-control-md-height w-full min-w-0 items-center gap-8 rounded-full ps-16 pe-4 text-start", look.field, look.fieldFocus)}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) {
          onAsk(value);
          setValue("");
        }
      }}
    >
      <input
        ref={ref}
        aria-label={placeholder}
        placeholder={listen?.recording ? listen.listening : placeholder}
        value={value}
        maxLength={200}
        autoComplete="off"
        onChange={(e) => {
          setValue(e.target.value);
          if (note) clearNote();
        }}
        className={cn("h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-caption-regular outline-none", look.placeholder)}
      />
      {listen ? (
        <button
          type="button"
          data-part="talk"
          aria-label={listen.talk}
          aria-pressed={listen.recording}
          disabled={listen.busy}
          onClick={listen.toggle}
          className={cn("inline-flex size-32 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0", look.muted, look.ring)}
        >
          <Icon name="microphone" size={20} variant={listen.recording ? "bold" : "linear"} />
        </button>
      ) : null}
      <button type="submit" aria-label={send} className={cn("inline-flex size-32 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0", look.muted, look.ring)}>
        <Icon name="arrow-right" size={20} />
      </button>
    </form>
  );
});

/* ---- Rows ---------------------------------------------------------------------------------------------- */

/** A row: a title, a few words, a chevron. Real press and hover states; it starts a goal. */
function Row({ surface, title, hint, meta, onClick, part }: { surface: GuideSurface; title: string; hint?: string; meta?: React.ReactNode; onClick: () => void; part?: string }) {
  const look = LOOK[surface];
  return (
    <button
      type="button"
      data-part={part}
      onClick={onClick}
      className={cn(
        "group/row flex w-full min-w-0 items-center gap-12 rounded-lg border-0 px-16 py-12 text-start transition-[background-color,transform] duration-fast ease-standard active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
        look.row,
        look.ring,
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        {meta ? <span className={cn("text-label-xs tabular-nums", look.muted)}>{meta}</span> : null}
        <span className="text-caption-medium [overflow-wrap:anywhere]">{title}</span>
        {hint ? <span className={cn("text-caption-regular [overflow-wrap:anywhere]", look.muted)}>{hint}</span> : null}
      </span>
      <Icon name="arrow-right" size={16} className={cn("shrink-0 transition-transform duration-fast ease-standard group-hover/row:translate-x-2 motion-reduce:transition-none rtl:rotate-180", look.muted)} />
    </button>
  );
}

function SectionTitle({ surface, children, id }: { surface: GuideSurface; children: React.ReactNode; id?: string }) {
  return (
    <h3 id={id} className={cn("m-0 px-4 pb-8 pt-16 text-caption-medium", LOOK[surface].muted)}>
      {children}
    </h3>
  );
}

type ScreenProps = GuidePanelProps & { text: GuidePanelText };

/** Home: what the helper said back (a note), three suggestions for this page, and Search for help. */
function HomeScreen(props: ScreenProps) {
  const { surface, suggestions, onStart, note, text, search } = props;
  const look = LOOK[surface];
  const [query, setQuery] = React.useState("");
  const suggestId = React.useId();
  const searchId = React.useId();
  const results = React.useMemo(() => (search ? search(query.trim()).slice(0, 3) : []), [search, query]);
  return (
    <div className="flex flex-col">
      {note ? (
        <div data-part="note-block" className="flex flex-col gap-8 pt-16">
          <p data-part="note" role="status" className="m-0 px-4 text-caption-regular">
            {note.text}
          </p>
          {note.choices?.length || note.offer ? (
            <ul data-part={note.choices?.length ? "suggestions" : "offer"} aria-label={text.suggestionsTitle} className="m-0 flex list-none flex-col gap-8 p-0">
              {(note.choices ?? (note.offer ? [note.offer] : [])).map((c) => (
                <li key={c.plan}>
                  <Row surface={surface} title={c.label} hint={c.hint} onClick={() => onStart(c.plan)} />
                </li>
              ))}
            </ul>
          ) : null}
          {note.replies?.length ? (
            <div data-part="replies" className="flex flex-wrap gap-8 px-4">
              {note.replies.map((r) => (
                <button key={r} type="button" onClick={() => props.onAsk(r)} className={cn("inline-flex h-32 items-center rounded-full border-0 px-12 text-label-sm", look.row, look.ring)}>
                  {r}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {!note?.choices?.length && suggestions.length ? (
        <>
          <SectionTitle surface={surface} id={suggestId}>
            {text.suggestionsTitle}
          </SectionTitle>
          <ul data-part="suggestions" aria-labelledby={suggestId} className="m-0 flex list-none flex-col gap-8 p-0">
            {suggestions.map((s) => (
              <li key={s.plan}>
                <Row surface={surface} title={s.label} hint={s.hint} onClick={() => onStart(s.plan)} />
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {search ? (
        <>
          <SectionTitle surface={surface} id={searchId}>
            {text.searchTitle}
          </SectionTitle>
          <div className={cn("flex h-control-md-height items-center gap-8 rounded-lg px-12", look.field, look.fieldFocus)}>
            <Icon name="search-normal" size={20} className={cn("shrink-0", look.muted)} />
            <input
              type="search"
              data-part="search"
              aria-labelledby={searchId}
              aria-controls={`${searchId}-results`}
              placeholder={text.searchPlaceholder}
              value={query}
              maxLength={80}
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) {
                  e.preventDefault();
                  onStart(results[0].plan);
                }
              }}
              className={cn("h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-caption-regular outline-none [&::-webkit-search-cancel-button]:hidden", look.placeholder)}
            />
          </div>
          {/* Three rows' room is kept, so the panel never jumps as results come and go. */}
          <ul id={`${searchId}-results`} data-part="results" aria-live="polite" className="m-0 flex min-h-[calc(var(--rssb-space-64)*3+var(--rssb-space-32))] list-none flex-col gap-8 p-0 pt-8">
            {results.length ? (
              results.map((r) => (
                <li key={r.plan}>
                  <Row surface={surface} title={r.title} hint={r.hint} onClick={() => onStart(r.plan)} />
                </li>
              ))
            ) : (
              <li className={cn("px-4 py-12 text-caption-regular", look.muted)}>{text.noResults}</li>
            )}
          </ul>
        </>
      ) : null}
      <button type="button" onClick={props.onHide} className={cn("mt-8 self-center rounded-sm border-0 bg-transparent px-4 py-4 text-label-xs underline", look.muted, look.ring)}>
        {text.hide}
      </button>
    </div>
  );
}

/** Messages: the current goal (Keep going, Stop), this session's exchange, newest at the foot, and a reply field. */
function MessagesScreen(props: ScreenProps) {
  const { surface, messages, goal, text, onKeepGoing, onStopGoal, onStart } = props;
  const look = LOOK[surface];
  const listRef = React.useRef<HTMLOListElement | null>(null);
  React.useEffect(() => {
    const l = listRef.current;
    l?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);
  return (
    <div className="flex min-h-full flex-col gap-12 pt-16">
      {goal ? (
        <div data-part="goal" className={cn("flex flex-col gap-8 rounded-lg px-16 py-12", look.field)}>
          <span className={cn("text-label-xs", look.muted)}>{text.goalTitle}</span>
          <span className="text-caption-medium [overflow-wrap:anywhere]">{goal.name}</span>
          <div className="flex flex-wrap gap-8">
            <button type="button" data-part="keep-going" onClick={onKeepGoing} className={cn("inline-flex h-32 items-center rounded-full border-0 px-12 text-label-sm", surface === "inverse" ? "bg-guide-row-hover text-on-guide hover:bg-guide" : "bg-raised text-primary hover:bg-guide-raised-hover", look.ring)}>
              {text.keepGoing}
            </button>
            <button type="button" data-part="stop-goal" onClick={onStopGoal} className={cn("inline-flex h-32 items-center rounded-full border-0 bg-transparent px-12 text-label-sm underline", look.muted, look.ring)}>
              {text.stop}
            </button>
          </div>
        </div>
      ) : null}
      {messages.length ? (
        <ol ref={listRef} data-part="messages" aria-label={text.messages} className="m-0 flex list-none flex-col gap-12 p-0">
          {messages.map((m) => (
            <li key={m.id} data-from={m.from} className={cn("flex max-w-[85%] flex-col gap-4", m.from === "person" ? "items-end self-end" : "items-start self-start")}>
              <span className="sr-only">{m.from === "person" ? text.you : text.helper}: </span>
              <p className={cn("m-0 rounded-lg px-12 py-8 text-caption-regular [overflow-wrap:anywhere]", m.from === "person" ? (surface === "inverse" ? "bg-guide-row-hover text-on-guide" : "bg-guide-raised-hover text-primary") : look.field)}>{m.text}</p>
              {m.offer ? (
                <button type="button" data-part="show-me" onClick={() => onStart(m.offer!.plan)} className={cn("inline-flex h-24 items-center rounded-full border-0 px-8 text-label-sm", look.row, look.ring)}>
                  {m.offer.label}
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p data-part="messages-empty" className={cn("m-0 px-4 py-24 text-center text-caption-regular", look.muted)}>
          {text.messagesEmpty}
        </p>
      )}
      {props.canType ? (
        <div className="sticky bottom-0 mt-auto pt-8">
          <AskField {...props} surface={surface} placeholder={text.replyPlaceholder} send={text.send} />
        </div>
      ) : null}
    </div>
  );
}

/** Help: the flows in plain words, each starting its goal; and what the helper notices. */
function HelpScreen(props: ScreenProps & { onAskFor: () => void }) {
  const { surface, flows = [], onStart, text, noticesHref, onAskFor, setNote } = props;
  const look = LOOK[surface];
  return (
    <div className="flex flex-col gap-8 pt-16">
      <ul data-part="flows" className="m-0 flex list-none flex-col gap-8 p-0">
        {flows.map((f) => (
          <li key={f.label}>
            <Row
              surface={surface}
              title={f.label}
              hint={f.hint}
              onClick={() => {
                if (f.plan) onStart(f.plan);
                else {
                  // This flow needs a thing first ("which component?"): ask on Home.
                  setNote(f.prompt ?? f.label);
                  onAskFor();
                }
              }}
            />
          </li>
        ))}
      </ul>
      {noticesHref ? (
        <a href={noticesHref} className={cn("self-start rounded-sm px-4 py-8 text-label-sm underline", look.muted, look.ring)}>
          {text.notices}
        </a>
      ) : null}
    </div>
  );
}

const DATE = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

/** Updates: what changed in the design system, newest first; each starts a "show me what changed" goal. */
function UpdatesScreen(props: ScreenProps) {
  const { surface, updates = [], onStart } = props;
  return (
    <ul data-part="updates" className="m-0 flex list-none flex-col gap-8 p-0 pt-16">
      {updates.map((u) => (
        <li key={u.id}>
          <Row surface={surface} part="update" meta={<time dateTime={u.date}>{DATE(u.date)}</time>} title={u.title} hint={u.line} onClick={() => onStart(u.plan)} />
        </li>
      ))}
    </ul>
  );
}

/* ---- A still sample (docs, fixtures, pictures) --------------------------------------------------------- */

export type GuidePanelSampleProps = Omit<GuidePanelProps, keyof GuidePanelSlotProps> & {
  surface?: GuideSurface;
  suggestions?: GuidePanelSlotProps["suggestions"];
  messages?: GuidePanelSlotProps["messages"];
  goal?: GuidePanelSlotProps["goal"];
  tab?: GuidePanelTab;
  className?: string;
};

const noop = () => {};

/** The panel drawn in place, standing still, with its orb in the header: for the docs and design review. Its rows do nothing. */
export function GuidePanelSample({ surface = "inverse", suggestions = [], messages = [], goal = null, tab = "home", className, ...rest }: GuidePanelSampleProps) {
  const request = React.useMemo(() => ({ tab, n: 1 }), [tab]);
  return (
    <div data-part="panel-sample" data-surface={surface} className={cn("w-full", className)}>
      <GuidePanel
        {...rest}
        inline
        open
        closing={false}
        surface={surface}
        words={{ helper: "Helper" }}
        refs={{ panel: null, launcher: null, seat: null, orbSlot: null }}
        onToggle={noop}
        onClose={noop}
        orbAway={false}
        tabRequest={request}
        suggestions={suggestions}
        onStart={noop}
        onAsk={noop}
        canType
        note={null}
        clearNote={noop}
        setNote={noop}
        messages={messages}
        goal={goal}
        onKeepGoing={noop}
        onStopGoal={noop}
        onHide={noop}
      />
    </div>
  );
}
