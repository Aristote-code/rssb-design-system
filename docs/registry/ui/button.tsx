"use client";

/**
 * RSSB Button.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+,
 * @radix-ui/react-slot and the RSSB Icon (icon.tsx + icon-data.ts). Every class is an RSSB preset
 * class, so every colour, size and space comes from a token. Icons are RSSB icon names; the
 * button draws them at its size.
 */
import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";
import { Icon, type IconName, type IconSize } from "./icon";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "destructive" | "destructive-confirm" | "link" | "on-brand" | "on-brand-ghost";
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Colour classes per state: each class is a semantic colour token of the same name (bg-surface is
 * --rssb-bg-surface); bg-transparent and border-transparent mean no fill or no stroke. Hover and
 * pressed are CSS :hover and :active; disabled is [data-disabled], set on a disabled button and on
 * a disabled asChild link alike. Optional: shadow and shadowDisabled (a shadow token; none when
 * left out), and ring, the focus ring colour when it is not border-focus (focus-ring-error reads
 * border-focus-error). A gradient fill (bg: bg-gradient-action) names its solid fallback in bgBase and
 * drops its image when disabled (bgImageDisabled); its hover and pressed are veils (an ::after layer,
 * hover:after:bg-*) over every stop of the gradient. on: the gradient surfaces a variant is made for (on-brand, on-brand-ghost): its
 * label and focus ring are checked against every stop of each, never against bg-page. onIcon (optional):
 * gradients where the variant only ever holds an icon (3:1, graphics).
 * npm run check:contrast and npm run specs read this table.
 */
type VariantColours = {
  bg: string;
  bgHover: string;
  bgPressed: string;
  bgDisabled: string;
  fg: string;
  fgHover: string;
  fgPressed: string;
  fgDisabled: string;
  border: string;
  borderDisabled: string;
  shadow?: string;
  shadowDisabled?: string;
  ring?: string;
  bgBase?: string;
  bgImageDisabled?: string;
  shadowPressed?: string;
  on?: string;
  onIcon?: string;
};

