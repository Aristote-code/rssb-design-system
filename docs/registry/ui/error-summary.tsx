"use client";

/**
 * RSSB Error summary: after a submit with mistakes, a list at the top of the form of every answer
 * to fix, each a link to its field.
 *
 *   ErrorSummary      the box: heading ("There is a problem"), an optional sentence, the list of links
 *   useErrorSummary   a ref for the box and focus(), which moves focus to it after the submit
 *
 * Every error in the summary is also shown next to its field (Input, Fieldset), in the same words.
 * A link moves focus to the control and scrolls its label (or the legend of its Fieldset) to the top
 * of the view, so the person sees the question, the box and the error under it, not only the box.
 *
 * Needs: field.tsx (the words), icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { useFieldText } from "./field";
import { Icon } from "./icon";

/* ---- Colours ---------------------------------------------------------------------------------- */

/**
 * Colour classes per part: each class is a semantic colour token of the same name. npm run
 * check:contrast reads this table: text on the fill 4.5:1, the border on the fill and on the page,
 * surface and raised backgrounds 3:1, the focus ring 3:1.
 *
 * A plain surface with a red edge, not the bg-error-subtle tint: the links and their focus rings
 * sit on bg-surface, the pairs the token notes name (border-focus and text-error are not checked on
 * the tint). The red edge, the status-error icon and the heading's words say what it is.
 */
type PartColours = { bg: string; fg: string; border?: string };
type SummaryPart = "box" | "title" | "icon" | "description" | "link";

const colours: Record<SummaryPart, PartColours> = {
  /* The box: surface fill and the error edge. */
  box: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
  /* The heading: words, not colour, carry the status. */
  title: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  /* The status-error octagon before the heading (decorative). */
  icon: {
    bg: "bg-surface",
    fg: "text-error",
  },
  /* The optional sentence under the heading. */
  description: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  /* Each error: a link to its field, underlined, in the error colour (an item without a target is the same text, not a link). */
  link: {
    bg: "bg-surface",
    fg: "text-error",
  },
};

/* ---- Focus and links -------------------------------------------------------------------------- */

/**
 * The label or legend to bring into view for a control (GOV.UK's rule): a checkbox or radio shows
 * its group's legend; another control inside a fieldset shows the legend when legend and control
 * fit in half the window together; otherwise the control's own label.
 */
function labelOrLegendOf(control: HTMLElement): HTMLElement | null {
  const fieldset = control.closest("fieldset");
  const legend = fieldset?.querySelector<HTMLElement>(":scope > legend");
  if (legend) {
    const type = (control as HTMLInputElement).type;
    if (type === "checkbox" || type === "radio") return legend;
    const box = control.getBoundingClientRect();
    if (box.height && window.innerHeight && box.top + box.height - legend.getBoundingClientRect().top < window.innerHeight / 2) return legend;
  }
  const labelled = control.id ? document.querySelector<HTMLElement>(`label[for="${CSS.escape(control.id)}"]`) : null;
  return labelled ?? control.closest("label");
}

/**
 * Moves focus to a control by id and scrolls its label (or legend) to the top of the view, so the
 * question shows above the control and its error under it. False when no element has that id.
 */
export function focusErrorTarget(id: string): boolean {
  const control = document.getElementById(id);
  if (!control) return false;
  const shown = labelOrLegendOf(control);
  if (shown) {
    shown.scrollIntoView();
    control.focus({ preventScroll: true });
  } else {
    control.focus();
  }
  return true;
}

/**
 * A ref for the ErrorSummary and focus(), which moves focus to the summary once it is drawn: call
 * it in the submit handler right after setting the errors, so a screen reader reads the heading
 * and the list, and the page scrolls to it.
 */
export function useErrorSummary() {
  const ref = React.useRef<HTMLDivElement>(null);
  const focus = React.useCallback(() => {
    // After React has drawn the summary (it may appear in the same update).
    requestAnimationFrame(() => ref.current?.focus());
  }, []);
  return { ref, focus };
}

/* ---- ErrorSummary ----------------------------------------------------------------------------- */

/** One error in the summary. */
export type ErrorSummaryError = {
  /** The message, word for word the one next to the field ("Enter your national ID number"). */
  message: React.ReactNode;
  /** The id of the control to fix: the Input's id, or the first control in error inside a Fieldset (its first control when you cannot tell). Without it the error is plain text (a row of an uploaded file). */
  target?: string;
};

export type ErrorSummaryProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> & {
  /** The errors, in the order of the fields on the page. With none, nothing is drawn. */
  errors: ErrorSummaryError[];
  /** The heading. Defaults to errorSummaryTitle from FieldTextProvider, else "There is a problem". */
  title?: React.ReactNode;
  /** The heading element: 2 (default) above the page's h1 or in a form under it; 3 or 4 inside a section or dialog whose heading is one level up. */
  headingLevel?: 2 | 3 | 4;
  /** One sentence under the heading, when the list needs context ("No rows were imported. Fix these rows and upload the file again"). */
  description?: React.ReactNode;
};

const headings = { 2: "h2", 3: "h3", 4: "h4" } as const;

/**
 * The error summary: a bg-surface box with a border-error edge and radius-lg, a status-error icon and
 * the heading in feature-bold, an optional sentence, then one link per error in text-error. The box
 * takes focus from script only (tabIndex -1): pass the ref from useErrorSummary() and call focus()
 * on submit. Each link focuses its control and scrolls the control's label into view.
 */
export const ErrorSummary = React.forwardRef<HTMLDivElement, ErrorSummaryProps>(function ErrorSummary(
  { errors, title, headingLevel = 2, description, className, ...props },
  ref,
) {
  const words = useFieldText();
  if (errors.length === 0) return null;
  const Heading = headings[headingLevel];

  return (
    <div
      ref={ref}
      tabIndex={-1}
      {...props}
      data-rssb="error-summary"
      className={cn("flex min-w-0 gap-12 rounded-lg border p-16 font-sans sm:p-24 outline-none focus-visible:focus-ring", colours.box.bg, colours.box.fg, colours.box.border, className)}
    >
      {/* 24 icon on the 32 line of the heading: 4 down. */}
      <Icon name="status-error" size={24} className={cn("mt-4 shrink-0", colours.icon.fg)} />
      <div className="flex min-w-0 flex-1 flex-col gap-16">
        <div className="flex min-w-0 flex-col gap-8">
          <Heading className={cn("m-0 break-words text-feature-bold", colours.title.fg)}>
            {title ?? words.errorSummaryTitle}
          </Heading>
          {description ? <p className={cn("m-0 break-words text-content-regular", colours.description.fg)}>{description}</p> : null}
        </div>
        <ul className="m-0 flex list-none flex-col gap-8 p-0">
          {errors.map((error, i) => (
            <li key={error.target ? `${error.target}-${i}` : i} className="min-w-0 break-words text-content-accent">
              {error.target ? (
                <a
                  href={`#${error.target}`}
                  className={cn("rounded-sm underline underline-offset-2 hover:no-underline focus-visible:focus-ring", colours.link.fg)}
                  onClick={(event) => {
                    // Keep a new-tab or new-window click; a plain click focuses the control.
                    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    if (focusErrorTarget(error.target!)) event.preventDefault();
                  }}
                >
                  {error.message}
                </a>
              ) : (
                <span className={colours.link.fg}>{error.message}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});
