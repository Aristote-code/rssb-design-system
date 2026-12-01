"use client";

/**
 * RSSB PhoneInput: a labelled phone number with its country code (+250, Rwanda, by default). A
 * member's mobile number, an employer's contact number, a next of kin abroad.
 *
 * Anatomy (Untitled UI's input with a leading dropdown, AlignUI's input with a compact select): one
 * field box; at its start the country code ("+250" and a 16 chevron), a button that opens the RSSB
 * Select list of countries; then the number, grouped as people type (788 123 456). The label above,
 * the hint or the error under it, as every RSSB field (field.tsx).
 *
 * Typed entry: digits; a leading 0 is dropped (0788 123 456 is 788 123 456 after +250). A pasted
 * international number (+254 712 345 678, or 00254...) picks its country. On blur a filled number is
 * checked against the country's length and the message shows under the box; once in error it is
 * checked on every change. The value is the whole number in international form, "+250788123456",
 * given to onValueChange and submitted by a hidden input named `name`.
 *
 * Needs: field.tsx, select.tsx, icon.tsx and icon-data.ts beside this file, @radix-ui/react-select,
 * the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import * as Primitive from "@radix-ui/react-select";
import { cn } from "@/lib/cn";
import { Field, FieldBox, FieldSuccessMark, fieldControlClasses, useFieldControl, useSuccessAnnouncement } from "./field";
import { Icon } from "./icon";
import { SelectItem, selectListClasses } from "./select";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * Colour classes of the PhoneInput's own part (the box, label, hint and error colours are in
 * field.tsx; the list rows are Select's). npm run check:contrast reads this table.
 */
const colours = {
  /* The country code button at the start of the box: the code in text-primary (it is part of the
     number), the chevron icon-default; a bg-muted square inset space-4 on hover, as FieldAction. */
  country: {
    bg: "bg-surface",
    fg: "text-primary",
    bgHover: "group-hover:bg-muted",
    fgDisabled: "disabled:text-neutral-disabled",
  },
};

/* The country button is as tall as the box inside its border, like FieldAction; the hover square
   sits inside it. No preset class: the control height minus the two border widths. */
const countryMin: Record<ControlSize, string> = {
  sm: "min-w-[calc(var(--rssb-control-sm-height)_-_2*var(--rssb-border-width))]",
  md: "min-w-[calc(var(--rssb-control-md-height)_-_2*var(--rssb-border-width))]",
  lg: "min-w-[calc(var(--rssb-control-lg-height)_-_2*var(--rssb-border-width))]",
};
/* Radix positions the list in px: space-4 under the box, space-8 from the viewport edge (as Select). */
const SIDE_OFFSET = 4;
const COLLISION_PADDING = 8;
/* The button sits inside the box's 1px border (border-width): the list is moved out by it, so it
   lines up with the box's outer edge, as Select's does. */
const BORDER = 1;

/* ---- Countries -------------------------------------------------------------------------------- */

/** A country people can choose: its ISO code, name, calling code, and the national number's length and grouping. */
export type PhoneCountry = {
  /** ISO 3166 code: "RW". */
  code: string;
  /** The country's name, from the translation files: "Rwanda". */
  name: string;
  /** The calling code without "+": "250". */
  dial: string;
  /** Digits after the calling code: [fewest, most]. */
  length: [number, number];
  /** How the digits are grouped as people type: [3, 3, 3] shows 788 123 456. */
  groups: number[];
};

/** Rwanda first, then the neighbours and the countries RSSB members most often live in. Pass `countries` for another list. */
export const defaultPhoneCountries: PhoneCountry[] = [
  { code: "RW", name: "Rwanda", dial: "250", length: [9, 9], groups: [3, 3, 3] },
  { code: "BI", name: "Burundi", dial: "257", length: [8, 8], groups: [2, 2, 2, 2] },
  { code: "CD", name: "DR Congo", dial: "243", length: [9, 9], groups: [3, 3, 3] },
  { code: "KE", name: "Kenya", dial: "254", length: [9, 9], groups: [3, 3, 3] },
  { code: "TZ", name: "Tanzania", dial: "255", length: [9, 9], groups: [3, 3, 3] },
  { code: "UG", name: "Uganda", dial: "256", length: [9, 9], groups: [3, 3, 3] },
  { code: "ZA", name: "South Africa", dial: "27", length: [9, 9], groups: [2, 3, 4] },
  { code: "BE", name: "Belgium", dial: "32", length: [8, 9], groups: [3, 2, 2, 2] },
  { code: "FR", name: "France", dial: "33", length: [9, 9], groups: [1, 2, 2, 2, 2] },
  { code: "DE", name: "Germany", dial: "49", length: [10, 11], groups: [3, 4, 4] },
  { code: "GB", name: "United Kingdom", dial: "44", length: [10, 10], groups: [4, 6] },
  { code: "US", name: "United States", dial: "1", length: [10, 10], groups: [3, 3, 4] },
];

