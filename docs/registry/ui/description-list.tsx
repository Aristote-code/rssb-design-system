"use client";

/**
 * RSSB Description list: the read-only details of one record, as label and value pairs (National
 * ID, Date of death, Monthly pension). A semantic <dl>: each pair is a <div> holding one <dt> (the
 * label) and one <dd> (the value), so screen readers announce "term" and "definition" and the
 * number of pairs.
 *
 *   DescriptionList   the <dl>, in one of three layouts:
 *                       stacked (default)  label over value, in 1 to 4 columns (1 below the sm
 *                                          breakpoint, 2 from sm, 3 or 4 from lg), 16 between rows
 *                                          and 24 between columns. The detail and review screens.
 *                       inline             label beside value, one pair per row, rows divided by a
 *                                          border-default line: the label takes a third of the row
 *                                          from sm up and sits over the value below it. A summary
 *                                          read from top to bottom, such as settings or a payment.
 *                       horizontal         one row of 2 to 4 pairs with a vertical divider between
 *                                          them from lg up; 2 columns from sm and stacked below.
 *                                          The key facts across the top of a record or a queue row.
 *   DescriptionItem   one pair. label is the <dt>; the value is the children, or a formatted
 *                     amount (RWF 694,842, tabular figures) or date (<time>, 20 Jun 2026). With no
 *                     value it shows an em dash, read as "Not provided". copyable adds a ghost sm
 *                     icon Button that copies the value and says so.
 *
 * Type: label caption-medium text-secondary (the label of a field, read back), value
 * content-regular text-primary, label to value space-4. Untitled UI's settings and detail pages
 * set label and value pairs the same way (a 14 medium label in a secondary grey over or beside a
 * 16 value, dividers between rows); AlignUI v1.2 has no description list.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper, and the RSSB Button and Icon (button.tsx, icon.tsx + icon-data.ts) beside this file.
 * Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";

/** stacked (default): label over value in columns. inline: label beside value, rows divided. horizontal: one row of pairs with dividers between. */
export type DescriptionListLayout = "stacked" | "inline" | "horizontal";
/** Columns of the stacked layout from the breakpoints up: 1 (default), 2 from sm, 3 or 4 from lg (2 between sm and lg). */
export type DescriptionListColumns = 1 | 2 | 3 | 4;

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs. The fill is the page,
 * card or subtle group the list sits on (bg-surface, bg-subtle, bg-page, bg-raised): every text
 * token here names those fills in its usage note. The divider is decorative (border-default).
 */
const colours = {
  label: {
    fg: "text-secondary",
  },
  value: {
    fg: "text-primary",
  },
  empty: {
    fg: "text-muted",
  },
  divider: {
    border: "border-default",
  },
};

/** Every word the list prints or announces, from the translation files. */
export type DescriptionListText = {
  /** Read by screen readers for an empty value, shown as an em dash: "Not provided". */
  empty: string;
  /** The copy Button's name, before the item's label: "Copy" gives "Copy National ID". */
  copy: string;
  /** Announced (and the Button's name) for two seconds after a copy, after the label: "National ID copied". */
  copied: string;
  /** The currency code before an amount: "RWF" (English, French), "Frw" where the product writes it so. */
  currency: string;
};

export const defaultDescriptionListText: DescriptionListText = {
  empty: "Not provided",
  copy: "Copy",
  copied: "copied",
  currency: "RWF",
};

type ListState = { layout: DescriptionListLayout; text: DescriptionListText; locale: string };
const ListContext = React.createContext<ListState>({ layout: "stacked", text: defaultDescriptionListText, locale: "en-GB" });

/* The <dl> per layout. stacked: a grid, 16 between rows, 24 between columns. inline: a column of
   rows (each row draws its own divider). horizontal: 1, then 2 from sm (16 and 24 apart), then one
   row from lg with no gap (each pair has 24 of padding and a divider at its start). */
const listLayouts: Record<DescriptionListLayout, string> = {
  stacked: "grid grid-cols-1 gap-x-24 gap-y-16",
  inline: "flex flex-col",
  horizontal: "grid grid-cols-1 gap-x-24 gap-y-16 sm:grid-cols-2 lg:gap-0",
};
const stackedColumns: Record<DescriptionListColumns, string> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};
const horizontalColumns: Record<2 | 3 | 4, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

/* One pair per layout. inline: a row 12 above and below the text, a border-default line between
   rows; from sm the label takes the first of three columns and the value the other two. horizontal:
   from lg, 24 either side and a border-default divider at the start of every pair but the first. */
