/**
 * RSSB Badge.
 *
 * A short label that states the status or category of one thing: a claim, a contribution, a
 * member ("Paid", "In review", "Overdue", "Dependant"). Read-only: a <span>, never focusable,
 * no role, no states. A tinted rectangle with a small corner (radius-sm, 4: the RSSB member portal's
 * badge) with text of the same hue; the word always carries the status, never the colour alone.
 *
 * tone is what the badge means (neutral, primary, success, warning, error); variant is how it looks:
 * soft (the tint, the default) or solid, the tone's strong fill with white text, for the rare badge
 * that must be seen first: a count on a tab, "Overdue" on a record header.
 *
 * A status badge in a list or table adds a dot before the word (showDot), as AlignUI's Status Badge
 * dot and Untitled UI's badge with dot: a 6 dot in an 8 box, in the label colour (text-muted for
 * neutral). The RSSB case statuses always take the same tone: see badgeStatusTones.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper and the RSSB Icon (icon.tsx + icon-data.ts). Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/** What the badge means: the status colour. */
export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "error";
/** How the badge looks. soft (default): the tinted badge. solid: the tone's strong fill with white text, for the rare badge that must be seen first. */
export type BadgeVariant = "soft" | "solid";
export type BadgeSize = "sm" | "md";
/** @deprecated Use BadgeVariant. Removed in the next minor version. */
export type BadgeAppearance = BadgeVariant;
/** @deprecated The tone values variant took before: use tone. Removed in the next minor version. */
export type BadgeVariantTone = BadgeTone;

const TONES: readonly string[] = ["neutral", "primary", "success", "warning", "error"];
const isTone = (v: unknown): v is BadgeTone => typeof v === "string" && TONES.includes(v);

/**
 * Colour classes per tone, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. A badge has no hover, pressed, focus or disabled state and no
 * edge. The icon is drawn in currentColor, so it takes the text colour (status text tokens may
 * colour the icon beside their own word). primary is the in-progress or informational tint:
 * text-info, not text-link, because indigo text-link means a link.
 * bgSolid and fgSolid: variant="solid", the tone's strong fill with white text (a count on a
 * tab, "Overdue" on a record header), at least 4.5:1 in both themes: bg-primary and bg-error, and
 * the badge fills bg-success-strong, bg-warning-strong and bg-neutral-strong (bg-success and
 * bg-warning carry white at about 3.1:1 only, for icons).
 */
const colours: Record<BadgeTone, { bg: string; fg: string; dot: string; bgSolid: string; fgSolid: string }> = {
  neutral: {
    bg: "bg-muted",
    fg: "text-primary",
    dot: "text-muted",
    bgSolid: "bg-neutral-strong",
    fgSolid: "text-on-primary",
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
    bgSolid: "bg-success-strong",
    fgSolid: "text-on-success",
  },
  warning: {
    bg: "bg-warning-subtle",
    fg: "text-warning",
    dot: "text-warning",
    bgSolid: "bg-warning-strong",
    fgSolid: "text-on-warning",
  },
  error: {
    bg: "bg-error-subtle",
    fg: "text-error",
    dot: "text-error",
    bgSolid: "bg-error",
    fgSolid: "text-on-error",
  },
};

/** The case statuses RSSB screens share (applications, claims, benefit payments), from first to last. */
export type BadgeStatus = "pending" | "in-review" | "changes-requested" | "approved" | "rejected" | "paid";

/**
 * The one tone of each RSSB case status, so the claims list, the claim page and the
 * notification draw a status the same way. pending: received, nobody has picked it up (neutral, no
 * urgency). in-review: an officer is working on it (primary). changes-requested: the member or
 * employer must act (warning). approved and paid: done (success). rejected: refused (error). The
 * word comes from the translation files; showDot draws the dot before it.
 */
export const badgeStatusTones: Record<BadgeStatus, BadgeTone> = {
  pending: "neutral",
  "in-review": "primary",
  "changes-requested": "warning",
  approved: "success",
  rejected: "error",
  paid: "success",
};