/* ---- Words ------------------------------------------------------------------------------------ */

/** Every word the phone input shows or reads out. English by default; pass the translations. */
export type PhoneInputText = {
  /** The country button's name: "Country code: Rwanda +250". */
  countryCode: (country: string) => string;
  /** The list's name. */
  countries: string;
  /** The number is too short or too long for the country. */
  errorLength: (country: PhoneCountry, example: string) => string;
};

export const defaultPhoneInputText: PhoneInputText = {
  countryCode: (country) => `Country code: ${country}`,
  countries: "Country codes",
  errorLength: (c, example) =>
    c.length[0] === c.length[1]
      ? `Enter a phone number with ${c.length[0]} digits after +${c.dial}, like ${example}`
      : `Enter a phone number with ${c.length[0]} to ${c.length[1]} digits after +${c.dial}`,
};

/* ---- Numbers ---------------------------------------------------------------------------------- */

/* Digits grouped by the country's pattern; the last group takes what is left. */
function group(digits: string, groups: number[]) {
  const out: string[] = [];
  let i = 0;
  for (let g = 0; g < groups.length && i < digits.length; g++) {
    const last = g === groups.length - 1;
    out.push(digits.slice(i, last ? undefined : i + groups[g]));
    i += groups[g];
  }
  return out.join(" ");
}
const example = (c: PhoneCountry) => group("7881234567890".slice(0, c.length[0]), c.groups);

/* An international number (+ or 00 then the calling code) splits into its country and the rest. */
function splitInternational(text: string, countries: PhoneCountry[]): { country: PhoneCountry; digits: string } | null {
  const t = text.trim();
  if (!/^(\+|00)/.test(t)) return null;
  const all = t.replace(/\D/g, "").replace(/^00/, "");
  const match = [...countries].sort((a, b) => b.dial.length - a.dial.length).find((c) => all.startsWith(c.dial));
  return match ? { country: match, digits: all.slice(match.dial.length) } : null;
}

/* ---- PhoneInput ------------------------------------------------------------------------------- */

export type PhoneInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "onChange" | "required" | "disabled" | "readOnly" | "children" | "inputMode"> & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Mobile number"). */
  label: React.ReactNode;
  /** One short sentence under the box: what the number is for ("We send payment updates by SMS"). The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The product's error (a required number left empty on submit): "Enter your mobile number". Shown in place of the field's own length message. */
  error?: React.ReactNode;
  /** What the system checked, in plain words ("Registered with MTN MoMo to Umucyo Builders Ltd"): a tick at the end of the box and the sentence in place of the hint, announced politely when it appears. The edge does not change; an error wins over it. */
  success?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. */
  size?: ControlSize;
  /** The whole number in international form, "+250788123456" (controlled); null for none. */
  value?: string | null;
  /** The number at first (uncontrolled), "+250788123456". */
  defaultValue?: string | null;
  /** Called on every change with the international number, or null while the number is empty. */
  onValueChange?: (value: string | null) => void;
  /** The chosen country's code (controlled): "RW". */
  country?: string;
  /** The country at first (uncontrolled): "RW" (default). */
  defaultCountry?: string;
  /** Called when the country changes, from the list or from a pasted number. */
  onCountryChange?: (code: string) => void;
  /** The countries in the list, in order. Rwanda and its neighbours first by default (defaultPhoneCountries). */
  countries?: PhoneCountry[];
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own, inside a Fieldset whose error names it. */
  invalid?: boolean;
  /** Unavailable: bg-subtle fill, faded number, the country button disabled; not focusable, not submitted. */
  disabled?: boolean;
  /** Shown but not editable: no fill, border-default, the code as plain text; focusable and submitted. */
  readOnly?: boolean;
  /** The words, from the translation files; English by default. */
  text?: Partial<PhoneInputText>;
};

