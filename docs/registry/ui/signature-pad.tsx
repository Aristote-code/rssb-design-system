"use client";

/**
 * RSSB SignaturePad: where a member, an employer or a doctor signs a claim or a declaration on
 * screen. Draw with a finger, a pen or the mouse, or type your full name instead (the way for
 * anyone who cannot draw: keyboard, screen reader, a tremor). The product gets a PNG.
 *
 *   label     the field label above (FieldLabel), the Draw / Type switch at the end of its line
 *             (SegmentedControl sm)
 *   pad       radius-lg, a 1px border-soft edge on bg-surface (the field edge every control
 *             rests on), 5:2, a border-default baseline 32 above the bottom with the hint "Sign
 *             above the line" (caption-regular text-muted) until something is drawn. The ink is
 *             text-primary on screen, drawn with pointer events (mouse, pen, touch; pressure
 *             widens a pen's stroke), smoothed with quadratic curves. Hover and focus of the
 *             typed field give border-primary; an error gives border-error and the message under it
 *   typed     an Input for the full name; the pad shows it in heading-4 as the signature
 *   actions   Undo (ghost sm, undo: the last stroke) and Clear (ghost sm), under the pad at its end
 *
 * The PNG (onSignatureChange, and a hidden input with `name`) is drawn again off screen at twice
 * the pad size in the bg-qr paper and text-qr ink, the same in both themes, so a document signed in
 * the dark theme still prints dark on white. Strokes are kept as points relative to the pad, so
 * a resize or rotate redraws them where they were.
 *
 * Anatomy: no AlignUI or Untitled signature component; built from the field box (border-soft,
 * radius-lg as a large field), the FileUpload drop zone's proportions and Untitled's text editor
 * footer (count and actions under the box). See docs/_review/d11/measurements.md.
 *
 * Needs: field.tsx, input.tsx, segmented-control.tsx, button.tsx, icon.tsx and icon-data.ts, the
 * RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FieldError, FieldHint, FieldLabel } from "./field";
import { Input } from "./input";
import { SegmentedControl, SegmentedControlItem } from "./segmented-control";

/** draw: the pad. type: the full name typed. */
export type SignatureMode = "draw" | "type";

/** What the product gets: how it was signed, the PNG as a data URL, and the typed name. null when empty. */
export type SignatureValue = { mode: SignatureMode; dataUrl: string; name?: string } | null;

/** Every word the SignaturePad says. English by default; pass the translations. */
export type SignaturePadText = {
  draw: string;
  type: string;
  /** Inside the pad until something is drawn. */
  placeholder: string;
  /** The pad's name for screen readers. */
  padLabel: string;
  /** The typed name field's label. */
  nameLabel: string;
  undo: string;
  clear: string;
  /** Announced when the signature changes: "Signature added", "Signature cleared". */
  added: string;
  cleared: string;
};

export const defaultSignaturePadText: SignaturePadText = {
  draw: "Draw",
  type: "Type",
  placeholder: "Sign above the line",
  padLabel: "Signature drawing area. To sign with the keyboard, choose Type",
  nameLabel: "Your full name",
  undo: "Undo",
  clear: "Clear",
  added: "Signature added",
  cleared: "Signature cleared",
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   pad       the drawing area at rest, its hover edge, disabled
 *   invalid   the pad in error
 *   ink       the strokes on screen (and the typed name)
 *   baseline  the line to sign on, and the placeholder under it
 *   paper     the exported PNG: ink on paper, the same in both themes (bg-qr, text-qr)
 */
const colours = {
  pad: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    bgHover: "hover:bg-surface",
    bgDisabled: "bg-subtle",
    fgDisabled: "text-neutral-disabled",
    borderDisabled: "border-soft-disabled",
  },
  invalid: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
  ink: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  baseline: {
    bg: "bg-surface",
    fg: "text-muted",
    border: "border-default",
  },
  paper: {
    bg: "bg-qr",
    fg: "text-qr",
  },
};

type Point = { x: number; y: number; p: number };
type Stroke = Point[];

/* The CSS value of a token, read from the page (canvas drawing needs a colour, not a class). */
function token(el: Element, name: string) {
  return getComputedStyle(el).getPropertyValue(`--rssb-${name}`).trim();
}

/* Draws strokes (points 0..1) into a canvas context of w x h CSS pixels. */
function paint(ctx: CanvasRenderingContext2D, strokes: Stroke[], w: number, h: number, ink: string, width: number) {
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of strokes) {
    if (s.length === 1) {
      ctx.beginPath();
      ctx.arc(s[0].x * w, s[0].y * h, (width * (0.5 + s[0].p)) / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1];
      const b = s[i];
      const prev = s[i - 2] ?? a;
      ctx.lineWidth = width * (0.5 + (a.p + b.p) / 2);
      ctx.beginPath();
      // Quadratic through the midpoints: smooth joins without lagging behind the pointer.
      ctx.moveTo(((prev.x + a.x) / 2) * w, ((prev.y + a.y) / 2) * h);
      ctx.quadraticCurveTo(a.x * w, a.y * h, ((a.x + b.x) / 2) * w, ((a.y + b.y) / 2) * h);
      ctx.stroke();
    }
  }
}

