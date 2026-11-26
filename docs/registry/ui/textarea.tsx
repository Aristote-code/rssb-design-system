"use client";

/**
 * RSSB Textarea: a labelled multi-line text field for free text: what happened at work, the reason
 * for an appeal, a message to RSSB, a note on a record, address details.
 *
 * Built on the RSSB Field parts (field.tsx): the label above the box ("(Optional)" after it on an
 * optional field), the hint or the error under it, the field box and its states. A native <textarea>: every native attribute
 * passes through (name, value, defaultValue, onChange, autoComplete, spellCheck, lang ...), and the
 * ref is the <textarea>. Enter adds a line; it never submits the form.
 *
 * Height comes from rows (4 by default: 112 tall), not a size: the type is the md field type
 * (content-regular 16/24), and one row is 40 tall, the md control height. Without maxRows people
 * resize the box vertically; with maxRows it grows with the text up to that many lines, then scrolls.
 *
 * characterLimit is a soft limit: people can type and paste past it and keep every character. The
 * count sits at the end of the line under the box, the hint at its start (Untitled UI's layout):
 * "880/1,000" on screen (characterCount), and in words for screen readers ("You have 120 characters
 * remaining" / "You have 12 characters too many", charactersRemaining and charactersTooMany of
 * FieldTextProvider). Over the limit it turns text-error and the box border-error. A polite status
 * repeats the words once typing pauses (1 second), not on every key. The form refuses an over-limit answer
 * on submit with its own error ("Reason for your appeal must be 1,000 characters or less").
 *
 * Needs: field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Where no preset class
 * exists (padding minus the border, a height in lines), a calc() on tokens.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Field, FieldBox, fieldControlClasses, useFieldControl, useFieldText } from "./field";

/* ---- Colours ---------------------------------------------------------------------------------- */

/**
 * Colour classes of the Textarea's own part, the count (the box, label, hint and error colours are
 * in field.tsx). npm run check:contrast reads this table: text on the page and surface 4.5:1.
 */
const colours = {
  /* The count while the text is within the limit: quiet, like the hint. */
  count: {
    bg: "bg-transparent",
    fg: "text-muted",
  },
  /* The count once the text is over the limit, with border-error on the box. */
  countOver: {
    bg: "bg-transparent",
    fg: "text-error",
  },
};

/* ---- Geometry --------------------------------------------------------------------------------- */

/* No preset class: the field padding minus the 1px border, so the first line sits where an md
   Input's value sits (8 + 24 + 8 = 40 for one row) and the text starts 12 from the outer edge. The
   textarea spans the whole box inside its border (the box's own start and end padding is taken
   back with a negative margin), so its scroll bar and resize handle sit at the box's edge. */
const pad = "py-[calc(var(--rssb-space-8)_-_var(--rssb-border-width))] px-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]";
const fill = "-mx-[calc(var(--rssb-space-12)_-_var(--rssb-border-width))]";

/** The height of n lines of the md field type with the field padding, as CSS (rows 4 -> 110 inside the border). */
const linesHeight = (n: number) =>
  `calc(${n} * var(--rssb-type-content-regular-line-height) + 2 * (var(--rssb-space-8) - var(--rssb-border-width)))`;

/* ---- Props ------------------------------------------------------------------------------------ */

export type TextareaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "required" | "disabled" | "readOnly" | "rows" | "cols" | "maxLength" | "children"
> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Reason for your appeal"). */
  label: React.ReactNode;
  /** One short sentence under the box, at the start of the line: what to write and what to leave out ("Say what you were doing and what happened"). Say the limit here when countThreshold hides the count. The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error message, under the box in place of the hint: what went wrong and how to fix it ("Reason for your appeal must be 1,000 characters or less"). Sets aria-invalid and border-error. The text stays in the box. */
  error?: React.ReactNode;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)". Inside a Fieldset it is hidden for you; elsewhere leave it off. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own, for a textarea inside a Fieldset whose error names it. Defaults to the Fieldset's error state. */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded text, not focusable, not submitted. Say why nearby. */
  disabled?: boolean;
  /** Shown but not editable: no fill, border-default, text-primary, focusable and submitted. */
  readOnly?: boolean;
  /** Visible lines before any typing: the starting (and smallest) height. 4 is 112 tall; 1 is 40, the md control height. Match it to the answer you expect. */
  rows?: number;
  /** Grow with the text up to this many lines, then scroll inside the box. Without it people drag the box taller (vertical resize). Prefer it on phones, where there is no resize handle. */
  maxRows?: number;
  /** A soft limit in characters: shows the count ("880/1,000") at the end of the line under the box, turns it text-error with border-error when the text is longer, and never cuts what people type or paste. Refuse an over-limit answer on submit with your own error. */
  characterLimit?: number;
  /** Shows the count only once the text reaches this share of characterLimit (0 to 1, e.g. 0.75). Its space is kept so nothing moves; say the limit in the hint ("Up to 500 characters"). */
  countThreshold?: number;
};

