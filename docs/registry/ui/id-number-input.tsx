"use client";

/**
 * RSSB IdNumberInput: a labelled field for the numbers RSSB identifies people and employers by: the
 * Rwanda National ID (16 digits), the RSSB number (8 digits and a letter) and the employer number
 * (8 digits), or a National ID or RSSB number in one box.
 *
 * It is an RSSB Input (label, hint, error, sizes and states are the Input's) that:
 *   - never blocks typing: every key goes in, as GOV.UK advises; nothing is cut at a length
 *   - cleans a paste or a finished entry: spaces, dashes, dots and slashes go, letters turn capital
 *   - shows the number in its printed groups once typed or pasted (a National ID as
 *     "1 1990 8 0012345 0 12", an employer number as "1002 3456"), so it can be checked against the
 *     card; it does not regroup while the caret is in the middle of typing
 *   - sends the clean number (no spaces) under `name`, and gives it to onValueChange
 *   - checks the number on submit with checkIdNumber(kind, value): the error says what is wrong
 *     ("National ID number must be 16 digits. You entered 15") in the field's error slot
 *
 * The formats are those printed on the National ID card and used across these docs for RSSB and
 * employer numbers; a product whose numbers differ passes its own `format`.
 *
 * Needs: input.tsx, field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import type { ControlSize as FieldSize } from "./field";
import { Input } from "./input";

/* The same three sizes as every RSSB control (FieldSize in field.tsx, whose heights the Input
   draws), declared here so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";
/** The field sizes, the same as every RSSB control. */
export type IdNumberInputSize = ControlSize & FieldSize;

/** national-id (16 digits), rssb-number (8 digits and a letter), employer-number (8 digits), or national-id-or-rssb (either, told apart by the letter). */
export type IdNumberKind = "national-id" | "rssb-number" | "employer-number" | "national-id-or-rssb";

/** The shape of one kind of number: its characters, its length and its printed groups. */
export type IdNumberFormat = {
  /** digits: numbers only. digits-letter: numbers then one capital letter at the end. */
  characters: "digits" | "digits-letter";
  /** How many characters a whole number has. */
  length: number;
  /** The printed groups, in characters: [1, 4, 1, 7, 1, 2] for a National ID. Empty: no groups. */
  groups: number[];
};

export const idNumberFormats: Record<Exclude<IdNumberKind, "national-id-or-rssb">, IdNumberFormat> = {
  "national-id": { characters: "digits", length: 16, groups: [1, 4, 1, 7, 1, 2] },
  "rssb-number": { characters: "digits-letter", length: 9, groups: [] },
  "employer-number": { characters: "digits", length: 8, groups: [4, 4] },
};

/** Every word the field prints by default, per kind, from the translation files; English by default. */
export type IdNumberText = {
  /** The label: "National ID number". */
  label: Record<IdNumberKind, string>;
  /** The hint: the format, with an example. */
  hint: Record<IdNumberKind, string>;
  /** Nothing entered: "Enter your National ID number". */
  empty: Record<IdNumberKind, string>;
  /** Wrong characters: "National ID number must contain only numbers". */
  characters: Record<IdNumberKind, string>;
  /** Wrong length, with what was entered: "National ID number must be 16 digits. You entered 15". */
  length: (kind: IdNumberKind, entered: number) => string;
};

/** The words, each per-kind record merged with the defaults, so a translation can give one kind only. */
function mergeText(t?: IdNumberTextInput): IdNumberText {
  const d = defaultIdNumberText;
  return {
    label: { ...d.label, ...t?.label },
    hint: { ...d.hint, ...t?.hint },
    empty: { ...d.empty, ...t?.empty },
    characters: { ...d.characters, ...t?.characters },
    length: t?.length ?? d.length,
  };
}

/** The text prop: any word, per kind. */
export type IdNumberTextInput = {
  label?: Partial<Record<IdNumberKind, string>>;
  hint?: Partial<Record<IdNumberKind, string>>;
  empty?: Partial<Record<IdNumberKind, string>>;
  characters?: Partial<Record<IdNumberKind, string>>;
  length?: (kind: IdNumberKind, entered: number) => string;
};

