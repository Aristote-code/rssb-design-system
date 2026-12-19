"use client";

/**
 * RSSB TagInput: a labelled field where people type several free values, each turned into a
 * removable Tag (sm) inside the box: the email addresses to send a statement to, the phone numbers
 * to notify by SMS, the reference numbers to look up at once. The values are not chosen from a list
 * (that is ComboboxMultiple); the product checks each one with validate.
 *
 * The field box of every RSSB text control (field.tsx): the label above, the hint or the error
 * under it. The box keeps the control height as its least height and grows a row at a time; Tags
 * come first, then the text input.
 *
 * Keyboard: Enter, a comma or a semicolon turns the text into a Tag; a pasted list is split at
 * commas, semicolons and line breaks; text left in the box becomes a Tag when focus leaves.
 * Backspace in the empty box moves focus to the last Tag's remove button (Backspace or Delete there
 * removes it; focus moves to the next Tag, or back to the box). A value validate rejects stays in
 * the box with its error under it, so it can be corrected; a value already there is not added twice.
 *
 * The values are sent with the form from hidden inputs named name, one per Tag.
 *
 * Needs: field.tsx, tag.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Field, FieldBox, fieldControlClasses, useFieldControl } from "./field";
import { Tag, TagGroup } from "./tag";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/**
 * Colour classes of the TagInput's own parts: none of its own. The box, label, hint and error are
 * field.tsx's; the Tags are tag.tsx's (removable, default colours). Listed for npm run specs.
 */
const colours = {
  /* The text typed before it becomes a Tag: the field value colour on the box fill. */
  text: {
    bg: "bg-surface",
    fg: "text-primary",
  },
};

/* The box grows with its Tags: the control height as its least height, space-4 inside the edge
   above and below (so a row of sm Tags, 28, fits the sm box), space-4 between rows. No preset class
   for the padding: space-4 minus the border width. */
const growBox = "!h-auto flex-wrap gap-y-4 py-[calc(var(--rssb-space-4)_-_var(--rssb-border-width))]";
const minHeight: Record<ControlSize, string> = {
  sm: "min-h-control-sm-height",
  md: "min-h-control-md-height",
  lg: "min-h-control-lg-height",
};

/* ---- Words -------------------------------------------------------------------------------------- */

/** Every word the TagInput shows or announces. English by default; pass the translations in text. */
export type TagInputText = {
  /** The name of the Tags, read before them: "Added". */
  added: string;
  /** A Tag's remove button: "Remove uwase@example.rw". */
  remove: (value: string) => string;
  /** Announced (polite) when a value becomes a Tag or is removed. */
  addedOne: (value: string) => string;
  removedOne: (value: string) => string;
  /** The error when the value is already a Tag. */
  duplicate: (value: string) => string;
  /** The error when max values are there and one more is typed. */
  tooMany: (max: number) => string;
};

export const defaultTagInputText: TagInputText = {
  added: "Added",
  remove: (v) => `Remove ${v}`,
  addedOne: (v) => `${v} added`,
  removedOne: (v) => `${v} removed`,
  duplicate: (v) => `${v} is already added`,
  tooMany: (max) => `You can add up to ${max}`,
};

/* ---- TagInput ----------------------------------------------------------------------------------- */

type InputAttributes = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "children" | "disabled" | "required" | "name" | "form" | "readOnly" | "placeholder" | "max"
>;

export type TagInputProps = InputAttributes & {
  /** The question, a noun phrase in sentence case, always visible above the box ("Email addresses"). */
  label: React.ReactNode;
  /** One short sentence under the box: how to add several ("Press Enter after each address"). An error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The field's error, under the box in place of the hint ("Add at least one email address"). Sets aria-invalid and border-error. A rejected value's own error shows the same way. */
  error?: React.ReactNode;
  /** Shown in the box, in text-muted, while it holds no Tag: an example of one value ("For example, uwase@example.rw"). */
  placeholder?: string;
  /** sm 36, md 40 (default), lg 48 as the least height; the box grows with its Tags. */
  size?: ControlSize;
  /** Sets aria-required; the label shows no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)": a filter in a toolbar. Inside a Fieldset it is hidden for you. */
  hideNecessity?: boolean;
  /** Error look and aria-invalid without a message of its own. */
  invalid?: boolean;
  /** Unavailable: faded, not focusable, the Tags cannot be removed, nothing sent. */
  disabled?: boolean;
  /** Controlled values, in the order added. Pair with onValueChange. */
  value?: string[];
  /** Starting values when uncontrolled. */
  defaultValue?: string[];
  /** Called with the values after each add or remove. */
  onValueChange?: (value: string[]) => void;
  /** Checks one value before it becomes a Tag: return the error ("Enter an email address like uwase@example.rw"), or undefined to accept it. */
  validate?: (value: string) => string | undefined;
  /** Turns a value into the form kept (trimmed by default): lower case for emails, digits only for phone numbers. */
  normalize?: (value: string) => string;
  /** The most values allowed; one more shows tooMany as the error. */
  max?: number;
  /** Field name in the submitted form data, on a hidden input per value. */
  name?: string;
  /** The id of the form the field belongs to, when it sits outside it. */
  form?: string;
  /** The words, from the translation files; English by default. */
  text?: Partial<TagInputText>;
};

type ControlProps = Omit<TagInputProps, "label" | "hint" | "error" | "required" | "hideNecessity" | "invalid" | "disabled" | "className" | "style" | "value" | "defaultValue" | "onValueChange"> & {
  values: string[];
  setValues: (next: string[]) => void;
  entryError: string | undefined;
  setEntryError: (error: string | undefined) => void;
};

