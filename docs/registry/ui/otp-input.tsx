"use client";

/**
 * RSSB OtpInput: the field for a one-time code sent by SMS or got by dialling a USSD code
 * (signing in, confirming a payment, confirming a phone number, resetting a password).
 *
 * ONE native <input> (type text, autoComplete="one-time-code", inputMode numeric, pattern,
 * maxLength = length) drawn as one cell per character. One input keeps paste, SMS autofill,
 * password managers and screen readers working: a screen reader hears one field with its label
 * and hint. The cells are decorative (aria-hidden) and drawn above the transparent input; the
 * active cell shows the focus look and a caret bar.
 *
 * Built on the RSSB Field parts (field.tsx): FieldLabel, FieldHint and FieldError in the field
 * order (label, the cells, then the hint or the error in its place), with the ids wired. OtpInput
 * lays them out itself so a hintAction ("Change number") sits beside the hint without being read as
 * part of it.
 * Native input attributes pass through (name, id, autoFocus, onChange, onBlur, required, form,
 * aria-*), and the ref is the <input>.
 *
 * OtpResend is the countdown and the "Send a new code" Button that goes in the resend slot.
 * FieldTextProvider (field.tsx) sets the words both parts show or announce, from the translation
 * files, with the words of every other RSSB form control.
 *
 * Needs: field.tsx, button.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FieldError, FieldHint, FieldLabel, useFieldset, useFieldText } from "./field";

/** Cell sizes: md 40, lg 48 (the control heights, as Button and Input). No sm: a code is never typed in a dense table. */
export type OtpInputSize = "md" | "lg";

/** What a code may hold: digits only (default), or letters and digits. */
export type OtpCharset = "numeric" | "alphanumeric";

/* ---- Colours ---------------------------------------------------------------------------------- */

/**
 * Colour classes of a cell per state: each class is a semantic colour token of the same name.
 * npm run check:contrast reads this table: the digit on the fill 4.5:1, the focus ring 3:1; the
 * resting edge is border-soft, the light edge every control shares (held to the visible minimum,
 * not 3:1: hover and focus border-primary and error border-error carry the strong signal), with
 * the field box's shadow-control lift. The cells use these exact classes.
 *
 * Not in the table, because its checks do not fit them (they are checked elsewhere):
 * - Disabled cells: bg-subtle fill, border-soft-disabled edge, text-neutral-disabled digit
 *   (the field box's disabled look; check:contrast checks text-neutral-disabled on bg-subtle at
 *   3:1 as a forced pair; a disabled edge is exempt, as on Button and Input).
 * - Verifying cells: the same bg-subtle fill and text-neutral-disabled digit (the busy look: the
 *   code is being checked and cannot be typed over), border-soft edge kept, no shadow.
 * - The caret bar: bg-current, so it takes the cell's text-primary.
 */
type CellColours = { bg: string; fg: string; border: string; shadow?: string };
type CellPart = "cell" | "hover" | "active" | "error" | "selected";

const colours: Record<CellPart, CellColours> = {
  /* A cell at rest, empty or holding a character. */
  cell: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    shadow: "shadow-control",
  },
  /* Pointer over the code (enabled, not verifying, no error): every cell's edge turns primary. */
  hover: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "group-hover/otp:border-primary",
  },
  /* The cell that takes the next character while the input has focus: primary edge and the focus ring. */
  active: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "group-focus-within/otp:border-primary",
  },
  /* error (or invalid): every cell red-edged; the active cell keeps the red edge and adds the ring. */
  error: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
  /* The whole code selected (select all, or a double tap): the filled cells show the selection. */
  selected: {
    bg: "group-focus-within/otp:bg-primary-subtle",
    fg: "text-primary",
    border: "group-focus-within/otp:border-primary",
  },
};

/* ---- Sizes ------------------------------------------------------------------------------------ */

/*
 * Cell width and character type by size: md 40 square with highlight-medium (18/24), lg 48 square
 * with feature-bold (24/32), the control heights. In a column narrower than the row, the cells
 * shrink evenly (aspect-square keeps them square) down to 40 (control-md-height; 32 for 8
 * characters, so 8 still fits a 360 phone); the row never wraps.
 */
