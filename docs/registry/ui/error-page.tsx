"use client";
/**
 * RSSB ErrorPage: the whole page shown when a page cannot be shown: not found (404), no access
 * (403), a server error (500) or planned maintenance. It says what happened in the person's words,
 * what they can do next, and gives the reference to quote to RSSB support.
 *
 *   media        the kind's RSSB illustration (no-results, no-access, could-not-load, maintenance),
 *                drawn 1.5 times its size from the sm breakpoint; it comes alive while the main
 *                action (the last action) is hovered or keyboard-focused, as in an EmptyState
 *   code         "Error 404" (caption-bold, text-secondary); maintenance shows none
 *   title        the page's h1: heading-3 on a public page or a page of its own; feature-bold, the
 *                product page title, inside a signed-in App shell (inShell). titleAs="h2" only
 *                where the page already has its h1 (a picture inside another page)
 *   description  one or two sentences (content-regular, text-secondary), at most measure-narrow
 *   actions      a safe way back (outline: Go back) then the main action (primary: Go to dashboard);
 *                side by side, full width and stacked below 640 with the main action on top
 *   reference    the error reference for support (caption-regular, text-muted), selectable:
 *                "Reference: 7F3A-21C9"
 *
 * Centred, as Untitled UI's simple 404 sections (eyebrow, display title, supporting text, two
 * Buttons), with the RSSB illustration in place of their drawing.
 *
 * Needs: the illustrations in ../illustrations (no-results, no-access, could-not-load, maintenance
 * and parts.tsx), icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { CouldNotLoadIllustration } from "../illustrations/could-not-load";
import { MaintenanceIllustration } from "../illustrations/maintenance";
import { NoAccessIllustration } from "../illustrations/no-access";
import { NoResultsIllustration } from "../illustrations/no-results";

/** not-found (404), forbidden (403), server-error (500) or maintenance (503, planned work). */
export type ErrorPageKind = "not-found" | "forbidden" | "server-error" | "maintenance";

/** Every word the ErrorPage prints by default, from the product's translation files. */
export type ErrorPageText = {
  /** The line over the title: "Error 404". Maintenance has none by default. */
  code: Record<ErrorPageKind, string>;
  /** The default title per kind. */
  title: Record<ErrorPageKind, string>;
  /** The default description per kind. */
  description: Record<ErrorPageKind, string>;
  /** Before the support reference: "Reference". */
  reference: string;
};

/** The English words. Pass a Partial<ErrorPageText> in text to translate. */
export const defaultErrorPageText: ErrorPageText = {
  code: { "not-found": "Error 404", forbidden: "Error 403", "server-error": "Error 500", maintenance: "" },
  title: {
    "not-found": "Page not found",
    forbidden: "You do not have access to this page",
    "server-error": "Something went wrong on our side",
    maintenance: "We are making improvements",
  },
  description: {
    "not-found": "The page may have moved, or the link may be wrong. Check the address, or go back to where you were.",
    forbidden: "Your account cannot open this page. If you need it for your work, ask your administrator for access.",
    "server-error": "We could not load this page. Your information is safe. Try again in a few minutes.",
    maintenance: "The service is down for planned maintenance. Your information is safe and nothing is lost.",
  },
  reference: "Reference",
};

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the page, the title, the code and
 * description, and the support reference.
 */
const colours = {
  page: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  description: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  reference: {
    bg: "bg-surface",
    fg: "text-muted",
  },
};

const illustrations: Record<ErrorPageKind, (p: { active?: boolean; className?: string }) => React.ReactElement> = {
  "not-found": NoResultsIllustration,
  forbidden: NoAccessIllustration,
  "server-error": CouldNotLoadIllustration,
  maintenance: MaintenanceIllustration,
};

