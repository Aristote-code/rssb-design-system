/**
 * RSSB Stepper: where someone is in a process of a few steps, such as a pension application or a
 * claim form, and which steps are done. A <nav> landmark with an ordered list: each step has its
 * number (a check once it is complete), its label and an optional description. The current step
 * carries aria-current="step". Completed steps can be links (href) or buttons (onStepSelect), so
 * people can go back and change an answer; the current and upcoming steps are never interactive.
 *
 * variant="dots" is the AlignUI dot stepper: a row of dots for a walkthrough of a few screens
 * (onboarding in the member app, a card carousel, a short phone flow), the current one a wider bar.
 *
 * Two orientations. vertical (the default): a rail of rows beside the form, the current row on a
 * bg-primary-subtle fill, as in AlignUI's vertical stepper. horizontal: the steps in a row above
 * the form, joined by a line, as in Untitled UI's progress steps. Below the sm breakpoint (640) both
 * give way to a compact form: "Step 2 of 5", the current step's label and a segmented bar.
 *
 * Anatomy (measured from AlignUI v1.2 and Untitled UI): indicator 24 round, caption-bold number;
 * label caption-medium (current caption-bold), description caption-regular; vertical rows 40 tall
 * (padding 8 12, radius-md, 4 apart); horizontal steps 8 from their connector.
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/** default: numbered steps with labels (vertical or horizontal). dots: a row of dots, for a walkthrough of a few screens (onboarding, a card carousel, a short phone flow). */
export type StepperStyle = "default" | "dots";
/** vertical (default): a rail of rows beside the form. horizontal: the steps in a row above the form. */
export type StepperOrientation = "vertical" | "horizontal";
/** auto (default): the full list from the sm breakpoint (640) up, the compact "Step 2 of 5" below it. full: the list at every width. compact: "Step 2 of 5" at every width. */
export type StepperLayout = "auto" | "full" | "compact";
/** complete: done (a check). current: where the person is (aria-current="step"). upcoming: not reached yet. */
export type StepStatus = "complete" | "current" | "upcoming";

export type StepperStep = {
  /** The step's name, one to four words, sentence case: "Personal details". */
  label: string;
  /** One short line under the label: what the step asks for. */
  description?: string;
  /** A complete step's address: the step is a link back to it. Ignored on the current and upcoming steps. */
  href?: string;
  /** Overrides the status worked out from current, for steps done out of order (a section list). */
  status?: StepStatus;
};

/** Every word the Stepper prints or announces, from the product's translation files. */
export type StepperText = {
  /** The nav landmark's name: "Steps". Name the process instead when you can: "Pension application steps". */
  label: string;
  /** The compact position: "Step 2 of 5". */
  stepOf: (step: number, count: number) => string;
  /** Read after a complete step's label: "Completed". */
  complete: string;
  /** Read after an upcoming step's label: "Not started". */
  upcoming: string;
};

/** The English words. Pass a Partial<StepperText> in text to translate. */
export const defaultStepperText: StepperText = {
  label: "Steps",
  stepOf: (step, count) => `Step ${step} of ${count}`,
  complete: "Completed",
  upcoming: "Not started",
};

/**
 * Colour tokens per step status, read by npm run check:contrast and npm run specs.
 *   current, complete, upcoming      the vertical row and its label (horizontal steps have no fill)
 *   currentIndicator ... upcomingIndicator   the 24 round indicator: number or check
 * A complete step that is a link or button gets the bg-muted fill and text-primary on hover.
 */
const colours = {
  current: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
  complete: {
    bg: "bg-transparent",
    fg: "text-secondary",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
  },
  upcoming: {
    bg: "bg-transparent",
    fg: "text-muted",
  },
  currentIndicator: {
    bg: "bg-primary",
    fg: "text-on-primary",
  },
  completeIndicator: {
    bg: "bg-transparent",
    fg: "text-success",
  },
  upcomingIndicator: {
    bg: "bg-muted",
    fg: "text-secondary",
  },
};

/* The compact form's bar: one segment per step, bg-progress up to the current step and bg-muted
   after it (bg-progress is checked against bg-muted from its token note; the bar carries no text). */
const segments = { todo: "bg-muted", done: "bg-progress" };

/* variant="dots": the current dot bg-primary, the others bg-muted-hover (a step darker than bg-muted,
   so the row still reads on bg-subtle); a dot that is a button turns bg-primary-subtle-pressed under
   the pointer. The dots carry no text; the position is read from each step's name. */
const dotColours = { current: "bg-primary", rest: "bg-muted-hover group-hover/dot:bg-primary-subtle-pressed" };

