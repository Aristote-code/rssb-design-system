"use client";

/**
 * RSSB Input: a labelled single-line text field (member ID, national ID, phone number, amount,
 * email, password).
 *
 * Built on the RSSB Field parts (field.tsx): the label above the box ("(Optional)" after it on an
 * optional field), the hint, the success or the error under it, the field box and its states, and for type="password" the field's own
 * Show / Hide action. A read-only value people must copy exactly (a payment reference, a USSD code)
 * takes `copyable`: a Copy action at the end of the box. A native <input>: every native attribute passes through (name, value, defaultValue, onChange, autoComplete, inputMode,
 * maxLength, pattern ...), and the ref is the <input>.
 *
 * Needs: field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Field, FieldAction, FieldBox, FieldSuccessMark, fieldControlClasses, useFieldControl, useFieldText, useSuccessAnnouncement } from "./field";
import { Icon, type IconName } from "./icon";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * The input types an RSSB Input takes. Never "number" (it drops leading zeros, adds a spinner and
 * changes the value on scroll): IDs and amounts are type="text" with inputMode="numeric".
 * Search is SearchField; checkbox, radio, date and file have their own components.
 */
export type InputType = "text" | "email" | "tel" | "password" | "url";

/**
 * Colour classes of the Input's own parts (the box, label, hint, error and action colours are in
 * field.tsx). npm run check:contrast reads this table: label on fill 4.5:1.
 */
const colours = {
  /* leadingText / trailingText ("RWF"): a quiet affix on the box fill. Disabled: text-neutral-disabled. */
  affix: {
    bg: "bg-surface",
    fg: "text-muted",
  },
};

/* Icon box per size: 16 at sm, 20 at md and lg (as Button). */
const iconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };

/** The Input's own words (the field words, "(Optional)", "Show" ..., come from FieldTextProvider). English by default; pass the translations. */
export type InputText = {
  /** The accessible name of the Copy action; {label} is replaced by the field's label: "Copy {label}". */
  copy: string;
  /** Announced (polite) after the value went to the clipboard; the action shows a tick for 2 seconds. */
  copied: string;
  /** Announced (polite) and shown as the hint when the browser refused the clipboard. */
  copyFailed: string;
};

export const defaultInputText: InputText = {
  copy: "Copy {label}",
  copied: "Copied",
  copyFailed: "Could not copy",
};

/* How long the Copy action shows its tick. */
const COPIED_MS = 2000;

export type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "required" | "disabled" | "readOnly" | "children"> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Member ID"). Include the unit of a leadingText / trailingText ("Contribution amount in RWF"): screen readers do not read the affix. */
  label: React.ReactNode;
  /** One short sentence under the box: the format, or where to find the answer ("8 digits, on your RSSB membership card"). Prefer it to a placeholder. The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** An InfoTip after the label: a second, optional layer (how a figure is worked out). The hint stays the first choice. */
  info?: React.ReactNode;
  /** The error message, under the box in place of the hint: what went wrong and how to fix it ("Enter your member ID as it appears on your card: 8 digits"). Sets aria-invalid and border-error. Never "Invalid" or "This field is required". */
  error?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. lg for mobile forms; sm only in pointer-first desktop tables and toolbars. */
  size?: ControlSize;
  /** text (default), email, tel, password (adds Show / Hide) or url. IDs and amounts stay text with inputMode="numeric"; never number. */
  type?: InputType;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar, where every field is optional. Inside a Fieldset it is hidden for you. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own, for an input inside a Fieldset whose error names it. Defaults to the Fieldset's error state. */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded value, not focusable, not submitted. Say why nearby. */
  disabled?: boolean;
  /** Shown but not editable: no fill, border-default, value text-primary, focusable and submitted. For review screens use a summary list instead. */
  readOnly?: boolean;
  /** RSSB icon name before the value (personalcard, call, money). Decorative: hidden from screen readers. */
  leadingIcon?: IconName;
  /** Fixed text before the value, such as a currency. Hidden from screen readers: say it in the label. Never a fixed country code on a phone number. */
  leadingText?: string;
  /** Fixed text after the value, such as "RWF" or "%". Hidden from screen readers: say it in the label. Not with trailingIcon: one thing at the end. */
  trailingText?: string;
  /** RSSB icon name at the end of the box (16 at sm, 20 at md and lg), icon-default. Decorative: hidden from screen readers. Not with trailingText; a success tick takes its place. */
  trailingIcon?: IconName;
  /** What the system checked, in plain words ("Matches the national ID register"): a status-success tick at the end of the box and the sentence under it in text-success, in place of the hint, announced politely when it appears. The edge does not change. error wins over it. Never "Valid" or "OK", and never on every filled field. */
  success?: React.ReactNode;
  /** With readOnly only: a Copy action at the end of the box, named "Copy {label}". The value goes to the clipboard; the action shows a tick for 2 seconds and "Copied" is announced. If the browser refuses, "Could not copy" is announced and shown as the hint. */
  copyable?: boolean;
  /** The Input's own words (the Copy action), from the translation files; English by default. */
  text?: Partial<InputText>;
};

