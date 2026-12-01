/**
 * RSSB MonthStatus: twelve months at a glance (or 6, or 24): one cell per month, oldest first, each
 * a 40 square with a fill and an icon inside and the month's short name under it, a sentence above
 * that says the same in words ("10 of 12 months paid. Missing: March and July."), and a key under
 * the strip for the states that appear. For a member's or an employer's contributions page.
 *
 * Status is never colour alone: every state that matters has its own icon (paid a tick, due a clock,
 * missed a cross), the sentence says it in words, and each cell is named ("March 2026: missed").
 * A month with an href is a link (to that month's declaration or payment), with hover and the focus
 * ring; a month with details is a button that opens the detail pop-over (Popover wash: the
 * employer, the period, the status Badge and one action); without either it is not focusable.
 * The strip has one detail pop-over (Popover's PopoverGroup): while it is open, the left and right
 * arrow keys move it to the previous or next month that has details, and it glides there (it slides
 * over duration-fast and the new month fades in; under reduced motion it appears at once) instead of
 * closing and opening. Escape closes it and focus returns to the month it shows.
 *
 * Layout: a compact strip (each column as wide as its cell, 8 apart: twelve take 568), below 640
 * rows of six; from 640 (breakpoint-sm), twelve in a row. More than twelve months
 * are grouped by calendar year, each year a row with the year as a small label, January always in
 * the first column (24 months: two rows of twelve on a wide screen).
 *
 * Needs: icon.tsx and icon-data.ts, popover.tsx (and so @radix-ui/react-popover, for details) beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";
import { PopoverGroup } from "./popover";

/** paid: the month's contribution was received. due: it is expected and not late yet. missed: it was expected and did not come. none: not expected (not yet, or not owed). */
export type MonthState = "paid" | "due" | "missed" | "none";

/** One month: its year, its number (1 for January) and its state; href makes the cell a link. */
export type MonthStatusMonth = {
  /** The year: 2026. */
  year: number;
  /** The month, 1 (January) to 12 (December). */
  month: number;
  status: MonthState;
  /** The month's declaration or payment: the cell becomes a link to it. */
  href?: string;
  /** The month's detail: the cell becomes a button that opens the detail pop-over (Popover wash) with this inside: PopoverHeader, PopoverBody and an optional PopoverFooter with one action ("Report issue" for a month with nothing paid). Escape closes it and focus returns to the month. In place of href. */
  details?: React.ReactNode;
};

/** Every word the MonthStatus prints or announces, from the product's translation files. */
export type MonthStatusText = {
  /** Short month names under the cells, January first: "Jan" ... "Dec". */
  monthsShort: string[];
  /** Full month names, January first, for the sentence and each cell's name. */
  monthsLong: string[];
  /** The key's word per state: "Paid", "Due", "Missed", "Not due". */
  status: Record<MonthState, string>;
  /** Each cell's name: "March 2026: missed". */
  cell: (month: string, year: number, status: MonthState) => string;
  /** A list of months in a sentence: "March and July", "March, May and July". */
  list: (items: string[]) => string;
  /** The sentence above the strip, from the counts: "10 of 12 months paid. Missing: March and July. Due: November." */
  summary: (counts: { paid: number; expected: number; missed: string[]; due: string[] }, list: (items: string[]) => string) => string;
};

const lower: Record<MonthState, string> = { paid: "paid", due: "due", missed: "missed", none: "not due" };

