"use client";

/**
 * RSSB Field: the parts every RSSB form control is built from.
 *
 *   Field          label, hint and error around one control, with the ids wired (useFieldControl)
 *   Fieldset       a group of controls under one question (legend, hint, error)
 *   FieldLabel     the label with "(required)" or "(optional)" in words
 *   FieldHint      the hint under the label
 *   FieldError     the error under the hint: status-error icon, hidden "Error:" prefix, message
 *   FieldBox       the field box (border, fill, radius, height, states) a text control sits in
 *   FieldAction    the one action a field may own (password Show / Hide, SearchField clear)
 *   FieldsetReset  ends the Fieldset around it: a follow-up field inside a group's option is its own question
 *   FieldTextProvider  the translated words of every RSSB form control ("(required)", "Error:", "Show",
 *                  "or", "Clear search", the Textarea count, the OtpInput words, the ErrorSummary heading)
 *
 * Product screens use the RSSB controls (such as Input) and Fieldset. Field,
 * FieldBox and FieldAction are for building RSSB form controls; never wrap a raw element in them
 * to stand in for a control the system does not have: report the gap (AGENTS.md).
 *
 * Order: label, hint, error, then the control; hint 4 under the label,
 * error 4 under the hint, control 8 under the last of them. aria-describedby lists the error id,
 * then the hint id (error read first).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * the cn helper and the RSSB Icon (icon.tsx + icon-data.ts) beside this file. Every class is an
 * RSSB preset class; where none exists (padding minus the border), a calc() on tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

/** Control heights: sm 36, md 40 (default), lg 48 (the control-*-height tokens, as Button). */
export type ControlSize = "sm" | "md" | "lg";

/* ---- Words ------------------------------------------------------------------------------------ */

/** Every word the field parts show or announce. English by default; pass the translations. */
export type FieldText = {
  /** After the label of a required field. */
  required: string;
  /** After the label of an optional field. */
  optional: string;
  /** Read before an error message, visually hidden. */
  errorPrefix: string;
  /** Visible text of the password action while the password is hidden. */
  show: string;
  /** Visible text of the password action while the password is shown. */
  hide: string;
  /** Accessible name of the password action while the password is hidden. */
  showPassword: string;
  /** Accessible name of the password action while the password is shown. */
  hidePassword: string;
  /** Announced (polite) after the password is shown. */
  passwordShown: string;
  /** Announced (polite) after the password is hidden again. */
  passwordHidden: string;
  /** CheckboxGroup: the word before an exclusive option ("or" None of these). */
  or: string;
  /** SearchField: the accessible name of Clear (a SearchField's clearLabel overrides it). */
  clearSearch: string;
  /** ErrorSummary: the heading (an ErrorSummary's title overrides it). */
  errorSummaryTitle: string;
  /** Textarea with characterLimit: under the box while the text is within the limit, "You have 120 characters remaining". A function of the count, so the translation library picks the plural form. */
  charactersRemaining: (count: number) => string;
  /** Textarea with characterLimit: under the box once the text is over the limit, "You have 12 characters too many". */
  charactersTooMany: (count: number) => string;
  /** OtpInput: announced (polite) when a check of the code starts. */
  verifying: string;
  /** OtpResend: shown while the wait runs; {time} is replaced by the time left, as 0:45. */
  resendWait: string;
  /** OtpResend: announced (polite) once, when one minute is left. */
  resendInOneMinute: string;
  /** OtpResend: announced (polite) once, when 30 seconds are left. */
  resendInThirtySeconds: string;
  /** OtpResend: announced (polite) when the wait is over. */
  resendReady: string;
  /** OtpResend: the label of the Button that sends a new code. */
  resendAction: string;
  /** OtpResend: announced (polite) after a new code was sent. */
  resendSent: string;
};

const characters = (n: number) => `${n.toLocaleString("en")} ${n === 1 ? "character" : "characters"}`;