type ControlProps = Omit<InputProps, "label" | "hint" | "error" | "success" | "required" | "hideNecessity" | "invalid" | "disabled" | "readOnly" | "className" | "style" | "text"> & {
  size: ControlSize;
  type: InputType;
  /** The success message, for the polite announcement when it appears. */
  successMessage: React.ReactNode;
  /** The Input's words, merged with the defaults. */
  words: InputText;
  /** The label as text, for the Copy action's name. */
  labelText: string;
  /** The clipboard refused the value (true) or took it (false). */
  onCopyResult: (ok: boolean) => void;
};

/** The box and the native input, inside a Field: reads its id, aria-describedby and state from the Field. */
const InputControl = React.forwardRef<HTMLInputElement, ControlProps>(function InputControl(props, ref) {
  const { size, type, leadingIcon, leadingText, trailingText, trailingIcon, copyable, successMessage, words, labelText, onCopyResult, "aria-describedby": describedBy, spellCheck, autoCapitalize, autoCorrect, ...rest } = props;
  const field = useFieldControl();
  const text = useFieldText();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState<React.ReactNode>("");
  const selection = React.useRef<[number | null, number | null] | null>(null);
  const copiedTimer = React.useRef<number | undefined>(undefined);
  if (!field) throw new Error("Input: InputControl must be inside a Field.");

  // The success message is announced once when it appears, in the field's one polite region.
  const successSaid = useSuccessAnnouncement(successMessage, field.success);
  React.useEffect(() => {
    if (successSaid) setAnnouncement(successSaid);
  }, [successSaid]);
  React.useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const isPassword = type === "password";
  // Passwords and emails: no spell check, no capitals, no autocorrect (as GOV.UK does), unless set.
  const quiet = isPassword || type === "email";
  const muted = field.disabled ? "text-neutral-disabled" : colours.affix.fg;

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // Changing the type resets the caret in some browsers: put it back where it was.
  React.useLayoutEffect(() => {
    const el = inputRef.current;
    const sel = selection.current;
    selection.current = null;
    if (!el || !sel || document.activeElement !== el) return;
    const restore = () => {
      try {
        if (document.activeElement === el) el.setSelectionRange(sel[0], sel[1]);
      } catch {
        /* the type does not support selection */
      }
    };
    restore();
    // Some engines move the caret again once the new type is laid out: restore once more then.
    const frame = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(frame);
  }, [revealed]);

  /* Says a message in the polite region, even when it is the same words as last time. */
  const say = (message: string) => {
    setAnnouncement("");
    window.requestAnimationFrame(() => setAnnouncement(message));
  };

  const copy = async () => {
    const value = inputRef.current?.value ?? "";
    try {
      if (!navigator.clipboard?.writeText) throw new Error("No clipboard");
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopyResult(true);
      say(words.copied);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      setCopied(false);
      onCopyResult(false);
      say(words.copyFailed);
    }
  };

  const toggle = () => {
    const el = inputRef.current;
    if (el && document.activeElement === el) selection.current = [el.selectionStart, el.selectionEnd];
    setRevealed((r) => !r);
    setAnnouncement(revealed ? text.passwordHidden : text.passwordShown);
  };

  const start =
    leadingIcon || leadingText ? (
      <>
        {leadingIcon ? (
          <span aria-hidden="true" className={cn("inline-flex shrink-0", field.disabled ? "text-neutral-disabled" : "text-icon-default")}>
            <Icon name={leadingIcon} size={iconSize[size]} />
          </span>
        ) : null}
        {leadingText ? (
          <span aria-hidden="true" className={cn("shrink-0 whitespace-nowrap", muted)}>
            {leadingText}
          </span>
        ) : null}
      </>
    ) : null;
  // One thing at the end: the trailing text, else the trailing icon; a success tick takes the icon's place.
  const end =
    trailingText || trailingIcon || field.success ? (
      <>
        {trailingText ? (
          <span aria-hidden="true" className={cn("shrink-0 whitespace-nowrap", muted)}>
            {trailingText}
          </span>
        ) : trailingIcon && !field.success ? (
          <span aria-hidden="true" data-part="trailing-icon" className={cn("inline-flex shrink-0", field.disabled ? "text-neutral-disabled" : "text-icon-default")}>
            <Icon name={trailingIcon} size={iconSize[size]} />
          </span>
        ) : null}
        {field.success ? <FieldSuccessMark size={size} /> : null}
      </>
    ) : null;
  const canCopy = Boolean(copyable && field.readOnly && !field.disabled);
  const action = canCopy ? (
    <FieldAction
      size={size}
      icon={copied ? "tick-circle" : "copy"}
      // Quiet at rest (icon-default) so it does not outweigh the read-only value; icon-strong on hover and focus.
      iconTone="quiet"
      aria-label={words.copy.replace("{label}", labelText).trim()}
      aria-controls={field.id}
      data-copied={copied ? "" : undefined}
      onClick={copy}
    />
  ) : isPassword ? (
    <FieldAction
      size={size}
      aria-label={revealed ? text.hidePassword : text.showPassword}
      aria-controls={field.id}
      disabled={field.disabled}
      // A pointer press keeps focus (and the caret) in the input; Enter or Space on the
      // focused button keeps focus on the button.
      onMouseDown={(event) => event.preventDefault()}
      onClick={toggle}
    >
      {revealed ? text.hide : text.show}
    </FieldAction>
  ) : undefined;

  return (
    <>
      <FieldBox size={size} invalid={field.invalid} disabled={field.disabled} readOnly={field.readOnly} start={start} end={end} action={action}>
        <input
          ref={setRefs}
          {...rest}
          id={field.id}
          type={isPassword && revealed ? "text" : type}
          required={field.required || undefined}
          aria-required={field.required || undefined}
          aria-invalid={field.invalid || undefined}
          aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
          disabled={field.disabled || undefined}
          readOnly={field.readOnly || undefined}
          spellCheck={spellCheck ?? (quiet ? false : undefined)}
          autoCapitalize={autoCapitalize ?? (quiet ? "off" : undefined)}
          autoCorrect={autoCorrect ?? (quiet ? "off" : undefined)}
          data-rssb="input"
          className={fieldControlClasses()}
        />
      </FieldBox>
      {/* The field's one polite region: Show / Hide, Copied, and the success message when it appears. */}
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  );
});

