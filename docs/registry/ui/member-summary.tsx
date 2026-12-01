"use client";

/**
 * RSSB Member summary: the block at the top of a member's home that says who the system thinks the
 * person is and whether they are covered. The page's one gradient surface: the person's avatar and name,
 * their status in words with its dot, and up to four facts as label over value (RSSB number,
 * national ID, phone, date of birth).
 *
 *   <MemberSummary
 *     name="Julie Ineza"
 *     status={{ label: "Medical cover active", tone: "success" }}
 *     facts={[
 *       { label: "RSSB number", value: "10467015E", copyable: true },
 *       { label: "National ID", value: "1 1985 8 0023450 0 22", copyValue: "1198580023450022", copyable: true, sensitive: true },
 *       { label: "Phone", value: "+250 788 123 456", copyable: true, sensitive: true },
 *       { label: "Date of birth", value: "27 Mar 1985" },
 *     ]}
 *   />
 *
 * Anatomy: a bg-gradient-brand block (the brand gradient of the RSSB member portal), no edge, radius-xl,
 * the hard indigo underline (shadow-brand-underline) the team draws under it and under the promo card,
 * so the two gradient surfaces are one family; padding 24 (16 below 640). Every word on it is text-on-primary (white: 7.24:1 or more on every stop).
 * Head: an xl (64) Avatar in a space-2 bg-surface ring, 16 to the name (feature-bold, an
 * h2 by default) with the status under it, 8 below: a Badge sm with its dot, in the tone's variant
 * (success, warning, neutral), so the word carries it and the colour backs it up. Facts 24 under the
 * head: a <dl>, two columns (so on a phone they stack two by two), four in one row from lg; label
 * caption-medium over value content-bold, both text-on-primary, with tabular figures, 4 apart;
 * columns 24 apart (16 below 640), rows 16; Show and Copy 8 after the value at every width (the word or
 * the icon, not the button's box), as
 * on-brand-ghost sm Buttons: quiet on the gradient (no fill at rest, a white label and icon, white at
 * 12% on hover and 20% when pressed, the white focus ring). Each stays beside its value while there
 * is room and only then goes under it. The status Badge is solid, so it reads as a badge on indigo.
 *
 * A fact can be copyable (a ghost sm icon Button after the value, "Copy National ID", a tick and
 * "National ID copied" for 2 seconds) and sensitive (masked as "•••• 0022" until the person presses
 * Show, a link-style Button sm after the value; Hide masks it again). A masked value is read as
 * "Hidden, ends in 0022"; Copy copies the whole value even while it is masked.
 *
 * Why its own component: PageHeader's record form is the page's h1 on a record a staff member opens,
 * with no fill; the StatCard banner leads with one figure; DescriptionList values are content-regular
 * in one column on a phone and have no mask. The summary reuses Avatar, Badge and Button and the
 * label-over-value type of DescriptionList.
 *
 * Needs: avatar.tsx, badge.tsx, button.tsx, icon.tsx and icon-data.ts beside this file, the RSSB
 * tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "./avatar";
import { Badge, type BadgeVariant } from "./badge";
import { Button } from "./button";
import { Icon } from "./icon";

/** The tone of the status: success (covered, eligible), warning (cover ending, action needed soon), neutral (a plain fact). The same tones as the UserChip's status. */
export type MemberSummaryStatusTone = "success" | "warning" | "neutral";

/** The status under the name: the words, and the tone of its dot. */
export type MemberSummaryStatus = { label: string; tone: MemberSummaryStatusTone };

/** One fact: a label over its value. */
export type MemberSummaryFact = {
  /** The label, the words of the matching form field: "RSSB number", "National ID", "Phone", "Date of birth". */
  label: string;
  /** The value as people read it: "1 1985 8 0023450 0 22", "+250 788 123 456". */
  value: string;
  /** A Copy button after the value, for a number the person types somewhere else (RSSB number, national ID, phone). */
  copyable?: boolean;
  /** The exact text to copy when it differs from what is shown: "1198580023450022" for "1 1985 8 0023450 0 22". */
  copyValue?: string;
  /** Masked ("•••• 0022") until the person presses Show: the national ID, the phone. */
  sensitive?: boolean;
};