const itemLayouts: Record<DescriptionListLayout, string> = {
  stacked: "flex min-w-0 flex-col gap-4",
  inline: "grid min-w-0 grid-cols-1 gap-4 border-0 border-t border-solid border-default py-12 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-3 sm:gap-16",
  horizontal: "flex min-w-0 flex-col gap-4 border-0 border-solid border-default lg:border-s lg:px-24 lg:first:border-s-0 lg:first:ps-0 lg:last:pe-0",
};

export type DescriptionListProps = React.HTMLAttributes<HTMLDListElement> & {
  /** stacked (default): label over value, in columns. inline: label beside value, one pair per row with a divider between rows. horizontal: one row of 2 to 4 pairs with a divider between them from lg up. */
  layout?: DescriptionListLayout;
  /** stacked only: 1 (default); 2 from the sm breakpoint; 3 or 4 from lg (2 between sm and lg). Below sm every list is one column. horizontal takes its columns from the number of items (2 to 4). */
  columns?: DescriptionListColumns;
  /** The words the list prints and announces, from the translation files: empty ("Not provided"), copy ("Copy"), copied ("copied"), currency ("RWF"). */
  text?: Partial<DescriptionListText>;
  /** The locale for amounts and dates (BCP 47): "en-GB" (default) gives RWF 694,842 and 20 Jun 2026; "fr-RW" gives RWF 694 842 and 20 juin 2026; "rw-RW" gives RWF 694,842 and 20 Kamena 2026. Other languages fall back to English. */
  locale?: string;
  /** DescriptionItem elements, in reading order. */
  children: React.ReactNode;
};

/** The <dl> that holds the label and value pairs of one record. */
export const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(function DescriptionList(
  { layout = "stacked", columns = 1, text, locale = "en-GB", className, children, ...props },
  ref,
) {
  const merged = React.useMemo(() => ({ ...defaultDescriptionListText, ...text }), [text]);
  const state = React.useMemo<ListState>(() => ({ layout, text: merged, locale }), [layout, merged, locale]);
  const count = React.Children.toArray(children).filter(React.isValidElement).length;
  if (process.env.NODE_ENV !== "production") {
    if (layout === "horizontal" && (count < 2 || count > 4)) console.warn(`DescriptionList: horizontal holds 2 to 4 items in one row (got ${count}); use layout="stacked" with columns for more.`);
    if (layout !== "stacked" && columns !== 1) console.warn('DescriptionList: columns is for layout="stacked"; inline is one column and horizontal counts its items.');
  }
  const cols =
    layout === "stacked" ? stackedColumns[columns] ?? "" : layout === "horizontal" ? horizontalColumns[Math.min(4, Math.max(2, count)) as 2 | 3 | 4] : "";
  return (
    <ListContext.Provider value={state}>
      <dl
        ref={ref}
        {...props}
        data-rssb="description-list"
        data-layout={layout}
        data-columns={layout === "stacked" ? columns : undefined}
        className={cn("m-0 min-w-0 p-0 font-sans", listLayouts[layout], cols, className)}
      >
        {children}
      </dl>
    </ListContext.Provider>
  );
});

/* ---- Formatting ----------------------------------------------------------------------------------- */

/* Amounts and dates are formatted here, not with Intl, so the server and every browser write the
   same characters (ICU versions differ: "Sep" or "Sept", a space or a narrow space), which keeps
   server rendering and hydration in step. Grouping and month names follow the locale's language:
   English (default), French and Kinyarwanda. */
const GROUP: Record<string, string> = { fr: "\u202f", rw: "," };
const MONTHS: Record<string, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fr: ["janv.", "f\u00e9vr.", "mars", "avr.", "mai", "juin", "juil.", "ao\u00fbt", "sept.", "oct.", "nov.", "d\u00e9c."],
  rw: ["Mut.", "Gas.", "Wer.", "Mata", "Gic.", "Kamena", "Nyak.", "Kanama", "Nzeri", "Ukw.", "Ugu.", "Uku."],
};
const language = (locale: string) => locale.toLowerCase().split("-")[0];

function formatAmount(value: number, locale: string, currency: string) {
  const digits = String(Math.round(Math.abs(value)));
  const figure = digits.replace(/\B(?=(\d{3})+(?!\d))/g, GROUP[language(locale)] ?? ",");
  return `${value < 0 ? "\u2212" : ""}${currency} ${figure}`;
}

/** Kigali is UTC+2 all year (no summer time): a date is the calendar day there. */
const KIGALI_OFFSET_MS = 2 * 60 * 60 * 1000;

