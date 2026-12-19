"use client";

/**
 * RSSB SearchField: a search box for a list, a table or a page: find a member by name or member ID,
 * filter a claims list, search the help centre.
 *
 * Built on the RSSB Field parts (field.tsx): a native <input type="search"> in the field box, the
 * magnifier at the start (decorative), Clear at the end once there is a value (the field's own
 * action, as tall as the box), and a label that stays for screen readers (hideLabel, default true)
 * while the placeholder says what can be searched. The whole search sits in a <search> landmark,
 * named by the label; landmark={false} drops the landmark for a search inside another one (a table
 * toolbar). When the search runs on submit, submitLabel adds an RSSB Button beside the box, inside
 * the landmark, at the same size; in a row too narrow for both it wraps under the box (the box keeps
 * search-field-min-width). A live search (filter as you type) has no button.
 *
 * Keyboard: Enter runs onSearch; Escape clears the value (focus stays in the box); Tab reaches
 * Clear after the box, and Clear puts focus back in the box. The browser's own clear button is
 * hidden so there is one Clear.
 *
 * Every native input attribute passes through (name, placeholder, autoComplete, inputMode,
 * maxLength, onChange ...), the value is controlled (value + onValueChange) or not (defaultValue),
 * and the ref is the <input>.
 *
 * Needs: field.tsx, button.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Field, FieldAction, FieldBox, fieldControlClasses, useFieldControl, useFieldText } from "./field";
import { Icon } from "./icon";

/* The same three sizes as Button and every RSSB control (ControlSize in field.tsx), declared here
   so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/** The look of the submit Button: primary when finding is the page's main action, else outline or secondary. */
export type SearchSubmitVariant = "primary" | "secondary" | "outline";

/**
 * Colour tokens of the SearchField's own parts (the box, label, hint and error colours are in
 * field.tsx). npm run check:contrast reads this table: each part on its fill, 4.5:1. The markup
 * draws the icons with the class of the token (text-icon-default, text-icon-strong).
 */
const colours = {
  /* The magnifier at the start of the box: decorative, on the box fill. Disabled: text-neutral-disabled on bg-subtle. */
  magnifier: {
    bg: "bg-surface",
    fg: "icon-default",
    bgDisabled: "bg-subtle",
    fgDisabled: "text-neutral-disabled",
  },
  /* Clear (an icon FieldAction): icon-strong on the box fill; the radius-sm square inside it fills bg-muted on hover. */
  clear: {
    bg: "bg-surface",
    fg: "icon-strong",
    bgHover: "bg-muted",
    fgHover: "icon-strong",
  },
};

/* Magnifier per size: 16 at sm, 20 at md and lg (as Button and Input). */
const iconSize: Record<ControlSize, 16 | 20> = { sm: 16, md: 20, lg: 20 };

/* The box and the submit Button share one row at the same size (both control-*-height tall). The
   box keeps at least search-field-min-width (192: about 13 characters typed beside the magnifier
   and Clear) or the whole row when the row is narrower; when the Button no longer fits beside
   that, it wraps under the box, space-8 below, at the start. */
const searchRow = "flex min-w-0 flex-wrap items-center gap-8";
const searchBox = "min-w-[min(100%,var(--rssb-search-field-min-width))] flex-1";

/* type="search" draws a clear button (and decorations) of its own in WebKit and Blink: hidden, so
   Clear is the only one. Safari's search look is reset by appearance-none. */
const nativeSearchReset = [
  "appearance-none",
  // No intrinsic width: the input grows into the box (flex-1) and never props a narrow row open.
  "w-0",
  "[&::-webkit-search-cancel-button]:hidden",
  "[&::-webkit-search-decoration]:hidden",
  "[&::-webkit-search-results-button]:hidden",
  "[&::-webkit-search-results-decoration]:hidden",
].join(" ");

/** The Search field's own words, from the translation files. English by default. */
export type SearchFieldText = {
  /** The accessible name of Clear: "Clear search", or what is searched ("Clear member search"). Left out, FieldTextProvider's clearSearch. */
  clear: string;
};
export const defaultSearchFieldText: SearchFieldText = {
  clear: "Clear search",
};