/** Every word the summary prints or announces, from the product's translation files. */
export type MemberSummaryText = {
  /** The Show button: "Show". Its accessible name adds the label: "Show National ID". */
  show: string;
  /** The Hide button: "Hide". Its accessible name adds the label: "Hide National ID". */
  hide: string;
  /** How a masked value is read: "Hidden, ends in 0022". */
  hidden: (end: string) => string;
  /** The Copy button's name: "Copy National ID". */
  copy: (label: string) => string;
  /** Announced, and the Copy button's name, for 2 seconds after a copy: "National ID copied". */
  copied: (label: string) => string;
};

/** The English words. Pass a Partial<MemberSummaryText> in text to translate. */
export const defaultMemberSummaryText: MemberSummaryText = {
  show: "Show",
  hide: "Hide",
  hidden: (end) => `Hidden, ends in ${end}`,
  copy: (label) => `Copy ${label}`,
  copied: (label) => `${label} copied`,
};

/**
 * Colour tokens per part, read by npm run check:contrast (against every stop of the gradient) and
 * npm run specs. Every word sits on the brand gradient, bg-gradient-brand.
 *   block  the fill (no edge) and the name
 *   label  a fact's label
 *   value  a fact's value
 * The status is a Badge and the actions are Buttons: their colours are theirs.
 */
const colours: Record<"block" | "label" | "value", { bg: string; fg: string }> = {
  block: {
    bg: "bg-gradient-brand",
    fg: "text-on-primary",
  },
  label: {
    bg: "bg-gradient-brand",
    fg: "text-on-primary",
  },
  value: {
    bg: "bg-gradient-brand",
    fg: "text-on-primary",
  },
};

/* The status Badge per tone: the word carries the status, the dot backs it up. */
const statusBadge: Record<MemberSummaryStatusTone, BadgeVariant> = {
  success: "success",
  warning: "warning",
  neutral: "neutral",
};

/* The hero block: a fill with no edge, radius-xl, padding 24 (16 below breakpoint-sm, so two facts
   with their actions fit side by side on a phone), head over facts 24 apart. */
const base = "flex min-w-0 flex-col gap-24 rounded-xl p-16 font-sans shadow-brand-underline sm:p-24";

/** How many facts the summary shows: four at most. */
const MAX_FACTS = 4;

/* The last four characters that are not spaces: what a masked value keeps. */
function endOf(value: string) {
  return value.replace(/\s+/g, "").slice(-4);
}

export type MemberSummaryProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** The person's full name as stored: "Julie Ineza". The block's heading, and the Avatar's initials. */
  name: string;
  /** Photo URL, passed to the Avatar. Without it (or until it loads) the avatar shows the initials. */
  src?: string;
  /** The status under the name, in words with its dot: { label: "Medical cover active", tone: "success" }. The words carry it; the colour backs them up. */
  status?: MemberSummaryStatus;
  /** Up to four facts, label over value, in reading order: RSSB number, national ID, phone, date of birth. More than four are left out. */
  facts: MemberSummaryFact[];
  /** The name's heading element: h2 (default) under the page's h1; h3 when the summary sits inside a section with its own h2. */
  nameAs?: "h2" | "h3";
  /** The words, from the translation files; English by default. */
  text?: Partial<MemberSummaryText>;
};