export const defaultFieldText: FieldText = {
  required: "(required)",
  optional: "(optional)",
  errorPrefix: "Error:",
  show: "Show",
  hide: "Hide",
  showPassword: "Show password",
  hidePassword: "Hide password",
  passwordShown: "Your password is shown",
  passwordHidden: "Your password is hidden",
  or: "or",
  clearSearch: "Clear search",
  errorSummaryTitle: "There is a problem",
  charactersRemaining: (n) => `You have ${characters(n)} remaining`,
  charactersTooMany: (n) => `You have ${characters(n)} too many`,
  verifying: "Checking the code",
  resendWait: "You can ask for a new code in {time}",
  resendInOneMinute: "You can ask for a new code in 1 minute",
  resendInThirtySeconds: "You can ask for a new code in 30 seconds",
  resendReady: "You can ask for a new code now",
  resendAction: "Send a new code",
  resendSent: "We sent you a new code",
};

const FieldTextContext = React.createContext<FieldText>(defaultFieldText);

/**
 * Sets the words of every RSSB form control inside it (Field, Fieldset, Input, Select, Textarea,
 * Checkbox, Radio, SearchField, OtpInput, ErrorSummary), from the product's translation files (rw,
 * en, fr). Put one around the app (or a form) per language; words it does not set stay English.
 * The count words are functions, so set them from a client component.
 */
export function FieldTextProvider({ text, children }: { text: Partial<FieldText>; children: React.ReactNode }) {
  const parent = React.useContext(FieldTextContext);
  const value = React.useMemo(() => ({ ...parent, ...text }), [parent, text]);
  return <FieldTextContext.Provider value={value}>{children}</FieldTextContext.Provider>;
}

/** The words for the fields here (FieldTextProvider, else English). */
export function useFieldText(): FieldText {
  return React.useContext(FieldTextContext);
}

/* ---- Colours ---------------------------------------------------------------------------------- */

/**
 * Colour classes per part and state: each class is a semantic colour token of the same name
 * (bg-surface is --rssb-bg-surface); bg-transparent means no fill. npm run check:contrast reads
 * this table (scripts/lib/state-table.mjs): label on fill 4.5:1, border on fill and on the page,
 * surface and raised backgrounds 3:1, focus ring 3:1. The parts below use these exact classes.
 *
 * Not in the table, because the table's checks do not fit them (they are checked elsewhere):
 * - Disabled field: bg-subtle fill, border-strong-disabled edge, text-neutral-disabled value.
 *   check:contrast checks text-neutral-disabled on bg-subtle and bg-surface at 3:1 (its
 *   forced pairs); a disabled edge is exempt, as on Button.
 * - Read-only edge: border-default, decorative by design (the value, label and focus
 *   say what the field is); its note in tokens.json names it.
 * - Field icons: text-icon-default, and text-icon-strong for an icon action; their usage notes
 *   ("Shown on ...") are checked at 3:1.
 */
type PartColours = { bg: string; fg: string; border?: string; bgHover?: string; fgHover?: string; fgDisabled?: string };
type FieldPart = "box" | "hover" | "focus" | "error" | "readOnly" | "placeholder" | "label" | "necessity" | "hint" | "message" | "action";

const colours: Record<FieldPart, PartColours> = {
  /* The field box at rest, empty or filled: value on the fill, the edge that identifies it. */
  box: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-strong",
  },
  /* Pointer over an enabled, editable box: only the edge changes. */
  hover: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "hover:border-primary",
  },
  /* The control has focus: primary edge (drawn by the focus layer) plus the focus ring. */
  focus: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "peer-focus:border-primary",
  },
  /* error (or invalid): red edge at rest, on hover and on focus (with the focus ring). */
  error: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
  /* readOnly: no fill, it shows the surface behind it; value stays text-primary. */
  readOnly: {
    bg: "bg-transparent",
    fg: "text-primary",
  },
  placeholder: {
    bg: "bg-surface",
    fg: "placeholder:text-muted",
  },
  label: {
    bg: "bg-transparent",
    fg: "text-secondary",
  },
  necessity: {
    bg: "bg-transparent",
    fg: "text-muted",
  },
  hint: {
    bg: "bg-transparent",
    fg: "text-muted",
  },
  /* The error message and its status-error icon. */
  message: {
    bg: "bg-transparent",
    fg: "text-error",
  },
  /* A text action inside the box (password Show / Hide): link colour, bg-muted square on hover. */
  action: {
    bg: "bg-transparent",
    fg: "text-link",
    bgHover: "group-hover:bg-muted",
    fgHover: "hover:text-link",
    fgDisabled: "disabled:text-neutral-disabled",
  },
};