export type SignaturePadProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children" | "defaultValue"> & {
  /** What the signature confirms, a noun phrase: "Your signature", "Signature of the treating doctor". */
  label: React.ReactNode;
  /** One sentence under the pad: what signing means ("By signing you confirm the information is correct"). The error takes its place. */
  hint?: React.ReactNode;
  /** "Sign the declaration to send it", under the pad; the pad draws border-error. */
  error?: React.ReactNode;
  /** Called with the PNG and how it was made after each stroke, undo, clear or typed change; null when empty. */
  onSignatureChange?: (value: SignatureValue) => void;
  /** "draw" (default) or "type" to start with. */
  defaultMode?: SignatureMode;
  /** Leaves out Type: only when another accessible way to sign is on the same screen. */
  allowTyped?: boolean;
  /** Sends the PNG data URL with a form, in a hidden input of this name. */
  name?: string;
  /** Must be signed: no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  disabled?: boolean;
  /** The words, from the translation files. */
  text?: Partial<SignaturePadText>;
};

/** The label with the Draw / Type switch, the pad (or the name field), the message, then Undo and Clear. */
export const SignaturePad = React.forwardRef<HTMLDivElement, SignaturePadProps>(function SignaturePad(
  { label, hint, error, onSignatureChange, defaultMode = "draw", allowTyped = true, name, required = false, disabled = false, text: textProp, id, className, ...props },
  ref,
) {
  const t = { ...defaultSignaturePadText, ...textProp };
  const auto = React.useId().replace(/:/g, "");
  const base = id ?? `signature-${auto}`;
  const ids = { label: `${base}-label`, hint: `${base}-hint`, error: `${base}-error`, name: `${base}-name` };
  const [mode, setMode] = React.useState<SignatureMode>(allowTyped ? defaultMode : "draw");
  const [strokes, setStrokes] = React.useState<Stroke[]>([]);
  const [typed, setTyped] = React.useState("");
  const [dataUrl, setDataUrl] = React.useState("");
  const [announce, setAnnounce] = React.useState("");
  const padRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const live = React.useRef<Stroke | null>(null);
  const strokesRef = React.useRef(strokes);
  strokesRef.current = strokes;
  const hasError = error !== undefined && error !== null && error !== false && error !== "";
  const describedBy = hasError ? ids.error : hint ? ids.hint : undefined;
  const empty = mode === "draw" ? strokes.length === 0 : typed.trim() === "";

  /* Redraw the screen canvas at the device's pixel ratio. */
  const redraw = React.useCallback(() => {
    const canvas = canvasRef.current;
    const pad = padRef.current;
    if (!canvas || !pad) return;
    const r = pad.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    const all = live.current ? [...strokesRef.current, live.current] : strokesRef.current;
    paint(ctx, all, r.width, r.height, token(pad, disabled ? "text-neutral-disabled" : "text-primary"), 2.5);
  }, [disabled]);

  React.useEffect(() => {
    redraw();
    const pad = padRef.current;
    if (!pad || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => redraw());
    ro.observe(pad);
    return () => ro.disconnect();
  }, [redraw, strokes, mode]);

  /* The PNG: strokes or the typed name, at twice the pad size, text-qr ink on bg-qr paper. */
  const exportPng = React.useCallback(
    (list: Stroke[], name: string, m: SignatureMode): SignatureValue => {
      const pad = padRef.current;
      if (!pad) return null;
      if (m === "draw" ? list.length === 0 : name.trim() === "") return null;
      const r = pad.getBoundingClientRect();
      const scale = 2;
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(r.width * scale));
      c.height = Math.max(1, Math.round(r.height * scale));
      const ctx = c.getContext("2d");
      if (!ctx) return null;
      ctx.scale(scale, scale);
      ctx.fillStyle = token(pad, "bg-qr");
      ctx.fillRect(0, 0, r.width, r.height);
      const ink = token(pad, "text-qr");
      if (m === "draw") paint(ctx, list, r.width, r.height, ink, 2.5);
      else {
        const size = parseFloat(token(pad, "type-heading-4-size")) || 32;
        const family = getComputedStyle(pad).fontFamily;
        ctx.fillStyle = ink;
        ctx.textBaseline = "alphabetic";
        ctx.font = `${size}px ${family}`;
        ctx.fillText(name.trim(), 24, r.height - 40, r.width - 48);
      }
      return { mode: m, dataUrl: c.toDataURL("image/png"), ...(m === "type" ? { name: name.trim() } : {}) };
    },
    [],
  );

  const emit = (list: Stroke[], name: string, m: SignatureMode) => {
    const v = exportPng(list, name, m);
    setDataUrl(v?.dataUrl ?? "");
    onSignatureChange?.(v);
    setAnnounce(v ? t.added : t.cleared);
  };

  const point = (event: React.PointerEvent): Point => {
    const r = padRef.current!.getBoundingClientRect();
    // A pen reports pressure; a mouse 0.5 while pressed; touch often 0 or 1: keep a middle width.
    const p = event.pointerType === "pen" ? event.pressure : 0.5;
    return { x: (event.clientX - r.left) / r.width, y: (event.clientY - r.top) / r.height, p };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || mode !== "draw" || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer the browser no longer tracks: draw without capture.
    }
    live.current = [point(event)];
    redraw();
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!live.current) return;
    const events = typeof event.nativeEvent.getCoalescedEvents === "function" ? event.nativeEvent.getCoalescedEvents() : [];
    if (events.length) for (const e of events) live.current.push(point({ ...event, clientX: e.clientX, clientY: e.clientY, pressure: e.pressure, pointerType: e.pointerType } as React.PointerEvent));
    else live.current.push(point(event));
    redraw();
  };
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!live.current) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const next = [...strokesRef.current, live.current];
    live.current = null;
    setStrokes(next);
    emit(next, typed, "draw");
  };

  const undo = () => {
    if (mode === "type") {
      setTyped("");
      return emit([], "", "type");
    }
    const next = strokes.slice(0, -1);
    setStrokes(next);
    emit(next, typed, "draw");
  };
  const clear = () => {
    if (mode === "type") setTyped("");
    else setStrokes([]);
    emit([], "", mode);
  };

  const padClasses = cn(
    "relative w-full overflow-hidden rounded-lg border font-sans aspect-[5/2]",
    "transition-colors duration-fast ease-standard motion-reduce:transition-none",
    disabled ? cn(colours.pad.bgDisabled, colours.pad.borderDisabled, "cursor-not-allowed") : hasError ? cn(colours.invalid.bg, colours.invalid.border) : cn(colours.pad.bg, colours.pad.border, mode === "draw" && "cursor-crosshair hover:border-primary"),
  );

  return (
    <div ref={ref} {...props} id={id} data-rssb="signature-pad" data-mode={mode} data-empty={empty ? "" : undefined} className={cn("flex min-w-0 flex-col gap-4 font-sans", className)}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-8">
        <FieldLabel id={ids.label} required={required}>
          {label}
        </FieldLabel>
        {allowTyped ? (
          <SegmentedControl
            aria-label={typeof label === "string" ? `${label}: ${t.draw} / ${t.type}` : `${t.draw} / ${t.type}`}
            size="sm"
            value={mode}
            disabled={disabled}
            onValueChange={(v) => {
              const m = v as SignatureMode;
              setMode(m);
              emit(strokes, typed, m);
            }}
          >
            <SegmentedControlItem value="draw">{t.draw}</SegmentedControlItem>
            <SegmentedControlItem value="type">{t.type}</SegmentedControlItem>
          </SegmentedControl>
        ) : null}
      </div>
      {mode === "type" ? (
        <Input
          id={ids.name}
          label={t.nameLabel}
          value={typed}
          autoComplete="name"
          disabled={disabled}
          required={required}
          onChange={(event) => {
            setTyped(event.target.value);
            emit(strokes, event.target.value, "type");
          }}
          className="mb-8"
        />
      ) : null}
      <div
        ref={padRef}
        data-part="pad"
        role="img"
        aria-label={mode === "draw" ? t.padLabel : typed.trim() || t.placeholder}
        aria-describedby={describedBy}
        aria-invalid={hasError || undefined}
        className={cn(padClasses, "touch-none select-none")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {mode === "draw" ? <canvas ref={canvasRef} aria-hidden="true" data-part="canvas" className="absolute inset-0 size-full" /> : null}
        {mode === "type" && typed.trim() ? (
          <span aria-hidden="true" data-part="typed" className={cn("absolute inset-x-24 bottom-40 truncate text-heading-4", disabled ? "text-neutral-disabled" : colours.ink.fg)}>
            {typed.trim()}
          </span>
        ) : null}
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-x-24 bottom-32 border-b border-dashed", colours.baseline.border)} />
        {empty ? (
          <span aria-hidden="true" data-part="placeholder" className={cn("pointer-events-none absolute inset-x-24 bottom-8 text-caption-regular", colours.baseline.fg)}>
            {t.placeholder}
          </span>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {hasError ? <FieldError id={ids.error}>{error}</FieldError> : hint ? <FieldHint id={ids.hint}>{hint}</FieldHint> : null}
        <div className="flex justify-end gap-4">
          {mode === "draw" ? (
            <Button variant="ghost" size="sm" leadingIcon="undo" disabled={disabled || strokes.length === 0} onClick={undo}>
              {t.undo}
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" disabled={disabled || empty} onClick={clear}>
            {t.clear}
          </Button>
        </div>
      </div>
      {name ? <input type="hidden" name={name} value={dataUrl} disabled={disabled} /> : null}
      <span role="status" className="sr-only">
        {announce}
      </span>
    </div>
  );
});
