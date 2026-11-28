"use client";

/**
 * RSSB Stat card: one figure that matters on a dashboard, with its name and, optionally, how it
 * changed (Applications to review 128, up 12 from yesterday).
 *
 *   card (default)  a Card (outline, padding md): an optional featured icon at the top (a bulk
 *                   RSSB Icon at 24 on a round bg-primary-subtle holder, 48 across), the label in
 *                   caption-medium text-secondary, the value in hero-bold text-primary (tabular
 *                   figures), and an optional change indicator after the value: an arrow, the
 *                   amount and the words that say what it is compared with ("vs last month"). An
 *                   optional action (a "View all" link, a menu) sits at the top end.
 *                   With chart, a Chart sits 16 under the figure and fills the card: the figure is
 *                   its header (Untitled UI's metric card with a chart).
 *   tile            a compact tile for a row of counts or a breakdown inside a card (a Card,
 *                   subtle, padding md): the label over the value in content-bold. No icon, no
 *                   change, no action.
 *   banner          the count at the top of a work page ("128 applications to review"): a full-width
 *                   band filled bg-primary-subtle with a border-selected edge, radius-lg, padding 16
 *                   (24 from sm): the featured icon on a bg-surface holder, the label in
 *                   caption-medium and the value in hero-bold, an optional description under them,
 *                   and the action (a primary or secondary Button: "Start reviewing") at the end,
 *                   dropping under the text on a phone. Every word is text-primary on the tint.
 *
 * The change is never colour alone: the arrow (arrow-up, arrow-down or minus) and the visually
 * hidden word before the amount ("Up", "Down", "No change") say the direction; the colour says
 * whether that is good. tone follows the trend by default (up positive, down negative) and is set
 * by hand when down is good (fewer overdue declarations).
 *
 * The label and value are a <dl> (<dt> and <dd>), so the figure is read with its name.
 *
 * Measured from Untitled UI's metric cards (reference/untitledui/components-metrics): a 48 round
 * featured icon, a 14 medium label in a secondary grey 8 over a 30/38 semibold value, the change
 * (16 arrow, 14 medium) 16 after the value, a menu at the top end, padding 20. AlignUI v1.2 has no
 * metric card. RSSB: padding 16 (Card padding md, the dense dashboard grid), value hero-bold
 * (28/36), the RSSB status text tokens for the change.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper, and the RSSB Card and Icon (card.tsx, icon.tsx + icon-data.ts) beside this file. Every
 * class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";
import { Icon, type IconName } from "./icon";

/** card (default): the dashboard card, with an optional icon, change and action. tile: a compact label and value for a row of counts or a breakdown inside a card. banner: the count at the top of a work page, with a description and an action. */
export type StatCardVariant = "card" | "tile" | "banner";
/** The direction of the change: up (arrow-up), down (arrow-down) or flat (minus). */
export type StatCardTrend = "up" | "down" | "flat";
/** Whether the change is good (positive, text-success), bad (negative, text-error) or neither (neutral, text-secondary). */
export type StatCardTone = "positive" | "negative" | "neutral";

/**
 * Colour tokens per variant, read by npm run check:contrast and npm run specs: the surface each
 * variant draws through Card (card: outline; tile: subtle, bg-page in dark) and the value on it.
 * banner draws its own band: bg-primary-subtle with a border-selected edge, every word text-primary
 * (text-secondary is not read on the tint), the featured icon on a bg-surface holder.
 */
const colours: Record<StatCardVariant, { bg: string; bgDark?: string; fg: string; border?: string }> = {
  card: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  tile: {
    bg: "bg-subtle",
    bgDark: "bg-page",
    fg: "text-primary",
  },
  banner: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
    border: "border-selected",
  },
};

/**
 * Tokens of the parts, for the docs and stat-card.test.mjs. Every text token names bg-surface,
 * bg-subtle and bg-page in its usage note, so npm run check:contrast covers each pair; the featured
 * icon is icon-brand on bg-primary-subtle, as in the empty state.
 */