/* One fact: the label over the value, with Show and Copy after the value when asked for. */
function Fact({ fact, text }: { fact: MemberSummaryFact; text: MemberSummaryText }) {
  const [shown, setShown] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const masked = Boolean(fact.sensitive) && !shown;
  const end = endOf(fact.value);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fact.copyValue ?? fact.value);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page, a refused permission): the value can still be shown and selected.
    }
  };

  return (
    <div data-part="fact" data-sensitive={fact.sensitive ? "" : undefined} data-masked={masked ? "" : undefined} className="flex min-w-0 flex-col gap-4">
      <dt data-part="label" className={cn("m-0 min-w-0 break-words text-caption-medium", colours.label.fg)}>
        {fact.label}
      </dt>
      <dd data-part="value" className={cn("m-0 flex min-w-0 flex-wrap items-center gap-x-8 gap-y-4 text-content-bold", colours.value.fg)}>
        {masked ? (
          <span data-part="text" className="min-w-0 break-words tabular-nums">
            <span aria-hidden="true">{`•••• ${end}`}</span>
            <span className="sr-only">{text.hidden(end)}</span>
          </span>
        ) : (
          <span data-part="text" className="min-w-0 break-words tabular-nums">
            {fact.value}
          </span>
        )}
        {/* Each control is its own flex item: it stays beside the value while there is room and only
            then goes under it. Quiet on the gradient: no fill at rest, white label and icon. Each is
            pulled back by its own inner space (Show: its side padding; Copy: the room round its 16 icon),
            so the visible gap from the value to the word or the icon is the 8 of the row; the target
            stays the whole button (36 high). */}
        {fact.sensitive ? (
          <Button type="button" variant="on-brand-ghost" size="sm" data-part="reveal" className="-my-8 -ms-[var(--rssb-button-sm-padding-x)]" aria-label={`${shown ? text.hide : text.show} ${fact.label}`} onClick={() => setShown((s) => !s)}>
            {shown ? text.hide : text.show}
          </Button>
        ) : null}
        {fact.copyable ? (
          <>
            <Button type="button" variant="on-brand-ghost" size="sm" iconOnly data-part="copy" aria-label={copied ? text.copied(fact.label) : text.copy(fact.label)} onClick={copy} className="-my-8 -ms-[calc((var(--rssb-button-sm-height)_-_var(--rssb-icon-16))/2)]">
              <Icon name={copied ? "tick-circle" : "copy"} />
            </Button>
            <span role="status" className="sr-only">
              {copied ? text.copied(fact.label) : ""}
            </span>
          </>
        ) : null}
      </dd>
    </div>
  );
}

/** The top of a member's home: who the system thinks they are, their status, and up to four facts. The page's one gradient surface. */
export const MemberSummary = React.forwardRef<HTMLElement, MemberSummaryProps>(function MemberSummary(
  { name, src, status, facts, nameAs = "h2", text: textProp, id, className, ...props },
  ref,
) {
  const text = { ...defaultMemberSummaryText, ...textProp };
  const auto = React.useId();
  const baseId = id ?? `member-summary-${auto.replace(/:/g, "")}`;
  const nameId = `${baseId}-name`;
  const Heading = nameAs;
  if (process.env.NODE_ENV !== "production" && facts.length > MAX_FACTS) {
    console.warn(`MemberSummary: up to ${MAX_FACTS} facts (got ${facts.length}); the rest are left out. Put more on the profile page.`);
  }
  const shown = facts.slice(0, MAX_FACTS);
  return (
    <section ref={ref} id={id} aria-labelledby={nameId} data-rssb="member-summary" className={cn(base, colours.block.bg, colours.block.fg, className)} {...props}>
      <div data-part="head" className="flex min-w-0 items-center gap-16">
        {/* A space-2 ring in bg-surface round the avatar, so it stands off the gradient. */}
        <span data-part="avatar" className="flex shrink-0 rounded-full bg-surface p-2">
          <Avatar size="xl" name={name} src={src} decorative />
        </span>
        <div className="flex min-w-0 flex-col items-start gap-8">
          <Heading id={nameId} data-part="name" className={cn("m-0 min-w-0 break-words text-feature-bold", colours.block.fg)}>
            {name}
          </Heading>
          {status ? (
            <Badge data-part="status" data-tone={status.tone} variant={statusBadge[status.tone]} appearance="solid" showDot>
              {status.label}
            </Badge>
          ) : null}
        </div>
      </div>
      {shown.length ? (
        <dl data-part="facts" className="m-0 grid min-w-0 grid-cols-2 gap-x-16 gap-y-16 p-0 sm:gap-x-24 lg:grid-cols-4">
          {shown.map((fact, i) => (
            <Fact key={`${fact.label}-${i}`} fact={fact} text={text} />
          ))}
        </dl>
      ) : null}
    </section>
  );
});
