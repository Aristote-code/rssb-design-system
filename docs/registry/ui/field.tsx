"use client";

/**
 * RSSB Field: the parts every RSSB form control is built from.
 *
 *   Field          label, control, then the hint or the error, with the ids wired (useFieldControl)
 *   Fieldset       a group of controls under one question (legend, hint, controls, then the error);
 *                  the legend is one step stronger than the labels of the fields under it, or a plain
 *                  label over a set of options (legendStyle="label": CheckboxGroup, RadioGroup)
 *   FieldLabel     the label, with "(Optional)" after it on an optional field
 *   FieldHint      the hint under the control (under the legend in a Fieldset)
 *   FieldError     the error under the control, in place of the hint (in a Fieldset: under the controls, its
 *                  hint kept under the legend): status-error icon, hidden "Error:" prefix, message
 *   FieldSuccess   what the system checked, under the control in place of the hint ("Matches the
 *                  national ID register"): status-success icon and the sentence in text-success
 *   FieldSuccessMark  the status-success tick a control draws at the end of its box while the success shows
 *   FieldBox       the field box (border, fill, radius, height, states) a text control sits in
 *   FieldAction    the one action a field may own (password Show / Hide, SearchField clear)
 *   FieldsetReset  ends the Fieldset around it: a follow-up field inside a group's option is its own question
 *   FieldTextProvider  the translated words of every RSSB form control ("(Optional)", "Error:", "Show",
 *                  the hidden "(Required)" of a CheckboxGroup, "Clear search", the Textarea count, the
 *                  OtpInput words, the ErrorSummary heading)
 *
 * Product screens use the RSSB controls (such as Input) and Fieldset. Field,
 * FieldBox and FieldAction are for building RSSB form controls; never wrap a raw element in them
 * to stand in for a control the system does not have: report the gap (AGENTS.md).
 *
 * Order: label, control, then one message: the hint, or the error in its place. Control 4 under the
 * label, message 4 under the control (AlignUI's 4 / 4; Untitled UI's 6 / 6). Only an optional field
 * is marked ("(Optional)" after the label); a required one carries required and aria-required and
 * shows no mark. aria-describedby names the message that shows. A Fieldset differs: its hint is the
 * instruction for the whole group, so it sits under the legend and stays when the error shows under
 * the controls (legend, hint, controls, error).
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
  /** After the label of an optional field, "(Optional)". A required field shows nothing. */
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
  /** CheckboxGroup: read after the legend of a required group, visually hidden, because its checkboxes cannot carry required ("Which benefits are you applying for? (Required)"). */
  required: string;
  /** SearchField: the accessible name of Clear (a SearchField's clearLabel overrides it). */
  clearSearch: string;
  /** ErrorSummary: the heading (an ErrorSummary's title overrides it). */
  errorSummaryTitle: string;
  /** Textarea with characterLimit: the visible count at the end of the line under the box, "880/1,000" (characters typed, then the limit), in the locale's number format. */
  characterCount: (count: number, limit: number) => string;
  /** Textarea with characterLimit: what screen readers hear while the text is within the limit, "You have 120 characters remaining". A function of the count, so the translation library picks the plural form. */
  charactersRemaining: (count: number) => string;
  /** Textarea with characterLimit: what screen readers hear once the text is over the limit, "You have 12 characters too many". */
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
  optional: "(Optional)",
  errorPrefix: "Error:",
  show: "Show",
  hide: "Hide",
  showPassword: "Show password",
  hidePassword: "Hide password",
  passwordShown: "Your password is shown",
  passwordHidden: "Your password is hidden",
  required: "(Required)",
  clearSearch: "Clear search",
  errorSummaryTitle: "There is a problem",
  characterCount: (n, limit) => `${n.toLocaleString("en")}/${limit.toLocaleString("en")}`,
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
 * this table (scripts/lib/state-table.mjs): label on fill 4.5:1, focus ring 3:1; the resting edge
 * is border-soft, the Button's light edge (one edge for every control, as AlignUI and Untitled):
 * held to the visible minimum, not 3:1, since hover and focus (border-primary plus the ring) and
 * error (border-error) carry the strong signal. The parts below use these exact classes.
 *
 * Not in the table, because the table's checks do not fit them (they are checked elsewhere):
 * - Disabled field: bg-subtle fill, border-soft-disabled edge, text-neutral-disabled value.
 *   check:contrast checks text-neutral-disabled on bg-subtle and bg-surface at 3:1 (its
 *   forced pairs); a disabled edge is exempt, as on Button.
 * - Read-only edge: border-default, decorative by design (the value, label and focus
 *   say what the field is); its note in tokens.json names it.
 * - Field icons: text-icon-default, and text-icon-strong for an icon action; their usage notes
 *   ("Shown on ...") are checked at 3:1.
 */