const parts = {
  label: "text-secondary",
  value: "text-primary",
  positive: "text-success",
  negative: "text-error",
  neutral: "text-secondary",
  context: "text-secondary",
  iconHolder: "bg-primary-subtle",
  icon: "text-icon-brand",
  bannerLabel: "text-primary",
  bannerIconHolder: "bg-surface",
};

const toneClasses: Record<StatCardTone, string> = {
  positive: parts.positive,
  negative: parts.negative,
  neutral: parts.neutral,
};
const trendIcons: Record<StatCardTrend, IconName> = { up: "arrow-up", down: "arrow-down", flat: "minus" };
const trendTones: Record<StatCardTrend, StatCardTone> = { up: "positive", down: "negative", flat: "neutral" };

/** Every word the card announces, from the translation files. */
export type StatCardText = {
  /** Read before the change when the trend is up: "Up" ("Up 12% vs last month"). */
  up: string;
  /** Read before the change when the trend is down: "Down". */
  down: string;
  /** Read before the change when the trend is flat: "No change". */
  flat: string;
};

export const defaultStatCardText: StatCardText = {
  up: "Up",
  down: "Down",
  flat: "No change",
};

export type StatCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** card (default) for a dashboard figure; tile for a compact count in a row or a breakdown inside a card. */
  variant?: StatCardVariant;
  /** What the figure counts, in sentence case: "Applications to review", "Contributions received". */
  label: React.ReactNode;
  /** The figure, formatted: "128", "RWF 45.2M", "96%". */
  value: React.ReactNode;
  /** card only: a featured icon that names the subject (document-text for applications, wallet-money for payments). Drawn bulk at 24 on a round bg-primary-subtle holder. Decorative. */
  icon?: IconName;
  /** card only: the amount of change, formatted: "12%", "3", "RWF 1.2M". Needs trend. */
  change?: React.ReactNode;
  /** card only: the direction of the change: up, down or flat (default). Draws the arrow and the hidden word before the amount. */
  trend?: StatCardTrend;
  /** card only: whether the change is good. Default: positive for up, negative for down, neutral for flat. Set it when down is good (fewer overdue declarations) or up is bad. */
  tone?: StatCardTone;
  /** card only: what the change is compared with, after it: "vs last month", "from yesterday". */
  changeContext?: React.ReactNode;
  /** card: one action at the top end: a "View all" Link, or a ghost sm icon Button that opens a Dropdown menu. banner: the page's next step at the end, a Button ("Start reviewing"). */
  action?: React.ReactNode;
  /** banner only: one line under the figure: "12 have waited more than 30 days". */
  description?: React.ReactNode;
  /** card only: a Chart under the figure, 16 below it, filling the card (the figure is its header; give the Chart hideTitle). */
  chart?: React.ReactNode;
  /** The hidden words read before the change, from the translation files: up ("Up"), down ("Down"), flat ("No change"). */
  text?: Partial<StatCardText>;
};