type ControlProps = Omit<
  TextareaProps,
  "label" | "hint" | "error" | "required" | "hideNecessity" | "invalid" | "disabled" | "readOnly" | "className" | "style" | "characterLimit" | "countThreshold"
> & {
  rows: number;
  /** The text is over the characterLimit: border-error and aria-invalid. */
  over: boolean;
  /** The count's id, while the count shows: read with the field. */
  countId: string | undefined;
  /** Tells the Textarea the length of the text in the box (typing, a restored value, a form reset). */
  onLength: (length: number, typed: boolean) => void;
};

/** The box and the native textarea, inside a Field: reads its id, aria-describedby and state from the Field. */
const TextareaControl = React.forwardRef<HTMLTextAreaElement, ControlProps>(function TextareaControl(props, ref) {
  const { rows, maxRows, over, countId, onLength, value, defaultValue, onChange, "aria-describedby": describedBy, ...rest } = props;
  const field = useFieldControl();
  const inner = React.useRef<HTMLTextAreaElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLTextAreaElement | null) => {
      inner.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const controlled = value !== undefined;
  const grow = maxRows !== undefined;
  const lines = grow ? Math.max(maxRows, rows) : rows;

  /* Auto-grow: as tall as the text, between rows and maxRows lines (min-height and max-height clamp
     it), then it scrolls. The box keeps its height while the textarea is measured, so the page under
     the caret does not jump. */
  const fit = React.useCallback(() => {
    const el = inner.current;
    if (!el || !grow) return;
    const box = el.parentElement;
    const top = el.scrollTop;
    if (box) box.style.minHeight = `${box.offsetHeight}px`;
    // A definite 0 height (not auto, which the box would stretch): min-height holds it at rows
    // lines, and scrollHeight is then the height of the text.
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
    if (box) box.style.minHeight = "";
    // Measuring scrolled the text to the top: put it back, so the caret line stays in view; typing
    // at the end keeps the end, padding and all, in view.
    el.scrollTop = el.selectionEnd === el.value.length && document.activeElement === el ? el.scrollHeight : top;
  }, [grow]);

  React.useLayoutEffect(() => {
    fit();
  }, [fit, value, rows, maxRows]);

  React.useEffect(() => {
    const el = inner.current;
    if (!el) return;
    // A value the browser restored (back button, autofill) or a form reset: read the box again.
    if (!controlled) onLength(el.value.length, false);
    const onReset = () =>
      requestAnimationFrame(() => {
        if (!controlled) onLength(el.value.length, false);
        fit();
      });
    el.form?.addEventListener("reset", onReset);
    // The text rewraps when the box gets wider or narrower: fit it again (width changes only).
    let width = el.clientWidth;
    const observer = grow && typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        fit();
      }
    }) : null;
    observer?.observe(el);
    return () => {
      el.form?.removeEventListener("reset", onReset);
      observer?.disconnect();
    };
  }, [controlled, fit, grow, onLength]);

  if (!field) return null;
  const invalid = field.invalid || over;

  return (
    /* The box draws its height from the textarea (rows, a dragged height or the grown height), not from a control size. */
    <FieldBox size="md" invalid={invalid} disabled={field.disabled} readOnly={field.readOnly} style={{ height: "auto" }}>
      <textarea
        ref={setRefs}
        {...rest}
        id={field.id}
        rows={rows}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          onLength(event.target.value.length, true);
          onChange?.(event);
          if (!controlled) fit();
        }}
        required={field.required || undefined}
        aria-required={field.required || undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={[field.describedBy, countId, describedBy].filter(Boolean).join(" ") || undefined}
        disabled={field.disabled || undefined}
        readOnly={field.readOnly || undefined}
        data-rssb="textarea"
        className={cn(
          fieldControlClasses(),
          fill,
          pad,
          // Rounded like the box, so a scroll bar follows its corners.
          "rounded-md",
          // Vertical resize, also to read a long read-only text; none while it grows on its own or is disabled.
          grow || field.disabled ? "resize-none" : "resize-y",
        )}
        style={{ minHeight: linesHeight(rows), ...(grow ? { maxHeight: linesHeight(lines) } : null) }}
      />
    </FieldBox>
  );
});

