/**
 * RSSB Badge.
 *
 * A short label that states the status or category of one thing: a claim, a contribution, a
 * member ("Paid", "In review", "Overdue", "Dependant"). Read-only: a <span>, never focusable,
 * no role, no states. A tinted pill (radius-full) with text of the same hue, as AlignUI's light
 * Status Badge and Untitled UI's pill badge draw it; the word always carries the status, never the
 * colour alone.
 *
 * appearance="solid" is the tone's strong fill with white text (primary and error), for the rare badge
 * that must be seen first: a count on a tab, "Overdue" on a record header.
 *
 * A status badge in a list or table adds a dot before the word (showDot), as AlignUI's Status Badge
 * dot and Untitled UI's badge with dot: a 6 dot in an 8 box, in the label colour (text-muted for
 * neutral). The RSSB case statuses always take the same variant: see badgeStatusVariants.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper and the RSSB Icon (icon.tsx + icon-data.ts). Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

export type BadgeVariant = "neutral" | "primary" | "success" | "warning" | "error";
export type BadgeSize = "sm" | "md";
/** soft (default): the tinted pill. solid: the tone's strong fill with white text, for the rare badge that must be seen first. */
export type BadgeAppearance = "soft" | "solid";

/**
 * Colour classes per variant, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. A badge has no hover, pressed, focus or disabled state and no
 * edge. The icon is drawn in currentColor, so it takes the text colour (status text tokens may
 * colour the icon beside their own word). primary is the in-progress or informational tint:
 * text-info, not text-link, because indigo text-link means a link.
 * bgSolid and fgSolid: appearance="solid", the tone's strong fill with white text (a count on a
 * tab, "Overdue" on a record header). Only the tones whose strong fill carries white text at 4.5:1
 * in both themes have it: primary (bg-primary) and error (bg-error). bg-success and bg-warning
 * carry white at about 3.1:1 only (icons, not text), and there is no strong neutral fill, so
 * success, warning and neutral stay soft until the system has those fills (RSSB-GAP below).
 */
const colours: Record<BadgeVariant, { bg: string; fg: string; dot: string; bgSolid?: string; fgSolid?: string }> = {
  neutral: {
    bg: "bg-muted",
    fg: "text-primary",
    dot: "text-muted",
  },
  primary: {
    bg: "bg-info-subtle",
    fg: "text-info",
    dot: "text-info",
    bgSolid: "bg-primary",
    fgSolid: "text-on-primary",
  },
  success: {
    bg: "bg-success-subtle",
    fg: "text-success",
    dot: "text-success",
  },
  warning: {
    bg: "bg-warning-subtle",
    fg: "text-warning",
    dot: "text-warning",
  },
  error: {
    bg: "bg-error-subtle",
    fg: "text-error",
    dot: "text-error",
    bgSolid: "bg-error",
    fgSolid: "text-on-error",
  },
};
/* RSSB-GAP: strong fills that carry white text at 4.5:1 for a solid success, warning and neutral
   Badge (proposed bg-success-strong = success-800, 6.16:1; bg-warning-strong = warning-800, 6.78:1;
   bg-neutral-strong = neutral-700, 12.59:1, in both themes). Until they exist, appearance="solid"
   on those tones draws the soft badge and warns in development. */

/** The case statuses RSSB screens share (applications, claims, benefit payments), from first to last. */
export type BadgeStatus = "pending" | "in-review" | "changes-requested" | "approved" | "rejected" | "paid";

/**
 * The one variant of each RSSB case status, so the claims list, the claim page and the
 * notification draw a status the same way. pending: received, nobody has picked it up (neutral, no
 * urgency). in-review: an officer is working on it (primary). changes-requested: the member or
 * employer must act (warning). approved and paid: done (success). rejected: refused (error). The
 * word comes from the translation files; showDot draws the dot before it.
 */
export const badgeStatusVariants: Record<BadgeStatus, BadgeVariant> = {
  pending: "neutral",
  "in-review": "primary",
  "changes-requested": "warning",
  approved: "success",
  rejected: "error",
  paid: "success",
};