export type SearchFieldProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "defaultValue" | "required" | "readOnly" | "disabled" | "children"
> & {
  /** What is searched, specific and from the translation files ("Search members", "Search claims"). The search landmark and the input are named by it; it stays for screen readers when hideLabel is on. Never just "Search". */
  label: string;
  /** Keeps the label for screen readers only (default true): the magnifier and the placeholder show the purpose. Set false where the page does not already say what the box searches. */
  hideLabel?: boolean;
  /** One short sentence under the box: what matches, or a rule ("Searches names, member IDs and national ID numbers"). Rare. The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** The error message under the box, in place of the hint (rare: "Enter at least 3 characters"). Sets aria-invalid and border-error. Never for "no results": show that with the results. */
  error?: React.ReactNode;
  /** Error look and aria-invalid without a message of its own. */
  invalid?: boolean;
  /** sm 36, md 40 (default), lg 48: the Button heights. sm in pointer-first desktop table toolbars; lg on mobile screens. The submit Button takes the same size. */
  size?: ControlSize;
  /** The value, controlled. Pair with onValueChange. */
  value?: string;
  /** The starting value when uncontrolled. */
  defaultValue?: string;
  /** Runs with the new value on every change: typing, Clear and Escape. */
  onValueChange?: (value: string) => void;
  /** Runs the search: Enter in the box, or a press on the submit Button. Gets the value. */
  onSearch?: (value: string) => void;
  /** Runs after Clear or Escape empties the box (onValueChange has already run with ""). */
  onClear?: () => void;
  /** The Search field's own words (Clear's name), from the translation files. Without text.clear, Clear takes clearSearch from FieldTextProvider ("Clear search"), so one provider translates it. */
  text?: Partial<SearchFieldText>;
  /** @deprecated Use text.clear. Removed in the next minor version. */
  clearLabel?: string;
  /** The label of a submit Button beside the box, a verb ("Search", "Find member"). Leave it out for a live search that filters as people type. */
  submitLabel?: string;
  /** The submit Button's look: primary (default) when finding is the main action of the view; outline or secondary when the view already has a primary button. */
  submitVariant?: SearchSubmitVariant;
  /** Wraps the search in a <search> landmark named by the label (default true). Set false for a search inside another landmark that filters what is next to it, such as a table toolbar. */
  landmark?: boolean;
  /** Unavailable: no Clear, not focusable, the submit Button disabled too. Say why nearby. */
  disabled?: boolean;
};

type ControlProps = Omit<
  SearchFieldProps,
  "label" | "hideLabel" | "hint" | "error" | "invalid" | "disabled" | "landmark" | "className" | "style" | "size" | "text" | "clearLabel" | "submitVariant"
> & {
  size: ControlSize;
  clearName: string;
  submitVariant: SearchSubmitVariant;
};