const colours: Record<ButtonVariant, VariantColours> = {
  /* The main action: the action gradient (gradient-action, eased: Figma's bright indigo over the deep one)
     over a solid bg-primary fallback (forced colours, print), inside the Button's own 1px border in the
     gradient's deep end (border-action). One concentric stack, outermost first: the border (the
     Button's radius), then, just inside it at the inner radius (button-radius minus border-width), the
     gradient (clipped to the padding box, so no bright pixel lies outside the border), a 1px lit edge
     (::before, faded from the top to clear by the middle) and the hover and pressed veils (::after, a
     light and a dark one under the label), after AlignUI's fancy button. A small drop at rest
     (shadow-action-rest) goes when pressed and on keyboard focus, so the focus ring's 2 pixel gap shows
     only the page; disabled drops the gradient, the border, the edge and the shadow. */
  primary: {
    bg: "bg-gradient-action",
    bgBase: "bg-primary",
    bgHover: "hover:after:bg-action-hover",
    bgPressed: "active:after:bg-action-pressed",
    bgDisabled: "data-[disabled]:bg-primary-disabled",
    bgImageDisabled: "data-[disabled]:bg-none",
    shadow: "shadow-action-rest",
    shadowPressed: "active:shadow-none focus-visible:shadow-none data-[force-state=focus]:shadow-none",
    shadowDisabled: "data-[disabled]:shadow-none",
    fg: "text-on-primary",
    fgHover: "hover:text-on-primary",
    fgPressed: "active:text-on-primary",
    fgDisabled: "data-[disabled]:text-on-primary-disabled",
    border: "border-action",
    borderDisabled: "data-[disabled]:border-transparent",
  },
  secondary: {
    bg: "bg-secondary",
    bgHover: "hover:bg-secondary-hover",
    bgPressed: "active:bg-primary-subtle",
    bgDisabled: "data-[disabled]:bg-secondary-disabled",
    fg: "text-on-secondary",
    fgHover: "hover:text-on-secondary-hover",
    fgPressed: "active:text-on-secondary-hover",
    fgDisabled: "data-[disabled]:text-link-disabled",
    border: "border-transparent",
    borderDisabled: "data-[disabled]:border-transparent",
  },
  tertiary: {
    bg: "bg-transparent",
    bgHover: "hover:bg-primary-subtle",
    bgPressed: "active:bg-primary-subtle-pressed",
    bgDisabled: "data-[disabled]:bg-transparent",
    fg: "text-on-secondary",
    fgHover: "hover:text-on-secondary-hover",
    fgPressed: "active:text-on-secondary-hover",
    fgDisabled: "data-[disabled]:text-link-disabled",
    border: "border-transparent",
    borderDisabled: "data-[disabled]:border-transparent",
  },
  /* White with a soft edge, a faint shadow and a calm label: the label identifies the button, so
     the edge does not need 3:1. Hover and press step the fill gently and darken the label. */
  outline: {
    bg: "bg-surface",
    bgHover: "hover:bg-muted",
    bgPressed: "active:bg-muted-hover",
    bgDisabled: "data-[disabled]:bg-surface",
    fg: "text-secondary",
    fgHover: "hover:text-primary",
    fgPressed: "active:text-primary",
    fgDisabled: "data-[disabled]:text-neutral-disabled",
    border: "border-soft",
    borderDisabled: "data-[disabled]:border-soft-disabled",
    shadow: "shadow-control",
    shadowDisabled: "data-[disabled]:shadow-none",
  },
  ghost: {
    bg: "bg-transparent",
    bgHover: "hover:bg-muted",
    bgPressed: "active:bg-muted-hover",
    bgDisabled: "data-[disabled]:bg-transparent",
    fg: "text-secondary",
    fgHover: "hover:text-primary",
    fgPressed: "active:text-primary",
    fgDisabled: "data-[disabled]:text-neutral-disabled",
    border: "border-transparent",
    borderDisabled: "data-[disabled]:border-transparent",
  },
  /* Outline in red: white, a soft red edge and the shadow, a red label, a red tint on hover and
     press. The focus ring is red too (border-focus-error). */
  destructive: {
    bg: "bg-surface",
    bgHover: "hover:bg-error-subtle",
    bgPressed: "active:bg-error-subtle-pressed",
    bgDisabled: "data-[disabled]:bg-surface",
    fg: "text-error",
    fgHover: "hover:text-error",
    fgPressed: "active:text-error-pressed",
    fgDisabled: "data-[disabled]:text-error-disabled",
    border: "border-error-soft",
    borderDisabled: "data-[disabled]:border-error-disabled",
    shadow: "shadow-control",
    shadowDisabled: "data-[disabled]:shadow-none",
    ring: "focus-visible:focus-ring-error",
  },
  /* Solid red: only the button that confirms a destructive action, as the last step of a
     confirmation (the "Delete claim" button inside the "Delete claim?" dialog). */
  "destructive-confirm": {
    bg: "bg-error",
    bgHover: "hover:bg-error-hover",
    bgPressed: "active:bg-error-pressed",
    bgDisabled: "data-[disabled]:bg-error-disabled",
    fg: "text-on-error",
    fgHover: "hover:text-on-error",
    fgPressed: "active:text-on-error",
    fgDisabled: "data-[disabled]:text-on-error-disabled",
    border: "border-transparent",
    borderDisabled: "data-[disabled]:border-transparent",
    ring: "focus-visible:focus-ring-error",
  },
  /* A link-styled action: no fill, no edge, no padding, an underlined label in the link colour
     (text-link), so it lines up with the text around it. Hover and press darken the label one step
     (text-link-hover); disabled fades it to text-link-disabled and drops the underline. */
  link: {
    bg: "bg-transparent",
    bgHover: "hover:bg-transparent",
    bgPressed: "active:bg-transparent",
    bgDisabled: "data-[disabled]:bg-transparent",
    fg: "text-link",
    fgHover: "hover:text-link-hover",
    fgPressed: "active:text-link-hover",
    fgDisabled: "data-[disabled]:text-link-disabled",
    border: "border-transparent",
    borderDisabled: "data-[disabled]:border-transparent",
  },
  /* The one action on a brand gradient surface (the promo card, the member summary, the brand panel
     of a sign-in page): the bright accent fill (bg-brand-accent) with a white label, a white focus
     ring (border-focus-inverse) so the ring shows on the gradient. The fill is close to the gradient's
     bright end, so the button gets the primary Button's family of finish, stronger: a lit 1px edge all
     round (border-on-brand-edge, white at 60% over the fill: 3:1 or more against every stop, checked)
     and a small drop (shadow-on-brand-rest), which goes when pressed. Disabled: neither. Never off a
     gradient (lint on-brand-surface). */
  "on-brand": {
    bg: "bg-brand-accent",
    bgHover: "hover:bg-primary-hover",
    bgPressed: "active:bg-primary-pressed",
    bgDisabled: "data-[disabled]:bg-primary-disabled",
    fg: "text-on-primary",
    fgHover: "hover:text-on-primary",
    fgPressed: "active:text-on-primary",
    fgDisabled: "data-[disabled]:text-on-primary-disabled",
    border: "border-on-brand-edge",
    borderDisabled: "data-[disabled]:border-transparent",
    shadow: "shadow-on-brand-rest",
    shadowPressed: "active:shadow-none",
    shadowDisabled: "data-[disabled]:shadow-none",
    ring: "focus-visible:focus-ring-inverse",
    on: "bg-gradient-brand bg-gradient-brand-deep",
  },
  /* A quiet control on a brand gradient (Show, Copy, Dismiss): no fill at rest, a white label and
     icon, white at 12% on hover and 20% when pressed, the white focus ring. */
  "on-brand-ghost": {
    bg: "bg-transparent",
    bgHover: "hover:bg-on-brand-hover",
    bgPressed: "active:bg-on-brand-pressed",
    bgDisabled: "data-[disabled]:bg-transparent",
    fg: "text-on-primary",
    fgHover: "hover:text-on-primary",
    fgPressed: "active:text-on-primary",
    fgDisabled: "data-[disabled]:text-on-brand-disabled",
    border: "border-transparent",
    borderDisabled: "data-[disabled]:border-transparent",
    ring: "focus-visible:focus-ring-inverse",
    on: "bg-gradient-brand bg-gradient-brand-deep",
  },
};

