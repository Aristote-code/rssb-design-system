"use client";

/**
 * RSSB AmountInput: a labelled money field (a contribution, a claim amount, a salary, a payment).
 * People type digits; the box groups the thousands as they type (25,000), the figures sit at the
 * end of the box in tabular numbers so amounts line up, and the currency (RWF) sits at its start.
 *
 * Built on the RSSB Field parts (field.tsx): the label above the box, the hint or the error under
 * it, and the field box with its states, as Input. A separate component, not an Input type, because
 * its value is a number (onValueChange(25000)), not the text in the box: the box shows "25,000", the
 * form gets "25000" from a hidden input named `name`.
 *
 * Typed entry: digits only (and one decimal separator with decimals={2}). Pasted text keeps its
 * digits ("RWF 25 000" gives 25,000). The caret stays after the same digit while the separators move.
 * On blur a filled box is checked against min and max, and the message shows under the box; once in
 * error it is checked on every change and clears as soon as the amount is right. The same message is
 * the input's custom validity. An error passed by the product shows in its place.
 *
 * Needs: field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Field, FieldBox, FieldSuccessMark, fieldControlClasses, useFieldControl, useSuccessAnnouncement } from "./field";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/** 0 (default): whole amounts, as RWF is paid. 2: two decimal places, for a foreign currency or a rate. */
export type AmountDecimals = 0 | 2;

/**
 * Colour classes of the AmountInput's own part (the box, label, hint and error colours are in
 * field.tsx). npm run check:contrast reads this table.
 */
const colours = {
  /* The currency ("RWF") at the start of the box: a quiet affix on the box fill, as Input's
     leadingText. Disabled: text-neutral-disabled. */
  currency: {
    bg: "bg-surface",
    fg: "text-muted",
  },
};

/* ---- Words ------------------------------------------------------------------------------------ */

/** Every word and separator the amount input shows. English by default; pass the translations. */
export type AmountInputText = {
  /** Between groups of thousands: "," in English and Kinyarwanda, a narrow space in French. */
  groupSeparator: string;
  /** Before the decimals (decimals={2}): "." in English, "," in French. */
  decimalSeparator: string;
  /** Below min: "Enter an amount of RWF 5,000 or more". */
  errorMin: (min: string) => string;
  /** Above max: "Enter an amount of RWF 1,000,000 or less". */
  errorMax: (max: string) => string;
};

export const defaultAmountInputText: AmountInputText = {
  groupSeparator: ",",
  decimalSeparator: ".",
  errorMin: (min) => `Enter an amount of ${min} or more`,
  errorMax: (max) => `Enter an amount of ${max} or less`,
};

/* ---- Numbers ---------------------------------------------------------------------------------- */

type Separators = { group: string; decimal: string };

/** The amount as people read it: formatAmount(1250000) gives "1,250,000"; with decimals 2, "1,250,000.00". */
export function formatAmount(value: number, { decimals = 0, groupSeparator = ",", decimalSeparator = "." }: { decimals?: AmountDecimals; groupSeparator?: string; decimalSeparator?: string } = {}): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole, fraction] = fixed.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, groupSeparator);
  return (value < 0 ? "-" : "") + (fraction ? `${grouped}${decimalSeparator}${fraction}` : grouped);
}

/** Reads typed or pasted text as an amount: parseAmount("RWF 25,000") gives 25000; null when there are no digits. */
export function parseAmount(text: string, { decimals = 0, decimalSeparator = "." }: { decimals?: AmountDecimals; decimalSeparator?: string } = {}): number | null {
  const clean = clean_(text, decimals, { group: "", decimal: decimalSeparator });
  if (!/\d/.test(clean)) return null;
  return Number(clean.replace(decimalSeparator, "."));
}

/* Keeps the digits and, with decimals, the first decimal separator (a typed "." counts as one too),
   with at most `decimals` digits after it and no leading zeros. */
function clean_(text: string, decimals: AmountDecimals, sep: Separators): string {
  let whole = "";
  let fraction: string | null = null;
  for (const ch of text) {
    if (/\d/.test(ch)) {
      if (fraction === null) whole += ch;
      else if (fraction.length < decimals) fraction += ch;
    } else if (decimals > 0 && fraction === null && (ch === sep.decimal || ch === ".")) {
      fraction = "";
    }
  }
  whole = whole.replace(/^0+(?=\d)/, "");
  if (fraction !== null && whole === "") whole = "0";
  return fraction === null ? whole : `${whole}${sep.decimal}${fraction}`;
}