/** The box, the native input, Clear and the submit Button, inside a Field. */
const SearchControl = React.forwardRef<HTMLInputElement, ControlProps>(function SearchControl(props, ref) {
  const {
    size,
    value,
    defaultValue,
    onValueChange,
    onSearch,
    onClear,
    clearName,
    submitLabel,
    submitVariant,
    onChange,
    onKeyDown,
    "aria-describedby": describedBy,
    autoComplete = "off",
    autoCapitalize = "off",
    autoCorrect = "off",
    spellCheck = false,
    enterKeyHint = "search",
    ...rest
  } = props;
  const field = useFieldControl();
  if (!field) throw new Error("SearchField: SearchControl must be inside a Field.");
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const controlled = value !== undefined;
  const [inner, setInner] = React.useState(defaultValue ?? "");
  const current = controlled ? value : inner;

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // An uncontrolled field goes back to its defaultValue when its form is reset.
  React.useEffect(() => {
    const form = inputRef.current?.form;
    if (controlled || !form) return;
    const reset = () => setInner(defaultValue ?? "");
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [controlled, defaultValue]);

  const update = (next: string) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };
  const clear = () => {
    update("");
    onClear?.();
  };

  const canClear = current !== "" && !field.disabled;
  const action = canClear ? (
    <FieldAction
      size={size}
      icon="close-circle"
      aria-label={clearName}
      aria-controls={field.id}
      // A pointer press keeps focus in the box; from the keyboard, focus goes back to the box below.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        clear();
        inputRef.current?.focus();
      }}
    />
  ) : undefined;

  const box = (
    <FieldBox
      size={size}
      invalid={field.invalid}
      disabled={field.disabled}
      action={action}
      className={submitLabel ? searchBox : undefined}
      start={
        <span aria-hidden="true" className={cn("inline-flex shrink-0", field.disabled ? "text-neutral-disabled" : "text-icon-default")}>
          <Icon name="search-normal" size={iconSize[size]} variant="twotone" />
        </span>
      }
    >
      <input
        ref={setRefs}
        {...rest}
        id={field.id}
        type="search"
        value={current}
        aria-invalid={field.invalid || undefined}
        aria-describedby={[field.describedBy, describedBy].filter(Boolean).join(" ") || undefined}
        disabled={field.disabled || undefined}
        autoComplete={autoComplete}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        spellCheck={spellCheck}
        enterKeyHint={enterKeyHint}
        data-rssb="search-input"
        className={cn(fieldControlClasses(), nativeSearchReset)}
        onChange={(event) => {
          onChange?.(event);
          update(event.target.value);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (event.key === "Escape" && current !== "") {
            // Escape empties the box and keeps focus; it stops here, so a dialog or menu listening
            // further up does not close as well.
            // With the box already empty, Escape goes on to whatever listens (a dialog, a menu).
            event.preventDefault();
            event.stopPropagation();
            clear();
          } else if (event.key === "Enter" && onSearch) {
            // The search is onSearch's: a form around the field is not submitted as well.
            event.preventDefault();
            onSearch(current);
          }
        }}
      />
    </FieldBox>
  );

  if (!submitLabel) return box;
  return (
    <div data-part="row" className={searchRow}>
      {box}
      <Button size={size} variant={submitVariant} disabled={field.disabled} className="shrink-0" onClick={() => onSearch?.(current)}>
        {submitLabel}
      </Button>
    </div>
  );
});

/**
 * A search box with a magnifier, Clear and search semantics, in a <search> landmark. The label is
 * for screen readers unless hideLabel is false; the placeholder says what can be searched.
 * className is layout only (margin, grid placement, width), on the landmark.
 */
export const SearchField = React.forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  {
    label,
    hideLabel = true,
    hint,
    error,
    invalid,
    size = "md",
    disabled = false,
    landmark = true,
    text: textProp,
    clearLabel,
    submitVariant = "primary",
    id,
    className,
    style,
    ...props
  },
  ref,
) {
  const fieldText = useFieldText();
  // Clear's name: text wins over the old clearLabel; then the form controls' words.
  const clear = textProp?.clear ?? clearLabel ?? fieldText.clearSearch;
  const auto = React.useId();
  const controlId = id ?? `${auto}-search`;
  // Field names its label `${controlId}-label`: the landmark takes its name from it.
  const labelId = `${controlId}-label`;

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (hideLabel && !props.placeholder) console.warn('SearchField: with a hidden label, give a placeholder that says what can be searched ("Member ID or name").');
    if (/^\s*search\s*$/i.test(label)) console.warn('SearchField: say what is searched in the label ("Search members", "Search claims"), not just "Search".');
    if (props.submitLabel && !props.onSearch) console.warn("SearchField: submitLabel adds a submit Button; pass onSearch to run the search.");
  }, [hideLabel, label, props.placeholder, props.submitLabel, props.onSearch]);

  const Root = landmark ? "search" : "div";
  return (
    <Root
      role={landmark ? "search" : undefined}
      aria-labelledby={landmark ? labelId : undefined}
      data-rssb="search-field"
      data-size={size}
      className={cn("block min-w-0", className)}
      style={style}
    >
      <Field label={label} hideLabel={hideLabel} hideNecessity hint={hint} error={error} invalid={invalid} disabled={disabled} controlId={controlId}>
        <SearchControl ref={ref} size={size} clearName={clear} submitVariant={submitVariant} {...props} />
      </Field>
    </Root>
  );
});