/**
 * A labelled phone number: the country code button at the start of the box (+250 by default), the
 * number grouped as people type, the hint or the error under the box. className is layout only.
 */
export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { label, hint, error, success, size = "md", required = false, hideNecessity = false, invalid, disabled = false, readOnly = false, id, className, style, ...props },
  ref,
) {
  const [message, setMessage] = React.useState<string | undefined>();
  return (
    <Field
      label={label}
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
      <PhoneControl ref={ref} size={size} onMessage={setMessage} productError={Boolean(error)} successMessage={success} {...props} />
    </Field>
  );
});

type PhoneControlProps = Omit<PhoneInputProps, "label" | "hint" | "error" | "success" | "required" | "hideNecessity" | "invalid" | "disabled" | "readOnly" | "className" | "style" | "id" | "size"> & {
  size: ControlSize;
  onMessage: (message: string | undefined) => void;
  productError: boolean;
  /** The success message, announced politely when it appears. */
  successMessage?: React.ReactNode;
};

const PhoneControl = React.forwardRef<HTMLInputElement, PhoneControlProps>(function PhoneControl(
  {
    size,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    country: countryProp,
    defaultCountry = "RW",
    onCountryChange,
    countries = defaultPhoneCountries,
    text: textProp,
    onMessage,
    productError, successMessage,
    name,
    form,
    onBlur,
    "aria-describedby": describedBy,
    ...rest
  },
  ref,
) {
  const field = useFieldControl();
  if (!field) throw new Error("PhoneInput: PhoneControl must be inside a Field.");
  // The success message is announced once when it appears (never on first render).
  const successSaid = useSuccessAnnouncement(successMessage, field.success);
  const t = React.useMemo(() => ({ ...defaultPhoneInputText, ...textProp }), [textProp]);
  const fallback = countries.find((c) => c.code === defaultCountry) ?? countries[0];

  // The starting country and digits come from the starting value when it has a calling code.
  const start = React.useMemo(() => {
    const v = valueProp ?? defaultValue;
    return v ? splitInternational(v, countries) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [countryState, setCountryState] = React.useState(start?.country.code ?? fallback.code);
  const code = countryProp ?? countryState;
  const country = countries.find((c) => c.code === code) ?? fallback;
  const [digits, setDigits] = React.useState(start?.digits ?? "");
  const [checked, setChecked] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const caret = React.useRef<number | null>(null);
  const modality = React.useRef<"keyboard" | "pointer">("pointer");
  const chosen = React.useRef(false);

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const international = (c: PhoneCountry, d: string) => (d ? `+${c.dial}${d}` : null);
  const value = international(country, digits);

  // A value set from outside (a reset, a saved profile) rewrites the box, unless it already says it.
  React.useEffect(() => {
    if (valueProp === undefined || valueProp === value) return;
    const split = valueProp ? splitInternational(valueProp, countries) : null;
    setDigits(split?.digits ?? "");
    if (split && split.country.code !== code) {
      if (countryProp === undefined) setCountryState(split.country.code);
      onCountryChange?.(split.country.code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueProp]);

  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (el && caret.current !== null && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const check = React.useCallback((c: PhoneCountry, d: string) => (d && (d.length < c.length[0] || d.length > c.length[1]) ? t.errorLength(c, example(c)) : undefined), [t]);
  const own = checked ? check(country, digits) : undefined;
  React.useEffect(() => onMessage(own), [own, onMessage]);
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(productError ? "" : (own ?? ""));
  }, [own, productError]);

  const setCountry = (next: PhoneCountry) => {
    if (countryProp === undefined) setCountryState(next.code);
    if (next.code !== code) onCountryChange?.(next.code);
  };
  const update = (c: PhoneCountry, d: string) => {
    setDigits(d);
    onValueChange?.(international(c, d));
    if (checked && !check(c, d)) setChecked(false);
  };

  const muted = field.disabled ? "text-neutral-disabled" : "text-icon-default";
  const countryName = `${country.name} +${country.dial}`;
  const interactive = !field.disabled && !field.readOnly;

  const countryPart = interactive ? (
    <Primitive.Root
      value={country.code}
      onValueChange={(next) => {
        const c = countries.find((x) => x.code === next);
        if (!c) return;
        setCountry(c);
        update(c, digits);
        chosen.current = true;
      }}
    >
      <Primitive.Trigger
        aria-label={t.countryCode(countryName)}
        data-part="country"
        className={cn(
          "group relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-4 self-stretch whitespace-nowrap border-0 bg-transparent px-12 font-sans outline-none tabular-nums",
          countryMin[size],
          colours.country.fg,
        )}
        onPointerDown={() => {
          modality.current = "pointer";
        }}
        onKeyDown={() => {
          modality.current = "keyboard";
        }}
      >
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-4 rounded-sm transition-colors duration-fast ease-standard motion-reduce:transition-none group-focus-visible:focus-ring", colours.country.bgHover)} />
        <span aria-hidden="true" className="relative">
          +{country.dial}
        </span>
        <span aria-hidden="true" className={cn("relative inline-flex", muted)}>
          <Icon name="chevron-down" size={16} />
        </span>
      </Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content
          position="popper"
          align="start"
          sideOffset={SIDE_OFFSET + BORDER}
          alignOffset={-BORDER}
          collisionPadding={COLLISION_PADDING}
          aria-label={t.countries}
          data-rssb="phone-input-countries"
          className={selectListClasses.content}
          ref={(node) => {
            if (node) node.dataset.modality = modality.current;
          }}
          onKeyDown={(event) => {
            event.currentTarget.dataset.modality = "keyboard";
          }}
          onPointerMove={(event) => {
            event.currentTarget.dataset.modality = "pointer";
          }}
          onCloseAutoFocus={(event) => {
            // After a choice, back to the number, where people go next; Escape returns to the button.
            if (!chosen.current) return;
            chosen.current = false;
            event.preventDefault();
            inputRef.current?.focus();
          }}
        >
          <Primitive.Viewport className={selectListClasses.viewport}>
            {countries.map((c) => (
              <SelectItem key={c.code} value={c.code}>{`${c.name} +${c.dial}`}</SelectItem>
            ))}
          </Primitive.Viewport>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  ) : (
    <span data-part="country" className={cn("inline-flex shrink-0 items-center gap-4 ps-12 tabular-nums", field.disabled ? "text-neutral-disabled" : colours.country.fg)}>
      <span className="sr-only">{t.countryCode(countryName)}</span>
      <span aria-hidden="true">+{country.dial}</span>
      {field.disabled ? (
        <span aria-hidden="true" className={cn("inline-flex", muted)}>
          <Icon name="chevron-down" size={16} />
        </span>
      ) : null}
    </span>
  );

  return (
    <>
      <FieldBox size={size} invalid={field.invalid} disabled={field.disabled} readOnly={field.readOnly} start={countryPart} end={field.success ? <FieldSuccessMark size={size} /> : undefined} className="!ps-0">
        <input
          ref={setRefs}
          {...rest}
          type="tel"
          inputMode="tel"
          autoComplete={rest.autoComplete ?? "tel-national"}
          id={field.id}
          value={group(digits, country.groups)}
          required={field.required || undefined}
          aria-required={field.required || undefined}
          aria-invalid={field.invalid || undefined}
          aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
          disabled={field.disabled || undefined}
          readOnly={field.readOnly || undefined}
          data-rssb="phone-input"
          className={cn(fieldControlClasses(), "tabular-nums")}
          onChange={(event) => {
            const el = event.target;
            const raw = el.value;
            const split = splitInternational(raw, countries);
            if (split) {
              setCountry(split.country);
              update(split.country, split.digits.slice(0, split.country.length[1] + 2));
              caret.current = null;
              return;
            }
            const before = (raw.slice(0, el.selectionStart ?? raw.length).match(/\d/g) ?? []).length;
            let d = raw.replace(/\D/g, "");
            // The trunk prefix: 0788 123 456 is 788 123 456 after the calling code.
            const dropped = d.length - d.replace(/^0+/, "").length;
            d = d.replace(/^0+/, "").slice(0, country.length[1] + 2);
            const shown = group(d, country.groups);
            const want = Math.max(0, before - dropped);
            let pos = 0;
            for (let i = 0, n = 0; i < shown.length && n < want; i++) {
              if (/\d/.test(shown[i])) n++;
              pos = i + 1;
            }
            caret.current = pos;
            update(country, d);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setChecked(Boolean(check(country, digits)));
          }}
        />
        {name ? <input type="hidden" name={name} form={form} value={value ?? ""} disabled={field.disabled || undefined} /> : null}
      </FieldBox>
      <span role="status" className="sr-only">
        {successSaid}
      </span>
    </>
  );
});