type PartColours = { bg: string; fg: string; border?: string; shadow?: string; bgHover?: string; fgHover?: string; fgDisabled?: string };
type FieldPart = "box" | "hover" | "focus" | "error" | "readOnly" | "placeholder" | "label" | "legend" | "optional" | "hint" | "message" | "success" | "action";

const colours: Record<FieldPart, PartColours> = {
  /* The field box at rest, empty or filled: value on the fill, the light edge and the faint lift
     every control shares with the Outline Button. */
  box: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    shadow: "shadow-control",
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
  /* The legend of a Fieldset over labelled fields ("Date of birth", "Next of kin"): one step stronger
     than the labels under it. A set of options (CheckboxGroup, RadioGroup) uses the label's colour. */
  legend: {
    bg: "bg-transparent",
    fg: "text-primary",
  },
  /* "(Optional)" after the label: the hint's quiet colour. */
  optional: {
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
  /* The success message under the box and its status-success icon, and the same tick at the end of the
     box. The box's edge does not change: green never competes with focus or error. */
  success: {
    bg: "bg-transparent",
    fg: "text-success",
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
  /** The id of the message under the control (the error, else the hint), or undefined. Put it on the control. */
  describedBy: string | undefined;
  /** Error shown, or invalid set (also from an invalid Fieldset): the control sets aria-invalid and draws border-error. */
  invalid: boolean;
  /** The success message shows (a success, no error, not invalid): the control draws FieldSuccessMark at the end of its box and announces the message (useSuccessAnnouncement). */
  success: boolean;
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
  /** The legend carries "(Optional)", so a Field inside never shows it. False under a FieldsetReset. */
  grouped: boolean;
};
const FieldsetContext = React.createContext<FieldsetState | null>(null);

/** Inside a Fieldset: whether the group is in error or disabled. Null outside a Fieldset (and under a FieldsetReset that is not disabled). */
export function useFieldset(): FieldsetState | null {
  return React.useContext(FieldsetContext);
}

/**
 * Ends the Fieldset around it: the fields inside are their own questions again. Each shows its own
 * "(Optional)" (when optional) and its own error, and none turns red with the group's error. Only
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

/** Joins ids, skipping empty ones: the messages shown, then any the caller adds. */
const joinIds = (...ids: Array<string | undefined | false>) => ids.filter(Boolean).join(" ") || undefined;
const shown = (node: React.ReactNode) => node !== undefined && node !== null && node !== false && node !== "";

/* ---- Label, hint, error ------------------------------------------------------------------------- */

/* Label and legend text: caption-medium in text-secondary in every state (people must still read
   what a disabled field was). Long translated labels wrap; nothing truncates. */
const labelClasses = cn("text-caption-medium font-sans break-words", colours.label.fg);

/* The message under the control (hint or error): caption-regular, the weight both AlignUI and
   Untitled UI give it, so the label stays the stronger line. */
const messageClasses = "m-0 text-caption-regular font-sans break-words";

/**
 * "(Optional)" after the label of an optional field: caption-regular (lighter than the label) in
 * text-muted, on the label's line (AlignUI's Label.Sub). The gap is a word space, not a margin, so
 * it wraps with the label and is read as its own word ("Email address (Optional)"). It is part of
 * the label's name: no attribute says "optional". A required field has no mark at all; its control
 * carries required and aria-required.
 */
function OptionalMark() {
  const text = useFieldText();
  return (
    <>
      {" "}
      <span data-part="optional" className={cn("text-caption-regular", colours.optional.fg)}>
        {text.optional}
      </span>
    </>
  );
}

export type FieldLabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  /** The field must be answered: no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar, SearchField, OtpInput and the controls inside a Fieldset. */
  hideNecessity?: boolean;
  /** Keeps the label for screen readers only. Not for Input: its label is always visible. */
  visuallyHidden?: boolean;
};

/** The label of one control: a <label> in caption-medium text-secondary, then "(Optional)" when the field is optional. */
export const FieldLabel = React.forwardRef<HTMLLabelElement, FieldLabelProps>(function FieldLabel(
  { required = false, hideNecessity = false, visuallyHidden = false, className, children, ...props },
  ref,
) {
  return (
    <label ref={ref} {...props} className={cn(visuallyHidden ? "sr-only" : labelClasses, className)}>
      {children}
      {hideNecessity || required ? null : <OptionalMark />}
    </label>
  );
});

/** The hint: caption-regular text-muted, under the control (under the legend in a Fieldset). Give it the id the control's aria-describedby names. */
export function FieldHint({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} data-rssb="field-hint" className={cn(messageClasses, colours.hint.fg, className)} />;
}

/**
 * The error, under the control in place of the hint: the status-error octagon (decorative) and the
 * message in caption-regular text-error, after a visually hidden "Error:" (translated). Not a live
 * region: it is read with the control (aria-describedby) when the control gets focus, and the form
 * moves focus on submit. A live message on every field would talk over the next field on each blur.
 */
export function FieldError({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  const text = useFieldText();
  return (
    <p {...props} data-rssb="field-error" className={cn(messageClasses, "flex gap-4", colours.message.fg, className)}>
      {/* 16 icon on a 20 line: space-2 down so it sits on the first line. */}
      <Icon name="status-error" size={16} className="mt-2" />
      <span className="min-w-0 break-words">
        <span className="sr-only">{text.errorPrefix} </span>
        {children}
      </span>
    </p>
  );
}

/**
 * What the system checked, under the control in place of the hint: the status-success tick
 * (decorative) and the sentence in caption-regular text-success ("Matches the national ID
 * register"). Named by the control's aria-describedby; the control announces it politely when it
 * appears (useSuccessAnnouncement), since it arrives on its own after a check, not on submit.
 */
export function FieldSuccess({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p {...props} data-rssb="field-success" className={cn(messageClasses, "flex gap-4", colours.success.fg, className)}>
      {/* 16 icon on a 20 line: space-2 down so it sits on the first line, as the error's. */}
      <Icon name="status-success" size={16} className="mt-2" />
      <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}

/* The tick at the end of the box: 16 at sm, 20 at md and lg, as every icon in a field. */
const markSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };

/** The status-success tick at the end of a field box while its success message shows. Decorative: the message under the box says it in words. */
export function FieldSuccessMark({ size = "md" }: { size?: ControlSize }) {
  return (
    <span aria-hidden="true" data-part="success-mark" className={cn("inline-flex shrink-0", colours.success.fg)}>
      <Icon name="status-success" size={markSize[size]} />
    </span>
  );
}

/**
 * What a control's polite status region should say about its success message: the message once it
 * appears (or changes), nothing while it is hidden, and nothing on the first render, so a page that
 * opens with a field already checked does not talk. Put the result in a role="status" region that
 * is always rendered.
 */
export function useSuccessAnnouncement(message: React.ReactNode, shown: boolean): React.ReactNode {
  const [said, setSaid] = React.useState<React.ReactNode>("");
  const first = React.useRef(true);
  const key = shown ? (typeof message === "string" || typeof message === "number" ? String(message) : "shown") : "";
  const latest = React.useRef(message);
  latest.current = message;
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaid(key ? latest.current : "");
  }, [key]);
  return said;
}