/* ---- Field context ---------------------------------------------------------------------------- */

/** What a control inside a Field needs: its id and the attributes that tie it to the label and messages. */
export type FieldControlState = {
  /** The control's id; the label's htmlFor points at it. */
  id: string;
  /** The label's id, for controls that are named with aria-labelledby. */
  labelId: string;
  /** Error id then hint id (only those shown), or undefined. Put it on the control. */
  describedBy: string | undefined;
  /** Error shown, or invalid set (also from an invalid Fieldset): the control sets aria-invalid and draws border-error. */
  invalid: boolean;
  required: boolean;
  /** Also true inside a disabled Fieldset. */
  disabled: boolean;
  readOnly: boolean;
};

const FieldControlContext = React.createContext<FieldControlState | null>(null);

/** Inside a Field: the control's id, aria-describedby and state. Null outside a Field. */
export function useFieldControl(): FieldControlState | null {
  return React.useContext(FieldControlContext);
}

type FieldsetState = {
  /** The group shows an error: the controls inside draw border-error unless they set invalid={false}. */
  invalid: boolean;
  /** The group is disabled: the controls inside are disabled and drawn faded. */
  disabled: boolean;
  /** The legend carries "(required)" / "(optional)", so a Field inside shows neither. False under a FieldsetReset. */
  grouped: boolean;
};
const FieldsetContext = React.createContext<FieldsetState | null>(null);

/** Inside a Fieldset: whether the group is in error or disabled. Null outside a Fieldset (and under a FieldsetReset that is not disabled). */
export function useFieldset(): FieldsetState | null {
  return React.useContext(FieldsetContext);
}

/**
 * Ends the Fieldset around it: the fields inside are their own questions again. Each shows its own
 * "(required)" or "(optional)" and its own error, and none turns red with the group's error. Only
 * disabled carries through (a disabled group, or disabled on the reset), so a faded group never
 * holds an enabled-looking field. For a follow-up question inside a group's option (Radio reveal:
 * the mobile money number under "Mobile money").
 */
export function FieldsetReset({ disabled = false, children }: { disabled?: boolean; children: React.ReactNode }) {
  const outer = React.useContext(FieldsetContext);
  const off = disabled || Boolean(outer?.disabled);
  const value = React.useMemo<FieldsetState | null>(() => (off ? { invalid: false, disabled: true, grouped: false } : null), [off]);
  return <FieldsetContext.Provider value={value}>{children}</FieldsetContext.Provider>;
}

/** Joins ids, skipping empty ones: error first, then hint, then any the caller adds. */
const joinIds = (...ids: Array<string | undefined | false>) => ids.filter(Boolean).join(" ") || undefined;
const shown = (node: React.ReactNode) => node !== undefined && node !== null && node !== false && node !== "";

/* ---- Label, hint, error ------------------------------------------------------------------------- */

/* Label and legend text: caption-medium in text-secondary in every state (people must still read
   what a disabled field was). Long translated labels wrap; nothing truncates. */
const labelClasses = cn("text-caption-medium font-sans break-words", colours.label.fg);

/**
 * "(required)" or "(optional)", in words, text-muted, after the label. The gap is a word space
 * (about space-4 at 14px), not a margin: the word then wraps with the label and is read as a
 * separate word ("Email address (optional)", not "address(optional)").
 */