const base = "flex min-w-0 font-sans";

/* The row (vertical) or the step (horizontal) per status: fill, label colour, and hover when it can be pressed. */
const rowTone: Record<StepStatus, string> = {
  current: cn(colours.current.bg, colours.current.fg),
  complete: colours.complete.fg,
  upcoming: colours.upcoming.fg,
};
const indicatorTone: Record<StepStatus, string> = {
  current: cn(colours.currentIndicator.bg, colours.currentIndicator.fg),
  complete: colours.completeIndicator.fg,
  upcoming: cn(colours.upcomingIndicator.bg, colours.upcomingIndicator.fg),
};
const pressable = cn(
  "cursor-pointer no-underline focus-visible:focus-ring",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
  colours.complete.fgHover,
);

export type StepperProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** default: numbered steps with labels. dots: a row of 8 dots, the current one a 24 wide bar in bg-primary; labels are read, not shown. */
  variant?: StepperStyle;
  /** The steps, in order. Three to seven; more than seven is a sign the process should be split. */
  steps: StepperStep[];
  /** The current step, 1-based (like Pagination's page). Steps before it are complete, steps after it upcoming. */
  current: number;
  /** "vertical" (default): a rail of rows beside the form. "horizontal": the steps in a row above the form. */
  orientation?: StepperOrientation;
  /** "auto" (default): the full list from 640 up, "Step 2 of 5" below. "full": the list at every width. "compact": "Step 2 of 5" at every width. */
  layout?: StepperLayout;
  /** Called with the 1-based number of a complete step that was pressed: complete steps become buttons. Leave it out (and href) and no step is interactive. With variant="dots", every step but the current one becomes a button (a walkthrough can go forward too). */
  onStepSelect?: (step: number) => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<StepperText>;
};

function statusOf(step: StepperStep, index: number, current: number): StepStatus {
  if (step.status) return step.status;
  if (index + 1 < current) return "complete";
  return index + 1 === current ? "current" : "upcoming";
}

function Indicator({ status, number }: { status: StepStatus; number: number }) {
  return (
    <span
      aria-hidden="true"
      data-part="indicator"
      className={cn("inline-flex size-icon-24 shrink-0 items-center justify-center rounded-full text-caption-bold tabular-nums", indicatorTone[status])}
    >
      {status === "complete" ? <Icon name="status-success" variant="bulk" size={24} /> : number}
    </span>
  );
}

