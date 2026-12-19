"use client";

/**
 * RSSB Toast: a short notice of the result of something the person just did ("Statement
 * downloaded", "Bank details saved"), shown for a few seconds in the corner of the screen.
 *
 *   // once, around the app (app/layout.tsx):
 *   <ToastProvider>{children}</ToastProvider>
 *
 *   // anywhere inside it:
 *   const { toast } = useToast();
 *   toast({ tone: "success", title: "Bank details saved" });
 *   toast({ tone: "info", title: "Dependant removed", action: { label: "Undo", onClick: restore } });
 *
 * A toast confirms; it never carries the only copy of something the person needs. An error that
 * stops a task is also shown where it happened (an Alert, a field error, the Error summary): the
 * toast only points at it.
 *
 * Behaviour: toasts stack in a "Notifications" region at the bottom right (bottom, full width,
 * below breakpoint-sm), newest last, at most `max` (3) at once. Each is announced once through a
 * live region that is always in the page: role="status" (polite) for info, success and warning,
 * role="alert" (assertive) for error. Info and success close after `duration` (6 s); a warning or a
 * toast with an action after 10 s; an error stays until it is dismissed. Every timer pauses while
 * the pointer is over the region, while focus is in it, and while the tab is hidden. F8 moves focus
 * to the newest toast; Escape closes the focused toast and focus goes back where it was.
 *
 * Needs: the RSSB Button and Icon (button.tsx, icon.tsx + icon-data.ts), the RSSB tokens (tokens.css)
 * and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Nothing to install.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";

/** The meaning: info (default), success, warning or error. */
export type ToastTone = "info" | "success" | "warning" | "error";
/** @deprecated Use ToastTone. Removed in the next minor version. */
export type ToastVariant = ToastTone;

/**
 * Colour classes per tone, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. A toast floats over any content, so every tone is the raised
 * surface (bg-raised + shadow-float, DESIGN.md elevation) with a border-default edge; the meaning is
 * the status icon in its status colour (toastIconColours) and the hidden status word, never the fill.
 */
const colours: Record<ToastTone, { bg: string; fg: string; border: string }> = {
  info: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  success: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  warning: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
  error: {
    bg: "bg-raised",
    fg: "text-primary",
    border: "border-default",
  },
};

/** The status icon of each tone (one icon per meaning, as Badge and Alert). */
export const toastIcons: Record<ToastTone, IconName> = {
  info: "status-info",
  success: "status-success",
  warning: "status-warning",
  error: "status-error",
};

/** The icon colour of each tone: the status text token, 3:1 or more on bg-raised. */
export const toastIconColours: Record<ToastTone, string> = {
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
};

/** The words a toast prints or reads out, for the translation files. */
export type ToastText = {
  /** Read before an info toast (visually hidden, and in the announcement). */
  info: string;
  /** Read before a success toast. */
  success: string;
  /** Read before a warning toast. */
  warning: string;
  /** Read before an error toast. */
  error: string;
  /** The accessible name of each toast's close button. */
  dismiss: string;
  /** The name of the region that holds the toasts (a landmark: F8 moves to it). */
  region: string;
};

export const defaultToastText: ToastText = {
  info: "Information",
  success: "Success",
  warning: "Warning",
  error: "Error",
  dismiss: "Dismiss",
  region: "Notifications",
};

/* Measured on Untitled UI's notification and AlignUI's notification (14/20 text, a 20 icon 12
   before it, 16 padding, 12 radius, 400 wide): space-16 padding, radius-lg, space-12 between the
   icon and the text, space-4 between title and description, space-12 above the action. */
const base = "pointer-events-auto flex w-full items-start gap-12 rounded-lg border p-16 font-sans text-caption-regular shadow-float";

export type ToastProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The meaning: info (default), success for something done, warning for something to check, error for something that failed (also shown where it happened). */
  tone?: ToastTone;
  /** @deprecated Use tone. Removed in the next minor version. */
  variant?: ToastTone;
  /** What happened, in a few words, sentence case, no full stop ("Statement downloaded"). */
  title: React.ReactNode;
  /** One optional sentence more ("Sent to your email, mugisha@example.rw"). */
  description?: React.ReactNode;
  /** One Button, variant="link" size="sm", to act on it at once ("Undo", "View claim"). The same action must exist elsewhere on the page. */
  action?: React.ReactNode;
  /** Shows the close button; called when it is pressed. useToast sets it for you. */
  onDismiss?: () => void;
  /** Words for the translation files: the hidden status word and the close button's name. */
  text?: Partial<ToastText>;
};