function Necessity({ required, readable = false }: { required: boolean; readable?: boolean }) {
  const text = useFieldText();
  // "(required)" is hidden from screen readers: the control's required / aria-required already says
  // it, so it is not read twice. "(optional)" has no attribute, so it is read as part of the label.
  // readable: no control carries required (a checkbox group), so the word is the only place it is said.
  return (
    <>
      {" "}
      <span data-part="necessity" className={colours.necessity.fg} aria-hidden={(required && !readable) || undefined}>
        {required ? text.required : text.optional}
      </span>
    </>
  );
}

export type FieldLabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  /** Shows "(required)"; otherwise "(optional)". */
  required?: boolean;
  /** Hides the "(required)" / "(optional)" word. Sign-in forms, SearchField, OtpInput and the controls inside a Fieldset only. */
  hideNecessity?: boolean;
  /** Keeps the label for screen readers only. Not for Input: its label is always visible. */
  visuallyHidden?: boolean;
};

/** The label of one control: a <label> in caption-medium text-secondary, then the necessity word. */
export const FieldLabel = React.forwardRef<HTMLLabelElement, FieldLabelProps>(function FieldLabel(
  { required = false, hideNecessity = false, visuallyHidden = false, className, children, ...props },
  ref,
) {
  return (
    <label ref={ref} {...props} className={cn(visuallyHidden ? "sr-only" : labelClasses, className)}>
      {children}
      {hideNecessity ? null : <Necessity required={required} />}
    </label>
  );
});

/** The hint: caption-medium text-muted, under the label and above the error. Give it the id the control's aria-describedby names. */
export function FieldHint({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} className={cn("m-0 text-caption-medium font-sans break-words", colours.hint.fg, className)} />;
}

/**
 * The error: the status-error octagon (decorative) and the message in text-error, after a
 * visually hidden "Error:" (translated). Not a live region: it is read with the control
 * (aria-describedby, error first) when the control gets focus, and the form moves focus on
 * submit. A live message on every field would talk over the next field on each blur.
 */
export function FieldError({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  const text = useFieldText();
  return (
    <p {...props} data-rssb="field-error" className={cn("m-0 flex gap-4 text-caption-medium font-sans", colours.message.fg, className)}>
      {/* 16 icon on a 20 line: space-2 down so it sits on the first line. */}
      <Icon name="status-error" size={16} className="mt-2" />
      <span className="min-w-0 break-words">
        <span className="sr-only">{text.errorPrefix} </span>
        {children}
      </span>
    </p>
  );
}

/* ---- Field ------------------------------------------------------------------------------------ */

export type FieldProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The question, a noun phrase in sentence case ("Member ID"). Always visible, above the control. Include the unit when the control shows one ("Contribution amount in RWF"). */
  label: React.ReactNode;
  /** One sentence under the label: the format or where to find the answer ("8 digits, on your RSSB membership card"). */
  hint?: React.ReactNode;
  /** The error message: what went wrong and how to fix it ("Enter your member ID as it appears on your card: 8 digits"). Shown under the hint with the status-error icon; sets invalid. */
  error?: React.ReactNode;
  /** Shows "(required)" and marks the control required. Without it the label says "(optional)". */
  required?: boolean;
  /** Hides "(required)" / "(optional)". Sign-in forms only; controls inside a Fieldset and read-only controls hide it on their own. */
  hideNecessity?: boolean;
  /** Keeps the label for screen readers only. For SearchField and OtpInput; never for Input. */
  hideLabel?: boolean;
  /** Error look and aria-invalid without a message of its own: a control inside a Fieldset whose error names it. Defaults to the Fieldset's error state. */
  invalid?: boolean;
  /** The control is disabled (also true inside a disabled Fieldset). */
  disabled?: boolean;
  /** The control is read-only. */
  readOnly?: boolean;
  /** The control's id. Generated when left out. */
  controlId?: string;
  /** The control, which reads its id and aria attributes with useFieldControl(). */
  children: React.ReactNode;
};

