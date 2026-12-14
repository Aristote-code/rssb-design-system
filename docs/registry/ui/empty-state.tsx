/**
 * RSSB Empty state: fills a region that has nothing to show yet, found no results, or could not
 * load, and says what to do next.
 *
 *   media       an RSSB illustration in the media slot (preferred), or an RSSB Icon at 24 in a round holder when the set has no drawing
 *   title       a heading in the page outline (h2 by default): what is, or is not, here
 *   description one or two sentences: why, and what happens next
 *   actions     at most one primary and one secondary Button; a help route is a link
 *
 * Variants set the default icon and its colours: empty (folder-open), no-results (search-normal),
 * error (status-error). Sizes: md on a page; sm in a table body and inside a card, side panel or
 * menu. Always centred.
 *
 * The root is group/empty-state: an RSSB illustration in media (registry/illustrations) comes alive
 * while the main action, the last child of actions, is hovered or keyboard-focused. The empty state
 * itself sets no state and needs no script.
 *
 * Not a landmark and not a live region: when it replaces results after a search or filter, the
 * parent's role="status" region announces it.
 *
 * Needs: icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind
 * preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Actions are RSSB Buttons
 * (button.tsx), passed in by the product.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";

export type EmptyStateVariant = "empty" | "no-results" | "error";
export type EmptyStateSize = "sm" | "md";

/**
 * Colour tokens per variant, read by npm run check:contrast and npm run specs: bg is the round
 * holder's fill, fg the icon on it (4.5:1, above the 3:1 an icon needs). Values are token names;
 * the classes that draw them are in holderClasses below (text-icon-brand draws icon-brand).
 * The bulk icon's faded back shape is checked on bg-primary-subtle from the icon-brand note.
 */
const colours: Record<EmptyStateVariant, { bg: string; fg: string }> = {
  empty: {
    bg: "bg-primary-subtle",
    fg: "icon-brand",
  },
  "no-results": {
    bg: "bg-primary-subtle",
    fg: "icon-brand",
  },
  error: {
    bg: "bg-error-subtle",
    fg: "text-error",
  },
};

/* The holder's classes per variant: the fill and the icon colour from the table above. */
const holderClasses: Record<EmptyStateVariant, string> = {
  empty: "bg-primary-subtle text-icon-brand",
  "no-results": "bg-primary-subtle text-icon-brand",
  error: "bg-error-subtle text-error",
};

/* Default icon per variant. empty and no-results draw their icon bulk (two-tone indigo, the
   standalone style). error draws the status-error octagon linear: in text-error its mark on a bulk
   0.4 fill would drop under 3:1 in light. */
const defaultIcon: Record<EmptyStateVariant, IconName> = {
  empty: "folder-open",
  "no-results": "search-normal",
  error: "status-error",
};

/* Icons drawn linear even where the state is bulk: the bulk search-normal fills the lens into a
   disc with a short handle and no longer reads as a magnifier at 24. */
const linearOnly: ReadonlySet<IconName> = new Set<IconName>(["search-normal"]);

/* Spacing, holder and type per size. md: padding 64 (32 below the sm breakpoint), 64 holder,
   feature-bold title over content-regular; it grows to fill the rest of a flex column (the AppShell
   main region), so on a page it sits in the middle both ways. sm: 32 above and below and none at the
   sides; 48 holder, content-bold over caption-regular; it too grows in a flex column (a Drawer body), so
   alone in a panel it sits in the middle. Every size is centred. */
const sizes: Record<EmptyStateSize, { root: string; media: string; text: string; title: string; description: string }> = {
  sm: {
    root: "flex-1 justify-center gap-24 py-32",
    media: "size-empty-state-media-sm",
    text: "gap-4",
    title: "text-content-bold",
    description: "text-caption-regular",
  },
  md: {
    root: "flex-1 justify-center gap-32 p-32 sm:p-64",
    media: "size-empty-state-media",
    text: "gap-8",
    title: "text-feature-bold",
    description: "text-content-regular",
  },
};

const centred = { root: "items-center text-center", actions: "sm:justify-center" };

/* group/empty-state lets an illustration in media react to the main action (see the header). */
const base = "group/empty-state flex w-full flex-col font-sans";

export type EmptyStateProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> & {
  /** What the region shows: "empty" (nothing created yet, the default), "no-results" (a search or filter matched nothing) or "error" (it could not load). Sets the default icon and its colours. */
  variant?: EmptyStateVariant;
  /** "md" (default) on a page or in a table body; "sm" inside a card, side panel or menu. */
  size?: EmptyStateSize;
  /** The icon in the holder, in place of the variant's default; pick one that names the content (receipt-text for claims). Drawn at 24: bulk for empty and no-results (search-normal stays linear), linear for error. */
  icon?: IconName;
  /** An RSSB illustration in place of the icon holder (NoClaimsIllustration ...), at every size and screen width; the preferred picture. It sizes itself and comes alive while the main action is hovered or focused. Decorative: hidden from screen readers. Without media the icon holder shows. */
  media?: React.ReactNode;
  /** What is, or is not, here, in the person's words: "No claims yet". Required. */
  title: React.ReactNode;
  /** The heading element, by the page outline: "h2" (default), "h3" inside a section or card with an h2, "h4". */
  titleAs?: "h2" | "h3" | "h4";
  /** One or two sentences: why it is empty and what happens next. */
  description?: React.ReactNode;
  /** At most one Button primary and one Button secondary, secondary first; a help route is a link (Button tertiary asChild). They sit side by side and stack full width below the sm breakpoint. */
  actions?: React.ReactNode;
};

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { variant = "empty", size = "md", icon, media, title, titleAs = "h2", description, actions, className, ...props },
  ref,
) {
  const s = sizes[size];
  const a = centred;
  const Heading = titleAs;
  const showMedia = media != null;
  const name = icon ?? defaultIcon[variant];
  const holder = (
    <div
      aria-hidden="true"
      data-slot="icon"
      className={cn("flex shrink-0 items-center justify-center rounded-full", s.media, holderClasses[variant])}
    >
      <Icon name={name} size={24} variant={variant === "error" || linearOnly.has(name) ? "linear" : "bulk"} />
    </div>
  );

  return (
    <div
      ref={ref}
      data-rssb="empty-state"
      data-variant={variant}
      data-size={size}
      className={cn(base, a.root, s.root, className)}
      {...props}
    >
      <div className={cn("flex flex-col gap-16", a.root)}>
        {showMedia && (
          <div aria-hidden="true" data-slot="media" className="flex shrink-0 items-center justify-center">
            {media}
          </div>
        )}
        {!showMedia && holder}
        <div className={cn("flex max-w-measure-narrow flex-col", s.text)}>
          <Heading className={cn("text-primary", s.title)}>{title}</Heading>
          {description != null && <p className={cn("text-secondary", s.description)}>{description}</p>}
        </div>
      </div>
      {actions != null && (
        <div
          data-slot="actions"
          className={cn(
            "flex w-full flex-col gap-8 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center [&>*]:w-full sm:[&>*]:w-auto",
            a.actions,
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
});