/** One toast, as drawn in the Notifications region. Use useToast to show one; render Toast yourself only in a static layout. */
export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(function Toast(
  { tone: toneProp, variant, title, description, action, onDismiss, text, className, ...props },
  ref,
) {
  const words = { ...defaultToastText, ...text };
  // variant is the deprecated name of tone, kept for one release; tone wins.
  const tone = toneProp ?? variant ?? "info";
  const c = colours[tone] ?? colours.info;
  return (
    <div ref={ref} data-rssb="toast" data-tone={tone} className={cn(base, c.bg, c.fg, c.border, className)} {...props}>
      <span aria-hidden="true" className={cn("flex shrink-0", toastIconColours[tone])}>
        <Icon name={toastIcons[tone] ?? toastIcons.info} size={20} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-4 break-words">
        <p className="text-caption-bold">
          <span className="sr-only">{`${words[tone]}: `}</span>
          {title}
        </p>
        {description ? <p className="text-secondary">{description}</p> : null}
        {action ? <div className="mt-8 flex flex-wrap items-center gap-16">{action}</div> : null}
      </div>
      {onDismiss ? (
        <Button variant="ghost" size="sm" iconOnly aria-label={words.dismiss} className="-my-8 -mr-8 shrink-0" onClick={onDismiss}>
          <Icon name="close" />
        </Button>
      ) : null}
    </div>
  );
});

// ---- Provider and hook ---------------------------------------------------------------------------

/** What toast() takes. */
export type ToastOptions = {
  /** The meaning: info (default), success, warning or error. */
  tone?: ToastTone;
  /** @deprecated Use tone. Removed in the next minor version. */
  variant?: ToastTone;
  /** What happened, in a few words ("Statement downloaded"). Plain text: it is also what is announced. */
  title: string;
  /** One optional sentence more, plain text. */
  description?: string;
  /** One action, drawn as a link Button. The toast closes after it runs. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it closes. Defaults: info and success 6000, warning or with an action 10000, error Infinity (stays until dismissed). */
  duration?: number;
  /** An id of your own: calling toast() again with it replaces that toast instead of adding one. */
  id?: string;
};

type ToastRecord = Required<Pick<ToastOptions, "tone" | "title" | "id">> & Omit<ToastOptions, "tone" | "variant" | "title" | "id"> & { duration: number };

type ToastApi = {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  /** Closes the toast with this id, or every toast when left out. */
  dismiss: (id?: string) => void;
};

const ToastContext = React.createContext<ToastApi | null>(null);

/** The toast() and dismiss() functions of the nearest ToastProvider. */
export function useToast(): ToastApi {
  const api = React.useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside <ToastProvider>.");
  return api;
}

export type ToastProviderProps = {
  children: React.ReactNode;
  /** Milliseconds an info or success toast stays (6000). Warnings and toasts with an action stay at least 10000; errors stay until dismissed. */
  duration?: number;
  /** Toasts shown at once (3). A new one past the limit closes the oldest that is not an error. */
  max?: number;
  /** Words for the translation files. */
  text?: Partial<ToastText>;
};

const LONG = 10000;
let counter = 0;