/** A dashboard figure with its label and, optionally, a featured icon, how it changed and an action. */
export const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(function StatCard(
  { variant = "card", label, value, icon, change, trend = "flat", tone, changeContext, action, description, chart, text, className, ...props },
  ref,
) {
  const words = { ...defaultStatCardText, ...text };
  const tile = variant === "tile";
  const banner = variant === "banner";
  if (process.env.NODE_ENV !== "production" && tile && (icon || change !== undefined || action)) {
    console.warn("StatCard: a tile shows a label and a value only; icon, change and action are for the card variant.");
  }
  if (process.env.NODE_ENV !== "production" && banner && change !== undefined) {
    console.warn("StatCard: a banner has no change; give the context in description.");
  }
  if (process.env.NODE_ENV !== "production" && variant !== "card" && chart) {
    console.warn("StatCard: chart is for the card variant.");
  }
  if (process.env.NODE_ENV !== "production" && !banner && description) {
    console.warn("StatCard: description is for the banner variant.");
  }

  const figure = (
    <dl data-part="figure" className={cn("m-0 flex min-w-0 flex-col", tile ? "gap-4" : "gap-8")}>
      <dt data-part="label" className={cn("m-0 break-words text-caption-medium", banner ? parts.bannerLabel : parts.label)}>
        {label}
      </dt>
      <dd data-part="value-row" className="m-0 flex min-w-0 flex-wrap items-center gap-x-16 gap-y-4">
        <span data-part="value" className={cn("min-w-0 break-words tabular-nums", tile ? "text-content-bold" : "text-hero-bold", parts.value)}>
          {value}
        </span>
        {variant === "card" && change !== undefined && change !== null ? (
          <span data-part="change" data-trend={trend} data-tone={tone ?? trendTones[trend]} className="flex min-w-0 flex-wrap items-center gap-x-8 text-caption-medium">
            <span className={cn("flex items-center gap-4", toneClasses[tone ?? trendTones[trend]])}>
              <Icon name={trendIcons[trend]} size={16} />
              <span className="sr-only">{words[trend]} </span>
              <span className="tabular-nums">{change}</span>
            </span>
            {changeContext ? <span className={parts.context}>{changeContext}</span> : null}
          </span>
        ) : null}
      </dd>
    </dl>
  );

  if (banner) {
    return (
      <div
        ref={ref}
        {...props}
        data-rssb="stat-card"
        data-variant="banner"
        className={cn(
          "flex min-w-0 flex-col gap-16 rounded-lg border border-solid font-sans sm:flex-row sm:items-center",
          "p-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))] sm:p-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
          colours.banner.bg,
          colours.banner.border,
          className,
        )}
      >
        <div data-part="top" className="flex min-w-0 flex-1 items-center gap-16">
          {icon ? (
            <span data-part="icon" aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full p-12", parts.bannerIconHolder, parts.icon)}>
              <Icon name={icon} size={24} variant="bulk" />
            </span>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {figure}
            {description ? (
              <p data-part="description" className={cn("m-0 break-words text-caption-regular", parts.bannerLabel)}>
                {description}
              </p>
            ) : null}
          </div>
        </div>
        {action ? (
          <div data-part="action" className="flex shrink-0 flex-wrap items-center gap-12">
            {action}
          </div>
        ) : null}
      </div>
    );
  }

  if (tile) {
    return (
      <div ref={ref} {...props} data-rssb="stat-card" data-variant="tile" className={cn("grid min-w-0", className)}>
        <Card variant="subtle" padding="md">
          {figure}
        </Card>
      </div>
    );
  }

  const holder = icon ? (
    <span data-part="icon" aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full p-12", parts.iconHolder, parts.icon)}>
      <Icon name={icon} size={24} variant="bulk" />
    </span>
  ) : null;
  const actionSlot = action ? (
    <div data-part="action" className="flex shrink-0 items-center">
      {action}
    </div>
  ) : null;

  return (
    <div ref={ref} {...props} data-rssb="stat-card" data-variant="card" className={cn("grid min-w-0", className)}>
      <Card padding="md">
      <div className={cn("flex min-w-0 flex-col", chart ? "gap-16" : undefined)}>
      {holder ? (
        <div className="flex min-w-0 flex-col gap-16">
          <div data-part="top" className="flex items-start justify-between gap-16">
            {holder}
            {actionSlot}
          </div>
          {figure}
        </div>
      ) : (
        <div data-part="top" className="flex items-start justify-between gap-16">
          <div className="min-w-0 flex-1">{figure}</div>
          {actionSlot}
        </div>
      )}
      {chart ? (
        <div data-part="chart" className="min-w-0">
          {chart}
        </div>
      ) : null}
      </div>
      </Card>
    </div>
  );
});