/**
 * The line under a control: the error when there is one, else the hint, and an optional part at the
 * end of the line (the Textarea count). Nothing when there is neither.
 */
function FieldMessage({
  hint,
  error,
  success,
  hintId,
  errorId,
  successId,
  end,
}: {
  hint: React.ReactNode;
  error: React.ReactNode;
  success?: React.ReactNode;
  hintId: string;
  errorId: string;
  successId: string;
  end?: React.ReactNode;
}) {
  const hasError = shown(error);
  const message = hasError ? (
    <FieldError id={errorId}>{error}</FieldError>
  ) : shown(success) ? (
    <FieldSuccess id={successId}>{success}</FieldSuccess>
  ) : shown(hint) ? (
    <FieldHint id={hintId}>{hint}</FieldHint>
  ) : null;
  if (!shown(end)) return message;
  return (
    <div data-part="message" className="flex min-w-0 items-start gap-16">
      <div className="min-w-0 flex-1">{message}</div>
      <div className="shrink-0">{end}</div>
    </div>
  );
}

/* ---- Field ------------------------------------------------------------------------------------ */

export type FieldProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The question, a noun phrase in sentence case ("Member ID"). Always visible, above the control. Include the unit when the control shows one ("Contribution amount in RWF"). */
  label: React.ReactNode;
  /** One short sentence under the control: the format or where to find the answer ("8 digits, on your RSSB membership card"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error message: what went wrong and how to fix it ("Enter your member ID as it appears on your card: 8 digits"). Shown under the control in place of the hint, with the status-error icon; sets invalid. */
  error?: React.ReactNode;
  /** What the system checked, in plain words ("Matches the national ID register"): under the control in place of the hint, with the status-success icon in text-success. The edge does not change. An error (or invalid) wins over it. Only for a real check of something the person could have got wrong. */
  success?: React.ReactNode;
  /** Marks the control required (required and aria-required); the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. Controls inside a Fieldset and read-only controls hide it on their own. */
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
  /** For RSSB controls: a part at the end of the line under the control, beside the hint or error (the Textarea count). */
  messageEnd?: React.ReactNode;
  /** An InfoTip after the label, for a second, optional layer (how a figure is worked out, what a term means). The hint under the control stays the first choice for anything the person needs in order to answer; never put a required instruction only here. */
  info?: React.ReactNode;
  /** The control, which reads its id and aria attributes with useFieldControl(). */
  children: React.ReactNode;
};