/* The box text for cleaned digits: thousands grouped as typed; a trailing decimal separator stays. */
function display(cleaned: string, sep: Separators): string {
  if (!cleaned) return "";
  const [whole, fraction] = cleaned.split(sep.decimal);
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep.group);
  return fraction === undefined ? grouped : `${grouped}${sep.decimal}${fraction}`;
}

/* How many digits and decimal separators are before position `at`: the caret's place, kept across a reformat. */
function significantBefore(text: string, at: number, sep: Separators) {
  let n = 0;
  for (let i = 0; i < at && i < text.length; i++) if (/\d/.test(text[i]) || text[i] === sep.decimal || text[i] === ".") n++;
  return n;
}
function positionAfter(text: string, count: number, sep: Separators) {
  if (count === 0) return 0;
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    if (/\d/.test(text[i]) || text[i] === sep.decimal) n++;
    if (n === count) return i + 1;
  }
  return text.length;
}

/* ---- AmountInput ------------------------------------------------------------------------------ */

export type AmountInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "required" | "disabled" | "readOnly" | "children" | "inputMode"> & {
  /** The question, with the currency in it, always visible above the box ("Contribution amount in RWF"). Screen readers do not read the currency in the box. */
  label: React.ReactNode;
  /** One short sentence under the box: where the amount comes from or its limits ("The gross salary on the payslip"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** An InfoTip after the label: a second, optional layer (how a figure is worked out). The hint stays the first choice. */
  info?: React.ReactNode;
  /** The product's error (a required amount left empty on submit): "Enter the contribution amount". Shown in place of the field's own min and max messages. */
  error?: React.ReactNode;
  /** What the system checked, in plain words ("Matches the gross salary on the payslip"): a tick at the end of the box and the sentence in place of the hint, announced politely when it appears. The edge does not change; an error wins over it. */
  success?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. */
  size?: ControlSize;
  /** The amount (controlled); null for an empty box. */
  value?: number | null;
  /** The amount at first (uncontrolled). */
  defaultValue?: number | null;
  /** Called on every change with the amount as a number, or null when the box is empty. */
  onValueChange?: (value: number | null) => void;
  /** The currency code at the start of the box: "RWF" (default). Say it in the label too. */
  currency?: string;
  /** 0 (default): whole amounts. 2: two decimal places. */
  decimals?: AmountDecimals;
  /** The smallest amount accepted; checked when focus leaves a filled box. */
  min?: number;
  /** The largest amount accepted; checked when focus leaves a filled box. */
  max?: number;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own, for an amount inside a Fieldset whose error names it. */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded amount, not focusable, not submitted. */
  disabled?: boolean;
  /** Shown but not editable: no fill, border-default; focusable and submitted. */
  readOnly?: boolean;
  /** The words and separators, from the translation files; English by default. */
  text?: Partial<AmountInputText>;
};

/**
 * A labelled money field: the currency at the start of the box, the amount at its end in tabular
 * figures with the thousands grouped as people type. The value is a number (onValueChange); a
 * hidden input named `name` submits it without separators. className is layout only.
 */
export const AmountInput = React.forwardRef<HTMLInputElement, AmountInputProps>(function AmountInput(
  { label, info, hint, error, success, size = "md", required = false, hideNecessity = false, invalid, disabled = false, readOnly = false, id, className, style, ...props },
  ref,
) {
  const [message, setMessage] = React.useState<string | undefined>();
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const currency = props.currency ?? "RWF";
    if (typeof label === "string" && !label.includes(currency)) console.warn(`AmountInput: say the currency "${currency}" in the label too ("Contribution amount in ${currency}"); screen readers do not read the currency in the box.`);
  }, [label, props.currency]);
  return (
    <Field
      label={label}
      info={info}
      hint={hint}
      error={error ?? message}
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
      <AmountControl ref={ref} size={size} onMessage={setMessage} productError={Boolean(error)} successMessage={success} {...props} />
    </Field>
  );
});

type AmountControlProps = Omit<AmountInputProps, "label" | "hint" | "error" | "success" | "required" | "hideNecessity" | "invalid" | "disabled" | "readOnly" | "className" | "style" | "id" | "size"> & {
  size: ControlSize;
  onMessage: (message: string | undefined) => void;
  productError: boolean;
  /** The success message, announced politely when it appears. */
  successMessage?: React.ReactNode;
};

