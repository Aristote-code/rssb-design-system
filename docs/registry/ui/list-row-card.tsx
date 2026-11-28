"use client";

/**
 * RSSB List row card: one item of a short list of things a person owns or manages, as a bordered
 * row: a bank account, a dependant, a beneficiary, an employer branch. The row names the thing,
 * gives its key facts and, at the end, its figure and one action ("Edit", or a more menu). One row
 * may be the selected one: the account payments go to, or the item open in the panel beside a list.
 *
 *   <ListRowCardGroup aria-label="Bank accounts">
 *     <ListRowCard icon="bank" title="Bank of Kigali" description="Account ending 4821" badge={<Badge>Default</Badge>} action={…} />
 *   </ListRowCardGroup>
 *
 *   leading      icon (an RSSB icon, bulk 20, in a 40 shell: bg-surface, a border-default edge,
 *                radius-md, as the selectable card's) or avatar (an Avatar md, 40)
 *   title        the thing's name: caption-bold text-primary; a Badge may follow it (badge)
 *   description  its key facts on one line under it: caption-regular text-secondary
 *   value        a figure at the end (a share "50%", an amount "RWF 412,300"): caption-medium
 *                text-primary, tabular figures, with an optional label above it (valueLabel)
 *   action       one control at the end: a tertiary sm Button ("Edit") or a ghost sm icon Button
 *                with more that opens a Dropdown menu
 *   href         makes the whole row one link, named by the title (the title's link is stretched
 *                over the row, as a link Card); the action stays its own target above it
 *   selected     the selected row: a bg-primary-subtle fill, a border-selected edge and a bold
 *                tick-circle at the end, with the hidden word "Selected" (aria-current on a link),
 *                so the state is never colour alone
 *
 * Measured from Untitled UI's card headers and list items (reference/untitledui/components-card-
 * headers: a 40 avatar 12 before a 14 semibold name and a 14 secondary line, actions at the end)
 * and the RSSB DocumentItem and CardSelectable (radius-lg, a border-default edge, padding 16, 12
 * between the parts, the 40 icon shell; chosen: bg-primary-subtle with border-selected). AlignUI
 * v1.2 has no list card.
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper; avatar.tsx, badge.tsx and
 * button.tsx for what you put in its slots. Every class is an RSSB preset class or an arbitrary
 * value built from RSSB tokens (padding minus the edge).
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/**
 * Colour tokens per state, read by npm run check:contrast and npm run specs. bg = the row's fill,
 * fg = the title on it, border = its edge (border-default is a decorative edge: the row is not a
 * control; border-selected marks the selected row). The description is text-secondary at rest and
 * text-primary on the tint (text-secondary is not read on bg-primary-subtle), as CardSelectable.
 */
const colours: Record<"default" | "selected", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  selected: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
    border: "border-selected",
  },
};

/** Tokens of the parts, for the docs and list-row-card.test.mjs. */
const parts = {
  description: "text-secondary",
  selectedDescription: "text-primary",
  valueLabel: "text-secondary",
  value: "text-primary",
  linkHoverEdge: "border-strong",
  iconShellFill: "bg-surface",
  iconShellEdge: "border-default",
  icon: "text-icon-brand",
  tick: "text-link",
};

/* The row: leading | text | end, 12 apart, centred on the text; content 16 from the outer edge
   (space-16 minus the 1px edge, as Card padding md). A link row (an [data-row-link] inside) turns
   border-strong on hover and draws the focus ring round the row while its link has keyboard focus. */
const base = [
  "relative flex min-w-0 items-center gap-12 rounded-lg border border-solid font-sans",
  "p-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))]",
  "transition-[background-color,border-color] duration-fast ease-standard motion-reduce:transition-none",
  "[&:has([data-row-link]):not([data-selected]):hover]:border-strong",
  "[&:has([data-row-link]:focus-visible)]:focus-ring",
].join(" ");

/* The title's stretched link: its ::after covers the row, so the row is one target named by the title. */
const rowLink = ["text-primary no-underline", "after:absolute after:inset-0 after:rounded-lg after:content-['']", "focus-visible:outline-none"].join(" ");

/** Every word the row announces, from the translation files. */
export type ListRowCardText = {
  /** Read after the title of the selected row (not a link): "Selected". */
  selected: string;
};

export const defaultListRowCardText: ListRowCardText = {
  selected: "Selected",
};

