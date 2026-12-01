"use client";

/**
 * RSSB EmailPreview: shows an email on a screen as the person will get it, for the docs and for a
 * back-office screen where staff check a message before it goes out.
 *
 * Anatomy: a bg-surface frame with a border-default edge and radius-xl (a page-level card). Its head:
 * the sender ("RSSB" and the address), the subject (content-bold), the first line the inbox shows
 * (the preheader, text-secondary), each a label and a value; then a SegmentedControl for the width
 * (Phone 360, Desktop 600) and, when the plain-text twin is given, a second one for the view (Email,
 * Plain text). Under a border-default line, on bg-canvas, the email itself: the HTML document in a
 * sandboxed iframe (no scripts, no forms, no top navigation), as wide as the chosen width and as tall
 * as the email, centred; the plain-text twin in a pre, in text-primary.
 *
 * The email is shown, never live: links inside it do not navigate (the sandbox blocks them). Light
 * or dark: colorScheme forces the email's own dark colours (its prefers-color-scheme block) so staff
 * can check both.
 *
 * Needs: segmented-control.tsx beside this file, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. The email comes from registry/email.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { SegmentedControl, SegmentedControlItem } from "./segmented-control";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs.
 *   frame  the card around the preview and its head
 *   label  the From, Subject and First line labels
 *   stage  the band the email sits on
 */
const colours = {
  frame: { bg: "bg-surface", fg: "text-primary", border: "border-default" },
  label: { bg: "bg-surface", fg: "text-secondary" },
  stage: { bg: "bg-canvas", fg: "text-primary" },
};

/** The two widths an email is checked at: a phone (360) and a desktop client (600, the email's own width). */
export type EmailPreviewWidth = "phone" | "desktop";

/** Every word the preview shows, from the translation files. English by default. */
export type EmailPreviewText = {
  from: string;
  subject: string;
  firstLine: string;
  width: string;
  phone: string;
  desktop: string;
  view: string;
  email: string;
  plainText: string;
  /** The iframe's name: "Email: <subject>". */
  frameTitle: (subject: string) => string;
};

export const defaultEmailPreviewText: EmailPreviewText = {
  from: "From",
  subject: "Subject",
  firstLine: "First line",
  width: "Width",
  phone: "Phone",
  desktop: "Desktop",
  view: "View",
  email: "Email",
  plainText: "Plain text",
  frameTitle: (subject) => `Email: ${subject}`,
};

const WIDTH: Record<EmailPreviewWidth, string> = {
  phone: "w-email-preview-phone-width",
  desktop: "w-email-preview-desktop-width",
};

/* The email's dark colours sit in @media (prefers-color-scheme: dark) { ... }. To show them whatever
   the device prefers, the block is unwrapped; to show light, it is dropped. */
function withScheme(html: string, scheme: "light" | "dark" | undefined) {
  if (!scheme) return html;
  return html.replace(/@media \(prefers-color-scheme: dark\)\{(.*?\})\}/s, (_, rules: string) => (scheme === "dark" ? rules : ""));
}

export type EmailPreviewProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** Who it is from, as the inbox shows it: { name: "RSSB", address: "no-reply@rssb.rw" }. */
  from: { name: string; address: string };
  /** The subject line. */
  subject: string;
  /** The first line the inbox shows beside the subject (the email's preheader). */
  preheader: string;
  /** The complete HTML document (EmailTemplate from registry/email). Shown in a sandboxed iframe. */
  html: string;
  /** The plain-text twin (toText). When given, a View control switches between the email and its text. */
  text?: string;
  /** The width at first: "desktop" (600, default) or "phone" (360). */
  defaultWidth?: EmailPreviewWidth;
  /** Force the email's light or dark colours (its own prefers-color-scheme block); left out, the device decides. */
  colorScheme?: "light" | "dark";
  /** The words, from the translation files; English by default. */
  labels?: Partial<EmailPreviewText>;
};