/**
 * Label, control, then the hint or the error, with the ids wired: the label points at the control,
 * and useFieldControl() gives the control its id, aria-describedby (the message that shows) and
 * state. Layout only in className (margin, grid placement, width).
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
  { label, hint, error, success, required = false, hideNecessity = false, hideLabel = false, invalid, disabled = false, readOnly = false, controlId, messageEnd, info, className, children, ...props },
  ref,
) {
  const fieldset = useFieldset();
  const auto = React.useId();
  const id = controlId ?? `${auto}-control`;
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const successId = `${id}-success`;
  const hasError = shown(error);
  const isInvalid = hasError || (invalid ?? fieldset?.invalid ?? false);
  // An error (or the invalid look) wins over a success; the success takes the hint's place.
  const hasSuccess = !isInvalid && !disabled && !fieldset?.disabled && shown(success);
  const hasHint = !hasError && !hasSuccess && shown(hint);
  const state: FieldControlState = {
    id,
    labelId,
    describedBy: joinIds(hasError && errorId, hasSuccess && successId, hasHint && hintId),
    invalid: isInvalid,
    success: hasSuccess,
    required,
    disabled: disabled || Boolean(fieldset?.disabled),
    readOnly,
  };
  // Inside a Fieldset the legend carries "(Optional)" (not under a FieldsetReset). A read-only value is not
  // an answer the person gives, so "(Optional)" would mislead: no mark there either.
  const necessityHidden = hideNecessity || Boolean(fieldset?.grouped) || readOnly;

  return (
    <FieldControlContext.Provider value={state}>
      <div ref={ref} {...props} data-rssb="field" className={cn("flex min-w-0 flex-col gap-4", className)}>
        {info && !hideLabel ? (
          /* The info mark sits after the label, outside the <label> (a button is never inside one). */
          <div data-part="label-row" className="flex min-w-0 flex-wrap items-center gap-x-4">
            <FieldLabel id={labelId} htmlFor={id} required={required} hideNecessity={necessityHidden}>
              {label}
            </FieldLabel>
            {info}
          </div>
        ) : (
          <FieldLabel id={labelId} htmlFor={id} required={required} hideNecessity={necessityHidden} visuallyHidden={hideLabel}>
            {label}
          </FieldLabel>
        )}
        {children}
        <FieldMessage hint={hint} error={error} success={hasSuccess ? success : undefined} hintId={hintId} errorId={errorId} successId={successId} end={messageEnd} />
      </div>
    </FieldControlContext.Provider>
  );
});