/**
 * The one icon of each variant, so a status never gets two different icons: the RSSB status
 * icons, and clock for something in progress. neutral has none.
 */
export const badgeIcons: Record<BadgeVariant, IconName | null> = {
  neutral: null,
  primary: "clock",
  success: "status-success",
  warning: "status-warning",
  error: "status-error",
};

/* Hug the label on one line; a pill (radius-full), as Untitled UI's and AlignUI's status badges and
   Shopify's order statuses: a status reads as a soft mark beside the data, apart from the
   8-radius controls. The height comes from the line height and the padding, as Untitled UI's md and
   lg: sm 20 + 2 x space-2 = 24, md 20 + 2 x space-4 = 28. */
const base = "inline-flex items-center gap-4 whitespace-nowrap rounded-full font-sans";

/* Per size: label style and padding. The label is caption-medium (14/20) at both sizes, the icon 16. */
const sizes: Record<BadgeSize, string> = {
  sm: "text-caption-medium px-8 py-2",
  md: "text-caption-medium px-12 py-4",
};

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  /** The meaning: neutral (default) for a category or a state not yet sent, primary for in progress, new or a count, success for done, warning for needs attention soon, error for failed, refused or overdue. */
  variant?: BadgeVariant;
  /** sm (24 tall, the default) in tables, lists, counts and inline after a name; md (28 tall) beside a record's title. Both have a 14px label. */
  size?: BadgeSize;
  /** Draws the variant's own icon before the label: status-success, status-warning, status-error, or clock for primary (leave it off for "New" and counts). neutral has no icon. */
  showIcon?: boolean;
  /** Draws a 6 dot before the label, in the label colour (text-muted for neutral): the status badge of a list, table or record header. Not with showIcon. */
  showDot?: boolean;
  /** soft (default): the tinted pill, for every status in lists and tables. solid: the tone's strong fill with white text, for the rare badge that must be seen first (a count on a tab, "Overdue" on a record header); primary and error only (success, warning and neutral stay soft). The dot and the icon take the white too. Never down a table column. */
  appearance?: BadgeAppearance;
  /** The status in one to three words, sentence case: "Paid", "In review", "Overdue". */
  children: React.ReactNode;
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "neutral", size = "sm", showIcon = false, showDot = false, appearance = "soft", className, children, ...props },
  ref,
) {
  const c = colours[variant] ?? colours.neutral;
  const solid = appearance === "solid" && Boolean(c.bgSolid && c.fgSolid);
  if (process.env.NODE_ENV !== "production" && appearance === "solid" && !solid) {
    console.warn(`Badge: appearance="solid" is for primary and error; the ${variant} badge stays soft (its strong fill does not carry white text at 4.5:1).`);
  }
  const s = sizes[size] ?? sizes.sm;
  const icon = showIcon ? badgeIcons[variant] : null;
  if (process.env.NODE_ENV !== "production" && showIcon && !badgeIcons[variant]) {
    console.warn(`Badge: the ${variant} variant has no icon; showIcon draws nothing.`);
  }
  if (process.env.NODE_ENV !== "production" && showIcon && showDot) {
    console.warn("Badge: give showIcon or showDot, not both; the dot is left out.");
  }
  const dot = showDot && !icon;
  return (
    <span ref={ref} data-rssb="badge" data-variant={variant} data-size={size} data-appearance={solid ? "solid" : "soft"} data-dot={dot ? "" : undefined} className={cn(base, s, solid ? c.bgSolid : c.bg, solid ? c.fgSolid : c.fg, className)} {...props}>
      {icon ? <Icon name={icon} size={16} /> : null}
      {/* The dot: 6 across (half of space-12), centred in an 8 box, so the word sits 5 after it. Decorative: the word is the status. */}
      {dot ? (
        <span aria-hidden="true" data-part="dot" className={cn("flex size-8 shrink-0 items-center justify-center", solid ? c.fgSolid : c.dot)}>
          <span className="size-[calc(var(--rssb-space-12)/2)] rounded-full bg-current" />
        </span>
      ) : null}
      {children}
    </span>
  );
});