export const defaultIdNumberText: IdNumberText = {
  label: {
    "national-id": "National ID number",
    "rssb-number": "RSSB number",
    "employer-number": "Employer number",
    "national-id-or-rssb": "National ID or RSSB number",
  },
  hint: {
    "national-id": "16 digits, as on the ID card, like 1 1990 8 0012345 0 12",
    "rssb-number": "8 numbers and a letter, like 10467015E",
    "employer-number": "8 digits, on your registration letter, like 1002 3456",
    "national-id-or-rssb": "16 digits for a National ID, or 8 numbers and a letter for an RSSB number",
  },
  empty: {
    "national-id": "Enter your National ID number",
    "rssb-number": "Enter your RSSB number",
    "employer-number": "Enter the employer number",
    "national-id-or-rssb": "Enter a National ID or RSSB number",
  },
  characters: {
    "national-id": "National ID number must contain only numbers",
    "rssb-number": "RSSB number must be 8 numbers then a letter, like 10467015E",
    "employer-number": "Employer number must contain only numbers",
    "national-id-or-rssb": "Enter 16 numbers for a National ID, or 8 numbers and a letter for an RSSB number",
  },
  length: (kind, entered) =>
    kind === "national-id"
      ? `National ID number must be 16 digits. You entered ${entered}`
      : kind === "employer-number"
        ? `Employer number must be 8 digits. You entered ${entered}`
        : kind === "rssb-number"
          ? `RSSB number must be 9 characters. You entered ${entered}`
          : `A National ID has 16 digits and an RSSB number 9 characters. You entered ${entered}`,
};

/** The number without spaces, dashes, dots or slashes, letters in capitals: what is sent and checked. */
export function cleanIdNumber(value: string): string {
  return value.replace(/[\s\-./_]/g, "").toUpperCase();
}

/** The format a typed value is read in: for national-id-or-rssb, an RSSB number once it has a letter. */
function formatFor(kind: IdNumberKind, clean: string, own?: IdNumberFormat): IdNumberFormat {
  if (own) return own;
  if (kind === "national-id-or-rssb") return /[A-Z]/.test(clean) ? idNumberFormats["rssb-number"] : idNumberFormats["national-id"];
  return idNumberFormats[kind];
}

/** The number in its printed groups ("1 1990 8 0012345 0 12"); anything past the last group follows after a space. Values that are not the kind's characters are only cleaned. */
export function formatIdNumber(kind: IdNumberKind, value: string, format?: IdNumberFormat): string {
  const clean = cleanIdNumber(value);
  const f = formatFor(kind, clean, format);
  if (!f.groups.length || !/^\d+$/.test(clean)) return clean;
  const parts: string[] = [];
  let at = 0;
  for (const g of f.groups) {
    if (at >= clean.length) break;
    parts.push(clean.slice(at, at + g));
    at += g;
  }
  if (at < clean.length) parts.push(clean.slice(at));
  return parts.join(" ");
}

/** The error to show for a value, or undefined when it is a whole number of the kind. Call it on submit. */
export function checkIdNumber(kind: IdNumberKind, value: string, options: { text?: IdNumberTextInput; format?: IdNumberFormat } = {}): string | undefined {
  const text = mergeText(options.text);
  const clean = cleanIdNumber(value);
  if (!clean) return text.empty[kind];
  const f = formatFor(kind, clean, options.format);
  const shape = f.characters === "digits" ? /^\d+$/ : /^\d+[A-Z]?$/;
  if (!shape.test(clean)) return text.characters[kind];
  if (f.characters === "digits-letter" && clean.length === f.length && !/[A-Z]$/.test(clean)) return text.characters[kind];
  if (clean.length !== f.length) return text.length(kind, clean.length);
  return undefined;
}