/* ---- Fieldset --------------------------------------------------------------------------------- */

/** "group" (default): the legend heads several labelled fields (Date of birth, Next of kin). "label": the legend is the only label of a set of options (CheckboxGroup, RadioGroup). */
export type FieldsetLegendStyle = "group" | "label";

export type FieldsetProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children"> & {
  /** The question for the whole group ("Date of birth", "How do you want to receive your pension?"). Pass a heading element to make it the page heading. */
  legend: React.ReactNode;
  /** One short sentence under the legend, the instruction for the whole group ("For example, 27 3 1985", "Select all that apply"). It stays while the group shows an error. */
  hint?: React.ReactNode;
  /** The group's error, under the controls (the hint stays under the legend). Controls inside draw border-error unless they set invalid={false}. */
  error?: React.ReactNode;
  /** The group must be answered: no mark. Without it the legend ends with "(Optional)". The controls inside never show it. */
  required?: boolean;
  /** Hides "(Optional)" on the legend. */
  hideNecessity?: boolean;
  /** Disables every control inside (native fieldset disabled), and draws them disabled. */
  disabled?: boolean;
  /** "group" (default): the legend sits over fields that have labels of their own, so it is one step stronger than them (caption-bold text-primary), the hint 4 under it and the fields 16 under the hint (or the legend). "label": the legend is the only label of a set of options, drawn as a field label (caption-medium text-secondary), the hint right under it and the options 8 under the hint (or the legend). CheckboxGroup and RadioGroup set "label"; product code leaves it out. */
  legendStyle?: FieldsetLegendStyle;
  children: React.ReactNode;
};

/* Legend per style, the space between the legend and the hint, and between the hint (or the legend,
   without one) and the controls. "group" follows the section heading over a group of labelled options
   in Untitled UI (14/20 semibold, text-primary, its description 4 under it, content 16 under that):
   RSSB caption-bold (DM Sans has no 600) in text-primary over caption-medium text-secondary labels,
   so the question reads above its parts without a larger size. "label" is the FieldLabel, and its
   hint sits right under it as a description under a label does (Untitled checkbox and toggle: 14/20
   label, 14/20 hint, 0 apart). */
const legendStyles: Record<FieldsetLegendStyle, { legend: string; hint: string; content: string }> = {
  group: { legend: cn("text-caption-bold font-sans break-words", colours.legend.fg), hint: "mt-4", content: "pt-16" },
  label: { legend: labelClasses, hint: "mt-0", content: "pt-8" },
};