/**
 * Label, hint and error around one control, in that order, with the ids wired: the label
 * points at the control, and useFieldControl() gives the control its id, aria-describedby
 * (error, then hint) and state. Layout only in className (margin, grid placement, width).
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
  { label, hint, error, required = false, hideNecessity = false, hideLabel = false, invalid, disabled = false, readOnly = false, controlId, className, children, ...props },
  ref,
) {
  const fieldset = useFieldset();
  const auto = React.useId();
  const id = controlId ?? `${auto}-control`;
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const hasHint = shown(hint);
  const hasError = shown(error);
  const state: FieldControlState = {
    id,
    labelId,
    describedBy: joinIds(hasError && errorId, hasHint && hintId),
    invalid: hasError || (invalid ?? fieldset?.invalid ?? false),
    required,
    disabled: disabled || Boolean(fieldset?.disabled),
    readOnly,
  };
  // Inside a Fieldset the legend carries "(required)" / "(optional)" (not under a FieldsetReset). A read-only value is not
  // an answer the person gives, so "(optional)" would mislead: no word there either.
  const necessityHidden = hideNecessity || Boolean(fieldset?.grouped) || readOnly;
  const labelNode = (
    <FieldLabel id={labelId} htmlFor={id} required={required} hideNecessity={necessityHidden} visuallyHidden={hideLabel}>
      {label}
    </FieldLabel>
  );
  const header = !hideLabel || hasHint || hasError;

  return (
    <FieldControlContext.Provider value={state}>
      <div ref={ref} {...props} data-rssb="field" className={cn("flex min-w-0 flex-col gap-8", className)}>
        {header ? (
          <div className="flex min-w-0 flex-col gap-4">
            {labelNode}
            {hasHint ? <FieldHint id={hintId}>{hint}</FieldHint> : null}
            {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
          </div>
        ) : (
          labelNode
        )}
        {children}
      </div>
    </FieldControlContext.Provider>
  );
});

/* ---- Fieldset --------------------------------------------------------------------------------- */

export type FieldsetProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> & {
  /** The question for the whole group ("Date of birth", "How do you want to receive your pension?"). Caption-medium text-secondary like a label; pass a heading element to make it the page heading. */
  legend: React.ReactNode;
  /** One sentence under the legend ("For example, 27 3 1985"). */
  hint?: React.ReactNode;
  /** The group's error, under the hint and above the controls. Controls inside draw border-error unless they set invalid={false}. */
  error?: React.ReactNode;
  /** Shows "(required)" on the legend; otherwise "(optional)". The controls inside show neither. */
  required?: boolean;
  /** Hides "(required)" / "(optional)" on the legend. */
  hideNecessity?: boolean;
  /**
   * Who tells screen readers that an answer is required, so they hear it once. "controls" (default):
   * every control inside carries required (inputs, radios), so "(required)" on the legend is hidden
   * from screen readers. "group": no control can carry it (a group of checkboxes, where one ticked
   * box is enough), so the legend's "(required)" is read with the question. "(optional)" is always read.
   */
  necessityFor?: "controls" | "group";
  /** Disables every control inside (native fieldset disabled), and draws them disabled. */
  disabled?: boolean;
  children: React.ReactNode;
};

/**
 * A group of controls under one question: a native fieldset and legend, the hint and error under
 * the legend (linked with aria-describedby on the fieldset, error first), then the controls.
 * Legend 4 above the hint, error 4 under the hint, controls 8 under the last of them.
 */