/** @deprecated Use badgeStatusTones. Removed in the next minor version. */
export const badgeStatusVariants = badgeStatusTones;

/**
 * The one icon of each tone, so a status never gets two different icons: the RSSB status
 * icons, and clock for something in progress. neutral has none.
 */
export const badgeIcons: Record<BadgeTone, IconName | null> = {
  neutral: null,
  primary: "clock",
  success: "status-success",
  warning: "status-warning",
  error: "status-error",
};

/* Hug the label on one line; a rectangle with a 4 corner (radius-sm), as the RSSB member portal draws
   its badges (845 of 879 badges in Figma): a status reads as a small mark beside the data, a step
   tighter than the 8-radius controls. The height comes from the line height and the padding, as Untitled UI's md and
   lg: sm 20 + 2 x space-2 = 24, md 20 + 2 x space-4 = 28. */
const base = "inline-flex items-center gap-4 whitespace-nowrap rounded-sm font-sans";

/* Per size: label style and padding. The label is caption-medium (14/20) at both sizes, the icon 16. */
const sizes: Record<BadgeSize, string> = {
  sm: "text-caption-medium px-8 py-2",
  md: "text-caption-medium px-12 py-4",
};

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  /** The meaning: neutral (default) for a category or a state not yet sent, primary for in progress, new or a count, success for done, warning for needs attention soon, error for failed, refused or overdue. */
  tone?: BadgeTone;
  /**
   * soft (default): the tinted badge, for every status in lists and tables. solid: the tone's strong fill with white text, for the rare badge that must be seen first (a count on a tab, "Overdue" on a record header); every tone has one. The dot and the icon take the white too. Never down a table column.
   * @default "soft"
   */
  variant?: BadgeVariant | BadgeVariantTone;
  /** sm (24 tall, the default) in tables, lists, counts and inline after a name; md (28 tall) beside a record's title. Both have a 14px label. */
  size?: BadgeSize;
  /** Draws the tone's own icon before the label: status-success, status-warning, status-error, or clock for primary (leave it off for "New" and counts). neutral has no icon. */
  showIcon?: boolean;
  /** Draws a 6 dot before the label, in the label colour (text-muted for neutral): the status badge of a list, table or record header. Not with showIcon. */
  showDot?: boolean;
  /** @deprecated Use variant. Removed in the next minor version. */
  appearance?: BadgeVariant;
  /** The status in one to three words, sentence case: "Paid", "In review", "Overdue". */
  children: React.ReactNode;
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone: toneProp, variant: variantProp, size = "sm", showIcon = false, showDot = false, appearance, className, children, ...props },
  ref,
) {
  // Deprecated names, kept for one release: variant with a tone value is the tone; appearance is the variant. The new name wins.
  const legacyTone = isTone(variantProp) ? variantProp : undefined;
  const tone = toneProp ?? legacyTone ?? "neutral";
  const variant: BadgeVariant = variantProp === "solid" || variantProp === "soft" ? variantProp : (appearance ?? "soft");
  const c = colours[tone] ?? colours.neutral;
  const solid = variant === "solid";
  const s = sizes[size] ?? sizes.sm;
  const icon = showIcon ? badgeIcons[tone] : null;
  if (process.env.NODE_ENV !== "production" && showIcon && !badgeIcons[tone]) {
    console.warn(`Badge: the ${tone} tone has no icon; showIcon draws nothing.`);
  }
  if (process.env.NODE_ENV !== "production" && showIcon && showDot) {
    console.warn("Badge: give showIcon or showDot, not both; the dot is left out.");
  }
  const dot = showDot && !icon;
  return (
    <span ref={ref} data-rssb="badge" data-tone={tone} data-size={size} data-variant={variant} data-dot={dot ? "" : undefined} className={cn(base, s, solid ? c.bgSolid : c.bg, solid ? c.fgSolid : c.fg, className)} {...props}>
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
