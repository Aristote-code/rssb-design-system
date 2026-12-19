"use client";

/**
 * RSSB Promo card: one invitation to a member, on the brand gradient, with one action. It sells a
 * product to a member (the voluntary scheme, a new service), so it is for member products only,
 * never a staff (back office) screen, and one at a time: the side menu's card, or one banner in the
 * content, never both promoting the same thing.
 *
 *   // In the side menu, above its links and the User chip:
 *   <SideNavigationFooter
 *     promo={
 *       <PromoCard
 *         variant="compact"
 *         title="Want to go further?"
 *         description="Contribute voluntarily and build a stronger pension."
 *         action={<Button variant="on-brand" asChild><a href="/voluntary">Start contributing</a></Button>}
 *         onDismiss={rememberDismissed}
 *       />
 *     }
 *   >…</SideNavigationFooter>
 *
 *   // In the content, a banner:
 *   <PromoCard variant="banner" title="Save for your retirement" description="…" action={<Button variant="on-brand">Join the scheme</Button>} media={<img src="…" alt="" />} />
 *
 * Anatomy (the RSSB member portal's "Want to go further?" card and its "Voluntary Scheme" banner):
 *   compact  bg-gradient-brand, radius-md, the hard indigo underline (shadow-brand-underline),
 *            padding 16, title content-bold over one sentence in caption-regular (Figma's 10 pixel
 *            text is 14 here), 12 to the action; a Dismiss button (on-brand-ghost, iconOnly, 36) at
 *            the top end, the title keeping clear of it. Dismissible by default.
 *   banner   bg-gradient-brand, radius-xl, padding 24 (16 below 640), title highlight-medium over
 *            one sentence in caption-regular, 16 to the action; an optional picture at the end
 *            (media, decorative) that may rise past the top edge, hidden below md (768).
 * Every word is text-on-primary (4.5:1 or more on every stop of the gradient, check:contrast). The
 * action is one on-brand Button (the flat accent: a gradient button would vanish here); a quiet
 * control is on-brand-ghost. Both carry the white focus ring.
 *
 * Dismiss: the card goes, focus moves to the next focusable thing after it (or the one before, at
 * the end of the page), and onDismiss is called so the product remembers it.
 *
 * Needs: button.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";

/** compact: the side menu's card, at the foot of the menu. banner: one band in the content. */
export type PromoCardVariant = "compact" | "banner";
/** @deprecated Use PromoCardVariant. Removed in the next minor version. */
export type PromoCardSize = PromoCardVariant;

/**
 * Colour classes per part, read by npm run check:contrast (every word against every stop of the
 * gradient) and npm run specs. Both variants sit on the brand gradient.
 */
const colours = {
  compact: {
    bg: "bg-gradient-brand",
    fg: "text-on-primary",
  },
  banner: {
    bg: "bg-gradient-brand",
    fg: "text-on-primary",
  },
};

const variants: Record<PromoCardVariant, string> = {
  compact: "rounded-md shadow-brand-underline p-16 gap-12",
  banner: "rounded-xl p-16 gap-16 sm:p-24",
};

const TABBABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** The focusable element after `el` in the page (or before it, when it is the last). */
function neighbourOf(el: HTMLElement): HTMLElement | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE)).filter((n) => n.tabIndex >= 0 && !n.closest("[inert],[aria-hidden='true']") && n.getClientRects().length > 0);
  const inside = all.filter((n) => el.contains(n));
  const last = inside[inside.length - 1];
  const first = inside[0];
  const after = last ? all[all.indexOf(last) + 1] : null;
  const before = first ? all[all.indexOf(first) - 1] : null;
  return after ?? before ?? null;
}

/** The Promo card's own words, from the translation files. English by default. */
export type PromoCardText = {
  /** The accessible name of the Dismiss button: "Dismiss" (Kinyarwanda "Funga", French "Fermer"). */
  dismiss: string;
};
export const defaultPromoCardText: PromoCardText = {
  dismiss: "Dismiss",
};