export const Fieldset = React.forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(
  { legend, hint, error, required = false, hideNecessity = false, necessityFor = "controls", disabled = false, className, children, id, "aria-describedby": describedBy, ...props },
  ref,
) {
  const auto = React.useId();
  const base = id ?? `${auto}-fieldset`;
  const hintId = `${base}-hint`;
  const errorId = `${base}-error`;
  const hasHint = shown(hint);
  const hasError = shown(error);
  const value = React.useMemo(() => ({ invalid: hasError, disabled, grouped: true }), [hasError, disabled]);
  return (
    <FieldsetContext.Provider value={value}>
      <fieldset
        ref={ref}
        id={id}
        {...props}
        disabled={disabled}
        aria-describedby={joinIds(hasError && errorId, hasHint && hintId, describedBy)}
        data-rssb="fieldset"
        className={cn("m-0 min-w-0 border-0 p-0", className)}
      >
        <legend className={cn("p-0", labelClasses)}>
          {legend}
          {hideNecessity ? null : <Necessity required={required} readable={necessityFor === "group"} />}
        </legend>
        <div className={cn("flex min-w-0 flex-col gap-8", hasHint || hasError ? "pt-4" : "pt-8")}>
          {hasHint || hasError ? (
            <div className="flex min-w-0 flex-col gap-4">
              {hasHint ? <FieldHint id={hintId}>{hint}</FieldHint> : null}
              {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
            </div>
          ) : null}
          <div className="min-w-0">{children}</div>
        </div>
      </fieldset>
    </FieldsetContext.Provider>
  );
});

/* ---- Field box -------------------------------------------------------------------------------- */

/* Height and value type per size: sm caption-regular (14/20), md and lg content-regular (16/24).
   14px text makes iOS zoom on focus, one more reason sm is for pointer-first desktop screens only. */
const boxSizes: Record<ControlSize, string> = {
  sm: "h-control-sm-height text-caption-regular",
  md: "h-control-md-height text-content-regular",
  lg: "h-control-lg-height text-content-regular",
};
/* No preset class: space-12 minus the 1px border, so the content sits 12 from the outer edge (as Button). */
const padStart = "ps-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]";
const padEnd = "pe-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]";

const boxBase = [
  "relative flex w-full min-w-0 items-center gap-8 rounded-md border font-sans",
  "transition-[border-color,background-color] duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

/** The classes of the box itself, by state. Exported for RSSB controls that draw the box on their own element. */
export function fieldBoxClasses({ size = "md", invalid = false, disabled = false, readOnly = false }: { size?: ControlSize; invalid?: boolean; disabled?: boolean; readOnly?: boolean }) {
  if (disabled) return cn(boxBase, boxSizes[size], "cursor-not-allowed bg-subtle border-strong-disabled text-neutral-disabled");
  if (readOnly) return cn(boxBase, boxSizes[size], colours.readOnly.bg, colours.readOnly.fg, "border-default");
  if (invalid) return cn(boxBase, boxSizes[size], "cursor-text", colours.error.bg, colours.error.fg, colours.error.border);
  return cn(boxBase, boxSizes[size], "cursor-text", colours.box.bg, colours.box.fg, colours.box.border, colours.hover.border);
}

/**
 * The native control inside a FieldBox: fills the box (so the whole height is the target), takes
 * the value colour and type from the box, placeholder text-muted, and is the `peer` the focus
 * layer reacts to. It has no outline of its own: the box draws the focus edge and ring.
 */
export function fieldControlClasses() {
  return cn(
    "peer h-full min-w-0 flex-1 self-stretch border-0 bg-transparent p-0 font-sans text-inherit outline-none",
    colours.placeholder.fg,
    "disabled:cursor-not-allowed disabled:placeholder:text-neutral-disabled",
    // iOS Safari fades disabled text itself; keep the token colour.
    "disabled:opacity-100 disabled:[-webkit-text-fill-color:currentColor]",
    "read-only:cursor-default",
  );
}

export type FieldBoxProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  size?: ControlSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Decorative parts before the control (an icon, a leading text). */
  start?: React.ReactNode;
  /** Decorative parts after the control (a trailing text). */
  end?: React.ReactNode;
  /** The field's own action (a FieldAction), last in the box, flush with its end. */
  action?: React.ReactNode;
  /** The control: one native element with fieldControlClasses(), a direct child (the focus layer follows it). */
  children: React.ReactNode;
};