/* While loading, hover and pressed keep the default colours: the button ignores presses. */
function colourClasses(variant: ButtonVariant, loading: boolean) {
  const c = colours[variant];
  const interactive = loading ? [] : [c.bgHover, c.fgHover, c.bgPressed, c.fgPressed, c.shadowPressed].filter(Boolean);
  // "on" names the surfaces a variant is made for; it is not a class.
  const extra = [c.shadow, c.shadowDisabled, c.ring, c.bgBase, c.bgImageDisabled].filter(Boolean);
  // A veil (hover:after:...) needs its layer: under the label, over the fill, with the button's corners.
  /* A gradient fill is sized to the border box and drawn once: under the 1px transparent border the
     default (padding-box origin, repeating) shows the far end of the gradient as a line on each edge. */
  /* A layer just inside the border (inset-0 is the padding edge) takes the inner radius, the
     Button's radius minus the border, with the same corner smoothing as rounded-button-radius: never
     rounded-[inherit] (the outer radius), whose corners would not run parallel to the border's. */
  /* Written out in full (Tailwind reads class names from the source, never built ones). */
  const innerAfter = "after:rounded-[calc(var(--rssb-button-radius)_-_var(--rssb-border-width))] supports-[corner-shape:superellipse(1.5)]:after:[corner-shape:superellipse(1.5)]";
  const innerBefore = "before:rounded-[calc(var(--rssb-button-radius)_-_var(--rssb-border-width))] supports-[corner-shape:superellipse(1.5)]:before:[corner-shape:superellipse(1.5)]";
  /* A gradient fill is drawn once inside the border (padding box, no repeat): the border is the
     outermost pixel, so no bright sliver of the gradient shows outside it at a corner. The veil
     (hover:after:...) is a layer under the label, over the fill, at the inner radius. */
  const veil = c.bgHover.includes(":after:") ? `bg-origin-padding bg-clip-padding data-[disabled]:bg-clip-border bg-no-repeat isolate after:pointer-events-none after:absolute after:inset-0 after:[z-index:-1] ${innerAfter} after:content-[''] after:transition-[background-color] after:duration-fast after:ease-standard motion-reduce:after:transition-none` : "";
  /* The lit edge (after AlignUI's fancy button): a 1px ring just inside the border in
     border-action-edge, at the inner radius, faded from the top to clear by the middle by a mask, over
     the fill and under the label; hidden when disabled and in forced colours. */
  const litEdge = veil
    ? `before:pointer-events-none before:absolute before:inset-0 before:[z-index:-1] ${innerBefore} before:border before:border-solid before:border-action-edge before:content-[''] before:[mask-image:linear-gradient(to_bottom,black,transparent_50%)] data-[disabled]:before:hidden forced-colors:before:hidden`
    : "";
  return [c.bg, c.fg, c.border, ...interactive, c.bgDisabled, c.fgDisabled, c.borderDisabled, ...extra, veil, litEdge].join(" ");
}