const AmountControl = React.forwardRef<HTMLInputElement, AmountControlProps>(function AmountControl(
  { size, value: valueProp, defaultValue = null, onValueChange, currency = "RWF", decimals = 0, min, max, text: textProp, onMessage, productError, successMessage, name, form, onBlur, "aria-describedby": describedBy, ...rest },
  ref,
) {
  const field = useFieldControl();
  if (!field) throw new Error("AmountInput: AmountControl must be inside a Field.");
  // The success message is announced once when it appears (never on first render).
  const successSaid = useSuccessAnnouncement(successMessage, field.success);
  const t = React.useMemo(() => ({ ...defaultAmountInputText, ...textProp }), [textProp]);
  const sep = React.useMemo<Separators>(() => ({ group: t.groupSeparator, decimal: t.decimalSeparator }), [t.groupSeparator, t.decimalSeparator]);
  const fmt = React.useCallback((n: number) => formatAmount(n, { decimals, groupSeparator: sep.group, decimalSeparator: sep.decimal }), [decimals, sep]);
  const controlled = valueProp !== undefined;
  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const value = controlled ? valueProp : inner;
  const [typed, setTyped] = React.useState(() => (value === null || value === undefined ? "" : fmt(value)));
  const [checked, setChecked] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const caret = React.useRef<number | null>(null);

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // A value set from outside (a reset, a saved draft) rewrites the box, unless it already says it.
  React.useEffect(() => {
    setTyped((cur) => {
      const now = parseAmount(cur, { decimals, decimalSeparator: sep.decimal });
      if (now === (value ?? null)) return cur;
      return value === null || value === undefined ? "" : fmt(value);
    });
  }, [value, decimals, sep.decimal, fmt]);

  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (el && caret.current !== null && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const check = React.useCallback(
    (n: number | null) => {
      if (n === null) return undefined;
      if (min !== undefined && n < min) return t.errorMin(`${currency} ${fmt(min)}`);
      if (max !== undefined && n > max) return t.errorMax(`${currency} ${fmt(max)}`);
      return undefined;
    },
    [min, max, t, currency, fmt],
  );

  const own = checked ? check(value ?? null) : undefined;
  React.useEffect(() => onMessage(own), [own, onMessage]);
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(productError ? "" : (own ?? ""));
  }, [own, productError]);

  const muted = field.disabled ? "text-neutral-disabled" : colours.currency.fg;

  return (
    <>
      <FieldBox
        size={size}
        invalid={field.invalid}
        disabled={field.disabled}
        readOnly={field.readOnly}
        end={field.success ? <FieldSuccessMark size={size} /> : undefined}
        start={
          <span aria-hidden="true" data-part="currency" className={cn("shrink-0 whitespace-nowrap", muted)}>
            {currency}
          </span>
        }
      >
        <input
          ref={setRefs}
          {...rest}
          type="text"
          inputMode={decimals > 0 ? "decimal" : "numeric"}
          autoComplete={rest.autoComplete ?? "off"}
          id={field.id}
          value={typed}
          required={field.required || undefined}
          aria-required={field.required || undefined}
          aria-invalid={field.invalid || undefined}
          aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
          disabled={field.disabled || undefined}
          readOnly={field.readOnly || undefined}
          data-rssb="amount-input"
          className={cn(fieldControlClasses(), "text-end tabular-nums")}
          onChange={(event) => {
            const el = event.target;
            const count = significantBefore(el.value, el.selectionStart ?? el.value.length, sep);
            const cleaned = clean_(el.value, decimals, sep);
            const next = display(cleaned, sep);
            caret.current = positionAfter(next, Math.min(count, cleaned.length), sep);
            setTyped(next);
            const n = parseAmount(cleaned, { decimals, decimalSeparator: sep.decimal });
            if (!controlled) setInner(n);
            onValueChange?.(n);
            // Once in error, checked on every change: the message clears as soon as the amount is right.
            if (checked && !check(n)) setChecked(false);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (value !== null && value !== undefined) setTyped(fmt(value));
            setChecked(Boolean(check(value ?? null)));
          }}
        />
        {name ? <input type="hidden" name={name} form={form} value={value === null || value === undefined ? "" : decimals > 0 ? value.toFixed(decimals) : String(value)} disabled={field.disabled || undefined} /> : null}
      </FieldBox>
      <span role="status" className="sr-only">
        {successSaid}
      </span>
    </>
  );
});