/**
 * A labelled single-line text field: the label above the box, the hint (or the error in its place)
 * under it; an optional field's label ends with "(Optional)". className is layout only (margin,
 * grid placement, width).
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    info,
    hint,
    error,
    size = "md",
    type = "text",
    required = false,
    hideNecessity = false,
    invalid,
    disabled = false,
    readOnly = false,
    leadingIcon,
    leadingText,
    trailingText,
    trailingIcon,
    success,
    copyable = false,
    text: textProp,
    id,
    className,
    style,
    ...props
  },
  ref,
) {
  const words = React.useMemo(() => ({ ...defaultInputText, ...textProp }), [textProp]);
  const [copyFailed, setCopyFailed] = React.useState(false);
  const onCopyResult = React.useCallback((ok: boolean) => setCopyFailed(!ok), []);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if ((type as string) === "number") console.warn('Input: type="number" drops leading zeros and changes on scroll. Use type="text" with inputMode="numeric".');
    if (type === "tel" && leadingText?.trim().startsWith("+")) console.warn("Input: do not fix a country code on a phone number. Accept any format and say in the hint how to enter a number outside Rwanda.");
    const unit = [leadingText, trailingText].find((t) => t && typeof label === "string" && !label.includes(t.trim()));
    if (unit) console.warn(`Input: say the unit "${unit}" in the label too ("Contribution amount in RWF"); screen readers do not read leadingText or trailingText.`);
    if (trailingIcon && trailingText) console.warn("Input: trailingIcon and trailingText both sit at the end of the box; use one. The text is shown.");
    if (copyable && !readOnly) console.warn("Input: copyable is for a read-only value people copy exactly (a payment reference, a USSD code). Add readOnly; the Copy action is not shown on an editable field.");
  }, [type, leadingText, trailingText, trailingIcon, copyable, readOnly, label]);

  return (
    <Field
      label={label}
      info={info}
      hint={copyFailed && copyable ? words.copyFailed : hint}
      error={error}
      success={success}
      required={required}
      hideNecessity={hideNecessity}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      controlId={id}
      className={className}
      style={style}
    >
      <InputControl
        ref={ref}
        size={size}
        type={type}
        leadingIcon={leadingIcon}
        leadingText={leadingText}
        trailingText={trailingText}
        trailingIcon={trailingIcon}
        copyable={copyable}
        successMessage={success}
        words={words}
        labelText={typeof label === "string" ? label : ""}
        onCopyResult={onCopyResult}
        {...props}
      />
    </Field>
  );
});