function formatDate(value: string | Date, locale: string) {
  // A plain calendar date (2026-06-20) is that day as written.
  const plain = typeof value === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  let y: number, m: number, d: number;
  if (plain) {
    [y, m, d] = [Number(plain[1]), Number(plain[2]) - 1, Number(plain[3])];
  } else {
    const t = (value instanceof Date ? value : new Date(value)).getTime();
    if (Number.isNaN(t)) return { label: String(value), iso: undefined };
    const k = new Date(t + KIGALI_OFFSET_MS);
    [y, m, d] = [k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()];
  }
  const months = MONTHS[language(locale)] ?? MONTHS.en;
  const iso = `${String(y).padStart(4, "0")}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return { label: `${d} ${months[m]} ${y}`, iso };
}

const isEmpty = (node: React.ReactNode) => node === null || node === undefined || node === false || (typeof node === "string" && node.trim() === "");

/* ---- DescriptionItem ------------------------------------------------------------------------------ */

export type DescriptionItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The label, in sentence case, the words of the matching form field: "National ID", "Date of death". */
  label: React.ReactNode;
  /** An InfoTip after the label: a second, optional layer (how the figure is worked out, what a term means). Never the only place a required instruction lives. */
  info?: React.ReactNode;
  /** The value: text, a Badge, a Link. Leave it out (or pass amount or date) for an empty value, shown as an em dash and read as "Not provided". */
  children?: React.ReactNode;
  /** A sum of money in Rwandan francs, as a number: drawn as "RWF 694,842" (no decimals) in tabular figures. In place of children. */
  amount?: number;
  /** A calendar day, as "2026-06-20" or a Date: drawn as "20 Jun 2026" in a <time> element. In place of children. */
  date?: string | Date;
  /** Adds a ghost sm icon Button after the value that copies it (a reference, an account number) and announces "<label> copied". Not on an empty value. */
  copyable?: boolean;
  /** The exact text to copy when it differs from what is shown: "1199580023450022" for "1 1995 8 0023450 0 22". Default: the value's text. */
  copyValue?: string;
};

/** One label and value pair: a <dt> and a <dd> in a <div>. */
export const DescriptionItem = React.forwardRef<HTMLDivElement, DescriptionItemProps>(function DescriptionItem(
  { label, info, children, amount, date, copyable = false, copyValue, className, ...props },
  ref,
) {
  const { layout, text, locale } = React.useContext(ListContext);
  const valueRef = React.useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  if (process.env.NODE_ENV !== "production") {
    const given = [children !== undefined && children !== null, amount !== undefined, date !== undefined].filter(Boolean).length;
    if (given > 1) console.warn("DescriptionItem: give the value once, as children, amount or date.");
  }

  let value: React.ReactNode = children;
  let numeric = false;
  if (amount !== undefined && Number.isFinite(amount)) {
    value = formatAmount(amount, locale, text.currency);
    numeric = true;
  } else if (date !== undefined && date !== null && date !== "") {
    const d = formatDate(date, locale);
    value = <time dateTime={d.iso}>{d.label}</time>;
  }
  const empty = isEmpty(value);
  const labelText = typeof label === "string" ? label : undefined;

  const copy = async () => {
    const content = copyValue ?? valueRef.current?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page, a refused permission): the value stays selectable.
    }
  };

  return (
    <div ref={ref} {...props} data-part="item" className={cn(itemLayouts[layout], className)}>
      <dt data-part="label" className={cn("m-0 min-w-0 break-words text-caption-medium", colours.label.fg, info != null && "flex items-center gap-4")}>
        {info != null ? <span className="min-w-0">{label}</span> : label}
        {info}
      </dt>
      <dd data-part="value" className={cn("m-0 flex min-w-0 items-center gap-4 text-content-regular", colours.value.fg, layout === "inline" && "sm:col-span-2")}>
        {empty ? (
          <span data-part="empty" className={colours.empty.fg}>
            <span aria-hidden="true">{"—"}</span>
            <span className="sr-only">{text.empty}</span>
          </span>
        ) : (
          <span ref={valueRef} data-part="text" className={cn("min-w-0 break-words", numeric && "tabular-nums")}>
            {value}
          </span>
        )}
        {copyable && !empty ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              iconOnly
              data-part="copy"
              aria-label={labelText ? (copied ? `${labelText} ${text.copied}` : `${text.copy} ${labelText}`) : copied ? text.copied : text.copy}
              onClick={copy}
              className="-my-8 shrink-0"
            >
              {/* The Button sizes its icon; tick-circle confirms the copy for two seconds. */}
              <CopyIcon done={copied} />
            </Button>
            <span role="status" className="sr-only">
              {copied ? (labelText ? `${labelText} ${text.copied}` : text.copied) : ""}
            </span>
          </>
        ) : null}
      </dd>
    </div>
  );
});

/* The copy Button's icon: copy, then tick-circle once copied. */
function CopyIcon({ done }: { done: boolean }) {
  return <Icon name={done ? "tick-circle" : "copy"} />;
}