export type ErrorPageProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** What went wrong: sets the illustration, the code and the default words. */
  kind: ErrorPageKind;
  /** The title, in place of the kind's default. */
  title?: React.ReactNode;
  /** The title's element: "h1" (default), the page's one h1, also inside the App shell. "h2" only where the page already has its h1 (a picture of the page inside another page). */
  titleAs?: "h1" | "h2";
  /** Inside a signed-in App shell (staff, employer, member): the title takes the product page title's look, feature-bold as a PageHeader title, and the page around it keeps the shell. Leave it off on a public page or a page of its own, where the title is heading-3. */
  inShell?: boolean;
  /** One or two sentences, in place of the kind's default: when the service is back, what to do. */
  description?: React.ReactNode;
  /** The line over the title, in place of "Error 404"; "" for none. */
  code?: string;
  /** A safe way back (Button outline: Go back) then the main action (Button primary: Go to dashboard, Try again). The last one animates the illustration. */
  actions?: React.ReactNode;
  /** The error reference to quote to support ("7F3A-21C9"), from the server's log. Server errors should always show one. */
  reference?: string;
  /** Something more under the actions: a help line with the RSSB call centre number, a status page link. */
  children?: React.ReactNode;
  /** The words, from the translation files. */
  text?: Partial<ErrorPageText>;
};

/** The page shown for a 404, 403, 500 or maintenance: illustration, code, title, description, actions and a support reference. */
export const ErrorPage = React.forwardRef<HTMLDivElement, ErrorPageProps>(function ErrorPage(
  { kind, title, titleAs: Title = "h1", inShell = false, description, code, actions, reference, text: textProp, className, children, ...props },
  ref,
) {
  const text = { ...defaultErrorPageText, ...textProp };
  const Illustration = illustrations[kind];
  const eyebrow = code ?? text.code[kind];
  const [active, setActive] = React.useState(false);
  /* The illustration plays while the main action (the last child of actions) is hovered or keyboard-focused. */
  const onMain = (target: EventTarget | null, wrapper: HTMLElement) => {
    const last = wrapper.lastElementChild;
    return !!last && target instanceof Node && last.contains(target);
  };

  return (
    <div
      ref={ref}
      {...props}
      data-rssb="error-page"
      data-kind={kind}
      data-in-shell={inShell ? "" : undefined}
      className={cn("flex flex-1 flex-col items-center justify-center px-16 py-48 text-center font-sans sm:px-24 sm:py-64", colours.page.bg, colours.page.fg, className)}
    >
      <div data-part="media" className="flex items-center justify-center sm:my-32 sm:scale-150">
        <Illustration active={active} />
      </div>
      <div className="mt-24 flex max-w-dialog-md-width flex-col items-center gap-12">
        {eyebrow ? <p className={cn("m-0 text-caption-bold", colours.description.fg)}>{eyebrow}</p> : null}
        <Title data-part="title" className={cn("m-0 break-words", inShell ? "text-feature-bold" : "text-heading-3")}>{title ?? text.title[kind]}</Title>
        <p className={cn("m-0 max-w-measure-narrow text-content-regular", colours.description.fg)}>{description ?? text.description[kind]}</p>
      </div>
      {actions ? (
        <div
          data-part="actions"
          className="mt-32 flex w-full flex-col-reverse gap-12 sm:w-auto sm:flex-row sm:justify-center [&>*]:w-full sm:[&>*]:w-auto"
          onPointerOver={(e) => setActive(onMain(e.target, e.currentTarget))}
          onPointerLeave={() => setActive(false)}
          onFocus={(e) => setActive(onMain(e.target, e.currentTarget) && (e.target as HTMLElement).matches(":focus-visible"))}
          onBlur={() => setActive(false)}
        >
          {actions}
        </div>
      ) : null}
      {children ? <div className={cn("mt-24 max-w-measure-narrow text-caption-regular", colours.description.fg)}>{children}</div> : null}
      {reference ? (
        <p data-part="reference" className={cn("m-0 mt-24 text-caption-regular", colours.reference.fg)}>
          {text.reference}: <span className="select-all">{reference}</span>
        </p>
      ) : null}
    </div>
  );
});
