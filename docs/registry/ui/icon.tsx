/**
 * RSSB Icon.
 *
 * One component for every icon: <Icon name="search-normal" />. The name is a typed union
 * (IconName), so an unknown name fails type-checking and `npm run lint:usage`.
 *
 * Four styles of the same drawing, chosen by place (DESIGN.md Iconography, from how the RSSB member
 * portal uses them): "linear" (default: one tone, strokes) for direction and affordance: chevrons,
 * arrows, the marks inside fields and menus, and every icon that is a control's only content;
 * "bulk" (filled shapes, the back one at 0.4 of the colour) for an icon that names a thing: side
 * menu items, the leading icon of a labelled Button, card, row and modal-header icons, empty states;
 * "twotone" (the line drawing with its back part at 0.4) for the search trigger; and "bold" (solid,
 * one tone) for a selected or active state and solid marks (the Avatar's fallback person, the icon
 * in a Modal, Drawer or Announcement icon shell).
 *
 * Needs: icon-data.ts beside this file (generated, copy it unchanged), the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs: size-icon-16/20/24), Tailwind CSS 3.4+
 * and the cn helper.
 *
 * Drawing: a 24x24 box with 1.5 strokes, round caps and joins, in currentColor, so the icon takes
 * the colour of the text around it. The stroke scales with the icon: 1.5px at 24, 1.25px at 20,
 * 1px at 16 (bulk and bold icons are fills). Icons are Iconsax free (linear, bulk, bold and twotone) geometry
 * integrated into this component; see ICONS-LICENSE.md. Never copy them out as SVG files.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { ICON_NODES, ICON_NODES_BOLD, ICON_NODES_BULK, ICON_NODES_TWOTONE, type IconName } from "./icon-data";

export { ICON_BOLD_FALLBACKS, ICON_BULK_FALLBACKS, ICON_NAMES, ICON_TWOTONE_FALLBACKS, type IconName } from "./icon-data";

export type IconSize = 16 | 20 | 24;

/* Linear: one tone, strokes. Bulk: the same drawing filled, its back shape at 0.4 of currentColor. Twotone: the line drawing, its back part at 0.4. Bold: the same drawing solid, one tone. */
export type IconVariant = "linear" | "bulk" | "twotone" | "bold";

/* Shapes per style. */
const nodesFor: Record<IconVariant, typeof ICON_NODES> = {
  linear: ICON_NODES,
  bulk: ICON_NODES_BULK,
  twotone: ICON_NODES_TWOTONE,
  bold: ICON_NODES_BOLD,
};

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
  /** "linear" (default) for direction and affordance: chevrons, arrows, field and menu marks, and the only icon of an icon-only control (clear at 16 and 20). "bulk" for an icon that names a thing: side menu items, the leading icon of a labelled Button (the Button sets it), card, row and modal-header icons, empty states. "twotone" for the search trigger. "bold" (solid) for a selected or active state (the active bottom-nav tab, a filled star) and solid marks (the Avatar's fallback person, the icon in an icon shell); never as default decoration in a control. */
  variant?: IconVariant;
  /** Names an icon that carries meaning on its own. Without it the icon is decorative and hidden from screen readers. */
  "aria-label"?: string;
  /** Layout only (margin, flex, shrink). Colour comes from the surrounding text; to set it, use text-icon-default, text-icon-strong or (a standalone bulk icon) text-icon-brand. */
  className?: string;
};

export function Icon({ name, size = 20, variant = "linear", "aria-label": label, className }: IconProps) {
  const style: IconVariant = nodesFor[variant] ? variant : "linear";
  const nodes = nodesFor[style][name];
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
      data-variant={style === "linear" ? undefined : style}
      {...a11y}
      className={cn("inline-block shrink-0", sizes[size] ?? sizes[20], className)}
    >
      {nodes.map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}