export const Stepper = React.forwardRef<HTMLElement, StepperProps>(function Stepper(
  { variant = "default", steps, current: currentProp, orientation = "vertical", layout = "auto", onStepSelect, text: textProp, className, ...props },
  ref,
) {
  const text = { ...defaultStepperText, ...textProp };
  const count = steps.length;
  const current = Math.min(Math.max(1, Math.round(currentProp) || 1), Math.max(1, count));

  if (process.env.NODE_ENV !== "production") {
    if (variant === "dots" && (orientation !== "vertical" || layout !== "auto")) console.warn('Stepper: orientation and layout do not apply to variant="dots".');
    if (count < 2) console.warn("Stepper: a process with fewer than two steps needs no stepper.");
    if (count > 7) console.warn("Stepper: more than seven steps; split the process or group the steps.");
    if (currentProp !== current) console.warn(`Stepper: current ${currentProp} is outside 1 to ${count}; showing step ${current}.`);
  }

  const statuses = steps.map((s, i) => statusOf(s, i, current));
  /* Dots: a row of 8 round dots, the current one a 24 wide bar in bg-primary (shape and colour, never
     colour alone), the others bg-muted-hover. Each sits in a 24 square target, so the row is 24 tall
     and dots are 16 apart (Untitled UI's dot pagination: 8 dots 12 apart, 10 dots 16 apart; AlignUI's
     dot stepper: 8 dots 10 apart). The labels are read, not shown: "Welcome, step 1 of 4". */
  if (variant === "dots") {
    return (
      <nav ref={ref} aria-label={text.label} data-rssb="stepper" data-variant="dots" className={cn(base, className)} {...props}>
        <ol className="m-0 flex list-none flex-wrap items-center p-0">
          {steps.map((step, i) => {
            const number = i + 1;
            const isCurrent = number === current;
            const name = `${step.label}, ${text.stepOf(number, count)}`;
            const dot = (
              <span
                aria-hidden="true"
                data-part="dot"
                className={cn(
                  "block h-8 rounded-full transition-[width,background-color] duration-fast ease-standard motion-reduce:transition-none",
                  isCurrent ? cn("w-24", dotColours.current) : cn("w-8", dotColours.rest),
                )}
              />
            );
            const target = "inline-flex h-24 min-w-24 items-center justify-center rounded-full";
            return (
              <li key={i} className="flex">
                {onStepSelect && !isCurrent ? (
                  <button
                    type="button"
                    data-part="step"
                    data-status={statuses[i]}
                    aria-label={name}
                    onClick={() => onStepSelect(number)}
                    className={cn(target, "group/dot cursor-pointer appearance-none border-0 bg-transparent p-0 focus-visible:focus-ring")}
                  >
                    {dot}
                  </button>
                ) : (
                  <span data-part="step" data-status={statuses[i]} aria-current={isCurrent ? "step" : undefined} className={target}>
                    {dot}
                    <span className="sr-only">{name}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  const vertical = orientation === "vertical";
  const currentStep = steps[current - 1];

  const list = (
    <ol
      data-layout="full"
      className={cn(
        "m-0 min-w-0 list-none p-0",
        vertical ? "flex-1 flex-col gap-4" : "flex-1 flex-wrap items-start gap-8",
        layout === "auto" ? "hidden sm:flex" : layout === "full" ? "flex" : "hidden",
      )}
    >
      {steps.map((step, i) => {
        const status = statuses[i];
        const number = i + 1;
        const interactive = status === "complete" && Boolean(step.href || onStepSelect);
        const body = (
          <>
            <Indicator status={status} number={number} />
            <span className={cn("flex flex-col pt-2", vertical && "min-w-0")}>
              <span data-part="label" className={cn("break-words", status === "current" ? "text-caption-bold" : "text-caption-medium")}>
                {step.label}
                {status !== "current" ? <span className="sr-only">{`, ${status === "complete" ? text.complete : text.upcoming}`}</span> : null}
              </span>
              {step.description ? (
                <span data-part="description" className={cn("break-words text-caption-regular", status === "upcoming" ? colours.upcoming.fg : colours.complete.fg)}>
                  {step.description}
                </span>
              ) : null}
            </span>
          </>
        );
        const itemClass = cn(
          "flex items-start text-left",
          vertical && "min-w-0",
          vertical ? "w-full gap-12 rounded-md px-12 py-8" : "gap-8 rounded-md",
          vertical ? rowTone[status] : status === "current" ? colours.current.fg : rowTone[status],
          interactive && pressable,
          interactive && vertical && colours.complete.bgHover,
        );
        const shared = { "data-part": "step", "data-status": status, "aria-current": status === "current" ? ("step" as const) : undefined, className: itemClass };
        const item =
          interactive && step.href ? (
            <a href={step.href} {...shared} onClick={onStepSelect ? () => onStepSelect(number) : undefined}>
              {body}
            </a>
          ) : interactive ? (
            <button type="button" {...shared} className={cn(shared.className, "appearance-none border-0 bg-transparent font-sans")} onClick={() => onStepSelect?.(number)}>
              {body}
            </button>
          ) : (
            <div {...shared}>{body}</div>
          );
        return (
          <li key={i} className={cn("flex", vertical ? "w-full min-w-0" : cn("items-center gap-8", i < count - 1 && "flex-1"))}>
            {item}
            {!vertical && i < count - 1 ? (
              <span
                aria-hidden="true"
                data-part="connector"
                className={cn("mt-12 h-0 shrink-0 grow basis-16 self-start border-t border-solid", status === "complete" ? "border-success" : "border-default")}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );

  const compact = (
    <div data-layout="compact" className={cn("min-w-0 flex-1 flex-col gap-8", layout === "auto" ? "flex sm:hidden" : layout === "compact" ? "flex" : "hidden")}>
      <div aria-current="step" className="flex min-w-0 flex-col">
        <span className={cn("text-caption-medium", colours.complete.fg)}>{text.stepOf(current, count)}</span>
        <span className={cn("break-words text-content-bold", colours.current.fg)}>{currentStep?.label}</span>
        {currentStep?.description ? <span className={cn("break-words text-caption-regular", colours.complete.fg)}>{currentStep.description}</span> : null}
      </div>
      <span aria-hidden="true" className="flex gap-4">
        {steps.map((_, i) => (
          <span key={i} data-part="segment" className={cn("h-progress-sm-height flex-1 rounded-full", statuses[i] === "upcoming" ? segments.todo : segments.done)} />
        ))}
      </span>
    </div>
  );

  return (
    <nav
      ref={ref}
      aria-label={text.label}
      data-rssb="stepper"
      data-orientation={orientation}
      data-layout={layout}
      className={cn(base, className)}
      {...props}
    >
      {list}
      {compact}
    </nav>
  );
});