export type IdNumberInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "defaultValue" | "onChange" | "inputMode" | "required" | "disabled" | "readOnly" | "children" | "name"
> & {
  /** Which number: national-id (default), rssb-number, employer-number, or national-id-or-rssb. Sets the default label, hint, keyboard and groups. */
  kind?: IdNumberKind;
  /** The label, in place of the kind's ("Your National ID number", "Employee's RSSB number"). */
  label?: React.ReactNode;
  /** One short sentence under the box, in place of the kind's (the format with an example); null for none. The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error under the box, in place of the hint: the message checkIdNumber returns on submit. Sets aria-invalid and border-error. */
  error?: React.ReactNode;
  /** What the system checked once the number was looked up, in plain words ("Matches the national ID register"): a tick at the end of the box and the sentence in place of the hint, announced politely. error wins over it. */
  success?: React.ReactNode;
  /** sm 36, md 40 (default), lg 48: the Button heights. lg for phone forms; sm only in pointer-first desktop toolbars. */
  size?: ControlSize;
  /** Sets required and aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. Inside a Fieldset it is hidden for you. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own (inside a Fieldset whose error names it). */
  invalid?: boolean;
  /** Unavailable: faded, not focusable, and the number is not sent. Say why nearby. */
  disabled?: boolean;
  /** Shown but not editable: a number already confirmed. */
  readOnly?: boolean;
  /** The number (controlled): with or without spaces. Pair with onValueChange. */
  value?: string;
  /** The number at first (uncontrolled). */
  defaultValue?: string;
  /** Called on every change with the clean number ("1199080012345012") and what the box shows. */
  onValueChange?: (clean: string, shown: string) => void;
  /** The form field name: the clean number is sent under it. */
  name?: string;
  /** A format of your own, when the product's numbers differ from the kind's. */
  format?: IdNumberFormat;
  /** The words, from the translation files: any of label, hint, empty, characters (per kind) and length. */
  text?: IdNumberTextInput;
};

/** A labelled field for a National ID, RSSB or employer number: never blocks typing, cleans pastes, shows the printed groups and sends the clean number. */
export const IdNumberInput = React.forwardRef<HTMLInputElement, IdNumberInputProps>(function IdNumberInput(
  { kind = "national-id", label, hint, value: valueProp, defaultValue = "", onValueChange, name, format, text: textProp, onBlur, onPaste, ...props },
  ref,
) {
  const text = mergeText(textProp);
  const k: IdNumberKind = text.label[kind] ? kind : "national-id";
  const [inner, setInner] = React.useState(() => formatIdNumber(k, defaultValue, format));
  const shown = valueProp !== undefined ? valueProp : inner;
  const clean = cleanIdNumber(shown);
  const numeric = k === "national-id" || k === "employer-number";

  const set = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(cleanIdNumber(next), next);
  };

  return (
    <>
      <Input
        ref={ref}
        {...props}
        label={label ?? text.label[k]}
        hint={hint === undefined ? text.hint[k] : hint}
        type="text"
        inputMode={numeric ? "numeric" : "text"}
        autoComplete="off"
        spellCheck={false}
        autoCapitalize="characters"
        autoCorrect="off"
        data-kind={k}
        value={shown}
        onChange={(e) => set(e.target.value)}
        onPaste={(e) => {
          onPaste?.(e);
          if (e.defaultPrevented) return;
          // A pasted number arrives clean and grouped, wherever it came from ("1199-0800 1234 5012").
          const el = e.currentTarget;
          const pasted = e.clipboardData.getData("text");
          if (!pasted) return;
          e.preventDefault();
          const start = el.selectionStart ?? shown.length;
          const end = el.selectionEnd ?? shown.length;
          const next = formatIdNumber(k, shown.slice(0, start) + pasted + shown.slice(end), format);
          set(next);
          requestAnimationFrame(() => {
            try {
              el.setSelectionRange(next.length, next.length);
            } catch {
              /* not focused any more */
            }
          });
        }}
        onBlur={(e) => {
          onBlur?.(e);
          const next = formatIdNumber(k, shown, format);
          if (next !== shown) set(next);
        }}
      />
      {name ? <input type="hidden" name={name} value={clean} disabled={props.disabled || undefined} /> : null}
    </>
  );
});