export type ListRowCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> & {
  /** The thing's name, sentence case as stored: "Bank of Kigali", "Ishimwe Kevin". */
  title: React.ReactNode;
  /** Its key facts on one line: "Account ending 4821 · Uwase Mutoni", "Child · Born 12 March 2015". */
  description?: React.ReactNode;
  /** An RSSB icon name for the thing (bank, wallet-money, people), bulk 20 in a 40 shell. Decorative. Use icons on every row of a list or none. */
  icon?: IconName;
  /** An Avatar (size md) in place of the icon, for a person or an organisation. */
  avatar?: React.ReactNode;
  /** One Badge after the title: a state of this row ("Default", "Pending verification"). */
  badge?: React.ReactNode;
  /** A figure at the end: "50%", "RWF 412,300". Tabular figures. */
  value?: React.ReactNode;
  /** A short label above the value: "Share", "Monthly". */
  valueLabel?: React.ReactNode;
  /** One control at the end: a tertiary sm Button ("Edit"), or a ghost sm icon Button with more that opens a Dropdown menu. Named with the row ("Edit Bank of Kigali"). */
  action?: React.ReactNode;
  /** Makes the whole row one link to this address, named by the title. The action stays its own target. */
  href?: string;
  /** The selected row: a bg-primary-subtle fill, a border-selected edge and a bold tick-circle; aria-current="true" on its link, else a hidden "Selected" after the title. One per list. To let people choose, use CardSelectable. */
  selected?: boolean;
  /** The title's element: "p" (default) or a heading level when the rows are sections of a page. */
  titleAs?: "p" | "h2" | "h3" | "h4";
  /** The words, from the translation files. */
  text?: Partial<ListRowCardText>;
};

/** One bordered row of a short list: leading icon or avatar, title and facts, a figure and one action. */
export const ListRowCard = React.forwardRef<HTMLDivElement, ListRowCardProps>(function ListRowCard(
  { title, description, icon, avatar, badge, value, valueLabel, action, href, selected = false, titleAs = "p", text, className, ...props },
  ref,
) {
  const words = { ...defaultListRowCardText, ...text };
  const c = selected ? colours.selected : colours.default;
  const Title = titleAs;
  if (process.env.NODE_ENV !== "production" && icon && avatar) {
    console.warn("ListRowCard: give icon or avatar, not both; the avatar is shown.");
  }
  const leading = avatar ? (
    <div data-part="avatar" className="flex shrink-0">
      {avatar}
    </div>
  ) : icon ? (
    <span aria-hidden="true" data-part="icon" className={cn("flex size-avatar-40 shrink-0 items-center justify-center rounded-md border border-solid", parts.iconShellFill, parts.iconShellEdge, parts.icon)}>
      <Icon name={icon} size={20} variant="bulk" />
    </span>
  ) : null;
  const hasValue = value !== undefined && value !== null && value !== "";

  return (
    <div
      ref={ref}
      {...props}
      data-rssb="list-row-card"
      data-selected={selected ? "" : undefined}
      className={cn(base, c.bg, c.border, className)}
    >
      {leading}
      <div data-part="text" className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-4">
          <Title data-part="title" className={cn("m-0 min-w-0 break-words text-caption-bold", c.fg)}>
            {href ? (
              <a href={href} data-row-link="" aria-current={selected ? "true" : undefined} className={rowLink}>
                {title}
              </a>
            ) : (
              title
            )}
            {selected && !href ? <span className="sr-only">{`, ${words.selected}`}</span> : null}
          </Title>
          {badge ? (
            <span data-part="badge" className="flex shrink-0">
              {badge}
            </span>
          ) : null}
        </div>
        {description ? (
          <p data-part="description" className={cn("m-0 min-w-0 break-words text-caption-regular", selected ? parts.selectedDescription : parts.description)}>
            {description}
          </p>
        ) : null}
      </div>
      {hasValue ? (
        <div data-part="value" className="flex shrink-0 flex-col items-end gap-2 text-end">
          {valueLabel ? <span className={cn("text-caption-regular", selected ? parts.selectedDescription : parts.valueLabel)}>{valueLabel}</span> : null}
          <span className={cn("whitespace-nowrap text-caption-medium tabular-nums", parts.value)}>{value}</span>
        </div>
      ) : null}
      {selected ? (
        <span aria-hidden="true" data-part="tick" className={cn("flex shrink-0", parts.tick)}>
          <Icon name="tick-circle" size={20} variant="bold" />
        </span>
      ) : null}
      {action ? (
        <div data-part="action" className="relative flex shrink-0 items-center gap-4">
          {action}
        </div>
      ) : null}
    </div>
  );
});

export type ListRowCardGroupProps = React.HTMLAttributes<HTMLUListElement> & {
  /** ListRowCards. Each is put in its own <li>. */
  children: React.ReactNode;
};

/** The list the rows sit in: a <ul>, one <li> per row, 12 apart. Name it with aria-label or aria-labelledby (the section heading). */
export const ListRowCardGroup = React.forwardRef<HTMLUListElement, ListRowCardGroupProps>(function ListRowCardGroup({ className, children, ...props }, ref) {
  return (
    <ul ref={ref} {...props} data-part="group" className={cn("m-0 flex min-w-0 list-none flex-col gap-12 p-0", className)}>
      {React.Children.toArray(children)
        .filter(Boolean)
        .map((child, i) => (
          <li key={React.isValidElement(child) && child.key != null ? child.key : i} className="min-w-0">
            {child}
          </li>
        ))}
    </ul>
  );
});
