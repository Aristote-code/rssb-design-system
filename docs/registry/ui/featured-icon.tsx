/**
 * RSSB FeaturedIcon.
 *
 * The icon shell: one RSSB icon in a round or square holder that says what a surface is about at a
 * glance, above or beside its title. The Modal and Drawer headers draw their icon with it; so can a
 * card, a list row, a timeline event or a short notice. It is a picture, never a control, and
 * always decorative: the title next to it carries the meaning.
 *
 *   light    a tinted circle (bg-<tone>-subtle) with a bulk (two-tone) icon in the tone's colour,
 *            Untitled UI's "light" theme; the quiet default for cards, lists and timeline events
 *   ring     a tinted circle around a solid circle (bg-<tone>) holding a bold (solid) 16 icon in the
 *            on-colour, as the RSSB modal headers and Untitled UI's "gradient" theme; the Modal (xl)
 *            and Drawer (lg) header icon
 *   solid    a solid square (radius by size) with a bold icon in the on-colour, Untitled UI's
 *            "dark" theme; for a strong mark in a dense row, such as a feature tile
 *   outline  a white square with a border-default edge and a bulk icon in the tone's colour,
 *            Untitled UI's "modern" theme and the RSSB Card's icon shell
 *
 * Sizes (measured from Untitled UI's featured icons: 32, 40, 48, 56; RSSB rounds xl to the avatar-64
 * and empty-state-media token): sm 32, md 40, lg 48, xl 64, and 2xl 96 (two space-48), the result
 * mark of a result pop-up (the RSSB member portal's 93 tick). Icons 16 / 20 / 24 / 24 / 24 (ring:
 * a bold 16 in a 24 solid circle, 32 at xl; a bold 24 in a 48 solid circle at 2xl).
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./icon";

/** light (default): tinted circle, bulk icon. ring: tinted circle around a solid circle, bold icon (Modal and Drawer headers). solid: solid square, bold icon. outline: white square with an edge, bulk icon (Card). */
export type FeaturedIconStyle = "light" | "ring" | "solid" | "outline";
/** primary (default) for most things; success for done; warning for a caution the person can still act on; error for a failure or a destructive task; neutral for a record or a system event with no status. */
export type FeaturedIconTone = "primary" | "success" | "warning" | "error" | "neutral";
/** sm 32, md 40 (default), lg 48, xl 64, 2xl 96 (the result mark of a result Modal only). */
export type FeaturedIconSize = "sm" | "md" | "lg" | "xl" | "2xl";

/**
 * Colour tokens per style and tone, read by npm run check:contrast: bg the holder's fill, fg the icon
 * on it (an icon needs 3:1; every pair here clears it). "ring-*" is the solid inner circle; its outer
 * ring is the light fill of the same tone and is decorative. outline draws on bg-surface with a
 * border-default edge (decorative). neutral has no solid fill of its own: its solid and ring circle are
 * bg-muted-hover with an icon-strong icon (RSSB-GAP: a solid neutral fill, bg-inverse).
 */
const colours = {
  "light-primary": {
    bg: "bg-primary-subtle",
    fg: "icon-brand",
  },
  "light-success": {
    bg: "bg-success-subtle",
    fg: "text-success",
  },
  "light-warning": {
    bg: "bg-warning-subtle",
    fg: "text-warning",
  },
  "light-error": {
    bg: "bg-error-subtle",
    fg: "text-error",
  },
  "light-neutral": {
    bg: "bg-muted",
    fg: "icon-strong",
  },
  "ring-primary": {
    bg: "bg-primary",
    fg: "text-on-primary",
  },
  "ring-success": {
    bg: "bg-success",
    fg: "text-on-success",
  },
  "ring-warning": {
    bg: "bg-warning",
    fg: "text-on-warning",
  },
  "ring-error": {
    bg: "bg-error",
    fg: "text-on-error",
  },
  "ring-neutral": {
    bg: "bg-muted-hover",
    fg: "icon-strong",
  },
  "outline-primary": {
    bg: "bg-surface",
    fg: "icon-brand",
  },
  "outline-success": {
    bg: "bg-surface",
    fg: "text-success",
  },
  "outline-warning": {
    bg: "bg-surface",
    fg: "text-warning",
  },
  "outline-error": {
    bg: "bg-surface",
    fg: "text-error",
  },
  "outline-neutral": {
    bg: "bg-surface",
    fg: "icon-strong",
  },
};

