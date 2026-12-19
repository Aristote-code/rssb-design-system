"use client";

/**
 * RSSB Alert: a message that stays on the page until it no longer applies, in two layouts.
 *
 * - `layout="inline"` (default), a callout inside the content: a tinted box beside the thing it is
 *   about ("Your November contribution is overdue", above the contributions table).
 * - `layout="banner"`, a full-width strip at the top of the page or of the main area, for a message
 *   about the whole service or account ("Planned maintenance on Saturday from 22:00").
 *
 *   <Alert tone="warning" title="November contribution overdue" actions={<Button variant="link" size="sm">Pay now</Button>}>
 *     Pay 45,000 RWF by 15 December to avoid a penalty.
 *   </Alert>
 *
 * The status is said four ways: the tinted fill, the status icon (one per meaning: status-info,
 * status-success, status-warning, status-error), a visually hidden word before the message
 * ("Warning:"), and the message itself. Static by default (no role): an alert that is on the page
 * when it loads is read in reading order. An alert that appears after an action sets `live`.
 *
 * Needs: the RSSB Button and Icon (button.tsx, icon.tsx + icon-data.ts), the RSSB tokens (tokens.css)
 * and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an
 * RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";

/** The meaning: info (default), success, warning or error. */
export type AlertTone = "info" | "success" | "warning" | "error";
/** @deprecated Use AlertTone. Removed in the next minor version. */
export type AlertVariant = AlertTone;
/** inline (default): a callout inside the content. banner: a full-width strip across the page. */
export type AlertLayout = "inline" | "banner";

/**
 * Colour classes per tone, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. The fill is the status's subtle tint (DESIGN.md: banners and
 * badges); title and message stay text-primary so long text reads at full contrast; the icon takes
 * the status text colour (alertIconColours). No edge: the tint and the icon mark the box. An alert
 * has no hover, pressed or disabled state of its own (its Buttons have theirs).
 */
const colours: Record<AlertTone, { bg: string; fg: string }> = {
  info: {
    bg: "bg-info-subtle",
    fg: "text-primary",
  },
  success: {
    bg: "bg-success-subtle",
    fg: "text-primary",
  },
  warning: {
    bg: "bg-warning-subtle",
    fg: "text-primary",
  },
  error: {
    bg: "bg-error-subtle",
    fg: "text-primary",
  },
};

/** The status icon of each tone (one icon per meaning, as Badge and Toast). */
export const alertIcons: Record<AlertTone, IconName> = {
  info: "status-info",
  success: "status-success",
  warning: "status-warning",
  error: "status-error",
};

/** The icon colour of each tone: the status text token on its own tint (4.5:1 or more). */
export const alertIconColours: Record<AlertTone, string> = {
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
};

/** The words an alert prints or reads out, for the translation files. */
export type AlertText = {
  /** Read before an info message (visually hidden). */
  info: string;
  /** Read before a success message (visually hidden). */
  success: string;
  /** Read before a warning (visually hidden). */
  warning: string;
  /** Read before an error (visually hidden). */
  error: string;
  /** The accessible name of the dismiss button. */
  dismiss: string;
};

export const defaultAlertText: AlertText = {
  info: "Information",
  success: "Success",
  warning: "Warning",
  error: "Error",
  dismiss: "Dismiss",
};

/* Inline, measured on AlignUI's large alert and Untitled UI's alert (14/20 text, a 20 icon 12 before
   it, 16 padding, 12 radius): space-16 padding, radius-lg, space-12 between the icon and the text,
   space-4 between the title and the message, space-12 above the actions. Banner: no radius, an edge
   under it (border-default), space-12 high and space-16 (space-24 from breakpoint-sm) across; the
   title runs into the message on one line, the actions sit at the end and wrap under the text when
   there is no room. */
const layouts: Record<AlertLayout, string> = {
  inline: "rounded-lg p-16",
  banner: "w-full border-b border-default px-16 py-12 sm:px-24",
};

const base = "flex items-start gap-12 font-sans text-caption-regular";