/** The English words. Pass a Partial<MonthStatusText> in text to translate. */
export const defaultMonthStatusText: MonthStatusText = {
  monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  monthsLong: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  status: { paid: "Paid", due: "Due", missed: "Missed", none: "Not due" },
  cell: (month, year, status) => `${month} ${year}: ${lower[status]}`,
  list: (items) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`),
  summary: ({ paid, expected, missed, due }, list) =>
    [`${paid} of ${expected} ${expected === 1 ? "month" : "months"} paid.`, missed.length ? `Missing: ${list(missed)}.` : "", due.length ? `Due: ${list(due)}.` : ""].filter(Boolean).join(" "),
};

/**
 * Colour classes per state, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. bg is the cell's fill, fg its icon (none has no icon: fg is the
 * colour of its month name).
 *   label  the month names under the cells and the year labels, on the surface behind the strip
 */
const colours: Record<MonthState | "label", { bg: string; fg: string }> = {
  paid: {
    bg: "bg-success-subtle",
    fg: "text-success",
  },
  due: {
    bg: "bg-warning-subtle",
    fg: "text-warning",
  },
  missed: {
    bg: "bg-error-subtle",
    fg: "text-error",
  },
  none: {
    bg: "bg-subtle",
    fg: "text-muted",
  },
  label: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

/* The icon inside each cell: the state reads with colour switched off. */
const icons: Record<MonthState, IconName | null> = {
  paid: "status-success",
  due: "clock",
  missed: "close-circle",
  none: null,
};

const STATES: MonthState[] = ["paid", "due", "missed", "none"];

export type MonthStatusProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The months, oldest first (sorted for you): 6, 12 or 24 of them. */
  months: MonthStatusMonth[];
  /** The sentence above the strip, in place of the one built from the months. Say the same thing: how many were paid, which were missed. */
  summary?: React.ReactNode;
  /** The strip's accessible name: "Contributions, December 2025 to November 2026". Defaults to the first and last month. */
  label?: string;
  /** The words, from the translation files; English by default. */
  text?: Partial<MonthStatusText>;
};

const key = (m: MonthStatusMonth) => m.year * 12 + (m.month - 1);
const monthId = (m: MonthStatusMonth) => `${m.year}-${String(m.month).padStart(2, "0")}`;

/** Twelve months at a glance: a sentence, one cell per month with a fill and an icon, and a key. className is layout only. */
export const MonthStatus = React.forwardRef<HTMLDivElement, MonthStatusProps>(function MonthStatus({ months, summary, label, text: textProp, id, className, ...props }, ref) {
  const t = { ...defaultMonthStatusText, ...textProp, status: { ...defaultMonthStatusText.status, ...textProp?.status } };
  const auto = React.useId();
  const baseId = id ?? `month-status-${auto.replace(/:/g, "")}`;
  const summaryId = `${baseId}-summary`;
  const sorted = [...months].sort((a, b) => key(a) - key(b));
  const years = [...new Set(sorted.map((m) => m.year))];
  // Within twelve months a month's name is enough; over more, the sentence says its year too.
  const named = (m: MonthStatusMonth) => (sorted.length > 12 ? `${t.monthsLong[m.month - 1]} ${m.year}` : t.monthsLong[m.month - 1]);

  const expected = sorted.filter((m) => m.status !== "none");
  const sentence =
    summary ??
    t.summary(
      {
        paid: sorted.filter((m) => m.status === "paid").length,
        expected: expected.length,
        missed: sorted.filter((m) => m.status === "missed").map(named),
        due: sorted.filter((m) => m.status === "due").map(named),
      },
      t.list,
    );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const name = label ?? (first && last ? `${t.monthsLong[first.month - 1]} ${first.year} to ${t.monthsLong[last.month - 1]} ${last.year}` : undefined);
  const shown = STATES.filter((s) => sorted.some((m) => m.status === s));

  // More than twelve months: one row per calendar year, January in the first column.
  const grouped = sorted.length > 12;
  const rows: { year?: number; cells: (MonthStatusMonth | null)[] }[] = grouped
    ? years.map((year) => {
        const cells: (MonthStatusMonth | null)[] = Array.from({ length: 12 }, () => null);
        for (const m of sorted.filter((x) => x.year === year)) cells[m.month - 1] = m;
        return { year, cells };
      })
    : [{ cells: sorted }];
  const cols = sorted.length <= 6 ? "grid-cols-6" : "grid-cols-6 sm:grid-cols-12";

  // The strip's one detail pop-over (PopoverGroup): the months with details, in order.
  const details = sorted.filter((m) => m.details).map((m) => ({ key: monthId(m), content: m.details }));

  const cell = (m: MonthStatusMonth) => {
    const c = colours[m.status];
    const icon = icons[m.status];
    const words = t.cell(t.monthsLong[m.month - 1], m.year, m.status);
    const inner = (
      <>
        <span aria-hidden="true" data-part="cell" className={cn("inline-flex size-avatar-40 shrink-0 items-center justify-center rounded-md", c.bg, c.fg)}>
          {icon ? <Icon name={icon} size={20} /> : null}
        </span>
        <span aria-hidden="true" data-part="month" className={cn("text-label-sm", m.status === "none" ? colours.none.fg : colours.label.fg, (m.href || m.details) ? "group-hover:underline" : undefined)}>
          {t.monthsShort[m.month - 1]}
        </span>
        <span className="sr-only">{words}</span>
      </>
    );
    const layout = "flex flex-col items-center gap-4";
    return (
      <li key={key(m)} data-month={monthId(m)} data-state={m.status} className="flex justify-center">
        {m.details ? (
          <button
            type="button"
            data-part="month-button"
            data-popover-key={monthId(m)}
            aria-haspopup="dialog"
            aria-expanded="false"
            className={cn(layout, "group cursor-pointer rounded-md border-0 bg-transparent p-0 font-sans focus-visible:focus-ring")}
          >
            {inner}
          </button>
        ) : m.href ? (
          <a href={m.href} className={cn(layout, "group rounded-md no-underline focus-visible:focus-ring")}>
            {inner}
          </a>
        ) : (
          <span className={layout}>{inner}</span>
        )}
      </li>
    );
  };

  const strip = (
    <div role="group" aria-label={name} aria-describedby={summaryId} className="flex flex-col gap-16">
      {rows.map((row) => (
        <div key={row.year ?? "all"} className="flex flex-col gap-8">
          {row.year !== undefined ? (
            <p aria-hidden="true" data-part="year" className={cn("m-0 text-label-sm tabular-nums", colours.label.fg)}>
              {row.year}
            </p>
          ) : null}
          <ol role="list" aria-label={row.year !== undefined ? String(row.year) : undefined} className={cn("m-0 grid w-fit list-none gap-x-8 gap-y-12 p-0", cols)}>
            {row.cells.map((m, i) => (m ? cell(m) : <li key={`gap-${i}`} aria-hidden="true" data-part="gap" />))}
          </ol>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={ref} id={id} data-rssb="month-status" className={cn("flex min-w-0 flex-col gap-16 font-sans", className)} {...props}>
      <p id={summaryId} data-part="summary" className="m-0 text-content-regular text-primary">
        {sentence}
      </p>
      {details.length ? <PopoverGroup details={details}>{strip}</PopoverGroup> : strip}
      {shown.length ? (
        <ul aria-hidden="true" data-part="legend" className="m-0 flex list-none flex-wrap gap-x-16 gap-y-8 p-0">
          {shown.map((s) => (
            <li key={s} data-state={s} className={cn("flex items-center gap-8 text-caption-regular", colours.label.fg)}>
              <span className={cn("inline-flex size-avatar-24 items-center justify-center rounded-sm", colours[s].bg, colours[s].fg)}>
                {icons[s] ? <Icon name={icons[s]!} size={16} /> : null}
              </span>
              {t.status[s]}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
});