/**
 * A labelled multi-line text field: the label above the box, then one line under it with the hint
 * (or the error in its place) at the start and, with a characterLimit, the count at the end; an
 * optional field's label ends with "(Optional)". className is layout only (margin, grid placement,
 * width).
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    hint,
    error,
    required = false,
    hideNecessity = false,
    invalid,
    disabled = false,
    readOnly = false,
    rows = 4,
    maxRows,
    characterLimit,
    countThreshold,
    id,
    className,
    style,
    ...props
  },
  ref,
) {
  const text = useFieldText();
  const auto = React.useId();
  const controlId = id ?? `${auto}-control`;
  const countId = `${controlId}-count`;

  const maxLength = (props as { maxLength?: number }).maxLength;
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (maxLength !== undefined)
      console.warn("Textarea: maxLength cuts what people type or paste without telling them. Use characterLimit, a soft limit with a count, and refuse an over-limit answer on submit.");
    if (maxRows !== undefined && maxRows < rows) console.warn("Textarea: maxRows is smaller than rows. The box grows from rows lines up to maxRows lines; set maxRows to rows or more.");
    if (countThreshold !== undefined && characterLimit === undefined) console.warn("Textarea: countThreshold needs a characterLimit.");
    if (countThreshold !== undefined && (countThreshold < 0 || countThreshold > 1)) console.warn("Textarea: countThreshold is a share of characterLimit, from 0 to 1 (0.75 shows the count from 75%).");
    if (countThreshold !== undefined && characterLimit !== undefined && !hint) console.warn('Textarea: with countThreshold the count is hidden at first. Say the limit in the hint ("Up to 500 characters").');
  }, [maxLength, maxRows, rows, countThreshold, characterLimit, hint]);

  // The length the count reads: the controlled value, or what is in the box (uncontrolled).
  const controlled = props.value !== undefined;
  const [typedLength, setTypedLength] = React.useState(() => String(props.defaultValue ?? "").length);
  const length = controlled ? String(props.value ?? "").length : typedLength;
  const typed = React.useRef(false);
  const onLength = React.useCallback((n: number, byTyping: boolean) => {
    if (byTyping) typed.current = true;
    setTypedLength(n);
  }, []);

  /* The count: at the end of the line under the box (all the time, or from countThreshold on), and
     repeated in words by a polite status once typing pauses for a second. */
  const limited = characterLimit !== undefined && characterLimit > 0;
  const over = limited && length > characterLimit;
  const countShown = limited && (countThreshold === undefined || length >= characterLimit * countThreshold);
  const words = limited ? (over ? text.charactersTooMany(length - characterLimit) : text.charactersRemaining(characterLimit - length)) : "";
  const [announcement, setAnnouncement] = React.useState("");
  React.useEffect(() => {
    if (!limited || !typed.current) return;
    if (!countShown) {
      setAnnouncement("");
      return;
    }
    const timer = window.setTimeout(() => setAnnouncement(words), 1000);
    return () => window.clearTimeout(timer);
  }, [limited, countShown, words]);

  const count = limited ? (
    <>
      {/* The count, read with the field (aria-describedby) when it gets focus: the short form on
          screen, the words for screen readers. Below the threshold it keeps its space but is hidden
          from everyone. */}
      <p
        id={countId}
        data-rssb="textarea-count"
        data-over={over ? "" : undefined}
        aria-hidden={countShown ? undefined : true}
        className={cn(
          "m-0 whitespace-nowrap text-caption-regular font-sans tabular-nums",
          over ? colours.countOver.fg : colours.count.fg,
          countShown ? null : "invisible",
        )}
      >
        <span aria-hidden="true">{text.characterCount(length, characterLimit)}</span>
        <span className="sr-only">{words}</span>
      </p>
      <span role="status" data-rssb="textarea-status" className="sr-only">
        {announcement}
      </span>
    </>
  ) : undefined;

  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      hideNecessity={hideNecessity}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      controlId={controlId}
      messageEnd={count}
      className={className}
      style={style}
    >
      <TextareaControl ref={ref} rows={rows} maxRows={maxRows} over={over} countId={countShown ? countId : undefined} onLength={onLength} {...props} />
    </Field>
  );
});