const base = [
  "relative inline-flex shrink-0 select-none whitespace-nowrap font-sans",
  "focus-visible:focus-ring",
  // Disabled: a faded version of the variant; no hover or pressed change ([data-disabled] rules come last).
  "data-[disabled]:cursor-not-allowed",
  "transition-[background-color,color,border-color,box-shadow] duration-fast ease-standard motion-reduce:transition-none",
  "data-[loading]:cursor-progress",
].join(" ");

/* Every variant but link is a box: centred content, button-radius, and a border (transparent when
   it has no stroke), so labels line up. */
const boxed = "items-center justify-center align-middle no-underline rounded-button-radius border border-solid";

/* The link variant hugs its label: no padding and no border, so the label's first letter (or the
   leading icon) is the button's left edge and lines up with the text above it. The label sets the
   baseline (icons and the spinner are centred on the line), so in a sentence it sits on the text's
   baseline; the label is underlined at rest (colour is never the only cue, D-C4), the focus ring is
   rounded radius-sm (4), and disabled drops the underline. */
const linkBox = "items-baseline [&>[aria-hidden]]:self-center align-baseline rounded-sm underline underline-offset-4 decoration-current data-[disabled]:no-underline";

/* Height, padding, gap, label and icon size per size. Padding x is the token
   minus the border, so the label sits at the token's distance from the edge. */
const sizes: Record<ButtonSize, string> = {
  sm: "h-button-sm-height py-button-sm-padding-y gap-button-sm-gap text-button-sm-label [&_svg]:size-button-sm-icon [&_svg]:shrink-0",
  md: "h-button-md-height py-button-md-padding-y gap-button-md-gap text-button-md-label [&_svg]:size-button-md-icon [&_svg]:shrink-0",
  lg: "h-button-lg-height py-button-lg-padding-y gap-button-lg-gap text-button-lg-label [&_svg]:size-button-lg-icon [&_svg]:shrink-0",
};
/* No preset class: the padding token minus the 1px border, so the label sits at the token's distance. */
const paddingX: Record<ButtonSize, string> = {
  sm: "px-[calc(var(--rssb-button-sm-padding-x)_-_var(--rssb-border-width))]",
  md: "px-[calc(var(--rssb-button-md-padding-x)_-_var(--rssb-border-width))]",
  lg: "px-[calc(var(--rssb-button-lg-padding-x)_-_var(--rssb-border-width))]",
};
/* Link sizes: only the type and the icon change. sm sets caption-bold (14/20) with 16 icons, beside
   caption text and in card footers; md and lg set content-bold (16/24) with 20 icons, beside body
   copy. The height is the line height (20 or 24), so the line it sits in does not grow; at sm a
   transparent ::before reaches 2px above and below, so the target is 24 tall (WCAG 2.5.8). Icon to
   label: space-4. */
const linkSizes: Record<ButtonSize, string> = {
  sm: "gap-4 text-caption-bold [&_svg]:size-icon-16 [&_svg]:shrink-0 before:absolute before:inset-x-0 before:-inset-y-2 before:content-['']",
  md: "gap-4 text-content-bold [&_svg]:size-icon-20 [&_svg]:shrink-0",
  lg: "gap-4 text-content-bold [&_svg]:size-icon-20 [&_svg]:shrink-0",
};
/* Slot icon size per button size: the button-{size}-icon tokens (icon-16 / icon-20 / icon-20). The
   classes above also size an icon passed as children (iconOnly) and the spinner. */
const iconSize: Record<ButtonSize, IconSize> = { sm: 16, md: 20, lg: 20 };
/* Icon-only buttons are square: width equals height, no side padding. */
const square: Record<ButtonSize, string> = {
  sm: "w-button-sm-height px-0",
  md: "w-button-md-height px-0",
  lg: "w-button-lg-height px-0",
};