export type PromoCardProps = Omit<React.HTMLAttributes<HTMLElement>, "title" | "children"> & {
  /** compact: the side menu's card (SideNavigationFooter promo). banner: one band in the content. */
  variant: PromoCardVariant;
  /** A short invitation, sentence case, no full stop: "Want to go further?". */
  title: string;
  /** One sentence on what the person gets: "Contribute voluntarily and build a stronger pension." */
  description: React.ReactNode;
  /** One on-brand Button (asChild with a link when it goes to a page): "Start contributing". */
  action: React.ReactNode;
  /** banner: a decorative picture at the end (an RSSB illustration, alt=""), which may rise past the top edge. Hidden below md (768). */
  media?: React.ReactNode;
  /** Shows the Dismiss button. Default true for compact, false for banner. */
  dismissible?: boolean;
  /** Called after the card is dismissed: remember it, so it does not come back. */
  onDismiss?: () => void;
  /** The Promo card's own words (the Dismiss button's name), from the translation files; English by default. */
  text?: Partial<PromoCardText>;
  /** @deprecated Use text.dismiss. Removed in the next minor version. */
  dismissLabel?: string;
  /** The title's element: "p" (default in the compact card, which sits in the menu) or a heading at the level the page needs ("h2", the banner's default). */
  titleAs?: "p" | "h2" | "h3";
};

/** @deprecated The props before variant, with size in its place: use variant. Removed in the next minor version. */
type PromoCardLegacyProps = Omit<PromoCardProps, "variant"> & {
  /** @deprecated Use variant. Removed in the next minor version. */
  size: PromoCardSize;
  variant?: PromoCardVariant;
};

/** One invitation on the brand gradient with one action: the side menu's card, or a banner in the content. */
export const PromoCard = React.forwardRef<HTMLElement, PromoCardProps | PromoCardLegacyProps>(function PromoCard(
  { variant: variantProp, size, title, description, action, media, dismissible: dismissibleProp, onDismiss, text: textProp, dismissLabel, titleAs, id, className, ...props }: Omit<PromoCardProps, "variant"> & { variant?: PromoCardVariant; size?: PromoCardSize },
  ref,
) {
  // size is the deprecated name of variant, kept for one release; variant wins.
  const variant = variantProp ?? (size as PromoCardVariant);
  // The words: text wins over the old dismissLabel.
  const text: PromoCardText = { ...defaultPromoCardText, ...(dismissLabel !== undefined ? { dismiss: dismissLabel } : {}), ...textProp };
  const compact = variant === "compact";
  const dismissible = dismissibleProp ?? compact;
  const [gone, setGone] = React.useState(false);
  const local = React.useRef<HTMLElement | null>(null);
  const auto = React.useId();
  const titleId = `${id ?? `promo-${auto.replace(/:/g, "")}`}-title`;
  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      local.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  if (gone) return null;

  const dismiss = () => {
    const next = local.current ? neighbourOf(local.current) : null;
    setGone(true);
    requestAnimationFrame(() => next?.focus());
    onDismiss?.();
  };

  const Title = titleAs ?? (compact ? "p" : "h2");
  const c = colours[variant];
  const Root = compact ? "div" : "section";
  return (
    <Root
      ref={setRef as React.Ref<HTMLDivElement>}
      id={id}
      role={compact ? "group" : undefined}
      aria-labelledby={titleId}
      data-rssb="promo-card"
      data-variant={variant}
      {...props}
      className={cn("relative flex min-w-0 font-sans", compact ? "flex-col" : "flex-row items-center", variants[variant], c.bg, c.fg, className)}
    >
      <div className={cn("flex min-w-0 flex-1 flex-col items-start", compact ? "gap-12" : "gap-16")}>
        <div className={cn("flex min-w-0 flex-col gap-4 self-stretch break-words", dismissible && "pe-32")}>
          <Title id={titleId} data-part="title" className={cn("m-0", compact ? "text-content-bold" : "text-highlight-medium", c.fg)}>
            {title}
          </Title>
          <p data-part="description" className={cn("m-0 text-caption-regular", c.fg)}>
            {description}
          </p>
        </div>
        <div data-part="action" className="flex max-w-full">
          {action}
        </div>
      </div>
      {!compact && media ? (
        <div aria-hidden="true" data-part="media" className="hidden shrink-0 self-start md:-mt-64 md:flex [&>img]:h-auto [&>img]:max-h-[calc(var(--rssb-space-64)*2)] [&>img]:w-auto">
          {media}
        </div>
      ) : null}
      {dismissible ? (
        <div className={cn("absolute flex", compact ? "end-8 top-8" : "end-12 top-12")}>
          <Button type="button" variant="on-brand-ghost" size="sm" iconOnly aria-label={text.dismiss} data-part="dismiss" onClick={dismiss}>
            <Icon name="close" />
          </Button>
        </div>
      ) : null}
    </Root>
  );
});
