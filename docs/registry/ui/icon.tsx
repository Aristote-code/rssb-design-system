/**
 * RSSB Icon.
 *
 * One component for every icon: <Icon name="search-normal" />. The name is a typed union
 * (IconName), so an unknown name fails type-checking and `npm run lint:usage`.
 *
 * Two styles of the same drawing: "linear" (default: one tone, for icons inside controls such as
 * Button, Input, Select, menus and field actions) and "bulk" (two-tone: filled shapes, the back one
 * at 0.4 of the colour, for standalone icons: feature and category icons, cards, empty states,
 * onboarding).
 *
 * Needs: icon-data.ts beside this file (generated, copy it unchanged), the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs: size-icon-16/20/24), Tailwind CSS 3.4+
 * and the cn helper.
 *
 * Drawing: a 24x24 box with 1.5 strokes, round caps and joins, in currentColor, so the icon takes
 * the colour of the text around it. The stroke scales with the icon: 1.5px at 24, 1.25px at 20,
 * 1px at 16 (bulk icons are mostly fills). Icons are Iconsax free (linear and bulk) geometry
 * integrated into this component; see ICONS-LICENSE.md. Never copy them out as SVG files.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { ICON_NODES, ICON_NODES_BULK, type IconName } from "./icon-data";

export { ICON_BULK_FALLBACKS, ICON_NAMES, type IconName } from "./icon-data";

export type IconSize = 16 | 20 | 24;

/* Linear: one tone, strokes. Bulk (two-tone): the same drawing filled, its back shape at 0.4 of currentColor. */
export type IconVariant = "linear" | "bulk";

/* Box size per size: the icon-16 / icon-20 / icon-24 tokens, as RSSB preset classes. */
const sizes: Record<IconSize, string> = {
  16: "size-icon-16",
  20: "size-icon-20",
  24: "size-icon-24",
};

export type IconProps = {
  /** Which icon. One of ICON_NAMES (the names list in specs/icon.spec.json). */
  name: IconName;
  /** 16, 20 (default) or 24 px. Inside a Button the button sets it: leave it out. */
  size?: IconSize;
  /** "linear" (default) inside controls: Button, Input, Select, menus, field actions. "bulk" (two-tone) for a standalone icon: feature, category and card icons, empty states, onboarding. */
  variant?: IconVariant;
  /** Names an icon that carries meaning on its own. Without it the icon is decorative and hidden from screen readers. */
  "aria-label"?: string;
  /** Layout only (margin, flex, shrink). Colour comes from the surrounding text; to set it, use text-icon-default, text-icon-strong or (a standalone bulk icon) text-icon-brand. */
  className?: string;
};

export function Icon({ name, size = 20, variant = "linear", "aria-label": label, className }: IconProps) {
  const bulk = variant === "bulk";
  const nodes = (bulk ? ICON_NODES_BULK : ICON_NODES)[name];
  if (!nodes) {
    if (process.env.NODE_ENV !== "production") console.warn(`Icon: "${name}" is not an RSSB icon name. See ICON_NAMES.`);
    return null;
  }
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      data-icon={name}
      data-variant={bulk ? "bulk" : undefined}
      {...a11y}
      className={cn("inline-block shrink-0", sizes[size] ?? sizes[20], className)}
    >
      {nodes.map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
