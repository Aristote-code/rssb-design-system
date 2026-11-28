"use client";
/**
 * RSSB FormWizard: the page layout of a long form split into steps, such as a pension application
 * or a new employer registration. A header with the form's title and Save and exit, the steps, the
 * current step's heading and fields, and a sticky ActionFooter (Back | Continue) at the bottom.
 *
 *   header   the form's title (h1, feature-bold) and description (caption-regular, text-secondary)
 *            at the start, Save and exit (a tertiary Button you pass) at the end, over a
 *            border-default line
 *   steps    from the lg breakpoint (1024): a vertical Stepper in a rail at the start, sticky while
 *            the form scrolls. Below it: a horizontal Stepper above the form (its own compact
 *            "Step 2 of 5" below 640)
 *   step     the current step's heading (h2, feature-bold) and description, then the children (the
 *            fields: FormSections or Fields), at most dialog-lg-width (640) wide
 *   footer   your ActionFooter position="sticky" align="between", pinned to the bottom of the screen
 *
 * When `current` changes, focus moves to the new step's heading (it is tabIndex -1), so a keyboard
 * or screen reader user starts reading the new step at its top. The review step is an ordinary
 * step: summary Cards with an Edit button per section that calls onStepSelect.
 *
 * Needs: stepper.tsx, icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Stepper, type StepperStep, type StepperText } from "./stepper";

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the page under the wizard, its
 * header text, and the line under the header (decorative, border-default).
 */
const colours = {
  page: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  description: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

export type FormWizardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The form's name, the page's h1: "Pension application". */
  title: React.ReactNode;
  /** One line under the title: who it is for, or when it was last saved. */
  description?: React.ReactNode;
  /** The steps, in order, for the Stepper: label (one to four words) and an optional description. The last is usually "Review and submit". */
  steps: StepperStep[];
  /** The current step, 1-based. Changing it moves focus to the new step's heading. */
  current: number;
  /** Called with the number of a completed step that was pressed in the Stepper (going back to change an answer). */
  onStepSelect?: (step: number) => void;
  /** The current step's heading (h2): usually the step's label, or a question. */
  stepTitle: React.ReactNode;
  /** One line under the step heading: what this step asks for. */
  stepDescription?: React.ReactNode;
  /** Save and exit: a tertiary Button (or a link Button) at the end of the header. */
  saveExit?: React.ReactNode;
  /** The ActionFooter that ends every step: position="sticky" align="between", Back then Continue (Submit application on the last step). */
  footer: React.ReactNode;
  /** The Stepper's words, from the translation files. Its landmark name defaults to the title and "steps" ("Pension application steps"). */
  stepperText?: Partial<StepperText>;
  /** The current step's fields: FormSections, Fields, or the review Cards. */
  children: React.ReactNode;
};

/** A long form in steps: header with Save and exit, the steps, the current step and a sticky footer. */
export const FormWizard = React.forwardRef<HTMLDivElement, FormWizardProps>(function FormWizard(
  { title, description, steps, current, onStepSelect, stepTitle, stepDescription, saveExit, footer, stepperText, className, children, ...props },
  ref,
) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  /* The Stepper's landmark is named after the form ("Pension application steps") unless the words say otherwise, so two wizards never share a name. */
  const stepper = { ...(typeof title === "string" ? { label: `${title} steps` } : {}), ...stepperText };
  const first = React.useRef(true);
  const titleId = React.useId();
  React.useEffect(() => {
    // Not on the first render: the page's own focus (the h1, the skip link) comes first.
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "nearest" });
  }, [current]);

  return (
    <div
      ref={ref}
      {...props}
      data-rssb="form-wizard"
      data-step={current}
      className={cn("flex flex-col font-sans", colours.page.bg, colours.page.fg, className)}
    >
      <header data-part="header" className={cn("flex flex-wrap items-start justify-between gap-12 border-b border-solid px-16 py-16 sm:px-24", colours.page.border)}>
        <div className="flex min-w-0 flex-col gap-4">
          <h1 id={titleId} className="m-0 text-feature-bold">
            {title}
          </h1>
          {description ? <p className={cn("m-0 text-caption-regular", colours.description.fg)}>{description}</p> : null}
        </div>
        {saveExit ? <div data-part="save-exit" className="flex shrink-0 items-center">{saveExit}</div> : null}
      </header>

      <div className="flex flex-col gap-24 px-16 py-24 sm:px-24 lg:flex-row lg:gap-32">
        <div data-part="rail" className="hidden lg:block lg:w-[calc(var(--rssb-space-64)*4)] lg:shrink-0">
          <div className="sticky top-24">
            <Stepper steps={steps} current={current} onStepSelect={onStepSelect} text={stepper} layout="full" />
          </div>
        </div>
        <div data-part="steps-top" className="lg:hidden">
          <Stepper steps={steps} current={current} onStepSelect={onStepSelect} text={stepper} orientation="horizontal" />
        </div>

        <section data-part="step" aria-labelledby={`${titleId}-step`} className="flex w-full min-w-0 max-w-dialog-lg-width flex-col gap-24">
          <div className="flex flex-col gap-4">
            <h2 ref={headingRef} id={`${titleId}-step`} tabIndex={-1} className="m-0 rounded-sm text-feature-bold outline-none focus-visible:focus-ring">
              {stepTitle}
            </h2>
            {stepDescription ? <p className={cn("m-0 text-content-regular", colours.description.fg)}>{stepDescription}</p> : null}
          </div>
          {children}
        </section>
      </div>

      {/* A direct child, so the sticky ActionFooter sticks across the whole wizard. */}
      {footer}
    </div>
  );
});
