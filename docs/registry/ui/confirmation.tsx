"use client";

/**
 * RSSB Confirmation: the page someone sees after sending something (a claim, a declaration, a
 * registration, a payment). It says it worked, gives the reference to keep, says what happens next,
 * and offers one way on.
 *
 *   icon         a FeaturedIcon (light, success, xl 64) with tick-circle: decorative
 *   title        what was done, the page's h1 (feature-bold, text-primary): "Claim sent"
 *   description  one or two sentences (content-regular, text-secondary): when they will hear back
 *   reference    the reference number in a bg-subtle panel (radius-lg): its label (caption-medium,
 *                text-secondary), the number (feature-bold, text-primary, selectable) and a Copy
 *                Button (outline sm) that turns to "Copied" and announces it
 *   next steps   "What happens next" (one level under the title, highlight-medium) over a numbered list, or any node
 *                (a Timeline of the stages), in a border-default panel (radius-lg), left-aligned
 *   actions      one primary Button (what to do now), an optional outline one before it; side by
 *                side and centred, full width and stacked below 640 with the main action on top
 *   children     a help line under the actions ("Questions? Call 4044, free of charge")
 *
 * The head (icon to reference) is centred, as GOV.UK's confirmation panel and Untitled UI's success
 * sections; the next steps read left to right like the rest of the page. At most measure-narrow wide.
 *
 * Needs: button.tsx, featured-icon.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every
 * class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FeaturedIcon } from "./featured-icon";

/** Every word the Confirmation prints or announces, from the translation files. */
export type ConfirmationText = {
  /** The reference's label: "Reference number". */
  reference: string;
  /** The heading over the next steps: "What happens next". */
  nextSteps: string;
  /** The copy Button: "Copy". */
  copy: string;
  /** The copy Button for two seconds after a copy, and announced: "Copied". */
  copied: string;
};

export const defaultConfirmationText: ConfirmationText = {
  reference: "Reference number",
  nextSteps: "What happens next",
  copy: "Copy",
  copied: "Copied",
};

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs.
 *   title        the h1 (text-primary) on the page's surface
 *   description  the sentence under it (text-secondary)
 *   reference    the number (text-primary) on its bg-subtle panel
 *   referenceLabel the label over it (text-secondary) on bg-subtle
 * The reference panel is one step darker than the surface in both themes, as a subtle Card: bg-subtle
 * in light, bg-page in dark (where bg-subtle is the same as bg-surface).
 *   steps        the next steps (text-secondary) in their panel
 * The next steps' panel edge is decorative: border-default.
 */
const colours = {
  title: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  description: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  reference: {
    bg: "bg-subtle",
    bgDark: "bg-page",
    fg: "text-primary",
  },
  referenceLabel: {
    bg: "bg-subtle",
    bgDark: "bg-page",
    fg: "text-secondary",
  },
  steps: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

/* The dark fill of the reference panel, as Card variant="subtle" sets it: data-theme="dark" on an
   ancestor (dark:), or a dark system setting unless the page forces light. */
const panelDark = "dark:bg-page [@media(prefers-color-scheme:dark)]:[:root:not([data-theme=light])_&]:bg-page";

export type ConfirmationProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** What was done, in a few words: "Claim sent", "Declaration submitted", "Payment received". */
  title: React.ReactNode;
  /** The title's element: "h1" (default) on its own page; "h2" inside a page that already has an h1 (a docs picture, a step inside a larger page). */
  titleAs?: "h1" | "h2";
  /** One or two sentences: what happens now and when they will hear back ("We will reply by SMS within 10 working days"). */
  description?: React.ReactNode;
  /** The reference to keep and quote to RSSB: "CLM-2026-0142". Copied exactly as given. */
  reference?: string;
  /** What happens next: a list of short sentences (drawn as a numbered list), or a node such as a Timeline of the stages. */
  nextSteps?: React.ReactNode[] | React.ReactNode;
  /** One primary Button (what to do now), with an optional outline Button before it (a second way on: Download receipt). */
  actions?: React.ReactNode;
  /** A help line under the actions: the call centre number, a link to track the claim. */
  children?: React.ReactNode;
  /** The words, from the translation files. */
  text?: Partial<ConfirmationText>;
};