/**
 * The field box: bg-surface, 1px border-strong, radius-md, control height by size. Hover
 * border-primary; focus border-primary plus the focus-ring outline 2px away; error border-error
 * (also on hover and focus); disabled bg-subtle + border-strong-disabled; read-only no fill +
 * border-default. A press on the box outside the control focuses the control.
 */
export const FieldBox = React.forwardRef<HTMLDivElement, FieldBoxProps>(function FieldBox(
  { size = "md", invalid = false, disabled = false, readOnly = false, start, end, action, className, onMouseDown, children, ...props },
  ref,
) {
  const interactive = !disabled && !readOnly;
  return (
    <div
      ref={ref}
      {...props}
      data-rssb="field-box"
      data-size={size}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-readonly={readOnly ? "" : undefined}
      className={cn(fieldBoxClasses({ size, invalid, disabled, readOnly }), padStart, action ? "pe-0" : padEnd, className)}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // A press on the padding, an icon or a leading / trailing text focuses the control.
        const target = event.target as HTMLElement;
        if (event.defaultPrevented || target.closest("input, select, textarea, button, a")) return;
        const control = event.currentTarget.querySelector<HTMLElement>("input, select, textarea");
        if (!control || (control as HTMLInputElement).disabled) return;
        event.preventDefault();
        control.focus();
      }}
    >
      {start}
      {children}
      {/* The focus layer: lies exactly over the box's border and follows the control (peer).
          It draws the primary edge and the focus ring only while the control itself has focus,
          not while the field's action has it. */}
      <span
        aria-hidden="true"
        data-field-focus=""
        className={cn(
          "pointer-events-none absolute inset-[calc(-1*var(--rssb-border-width))] rounded-md border border-transparent peer-focus:focus-ring",
          interactive && !invalid ? colours.focus.border : null,
        )}
      />
      {end}
      {action}
    </div>
  );
});

/* ---- Field action ----------------------------------------------------------------------------- */

/* The hit area is a square as tall as the box inside its border (34 / 38 / 46); a text action is
   at least that wide. No preset class: the control height minus the two border widths. */
const actionMin: Record<ControlSize, string> = {
  sm: "min-w-[calc(var(--rssb-control-sm-height)_-_2*var(--rssb-border-width))]",
  md: "min-w-[calc(var(--rssb-control-md-height)_-_2*var(--rssb-border-width))]",
  lg: "min-w-[calc(var(--rssb-control-lg-height)_-_2*var(--rssb-border-width))]",
};
const actionText: Record<ControlSize, string> = {
  sm: "px-12 text-caption-medium",
  md: "px-12 text-content-accent",
  lg: "px-12 text-content-accent",
};
const actionIconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };

export type FieldActionProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  size?: ControlSize;
  /** An icon action (SearchField clear): the icon, icon-strong, 16 at sm and 20 at md and lg. Needs aria-label. */
  icon?: IconName;
};

/**
 * The one action a field owns: a real button at the end of the box, as tall as the box
 * inside its border. A text action ("Show") is text-link; an icon action is icon-strong. Hover
 * fills a radius-sm square inset space-4 with bg-muted; keyboard focus rings that square.
 */
export const FieldAction = React.forwardRef<HTMLButtonElement, FieldActionProps>(function FieldAction(
  { size = "md", icon, className, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      data-rssb="field-action"
      className={cn(
        "group relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center self-stretch whitespace-nowrap border-0 bg-transparent p-0 font-sans outline-none",
        "disabled:cursor-not-allowed",
        actionMin[size],
        icon ? "text-icon-strong disabled:text-neutral-disabled" : cn(actionText[size], colours.action.fg, colours.action.fgHover, colours.action.fgDisabled),
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-4 rounded-sm transition-colors duration-fast ease-standard motion-reduce:transition-none",
          colours.action.bgHover,
          "group-focus-visible:focus-ring group-disabled:bg-transparent",
        )}
      />
      <span className="relative inline-flex items-center">{icon ? <Icon name={icon} size={actionIconSize[size]} /> : children}</span>
    </button>
  );
});