export type AlertProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The meaning: info (default) for something to know, success for something done, warning for something to act on soon, error for something that failed or blocks the task. */
  tone?: AlertTone;
  /** @deprecated Use tone. Removed in the next minor version. */
  variant?: AlertTone;
  /** inline (default): a callout beside the content it is about. banner: a full-width strip at the top of the page or main area, about the whole service or account. */
  layout?: AlertLayout;
  /** A short summary in sentence case, no full stop ("November contribution overdue"). Optional: a one-sentence alert needs none. */
  title?: React.ReactNode;
  /** The message: what happened and what to do, one or two sentences. */
  children?: React.ReactNode;
  /** One or two Buttons for what to do next: variant="link" size="sm" in an inline alert, size="sm" secondary or outline in a banner. Never the only way to do the task. */
  actions?: React.ReactNode;
  /** Shows a dismiss button (close icon) at the end. Called after the alert hides itself; focus moves to the next control on the page. Leave it out for an alert that must stay until the problem is fixed. */
  onDismiss?: () => void;
  /** Controlled visibility, with onDismiss. Leave it out and the alert hides itself when dismissed. */
  open?: boolean;
  /** "off" (default) for an alert that is on the page when it loads. "polite" (role="status") for a result that appears after an action; "assertive" (role="alert") only for an error that appears after an action and blocks the task. The alert must be in the page before its message changes. */
  live?: "off" | "polite" | "assertive";
  /** Words for the translation files: the hidden status word and the dismiss button's name. */
  text?: Partial<AlertText>;
};

const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]';

/** The control after the alert in the tab order, or the one before it, so dismissing never drops focus on the page body. */
function focusAround(el: HTMLElement) {
  const order = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (n) => n.tabIndex >= 0 && !el.contains(n) && !n.closest("[inert],[aria-hidden='true']") && n.getClientRects().length > 0,
  );
  const after = order.find((n) => el.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING);
  const before = order.filter((n) => el.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING).pop();
  (after ?? before)?.focus();
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { tone: toneProp, variant, layout = "inline", title, children, actions, onDismiss, open, live = "off", text, className, ...props },
  ref,
) {
  const words = { ...defaultAlertText, ...text };
  const [hidden, setHidden] = React.useState(false);
  const local = React.useRef<HTMLDivElement | null>(null);
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      local.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const shown = open ?? !hidden;
  if (!shown) return null;
  // variant is the deprecated name of tone, kept for one release; tone wins.
  const tone = toneProp ?? variant ?? "info";

  const c = colours[tone] ?? colours.info;
  const role = live === "assertive" ? "alert" : live === "polite" ? "status" : undefined;
  const banner = layout === "banner";
  const status = <span className="sr-only">{`${words[tone]}: `}</span>;

  const dismiss = onDismiss ? (
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      aria-label={words.dismiss}
      className="-my-8 -mr-8 shrink-0"
      onClick={() => {
        // Move focus first: the button is about to leave the page.
        if (local.current && local.current.contains(document.activeElement)) focusAround(local.current);
        if (open === undefined) setHidden(true);
        onDismiss();
      }}
    >
      <Icon name="close" />
    </Button>
  ) : null;

  return (
    <div
      ref={setRef}
      role={role}
      data-rssb="alert"
      data-tone={tone}
      data-layout={layout}
      className={cn(base, layouts[layout] ?? layouts.inline, c.bg, c.fg, className)}
      {...props}
    >
      <span aria-hidden="true" className={cn("flex shrink-0", alertIconColours[tone])}>
        <Icon name={alertIcons[tone] ?? alertIcons.info} size={20} />
      </span>
      {banner ? (
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-16 gap-y-8">
          <p className="min-w-0 flex-1 basis-full break-words sm:basis-0">
            {status}
            {title ? <span className="text-caption-bold">{title}</span> : null}
            {title && children ? " " : null}
            {children}
          </p>
          {actions ? <div className="flex flex-wrap items-center gap-8">{actions}</div> : null}
        </div>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col gap-4 break-words">
          {title ? (
            <p className="text-caption-bold">
              {status}
              {title}
            </p>
          ) : null}
          {children ? (
            <div>
              {title ? null : status}
              {children}
            </div>
          ) : null}
          {actions ? <div className="mt-8 flex flex-wrap items-center gap-x-16 gap-y-8">{actions}</div> : null}
        </div>
      )}
      {dismiss}
    </div>
  );
});