const SPLIT = /[,;\n\r]+/;

const TagInputControl = React.forwardRef<HTMLInputElement, ControlProps>(function TagInputControl(props, ref) {
  const {
    values,
    setValues,
    entryError,
    setEntryError,
    size = "md",
    placeholder,
    validate,
    normalize = (v: string) => v.trim(),
    max,
    name,
    form,
    text: textProp,
    "aria-describedby": describedBy,
    onKeyDown,
    onBlur,
    onPaste,
    ...rest
  } = props;
  const field = useFieldControl();
  if (!field) throw new Error("TagInput: TagInputControl must be inside a Field.");
  const text = React.useMemo(() => ({ ...defaultTagInputText, ...textProp }), [textProp]);
  const [draft, setDraft] = React.useState("");
  const [status, setStatus] = React.useState("");
  const input = React.useRef<HTMLInputElement | null>(null);
  const box = React.useRef<HTMLDivElement | null>(null);
  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  /** Adds each piece that passes; returns the first piece that did not, with its error. */
  const add = (raw: string) => {
    const pieces = raw.split(SPLIT).map(normalize).filter(Boolean);
    const next = [...values];
    let rejected: { piece: string; error: string } | null = null;
    const accepted: string[] = [];
    for (const piece of pieces) {
      const error =
        max !== undefined && next.length >= max ? text.tooMany(max) : next.includes(piece) ? text.duplicate(piece) : validate?.(piece);
      if (error) {
        rejected ??= { piece, error };
        continue;
      }
      next.push(piece);
      accepted.push(piece);
    }
    if (accepted.length) {
      setValues(next);
      setStatus(accepted.map(text.addedOne).join(". "));
    }
    setDraft(rejected ? rejected.piece : "");
    setEntryError(rejected?.error);
    return !rejected;
  };

  const lastTag = () => Array.from(box.current?.querySelectorAll<HTMLButtonElement>("[data-tag-remove]:not(:disabled)") ?? []).pop();

  return (
    <>
      <FieldBox
        ref={box}
        size={size}
        invalid={field.invalid}
        disabled={field.disabled}
        data-rssb="tag-input"
        className={cn(growBox, minHeight[size])}
        start={
          values.length ? (
            <TagGroup label={text.added} className="max-w-full">
              {values.map((v) => (
                <Tag
                  key={v}
                  size="sm"
                  disabled={field.disabled}
                  text={{ remove: () => text.remove(v) }}
                  onRemove={() => {
                    setValues(values.filter((x) => x !== v));
                    setStatus(text.removedOne(v));
                    if (values.length === 1) requestAnimationFrame(() => input.current?.focus());
                  }}
                >
                  {v}
                </Tag>
              ))}
            </TagGroup>
          ) : null
        }
      >
        <input
          ref={setRefs}
          type="text"
          {...rest}
          id={field.id}
          aria-invalid={field.invalid || undefined}
          aria-required={field.required || undefined}
          aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
          disabled={field.disabled}
          placeholder={values.length ? undefined : placeholder}
          value={draft}
          className={cn(fieldControlClasses(), "w-0 min-w-[30%] self-center", colours.text.fg)}
          onChange={(event) => {
            const v = event.target.value;
            if (SPLIT.test(v)) add(v);
            else {
              setDraft(v);
              if (entryError) setEntryError(undefined);
            }
          }}
          onPaste={(event) => {
            onPaste?.(event);
            const pasted = event.clipboardData.getData("text");
            if (!SPLIT.test(pasted)) return;
            event.preventDefault();
            add(draft + pasted);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            if (event.key === "Enter") {
              if (!draft.trim()) return;
              event.preventDefault();
              add(draft);
            } else if (event.key === "Backspace" && !draft && values.length) {
              const last = lastTag();
              if (last) {
                event.preventDefault();
                last.focus();
              }
            } else if (event.key === "Escape" && draft) {
              setDraft("");
              setEntryError(undefined);
            }
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (draft.trim()) add(draft);
          }}
        />
      </FieldBox>
      {name && !field.disabled ? values.map((v) => <input key={v} type="hidden" name={name} form={form} value={v} />) : null}
      <span role="status" className="sr-only">
        {status}
      </span>
    </>
  );
});

/**
 * A labelled field for several free values, each a removable sm Tag in the box: the label above,
 * the hint (or the error in its place) under it; an optional field's label ends with "(Optional)".
 * className is layout only (margin, grid placement, width).
 */
export const TagInput = React.forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  { label, hint, error, required = false, hideNecessity = false, invalid, disabled = false, id, className, style, value, defaultValue, onValueChange, ...props },
  ref,
) {
  const [own, setOwn] = React.useState<string[]>(defaultValue ?? []);
  const [entryError, setEntryError] = React.useState<string | undefined>();
  const values = value ?? own;
  return (
    <Field
      label={label}
      hint={hint}
      error={error ?? entryError}
      required={required}
      hideNecessity={hideNecessity}
      invalid={invalid}
      disabled={disabled}
      controlId={id}
      className={className}
      style={style}
    >
      <TagInputControl
        ref={ref}
        {...props}
        values={values}
        entryError={entryError}
        setEntryError={setEntryError}
        setValues={(next) => {
          if (value === undefined) setOwn(next);
          onValueChange?.(next);
        }}
      />
    </Field>
  );
});
