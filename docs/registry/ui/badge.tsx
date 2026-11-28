/**
 * RSSB Badge.
 *
 * A short label that states the status or category of one thing: a claim, a contribution, a
 * member ("Paid", "In review", "Overdue", "Dependant"). Read-only: a <span>, never focusable,
 * no role, no states. A tinted fill with text of the same hue, as AlignUI's light Status Badge and
 * Untitled UI's colour badge draw it; the word always carries the status, never the colour alone.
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

/**
 * Colour classes per variant, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. A badge has no hover, pressed, focus or disabled state and no
 * edge. The icon is drawn in currentColor, so it takes the text colour (status text tokens may
 * colour the icon beside their own word). primary is the in-progress or informational tint:
 * text-info, not text-link, because indigo text-link means a link.
 */
const colours: Record<BadgeVariant, { bg: string; fg: string; dot: string }> = {
  neutral: {
    bg: "bg-muted",
    fg: "text-primary",
    dot: "text-muted",
  },
  primary: {
    bg: "bg-info-subtle",
    fg: "text-info",
    dot: "text-info",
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
  },
};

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

/* Hug the label on one line; radius-sm (4) keeps a badge apart from 8-radius buttons and pill
   toggles. The height comes from the line height and the padding, as Untitled UI's md and lg:
   sm 20 + 2 x space-2 = 24, md 20 + 2 x space-4 = 28. */
const base = "inline-flex items-center gap-4 whitespace-nowrap rounded-sm font-sans";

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
  /** The status in one to three words, sentence case: "Paid", "In review", "Overdue". */
  children: React.ReactNode;
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "neutral", size = "sm", showIcon = false, showDot = false, className, children, ...props },
  ref,
) {
  const c = colours[variant] ?? colours.neutral;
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
    <span ref={ref} data-rssb="badge" data-variant={variant} data-size={size} data-dot={dot ? "" : undefined} className={cn(base, s, c.bg, c.fg, className)} {...props}>
      {icon ? <Icon name={icon} size={16} /> : null}
      {/* The dot: 6 across (half of space-12), centred in an 8 box, so the word sits 5 after it. Decorative: the word is the status. */}
      {dot ? (
        <span aria-hidden="true" data-part="dot" className={cn("flex size-8 shrink-0 items-center justify-center", c.dot)}>
          <span className="size-[calc(var(--rssb-space-12)/2)] rounded-full bg-current" />
        </span>
      ) : null}
      {children}
    </span>
  );
});