/**
 * A group of controls under one question: a native fieldset and legend, the hint under the legend
 * (4 for a group of labelled fields, 0 for a set of options), the controls under the hint (16 for
 * labelled fields, 8 for options, whose rows add their own 8), then the error 8 under the controls.
 * People read the group's instruction before they answer, so the hint stays when the error shows;
 * aria-describedby on the fieldset names the hint, then the error.
 */
export const Fieldset = React.forwardRef<HTMLFieldSetElement, FieldsetProps>(function Fieldset(
  { legend, hint, error, required = false, hideNecessity = false, disabled = false, legendStyle = "group", className, children, id, "aria-describedby": describedBy, ...props },
  ref,
) {
  const auto = React.useId();
  const base = id ?? `${auto}-fieldset`;
  const hintId = `${base}-hint`;
  const errorId = `${base}-error`;
  const hasError = shown(error);
  const hasHint = shown(hint);
  const value = React.useMemo(() => ({ invalid: hasError, disabled, grouped: true }), [hasError, disabled]);
  const style = legendStyles[legendStyle];
  return (
    <FieldsetContext.Provider value={value}>
      <fieldset
        ref={ref}
        id={id}
        {...props}
        disabled={disabled}
        aria-describedby={joinIds(hasHint && hintId, hasError && errorId, describedBy)}
        data-rssb="fieldset"
        data-legend-style={legendStyle}
        className={cn("m-0 min-w-0 border-0 p-0", className)}
      >
        <legend data-part="legend" className={cn("p-0", style.legend)}>
          {legend}
          {hideNecessity || required ? null : <OptionalMark />}
        </legend>
        {hasHint ? (
          <FieldHint id={hintId} data-part="hint" className={style.hint}>
            {hint}
          </FieldHint>
        ) : null}
        <div className={cn("flex min-w-0 flex-col gap-8", style.content)}>
          <div className="min-w-0">{children}</div>
          {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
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
  if (disabled) return cn(boxBase, boxSizes[size], "cursor-not-allowed bg-subtle border-soft-disabled text-neutral-disabled");
  if (readOnly) return cn(boxBase, boxSizes[size], colours.readOnly.bg, colours.readOnly.fg, "border-default");
  if (invalid) return cn(boxBase, boxSizes[size], "cursor-text", colours.box.shadow, colours.error.bg, colours.error.fg, colours.error.border);
  return cn(boxBase, boxSizes[size], "cursor-text", colours.box.shadow, colours.box.bg, colours.box.fg, colours.box.border, colours.hover.border);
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
 * The field box: bg-surface, 1px border-soft, shadow-control, radius-md, control height by size. Hover
 * border-primary; focus border-primary plus the focus-ring outline 2px away; error border-error
 * (also on hover and focus); disabled bg-subtle + border-soft-disabled, no shadow; read-only no
 * fill + border-default, no shadow. A press on the box outside the control focuses the control.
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
  /** An icon action's colour at rest: "strong" (default, icon-strong) or "quiet" (icon-default at rest, icon-strong on hover and keyboard focus), for an action beside a read-only value it must not outweigh (Input copyable). */
  iconTone?: "strong" | "quiet";
};

/**
 * The one action a field owns: a real button at the end of the box, as tall as the box
 * inside its border. A text action ("Show") is text-link; an icon action is icon-strong (iconTone
 * "quiet": icon-default at rest, icon-strong on hover and focus). Hover
 * fills a radius-sm square inset space-4 with bg-muted; keyboard focus rings that square.
 */
export const FieldAction = React.forwardRef<HTMLButtonElement, FieldActionProps>(function FieldAction(
  { size = "md", icon, iconTone = "strong", className, children, ...props },
  ref,
) {
  const iconColour = iconTone === "quiet" ? "text-icon-default hover:text-icon-strong focus-visible:text-icon-strong disabled:text-neutral-disabled" : "text-icon-strong disabled:text-neutral-disabled";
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
        icon ? iconColour : cn(actionText[size], colours.action.fg, colours.action.fgHover, colours.action.fgDisabled),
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