/** An email shown as the person will get it: sender, subject and first line, then the email in a sandboxed frame at phone or desktop width. */
export const EmailPreview = React.forwardRef<HTMLElement, EmailPreviewProps>(function EmailPreview(
  { from, subject, preheader, html, text, defaultWidth = "desktop", colorScheme, labels, className, ...props },
  ref,
) {
  const t = { ...defaultEmailPreviewText, ...labels };
  const [width, setWidth] = React.useState<EmailPreviewWidth>(defaultWidth);
  const [view, setView] = React.useState<"email" | "text">("email");
  const [height, setHeight] = React.useState<number | null>(null);
  const frame = React.useRef<HTMLIFrameElement | null>(null);
  const doc = React.useMemo(() => withScheme(html, colorScheme), [html, colorScheme]);

  // As tall as the email: measured once it has loaded, and again when the width changes it.
  const measure = React.useCallback(() => {
    const d = frame.current?.contentDocument;
    if (d?.documentElement) setHeight(Math.ceil(d.documentElement.scrollHeight));
  }, []);
  React.useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const d = el.contentDocument;
    if (!d) return;
    const ro = new ResizeObserver(measure);
    if (d.body) ro.observe(d.body);
    return () => ro.disconnect();
  }, [measure, width, doc, view]);

  const row = (label: string, value: React.ReactNode, part: string) => (
    <div data-part={part} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:gap-16">
      <dt className={cn("m-0 shrink-0 text-caption-medium sm:w-64", colours.label.fg)}>{label}</dt>
      <dd className="m-0 min-w-0 break-words">{value}</dd>
    </div>
  );

  return (
    <figure ref={ref} {...props} data-rssb="email-preview" data-width={width} data-view={view} className={cn("m-0 flex min-w-0 flex-col overflow-hidden rounded-xl border border-solid font-sans", colours.frame.bg, colours.frame.fg, colours.frame.border, className)}>
      <figcaption className="flex min-w-0 flex-col gap-16 p-16 sm:p-24">
        <dl className="m-0 flex min-w-0 flex-col gap-8 p-0 text-caption-regular">
          {row(
            t.from,
            <span>
              <span className="text-caption-bold">{from.name}</span> <span className={colours.label.fg}>&lt;{from.address}&gt;</span>
            </span>,
            "from",
          )}
          {row(t.subject, <span className="text-content-bold">{subject}</span>, "subject")}
          {row(t.firstLine, <span className={colours.label.fg}>{preheader}</span>, "first-line")}
        </dl>
        <div className="flex flex-wrap items-center gap-8">
          <SegmentedControl aria-label={t.width} size="sm" value={width} onValueChange={(v) => setWidth(v as EmailPreviewWidth)}>
            <SegmentedControlItem value="phone">{t.phone}</SegmentedControlItem>
            <SegmentedControlItem value="desktop">{t.desktop}</SegmentedControlItem>
          </SegmentedControl>
          {text ? (
            <SegmentedControl aria-label={t.view} size="sm" value={view} onValueChange={(v) => setView(v as "email" | "text")}>
              <SegmentedControlItem value="email">{t.email}</SegmentedControlItem>
              <SegmentedControlItem value="text">{t.plainText}</SegmentedControlItem>
            </SegmentedControl>
          ) : null}
        </div>
      </figcaption>
      <div data-part="stage" className={cn("flex min-w-0 justify-center overflow-x-auto border-t border-solid border-default px-16 py-24", colours.stage.bg)}>
        {view === "email" ? (
          <iframe
            ref={frame}
            data-part="frame"
            title={t.frameTitle(subject)}
            // No scripts, forms, pop-ups or navigation: the email is shown, never live. Same origin only so
            // the frame's height can be read.
            sandbox="allow-same-origin"
            srcDoc={doc}
            onLoad={measure}
            className={cn("block max-w-full shrink-0 border-0", WIDTH[width])}
            style={{ height: height ?? undefined }}
          />
        ) : (
          <pre data-part="text" className={cn("m-0 w-email-preview-desktop-width max-w-full whitespace-pre-wrap break-words font-sans text-caption-regular", colours.stage.fg)}>
            {text}
          </pre>
        )}
      </div>
    </figure>
  );
});