function Spinner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false" className="motion-safe:animate-spin">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Visual emphasis. Default "primary". "destructive-confirm" (solid red) only confirms a destructive action, as the last step of a confirmation; "destructive" (outlined red) everywhere else. "link": an underlined label in the link colour with no padding, for an action that must line up with text (a card footer); navigation uses asChild with an <a>. "on-brand": the one action on a brand gradient surface (promo card, member summary, a sign-in page's brand panel), bright accent fill; "on-brand-ghost": a quiet control there (Show, Copy, Dismiss). Both only on a gradient. */
  variant?: ButtonVariant;
  /** sm 36, md 40 (default), lg 48. With variant="link" only the label and icon: sm caption-bold and 16 icons, md and lg content-bold and 20 icons. */
  size?: ButtonSize;
  /** RSSB icon name drawn before the label, sized by the button, in the bulk style (an arrow or chevron stays linear). Decorative: hidden from screen readers. */
  leadingIcon?: IconName;
  /** RSSB icon name drawn after the label, sized by the button. Decorative: hidden from screen readers. */
  trailingIcon?: IconName;
  /** Square button holding one <Icon> as its child (no size: the button sets it). Needs aria-label. Not with variant="link", which always shows its label. */
  iconOnly?: boolean;
  /** Shows a spinner before the label (in place of leadingIcon), keeps focus, ignores clicks. */
  loading?: boolean;
  /** Renders the single child (for example a link) with the button's styles. No loading state. With disabled, the link is inert: aria-disabled, out of the tab order, clicks do nothing. */
  asChild?: boolean;
};

/* The leading icon names the action, so it is bulk, as the RSSB member portal draws its button icons;
   a direction (an arrow or chevron) stays linear, like the trailing icon and an iconOnly button's
   icon, which must stay clear at 16 and 20. */
const leadingVariant = (name: IconName) => (/^(arrow|chevron)-/.test(name) ? "linear" : "bulk");

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    leadingIcon,
    trailingIcon,
    iconOnly = false,
    loading = false,
    asChild = false,
    type = "button",
    className,
    style,
    onClick,
    children,
    ...props
  },
  ref,
) {
  const labelled = Boolean(props["aria-label"] || props["aria-labelledby"]);
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (iconOnly && !labelled) console.warn("Button: an iconOnly button needs an aria-label (or aria-labelledby) that says what it does.");
    if (asChild && loading) console.warn("Button: loading is not supported with asChild; render a <Button> instead.");
    if (iconOnly && variant === "link") console.warn('Button: variant="link" always shows its label; use a ghost or tertiary iconOnly button for an icon alone.');
  }, [iconOnly, labelled, asChild, loading, variant]);

  const disabled = Boolean(props.disabled);
  const link = variant === "link";
  const box = link ? cn(linkBox, linkSizes[size]) : cn(boxed, sizes[size], iconOnly ? square[size] : paddingX[size]);
  const classes = cn(base, colourClasses(variant, loading && !asChild), box, className);
  const lead = leadingIcon ? (
    <span aria-hidden="true" className="inline-flex">
      <Icon name={leadingIcon} size={iconSize[size]} variant={leadingVariant(leadingIcon)} />
    </span>
  ) : null;
  const trail = trailingIcon ? (
    <span aria-hidden="true" className="inline-flex">
      <Icon name={trailingIcon} size={iconSize[size]} />
    </span>
  ) : null;
  const spinner = (
    <span aria-hidden="true" className="inline-flex">
      <Spinner />
    </span>
  );

  if (asChild) {
    // A link has no disabled attribute: make it inert by hand (no focus, no click, no navigation).
    const { disabled: _native, ...linkProps } = props;
    const block = (event: React.MouseEvent<HTMLElement>) => {
      event.preventDefault();
      event.stopPropagation();
    };
    const inert = disabled ? { "aria-disabled": true, "data-disabled": "", tabIndex: -1, onClick: block, onAuxClick: block } : { onClick };
    return (
      <Slot ref={ref} {...linkProps} className={classes} style={style} data-rssb="button" data-variant={variant} {...inert}>
        {lead}
        <Slottable>{children}</Slottable>
        {trail}
      </Slot>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      {...props}
      className={classes}
      style={style}
      data-rssb="button"
      data-variant={variant}
      data-disabled={disabled ? "" : undefined}
      aria-busy={loading || undefined}
      aria-disabled={loading || props["aria-disabled"]}
      data-loading={loading ? "" : undefined}
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {/* Loading: the spinner leads the label, in place of the leading icon (same box, so the
          width holds). An icon-only button swaps its icon for the spinner. */}
      {loading ? spinner : lead}
      {loading && iconOnly ? null : children}
      {trail}
    </button>
  );
});