/* The classes that draw the table: the tinted fill and icon colour (light), the solid fill and
   on-colour (ring's inner circle, solid). text-icon-brand draws icon-brand, text-icon-strong icon-strong. */
const tint: Record<FeaturedIconTone, string> = {
  primary: "bg-primary-subtle text-icon-brand",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  error: "bg-error-subtle text-error",
  neutral: "bg-muted text-icon-strong",
};
const fill: Record<FeaturedIconTone, string> = {
  primary: "bg-primary text-on-primary",
  success: "bg-success text-on-success",
  warning: "bg-warning text-on-warning",
  error: "bg-error text-on-error",
  neutral: "bg-muted-hover text-icon-strong",
};
const ringOuter: Record<FeaturedIconTone, string> = {
  primary: "bg-primary-subtle",
  success: "bg-success-subtle",
  warning: "bg-warning-subtle",
  error: "bg-error-subtle",
  neutral: "bg-muted",
};
const line: Record<FeaturedIconTone, string> = {
  primary: "text-icon-brand",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  neutral: "text-icon-strong",
};

/* The holder per size: the avatar-* and empty-state-media boxes. */
const sizes: Record<FeaturedIconSize, string> = {
  sm: "size-avatar-32",
  md: "size-avatar-40",
  lg: "size-avatar-48",
  xl: "size-empty-state-media",
  "2xl": "size-[calc(var(--rssb-space-48)*2)]",
};
/* Square corners per size (solid, outline): radius-md to md, then one step up per size. */
const corner: Record<FeaturedIconSize, string> = {
  sm: "rounded-md",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-xl",
};
const iconSize: Record<FeaturedIconSize, IconSize> = { sm: 16, md: 20, lg: 24, xl: 24, "2xl": 24 };
/* ring: the solid circle inside, 24 (32 at xl), holding a bold 16 icon; 48 with a bold 24 at 2xl. */
const ringInner: Record<FeaturedIconSize, string> = {
  sm: "size-avatar-24",
  md: "size-avatar-24",
  lg: "size-avatar-24",
  xl: "size-avatar-32",
  "2xl": "size-avatar-48",
};

export type FeaturedIconProps = Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The RSSB icon that names the subject: receipt-text for a claim, wallet-money for a payment, trash for a removal. */
  icon: IconName;
  /** The holder: "light" (default) a tinted circle with a bulk icon; "ring" a tinted circle around a solid circle with a bold icon (Modal and Drawer headers); "solid" a solid square with a bold icon; "outline" a white square with an edge and a bulk icon (Card). */
  variant?: FeaturedIconStyle;
  /** The colour, which matches the meaning of the surface and its main action: "primary" (default), "success", "warning", "error" or "neutral". */
  tone?: FeaturedIconTone;
  /** sm 32, md 40 (default), lg 48, xl 64, 2xl 96. Drawer header lg, Modal header xl, a result Modal's mark 2xl, a card or list row md, a timeline event sm or md. */
  size?: FeaturedIconSize;
};

/** One RSSB icon in a decorative holder, beside or above the title it illustrates. */
export const FeaturedIcon = React.forwardRef<HTMLSpanElement, FeaturedIconProps>(function FeaturedIcon(
  { icon, variant = "light", tone = "primary", size = "md", className, ...props },
  ref,
) {
  const t = tint[tone] ? tone : "primary";
  const s = sizes[size] ? size : "md";
  const holder = "inline-flex shrink-0 items-center justify-center";
  if (variant === "ring") {
    return (
      <span ref={ref} aria-hidden="true" {...props} data-rssb="featured-icon" data-variant="ring" data-tone={t} className={cn(holder, "rounded-full", sizes[s], ringOuter[t], className)}>
        <span data-part="icon-inner" className={cn("flex items-center justify-center rounded-full", ringInner[s], fill[t])}>
          <Icon name={icon} size={s === "2xl" ? 24 : 16} variant="bold" />
        </span>
      </span>
    );
  }
  const look =
    variant === "solid"
      ? cn(corner[s], fill[t])
      : variant === "outline"
        ? cn(corner[s], "border border-solid border-default bg-surface", line[t])
        : cn("rounded-full", tint[t]);
  return (
    <span ref={ref} aria-hidden="true" {...props} data-rssb="featured-icon" data-variant={variant} data-tone={t} className={cn(holder, sizes[s], look, className)}>
      <Icon name={icon} size={iconSize[s]} variant={variant === "solid" ? "bold" : "bulk"} />
    </span>
  );
});