/** Holds the toasts of the app and draws them in a "Notifications" region. Put it once around the app. */
export function ToastProvider(props: ToastProviderProps) {
  const { children } = props;
  const duration = props.duration ?? 6000;
  const max = props.max ?? 3;
  const words = { ...defaultToastText, ...props.text };
  const [toasts, setToasts] = React.useState<ToastRecord[]>([]);
  const [paused, setPaused] = React.useState(false);
  const hovered = React.useRef(false);
  const focused = React.useRef(false);
  const politeRef = React.useRef<HTMLDivElement>(null);
  const assertiveRef = React.useRef<HTMLDivElement>(null);
  const regionRef = React.useRef<HTMLElement>(null);
  /** Where focus was before it entered the region (F8 or Tab), to return it when a toast closes. */
  const returnTo = React.useRef<HTMLElement | null>(null);

  const syncPause = React.useCallback(() => setPaused(hovered.current || focused.current || document.visibilityState === "hidden"), []);
  React.useEffect(() => {
    document.addEventListener("visibilitychange", syncPause);
    return () => document.removeEventListener("visibilitychange", syncPause);
  }, [syncPause]);

  /* Announce through live regions that are always in the page: a region added together with its
     text is not read reliably. Clear first, then write, so the same words twice are read twice. */
  const announce = React.useCallback(
    (t: ToastRecord) => {
      const el = t.tone === "error" ? assertiveRef.current : politeRef.current;
      if (!el) return;
      const message = `${words[t.tone]}: ${t.title}.${t.description ? ` ${t.description}` : ""}`;
      el.textContent = "";
      window.setTimeout(() => {
        el.textContent = message;
      }, 100);
    },
    [words.info, words.success, words.warning, words.error],
  );

  const dismiss = React.useCallback((id?: string) => {
    setToasts((list) => (id === undefined ? [] : list.filter((t) => t.id !== id)));
  }, []);

  const toast = React.useCallback(
    (o: ToastOptions) => {
      // variant is the deprecated name of tone, kept for one release; tone wins.
      const { variant, ...rest } = o;
      const tone = o.tone ?? variant ?? "info";
      const id = o.id ?? `rssb-toast-${++counter}`;
      const auto = tone === "error" ? Infinity : tone === "warning" || o.action ? Math.max(duration, LONG) : duration;
      const record: ToastRecord = { ...rest, tone, id, duration: o.duration ?? auto };
      setToasts((list) => {
        const without = list.filter((t) => t.id !== id);
        const next = [...without, record];
        // Past the limit, close the oldest toast that is not an error (it has been announced).
        while (next.length > max) {
          const i = next.findIndex((t) => t.tone !== "error" && t.id !== id);
          next.splice(i === -1 ? 0 : i, 1);
        }
        return next;
      });
      announce(record);
      return id;
    },
    [announce, duration, max],
  );

  /** Close one toast from inside the region; keep focus on the page. */
  const close = React.useCallback(
    (id: string) => {
      const region = regionRef.current;
      if (region && region.contains(document.activeElement)) {
        const others = Array.from(region.querySelectorAll<HTMLElement>("[data-toast-id]")).filter((n) => n.dataset.toastId !== id);
        const next = others[others.length - 1]?.querySelector<HTMLElement>("button");
        if (next) next.focus();
        else {
          const back = returnTo.current;
          focused.current = false;
          if (back && back.isConnected) back.focus();
        }
      }
      dismiss(id);
    },
    [dismiss],
  );

  // F8 moves focus to the newest toast (as Radix and Sonner do); the region is a landmark too.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "F8" || event.altKey || event.ctrlKey || event.metaKey) return;
      const region = regionRef.current;
      const items = region?.querySelectorAll<HTMLElement>("[data-toast-id]");
      const newest = items?.[items.length - 1];
      if (!newest) return;
      event.preventDefault();
      newest.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    if (toasts.length === 0) {
      hovered.current = false;
      focused.current = false;
      syncPause();
    }
  }, [toasts.length, syncPause]);

  const api = React.useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div ref={politeRef} role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-rssb-toast-announcer="polite" />
      <div ref={assertiveRef} role="alert" aria-live="assertive" aria-atomic="true" className="sr-only" data-rssb-toast-announcer="assertive" />
      {toasts.length > 0 ? (
        <section
          ref={regionRef}
          aria-label={words.region}
          data-rssb="toast-region"
          data-paused={paused ? "" : undefined}
          className="pointer-events-none fixed inset-x-16 bottom-16 z-toast sm:bottom-24 sm:left-auto sm:right-24 sm:w-full sm:max-w-measure-narrow"
          onPointerEnter={() => {
            hovered.current = true;
            syncPause();
          }}
          onPointerLeave={() => {
            hovered.current = false;
            syncPause();
          }}
          onFocus={(event) => {
            const from = event.relatedTarget as HTMLElement | null;
            if (from && !event.currentTarget.contains(from)) returnTo.current = from;
            else if (!from && !focused.current) returnTo.current = null;
            focused.current = true;
            syncPause();
          }}
          onBlur={(event) => {
            if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
            focused.current = false;
            syncPause();
          }}
        >
          <ol className="flex flex-col gap-8">
            {toasts.map((t) => (
              <ToastItem key={t.id} record={t} paused={paused} onClose={close} text={props.text} />
            ))}
          </ol>
        </section>
      ) : null}
    </ToastContext.Provider>
  );
}

type ToastItemProps = { record: ToastRecord; paused: boolean; onClose: (id: string) => void; text?: Partial<ToastText> };

/** One toast in the region: its own timer (paused with the region), Escape to close, enter motion. */
function ToastItem({ record, paused, onClose, text }: ToastItemProps) {
  const [shown, setShown] = React.useState(false);
  const remaining = React.useRef(record.duration);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  React.useEffect(() => {
    remaining.current = record.duration;
  }, [record]);
  React.useEffect(() => {
    if (paused || !Number.isFinite(remaining.current)) return;
    const started = Date.now();
    const timer = window.setTimeout(() => onClose(record.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [paused, record, onClose]);

  const action = record.action;
  return (
    <li
      tabIndex={-1}
      data-toast-id={record.id}
      data-shown={shown ? "" : undefined}
      className="translate-y-8 opacity-0 outline-none transition duration-fast ease-standard focus-visible:focus-ring data-[shown]:translate-y-0 data-[shown]:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none rounded-lg"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          onClose(record.id);
        }
      }}
    >
      <Toast
        tone={record.tone}
        title={record.title}
        description={record.description}
        text={text}
        onDismiss={() => onClose(record.id)}
        action={
          action ? (
            <Button
              variant="link"
              size="sm"
              onClick={() => {
                action.onClick();
                onClose(record.id);
              }}
            >
              {action.label}
            </Button>
          ) : undefined
        }
      />
    </li>
  );
}
