"use client";

/**
 * RSSB Avatar group: the people (or organisations) on one thing, as a row of overlapping Avatars:
 * the officers who reviewed a claim, the dependants on a member's file, the signatories of an
 * employer account. It shows the first few and counts the rest ("+3"); each name shows in a
 * Tooltip on hover and keyboard focus, and the count's tooltip lists the names it stands for.
 *
 *   <AvatarGroup label="Reviewers" people={[{ name: "Uwase Mutoni" }, { name: "Mugisha Eric" }]} />
 *
 *   list      a <ul> named by label ("Reviewers"), one <li> per avatar, so it is read as "list,
 *             Reviewers, 4 items"
 *   avatar    the RSSB Avatar at the group's size, with a 2 ring in the surface colour so the
 *             overlap reads as a cut-out; each one overlaps the one before it
 *   overflow  "+3" on a bg-muted circle of the same size in text-secondary, read as "3 more";
 *             its tooltip lists the names it hides
 *
 * Measured from AlignUI's Avatar Group (reference/alignui/ui-avatar-group: a 2 white ring, overlap
 * 4 at 24, 6 at 32, 12 at 40 and 48, an overflow circle in bg-weak with text-sub, the label at the
 * avatar's type step) and Untitled UI's avatar group (reference/untitledui/components-avatars,
 * "Group example": 32 avatars overlapping 8, a 1.5 ring in the page colour, "+5" in a 14 semibold
 * quaternary grey). RSSB: four sizes, xs 24, sm 32 (default), md 40, lg 48, overlap 4 / 8 / 12 / 12,
 * a space-2 ring in bg-surface.
 *
 * Needs: avatar.tsx, tooltip.tsx (and @radix-ui/react-tooltip), icon.tsx and icon-data.ts beside
 * this file, the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Every class is an RSSB preset class or an arbitrary value built from RSSB
 * tokens (the ring).
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Avatar, type AvatarKind } from "./avatar";
import { Tooltip, TooltipProvider } from "./tooltip";

/** xs 24, sm 32 (default), md 40, lg 48: the Avatar sizes a group is drawn at. */
export type AvatarGroupSize = "xs" | "sm" | "md" | "lg";

/**
 * Colour classes, read by npm run check:contrast and npm run specs: the overflow count, "+3" in
 * text-secondary on a bg-muted circle. The avatars keep the Avatar's own colours; the ring between
 * them is bg-surface (the card or table the group sits on).
 */
const colours: Record<"default", { bg: string; fg: string }> = {
  default: {
    bg: "bg-muted",
    fg: "text-secondary",
  },
};

/* Per size: the overflow circle (avatar-24 ... avatar-48) and its type, one step under the
   avatar's letter. npm run specs reads this map. */
const sizes: Record<AvatarGroupSize, string> = {
  xs: "size-avatar-24 text-label-xs",
  sm: "size-avatar-32 text-label-sm",
  md: "size-avatar-40 text-caption-medium",
  lg: "size-avatar-48 text-content-bold",
};

/* How far each avatar overlaps the one before it. */
const overlaps: Record<AvatarGroupSize, string> = {
  xs: "-ms-4",
  sm: "-ms-8",
  md: "-ms-12",
  lg: "-ms-12",
};

/* The cut-out: a space-2 ring in the surface colour round every avatar and the count. */
const ring = "shadow-[0_0_0_var(--rssb-space-2)_var(--rssb-bg-surface)]";

/** One person or organisation in the group. */
export type AvatarGroupPerson = {
  /** The full name as stored ("Uwase Mutoni"): the initials, the accessible name and the tooltip. */
  name: string;
  /** Image URL; the initials show while it loads and if it fails. */
  src?: string;
  /** "person" (default, round) or "organisation" (rounded square). */
  kind?: AvatarKind;
};

/** Every word the group prints or announces, from the translation files. */
export type AvatarGroupText = {
  /** The hidden words for the count, with {count} for the number: "{count} more" (Kinyarwanda "abandi {count}"). */
  more: string;
};

export const defaultAvatarGroupText: AvatarGroupText = {
  more: "{count} more",
};

export type AvatarGroupProps = Omit<React.HTMLAttributes<HTMLUListElement>, "children"> & {
  /** The people, in the order they matter (the assigned officer first). */
  people: AvatarGroupPerson[];
  /** What the group is, sentence case: "Reviewers", "Dependants". Names the list. */
  label: string;
  /** xs 24, sm 32 (default), md 40, lg 48. */
  size?: AvatarGroupSize;
  /** How many avatars show before the count, the count included: 4 (default) shows 3 avatars and "+N" when there are more than 4. */
  max?: number;
  /** Shows each name in a Tooltip on hover and keyboard focus (default true); each avatar is then a tab stop. false when the names are printed beside the group. */
  tooltips?: boolean;
  /** The words, from the translation files. */
  text?: Partial<AvatarGroupText>;
};

/** A row of overlapping Avatars with a "+N" count for the rest. */
export const AvatarGroup = React.forwardRef<HTMLUListElement, AvatarGroupProps>(function AvatarGroup(
  { people, label, size = "sm", max = 4, tooltips = true, text, className, ...props },
  ref,
) {
  const words = { ...defaultAvatarGroupText, ...text };
  const limit = Math.max(1, Math.floor(max));
  const shownCount = people.length > limit ? limit - 1 : people.length;
  const shown = people.slice(0, shownCount);
  const rest = people.slice(shownCount);
  const box = sizes[size] ?? sizes.sm;
  const overlap = overlaps[size] ?? overlaps.sm;
  const c = colours.default;

  const items = shown.map((p, i) => {
    const avatar = (
      <Avatar
        size={size}
        kind={p.kind}
        name={p.name}
        src={p.src}
        aria-label={p.name}
        tabIndex={tooltips ? 0 : undefined}
        className={cn(ring, tooltips && "cursor-default focus-visible:focus-ring")}
      />
    );
    return (
      <li key={`${p.name}-${i}`} data-part="item" className={cn("flex", i > 0 && overlap)}>
        {tooltips ? <Tooltip content={p.name}>{avatar}</Tooltip> : avatar}
      </li>
    );
  });

  const more = rest.length ? (
    <span
      data-part="overflow"
      tabIndex={tooltips ? 0 : undefined}
      className={cn("relative inline-flex shrink-0 select-none items-center justify-center rounded-full font-sans tabular-nums", box, c.bg, c.fg, ring, tooltips && "cursor-default focus-visible:focus-ring")}
    >
      <span aria-hidden="true">{`+${rest.length}`}</span>
      <span className="sr-only">{words.more.replace("{count}", String(rest.length))}</span>
    </span>
  ) : null;

  const list = (
    <ul ref={ref} aria-label={label} {...props} data-rssb="avatar-group" data-size={size} className={cn("m-0 flex list-none items-center p-0", className)}>
      {items}
      {more ? (
        <li data-part="item" className={cn("flex", shown.length > 0 && overlap)}>
          {tooltips ? <Tooltip content={rest.map((p) => p.name).join(", ")}>{more}</Tooltip> : more}
        </li>
      ) : null}
    </ul>
  );

  return tooltips ? <TooltipProvider>{list}</TooltipProvider> : list;
});
