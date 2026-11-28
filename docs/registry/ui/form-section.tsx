/**
 * RSSB FormSection.
 *
 * One titled part of a long form or a settings page: "Personal details", "Bank account",
 * "Notifications". The title and a one-sentence description sit beside the fields (side, the
 * default: from the lg breakpoint the words take a third of the width and the fields two thirds,
 * as Untitled UI's settings pages) or above them (stacked: a narrow column, a dialog, a phone). The
 * fields are laid out in a grid of one or two columns. Consecutive sections are divided by a
 * border-default rule with space-24 on each side, so a page of sections needs no dividers of its own.
 *
 *   section   <section aria-labelledby> named by its title, described by its description
 *   header    title (content-bold, text-primary; h2 by default, picked by the page outline) and
 *             description (caption-regular, text-secondary), space-4 apart
 *   fields    the children in a grid: 1 column, or 2 from the sm breakpoint; 16 between columns,
 *             24 between rows. A field that needs the whole row takes className="sm:col-span-2"
 *
 * Measured from Untitled UI's settings pages (docs/_review/d4/measurements.md): the words column
 * minmax(200,280) beside minmax(400..480,512) fields with 32 between them, 20 between header and
 * fields when stacked, a 1px divider with 20 on each side. RSSB: a 1fr | 2fr grid (no fixed widths),
 * space-32 between the columns, space-16 when stacked, space-24 round the divider (between form
 * groups, DESIGN.md).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Every class is an RSSB preset class or, where the preset has none (the 1fr |
 * 2fr column split), an arbitrary value with no length in it.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** side (default): the title and description beside the fields from the lg breakpoint, above them below it. stacked: always above. */
export type FormSectionLayout = "side" | "stacked";
/** The field grid: 1 column (default), or 2 from the sm breakpoint. */
export type FormSectionColumns = 1 | 2;
/** The title's heading level, by the page outline. */
export type FormSectionTitleElement = "h2" | "h3" | "h4";

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs. bg null = the surface
 * behind (the page, a card or a dialog). The divider is decorative (border-default).
 *   title        the section title
 *   description  the line under it
 *   divider      the rule above a section that follows another
 */
const colours = {
  title: {
    bg: null,
    fg: "text-primary",
  },
  description: {
    bg: null,
    fg: "text-secondary",
  },
  divider: {
    bg: null,
    border: "border-default",
  },
};

const classes = {
  title: "text-primary",
  description: "text-secondary",
  divider: "border-default",
};

/* The section, and the rule above one that follows another FormSection: space-24 above the rule
   and space-24 under it. */
const base = [
  "grid min-w-0 font-sans",
  // Literal classes: Tailwind finds them as text. The divider colour is classes.divider.
  "[&+&]:mt-24 [&+&]:border-0 [&+&]:border-t [&+&]:border-solid [&+&]:border-default [&+&]:pt-24",
].join(" ");

const layouts: Record<FormSectionLayout, string> = {
  side: "gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-32",
  stacked: "gap-16",
};

const grids: Record<FormSectionColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
};

export type FormSectionProps = Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> & {
  /** What the fields are about, a short noun phrase in sentence case: "Personal details", "Bank account". */
  title: React.ReactNode;
  /** One sentence that says why the fields are asked or where they are used: "We pay your pension into this account". Leave it out when the title says it all. */
  description?: React.ReactNode;
  /** side (default): the words beside the fields from the lg breakpoint (1024), a third of the width, and above them below it. stacked: always above, for a narrow column, a card or a dialog. */
  layout?: FormSectionLayout;
  /** The field grid: 1 (default) or 2 columns from the sm breakpoint (640). Two only for short related fields (first and last name, district and sector). */
  columns?: FormSectionColumns;
  /** The title's heading element, by the page outline: h2 (default) under the page h1, h3 under a section h2. */
  as?: FormSectionTitleElement;
  /** The fields: Field, Input, Select, RadioGroup, CheckboxGroup, SwitchGroup ... A field that needs the whole row of a 2-column grid takes className="sm:col-span-2". */
  children: React.ReactNode;
};

/**
 * One titled part of a form or settings page: a section named by its title, with the title and
 * description beside or above a grid of fields. Sections that follow each other are divided by a rule.
 */
export const FormSection = React.forwardRef<HTMLElement, FormSectionProps>(function FormSection(
  { title, description, layout = "side", columns = 1, as: Heading = "h2", id: idProp, className, children, ...props },
  ref,
) {
  const auto = React.useId().replace(/:/g, "");
  const id = idProp ?? `form-section-${auto}`;
  const titleId = `${id}-title`;
  const hasDescription = description !== undefined && description !== null && description !== false && description !== "";
  const descriptionId = hasDescription ? `${id}-description` : undefined;
  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      {...props}
      data-rssb="form-section"
      data-layout={layout}
      data-columns={columns}
      className={cn(base, layouts[layout], className)}
    >
      <div data-part="header" className="flex min-w-0 flex-col gap-4">
        <Heading id={titleId} data-part="title" className={cn("m-0 break-words text-content-bold", classes.title)}>
          {title}
        </Heading>
        {hasDescription ? (
          <p id={descriptionId} data-part="description" className={cn("m-0 break-words text-caption-regular", classes.description)}>
            {description}
          </p>
        ) : null}
      </div>
      <div data-part="fields" className={cn("grid min-w-0 gap-x-16 gap-y-24", grids[columns])}>
        {children}
      </div>
    </section>
  );
});
