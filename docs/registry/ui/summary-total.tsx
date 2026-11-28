/**
 * RSSB Summary total: the amount a computation ends in, with the lines that make it up: a benefit
 * computation ("Total payable RWF 412,300"), a contribution invoice, a claim settlement, a payment
 * before it is confirmed. The breakdown lines are read first, then the total, set apart by a rule
 * and a larger figure, so the person sees what they get and how it was worked out.
 *
 *   <SummaryTotal
 *     title="Benefit computation"
 *     items={[{ label: "Monthly pension", value: "RWF 380,000" }, { label: "Income tax", value: "RWF 27,700", deduction: true }]}
 *     label="Total payable"
 *     value="RWF 412,300"
 *   />
 *
 *   title        optional heading over the lines (h3 by default): content-bold text-primary
 *   items        the breakdown, a <dl>: each line its label at the start (caption-regular) and its
 *                amount at the end (caption-medium text-primary, tabular figures, end-aligned); a
 *                deduction prints a minus sign before the amount and says "minus" to screen readers
 *   total        under a border-default rule: the label (content-bold) and the value (feature-bold,
 *                24/32), on one line, wrapping under each other when narrow
 *   description  one line under the total: when and where it is paid, or how it was rounded
 *
 *   outline (default)  a Card surface: bg-surface, a border-default edge, radius-lg, padding 16
 *                      (24 from the sm breakpoint up)
 *   highlight          the same box filled bg-primary-subtle with a border-selected edge, for the
 *                      one figure a screen is about (the result of a benefit computation); every
 *                      line is text-primary on the tint
 *
 * Measured from Untitled UI's metrics and order summaries (reference/untitledui/components-metrics,
 * components-card-headers: a 14 medium label in a secondary grey, amounts end-aligned, a 1px rule
 * over the total, the total one type step up) and the RSSB Card and Description list (radius-lg,
 * padding 24 / 16, label caption, value text-primary). AlignUI v1.2 has no summary.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and
 * the cn helper. Every class is an RSSB preset class or an arbitrary value built from RSSB tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** outline (default): a Card surface. highlight: filled bg-primary-subtle with a border-selected edge, for the one figure a screen is about. */
export type SummaryTotalVariant = "outline" | "highlight";

/**
 * Colour tokens per variant, read by npm run check:contrast and npm run specs. bg = the box, fg =
 * the total and the amounts, border = its edge (decorative border-default; border-selected on the
 * tint). Line labels and the description are text-secondary on outline and text-primary on
 * highlight (text-secondary is not read on bg-primary-subtle). The rule over the total is
 * border-default on outline and border-selected on highlight.
 */
const colours: Record<SummaryTotalVariant, { bg: string; fg: string; border: string }> = {
  outline: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  highlight: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
    border: "border-selected",
  },
};

const parts: Record<SummaryTotalVariant, { label: string; rule: string }> = {
  outline: { label: "text-secondary", rule: "border-default" },
  highlight: { label: "text-primary", rule: "border-selected" },
};

/* The box: radius-lg, content 16 (24 from sm) from the outer edge, as Card padding responsive. */
const base = [
  "flex min-w-0 flex-col gap-16 rounded-lg border border-solid font-sans",
  "p-[calc(var(--rssb-space-16)_-_var(--rssb-border-width))] sm:p-[calc(var(--rssb-space-24)_-_var(--rssb-border-width))]",
].join(" ");

/** One line of the breakdown. */
export type SummaryTotalItem = {
  /** What the line is, sentence case: "Monthly pension", "Arrears (2 months)". */
  label: React.ReactNode;
  /** The amount, formatted, without a sign: "RWF 380,000". */
  value: React.ReactNode;
  /** Taken away from the total (income tax, an advance already paid): prints a minus sign before the amount and reads "minus". */
  deduction?: boolean;
};

/** Every word the summary announces, from the translation files. */
export type SummaryTotalText = {
  /** Read before a deduction's amount: "minus". */
  minus: string;
};

export const defaultSummaryTotalText: SummaryTotalText = {
  minus: "minus",
};

export type SummaryTotalProps = Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  /** outline (default) or highlight (the one figure a screen is about). */
  variant?: SummaryTotalVariant;
  /** A heading over the lines: "Benefit computation", "Invoice for November 2026". Names the section. */
  title?: React.ReactNode;
  /** The title's heading level, by the page outline: h2, h3 (default) or h4. */
  titleAs?: "h2" | "h3" | "h4";
  /** The breakdown, in the order it is worked out: what is added, then what is taken away. */
  items?: SummaryTotalItem[];
  /** The total's label: "Total payable", "Amount due", "Net benefit". */
  label: React.ReactNode;
  /** The total, formatted: "RWF 412,300". */
  value: React.ReactNode;
  /** One line under the total: "Paid on 25 December 2026 to Bank of Kigali, account ending 4821". */
  description?: React.ReactNode;
  /** The words, from the translation files. */
  text?: Partial<SummaryTotalText>;
};

/** A total with the breakdown that makes it up. */
export const SummaryTotal = React.forwardRef<HTMLElement, SummaryTotalProps>(function SummaryTotal(
  { variant = "outline", title, titleAs = "h3", items = [], label, value, description, text, id, className, ...props },
  ref,
) {
  const words = { ...defaultSummaryTotalText, ...text };
  const c = colours[variant] ?? colours.outline;
  const p = parts[variant] ?? parts.outline;
  const auto = React.useId().replace(/:/g, "");
  const titleId = `${id ?? `summary-total-${auto}`}-title`;
  const Heading = titleAs;

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={title ? titleId : undefined}
      {...props}
      data-rssb="summary-total"
      data-variant={variant}
      className={cn(base, c.bg, c.border, className)}
    >
      {title ? (
        <Heading id={titleId} data-part="title" className={cn("m-0 break-words text-content-bold", c.fg)}>
          {title}
        </Heading>
      ) : null}
      <dl className="m-0 flex min-w-0 flex-col gap-12">
        {items.map((item, i) => (
          <div key={i} data-part="item" data-deduction={item.deduction ? "" : undefined} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-16 gap-y-2">
            <dt className={cn("m-0 min-w-0 break-words text-caption-regular", p.label)}>{item.label}</dt>
            <dd className={cn("m-0 ms-auto whitespace-nowrap text-end text-caption-medium tabular-nums", c.fg)}>
              {item.deduction ? (
                <>
                  <span aria-hidden="true">{"− "}</span>
                  <span className="sr-only">{`${words.minus} `}</span>
                </>
              ) : null}
              {item.value}
            </dd>
          </div>
        ))}
        <div
          data-part="total"
          className={cn(
            "flex min-w-0 flex-wrap items-baseline justify-between gap-x-16 gap-y-4",
            items.length > 0 && cn("border-0 border-t border-solid pt-16", p.rule),
          )}
        >
          <dt className={cn("m-0 min-w-0 break-words text-content-bold", c.fg)}>{label}</dt>
          <dd data-part="value" className={cn("m-0 ms-auto break-words text-end text-feature-bold tabular-nums", c.fg)}>
            {value}
          </dd>
        </div>
      </dl>
      {description ? (
        <p data-part="description" className={cn("m-0 break-words text-caption-regular", p.label)}>
          {description}
        </p>
      ) : null}
    </section>
  );
});