const sizes: Record<OtpInputSize, string> = {
  md: "w-control-md-height text-highlight-medium",
  lg: "w-control-lg-height text-feature-bold",
};

/* The caret bar: 2 wide (space-2), about the character's height. */
const caretSizes: Record<OtpInputSize, string> = {
  md: "h-24",
  lg: "h-32",
};

const base = [
  "relative flex aspect-square shrink items-center justify-center rounded-md border font-sans",
  "transition-[border-color,background-color] duration-fast ease-standard motion-reduce:transition-none",
].join(" ");

/** Group sizes: 6 is 3 + 3 and 8 is 4 + 4 (easier to compare with the SMS); 4 and 5 stay one group. */
const GROUPS: Record<4 | 5 | 6 | 8, number[]> = { 4: [4], 5: [5], 6: [3, 3], 8: [4, 4] };

/** Keeps the characters a code may hold and cuts it to its length. */
function clean(raw: string, charset: OtpCharset, length: number) {
  return (charset === "numeric" ? raw.replace(/[^0-9]/g, "") : raw.replace(/[^0-9A-Za-z]/g, "")).slice(0, length);
}

/** Sets an input's value as the browser would, so React's onChange runs (paste goes through onChange too). */
function setNativeValue(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/* ---- Context for OtpResend -------------------------------------------------------------------- */

type OtpContextValue = { size: OtpInputSize; focus: () => void; clear: () => void };
const OtpContext = React.createContext<OtpContextValue | null>(null);

/* ---- OtpInput --------------------------------------------------------------------------------- */

const shown = (node: React.ReactNode) => node !== undefined && node !== null && node !== false && node !== "";

export type OtpInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "defaultValue" | "maxLength" | "minLength" | "pattern" | "inputMode" | "autoComplete" | "placeholder" | "readOnly" | "disabled" | "children" | "multiple" | "list" | "min" | "max" | "step" | "accept" | "capture" | "checked" | "defaultChecked" | "src" | "alt" | "width" | "height"
> & {
  /** What the code is, a noun phrase in sentence case: "Verification code". Visible above the cells unless hideLabel. */
  label: React.ReactNode;
  /** Where the code went, one short sentence under the cells: "We sent it to the number ending 4512". Read with the field. The error takes its place while there is one. */
  hint?: React.ReactNode;
  /** A link beside the hint that changes where the code goes ("Change number"). Not read as part of the hint. */
  hintAction?: React.ReactNode;
  /** The error, under the cells in place of the hint: "The code is not correct. Check the SMS and try again". Sets aria-invalid and red cell edges; the characters stay. The hintAction stays beside it. */
  error?: React.ReactNode;
  /** Number of characters: 4, 5, 6 (default) or 8. 6 is drawn 3 + 3, 8 is drawn 4 + 4. */
  length?: 4 | 5 | 6 | 8;
  /** Cell size: md 40 (desktop, beside md Buttons) or lg 48 (default: codes are mostly typed on phones). */
  size?: OtpInputSize;
  /** numeric (default): digits only, number keyboard. alphanumeric: letters and digits. */
  charset?: OtpCharset;
  /** The code, controlled. Pair with onValueChange. */
  value?: string;
  /** The starting code of an uncontrolled field. */
  defaultValue?: string;
  /** Runs with the cleaned code (only allowed characters, at most length) on every change, typed, pasted or filled in. */
  onValueChange?: (value: string) => void;
  /** Runs once when the last character arrives (typed, pasted or filled in from the SMS): start the check here. */
  onComplete?: (code: string) => void;
  /** The code is being checked: the cells turn busy (bg-subtle, faded characters) and read-only, focus stays, and "Checking the code" is announced. Pair with loading on the Verify Button. */
  verifying?: boolean;
  /** Unavailable (too many tries): bg-subtle cells, not focusable, not submitted. Say why and when to try again in the hint. */
  disabled?: boolean;
  /** Error look and aria-invalid without a message of its own. */
  invalid?: boolean;
  /** Keeps the label for screen readers only, when a heading right above already says what the code is ("Enter the code we sent you"). The hint stays visible. */
  hideLabel?: boolean;
  /** The resend part under the cells: an OtpResend (countdown, then a "Send a new code" Button). */
  resend?: React.ReactNode;
};

/**
 * A one-time code field: the label above one input drawn as cells, the hint (or the error in its
 * place) under them with an optional hintAction, then the optional resend part. className and
 * style go on the field (layout only).
 */
export const OtpInput = React.forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput(
  {
    label,
    hint,
    hintAction,
    error,
    length = 6,
    size = "lg",
    charset = "numeric",
    value: valueProp,
    defaultValue,
    onValueChange,
    onComplete,
    verifying = false,
    disabled = false,
    invalid: invalidProp,
    hideLabel = false,
    resend,
    id: idProp,
    className,
    style,
    onChange,
    onPaste,
    onSelect,
    onFocus,
    onBlur,
    "aria-describedby": describedByProp,
    ...rest
  },
  ref,
) {
  const fieldset = useFieldset();
  const text = useFieldText();
  const auto = React.useId();
  const id = idProp ?? `${auto}-otp`;
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const hasError = shown(error);
  const hasHint = !hasError && shown(hint);
  const hasAction = shown(hintAction);
  const invalid = hasError || (invalidProp ?? fieldset?.invalid ?? false);
  const off = disabled || Boolean(fieldset?.disabled);
  const busy = verifying && !off;

  const controlled = valueProp !== undefined;
  const [inner, setInner] = React.useState(() => clean(defaultValue ?? "", charset, length));
  const value = controlled ? clean(valueProp, charset, length) : inner;
  const valueRef = React.useRef(value);
  valueRef.current = value;

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [allSelected, setAllSelected] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const commit = React.useCallback(
    (next: string) => {
      const prev = valueRef.current;
      if (next === prev) return false;
      valueRef.current = next;
      if (!controlled) setInner(next);
      onValueChange?.(next);
      if (next.length === length) onComplete?.(next);
      return true;
    },
    [controlled, length, onValueChange, onComplete],
  );

  /* Caret at the end: the cells show the next character going last, so the caret never sits in the
     middle. Selecting the whole code is kept (typing or Backspace then replaces it). */
  const caretToEnd = (el: HTMLInputElement) => {
    const len = el.value.length;
    const all = len > 0 && el.selectionStart === 0 && el.selectionEnd === len;
    setAllSelected(all);
    if (!all && (el.selectionStart !== len || el.selectionEnd !== len)) {
      try {
        el.setSelectionRange(len, len);
      } catch {
        /* not focusable now */
      }
    }
  };

  const context = React.useMemo<OtpContextValue>(
    () => ({
      size,
      focus: () => inputRef.current?.focus(),
      clear: () => {
        commit("");
      },
    }),
    [size, commit],
  );

  /* Announcements: "Checking the code" when a check starts; an error that arrives while the input has
     focus (after a check, or the code expiring) is read out, since a changed description is not. */
  const focusedAt = React.useRef(0);
  React.useEffect(() => {
    // Cleared when the check ends, so the next "Checking the code" is spoken again.
    setAnnouncement(busy ? text.verifying : "");
  }, [busy, text.verifying]);
  const errorKey = hasError ? (typeof error === "string" ? error : "error") : "";
  React.useEffect(() => {
    if (!errorKey) return;
    const el = inputRef.current;
    // Focus just moved here (the product focused the field with its error): the screen reader reads
    // the label and the description, error first, so a status would say it twice.
    if (!el || document.activeElement !== el || performance.now() - focusedAt.current < 150) return;
    const message = document.getElementById(errorId)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    setAnnouncement(message);
  }, [errorKey, errorId]);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!GROUPS[length]) console.warn(`OtpInput: length must be 4, 5, 6 or 8 (got ${length}).`);
  }, [length]);

  const len: 4 | 5 | 6 | 8 = GROUPS[length] ? length : 6;
  const groups = GROUPS[len];
  /* The first cell of the second group: 8 more before it, so the groups are 16 apart. */
  const groupStart = new Set(groups.slice(0, -1).map((_, g) => groups.slice(0, g + 1).reduce((a, b) => a + b, 0)));
  const chars = value.split("");
  const active = Math.min(chars.length, length - 1);
  const typing = !off && !busy;

  const cell = (index: number) => {
    const ch = chars[index];
    const isActive = index === active && !off;
    const selected = allSelected && typing && ch !== undefined;
    const look = off
      ? "bg-subtle border-soft-disabled text-neutral-disabled"
      : busy
        ? "bg-subtle border-soft text-neutral-disabled"
        : invalid
          ? cn(colours.cell.shadow, colours.error.bg, colours.error.fg, colours.error.border)
          : cn(colours.cell.shadow, colours.cell.bg, colours.cell.fg, colours.cell.border, colours.hover.border, isActive && colours.active.border);
    return (
      <span
        key={index}
        data-otp="cell"
        data-active={isActive ? "" : undefined}
        data-filled={ch !== undefined ? "" : undefined}
        data-group={groups.length > 1 && index >= groups[0] ? 2 : 1}
        className={cn(base, sizes[size], len === 8 ? "min-w-32" : "min-w-control-md-height", groupStart.has(index) && "ms-8", look, isActive && "group-focus-within/otp:focus-ring", selected && cn(colours.selected.bg, colours.selected.border))}
      >
        {ch ?? null}
        {isActive && typing && ch === undefined && !allSelected ? (
          <span data-otp="caret" className={cn("hidden w-2 rounded-full bg-current group-focus-within/otp:block", caretSizes[size])} />
        ) : null}
      </span>
    );
  };

  const describedBy = [hasError && errorId, hasHint && hintId, describedByProp].filter(Boolean).join(" ") || undefined;

  return (
    <OtpContext.Provider value={context}>
      <div
        data-rssb="otp-input"
        data-size={size}
        data-length={length}
        data-invalid={invalid ? "" : undefined}
        data-disabled={off ? "" : undefined}
        data-verifying={busy ? "" : undefined}
        className={cn("grid min-w-0 gap-4", className)}
        style={style}
      >
        <FieldLabel id={labelId} htmlFor={id} hideNecessity visuallyHidden={hideLabel}>
          {label}
        </FieldLabel>

        {/* The input lies under the cells and spans them: a press anywhere on the code focuses it.
            Its text, caret and selection are transparent; the cells draw them. */}
        <div data-otp="cells" className={cn("group/otp relative flex min-w-0 max-w-full justify-self-start", off ? "cursor-not-allowed" : busy ? "cursor-default" : "cursor-text")}>
          <input
            ref={setRefs}
            {...rest}
            id={id}
            type="text"
            inputMode={charset === "numeric" ? "numeric" : "text"}
            autoComplete="one-time-code"
            pattern={charset === "numeric" ? "[0-9]*" : "[0-9A-Za-z]*"}
            maxLength={length}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            value={value}
            disabled={off || undefined}
            readOnly={busy || undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            data-otp="input"
            className={cn(
              "absolute inset-0 m-0 h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 font-sans text-content-regular outline-none",
              "text-transparent caret-transparent selection:bg-transparent [-webkit-text-fill-color:transparent]",
              // Browser autofill paints its own fill: hold it off so the gaps between cells stay clear.
              "[transition:background-color_86400s_step-end]",
              off ? "cursor-not-allowed" : busy ? "cursor-default" : "cursor-text",
            )}
            onChange={(event) => {
              const raw = event.target.value;
              const next = clean(raw, charset, length);
              if (raw !== next) event.target.value = next;
              if (!commit(next)) return;
              onChange?.(event);
            }}
            onPaste={(event) => {
              onPaste?.(event);
              const el = event.currentTarget;
              if (event.defaultPrevented || el.readOnly || el.disabled) return;
              // A pasted code may hold spaces, a dash or words ("417 698", "Your code is 417698"):
              // keep its characters and fill the cells, whatever maxLength would cut.
              event.preventDefault();
              const pasted = clean(event.clipboardData.getData("text"), charset, Number.MAX_SAFE_INTEGER);
              if (!pasted) return;
              const current = valueRef.current;
              const replace = pasted.length >= length || (el.selectionStart === 0 && el.selectionEnd === current.length);
              setNativeValue(el, (replace ? pasted : current + pasted).slice(0, length));
            }}
            onSelect={(event) => {
              onSelect?.(event);
              caretToEnd(event.currentTarget);
            }}
            onFocus={(event) => {
              onFocus?.(event);
              focusedAt.current = performance.now();
              // Tabbing in selects the whole value in some browsers: start at the end instead, so
              // Backspace removes the last character.
              const el = event.currentTarget;
              requestAnimationFrame(() => {
                if (document.activeElement !== el) return;
                const len = el.value.length;
                try {
                  el.setSelectionRange(len, len);
                } catch {
                  /* not focusable now */
                }
                setAllSelected(false);
              });
            }}
            onBlur={(event) => {
              onBlur?.(event);
              setAllSelected(false);
            }}
          />
          <div aria-hidden="true" className="pointer-events-none relative flex w-full items-start gap-8">
            {Array.from({ length: len }, (_, i) => cell(i))}
          </div>
        </div>

        {/* The line under the cells: the hint (or the error in its place), the hintAction beside it. */}
        {hasHint || hasError || hasAction ? (
          <div data-part="message" className="m-0 break-words font-sans text-caption-regular">
            {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
            {hasHint ? (
              <FieldHint id={hintId} className="inline">
                {hint}
              </FieldHint>
            ) : null}
            {hasHint && hasAction ? " " : null}
            {hasAction ? <span className="inline-block">{hintAction}</span> : null}
          </div>
        ) : null}

        {resend ? <div className="pt-12">{resend}</div> : null}
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </div>
    </OtpContext.Provider>
  );
});