/** The success page after sending something: the icon, what was done, the reference with Copy, what happens next and one way on. */
export const Confirmation = React.forwardRef<HTMLDivElement, ConfirmationProps>(function Confirmation(
  { title, titleAs: Title = "h1", description, reference, nextSteps, actions, text: textProp, className, children, ...props },
  ref,
) {
  const text = { ...defaultConfirmationText, ...textProp };
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const auto = React.useId().replace(/:/g, "");
  const refLabelId = `${auto}-reference`;
  const stepsId = `${auto}-next`;

  const copy = async () => {
    if (!reference) return;
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page, a refused permission): the number stays selectable.
    }
  };

  /* The next steps heading sits one level under the title. */
  const StepsTitle = Title === "h1" ? "h2" : "h3";
  const steps = nextSteps === undefined || nextSteps === null || nextSteps === false ? null : nextSteps;
  const list = Array.isArray(steps);

  return (
    <div ref={ref} {...props} data-rssb="confirmation" className={cn("mx-auto flex w-full max-w-measure-narrow flex-col items-stretch gap-32 font-sans", className)}>
      <div data-part="head" className="flex flex-col items-center gap-24 text-center">
        <FeaturedIcon icon="tick-circle" tone="success" size="xl" />
        <div className="flex flex-col gap-8">
          <Title data-part="title" className={cn("m-0 break-words text-feature-bold", colours.title.fg)}>
            {title}
          </Title>
          {description ? (
            <p data-part="description" className={cn("m-0 text-content-regular", colours.description.fg)}>
              {description}
            </p>
          ) : null}
        </div>
        {reference ? (
          <div data-part="reference" className={cn("flex w-full flex-col items-center gap-8 rounded-lg px-24 py-16", colours.reference.bg, panelDark)}>
            <p id={refLabelId} className={cn("m-0 text-caption-medium", colours.referenceLabel.fg)}>
              {text.reference}
            </p>
            <p aria-labelledby={refLabelId} data-part="number" className={cn("m-0 select-all break-all text-feature-bold", colours.reference.fg)}>
              {reference}
            </p>
            <Button type="button" variant="outline" size="sm" leadingIcon={copied ? "tick-circle" : "copy"} data-part="copy" onClick={copy}>
              {copied ? text.copied : text.copy}
            </Button>
            <span role="status" className="sr-only">
              {copied ? `${text.reference} ${reference} ${text.copied.toLowerCase()}` : ""}
            </span>
          </div>
        ) : null}
      </div>
      {steps ? (
        <div data-part="next" className="flex flex-col gap-12 rounded-lg border border-solid border-default p-24 text-start">
          <StepsTitle id={stepsId} className={cn("m-0 text-highlight-medium", colours.title.fg)}>
            {text.nextSteps}
          </StepsTitle>
          {list ? (
            <ol className={cn("m-0 flex list-decimal flex-col gap-8 ps-24 text-content-regular", colours.steps.fg)}>
              {(steps as React.ReactNode[]).map((step, i) => (
                <li key={i} className="break-words ps-4">
                  {step}
                </li>
              ))}
            </ol>
          ) : (
            <div className={cn("text-content-regular", colours.steps.fg)}>{steps}</div>
          )}
        </div>
      ) : null}
      {actions ? (
        <div data-part="actions" className="flex w-full flex-col-reverse gap-12 sm:w-auto sm:flex-row sm:justify-center [&>*]:w-full sm:[&>*]:w-auto">
          {actions}
        </div>
      ) : null}
      {children ? <div className={cn("-mt-8 text-center text-caption-regular", colours.description.fg)}>{children}</div> : null}
    </div>
  );
});