/* ---- OtpResend -------------------------------------------------------------------------------- */

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export type OtpResendProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Seconds before a new code can be asked for, counted from when it appears and again after each new code. Default 60. */
  wait?: number;
  /** Sends a new code. While its promise runs the Button shows loading; when it resolves the code field is emptied and focused, "We sent you a new code" is announced and the wait starts again. */
  onResend: () => void | Promise<unknown>;
};

/**
 * The resend part, for OtpInput's resend slot: "You can ask for a new code in 0:45" while the wait
 * runs (shown every second, announced only at 1 minute, 30 seconds and the end), then a tertiary
 * Button "Send a new code" at the field's size. Never a disabled button with an unexplained wait.
 */
export function OtpResend({ wait = 60, onResend, className, ...props }: OtpResendProps) {
  const ctx = React.useContext(OtpContext);
  const text = useFieldText();
  const [left, setLeft] = React.useState(Math.max(0, Math.round(wait)));
  const [sending, setSending] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const [round, setRound] = React.useState(0);
  const leftRef = React.useRef(left);
  const focusAfter = React.useRef(false);

  // The countdown: from wait to 0 against the clock (not by counting ticks), restarted each round.
  React.useEffect(() => {
    const total = Math.max(0, Math.round(wait));
    const deadline = Date.now() + total * 1000;
    leftRef.current = total;
    setLeft(total);
    if (total === 0) return;
    const timer = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      const prev = leftRef.current;
      if (next === prev) return;
      leftRef.current = next;
      setLeft(next);
      if (next === 0) {
        setStatus(text.resendReady);
        window.clearInterval(timer);
      } else if (prev > 30 && next <= 30) setStatus(text.resendInThirtySeconds);
      else if (prev > 60 && next <= 60) setStatus(text.resendInOneMinute);
    }, 250);
    return () => window.clearInterval(timer);
    // Words changing mid-wait do not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wait, round]);

  // After a new code: the Button is gone, so focus goes to the code field (the next thing to do).
  React.useEffect(() => {
    if (!focusAfter.current) return;
    focusAfter.current = false;
    ctx?.focus();
  }, [round, ctx]);

  const send = async () => {
    if (sending) return;
    setSending(true);
    try {
      await onResend();
    } catch {
      // The product says what went wrong (an error on the field); the Button stays.
      setSending(false);
      return;
    }
    setSending(false);
    ctx?.clear();
    focusAfter.current = true;
    setStatus(text.resendSent);
    setRound((r) => r + 1);
  };

  return (
    <div {...props} data-rssb="otp-resend" className={cn("flex flex-wrap items-center gap-8", className)}>
      {left > 0 ? (
        <p className="m-0 font-sans text-caption-medium text-muted">{text.resendWait.replace("{time}", clock(left))}</p>
      ) : (
        <Button variant="tertiary" size={ctx?.size ?? "md"} loading={sending} onClick={send}>
          {text.resendAction}
        </Button>
      )}
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
