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

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "outline" | "ghost" | "destructive" | "destructive-confirm" | "link";
export type ButtonSize = "sm" | "md" | "lg";

/**
 * Colour classes per state: each class is a semantic colour token of the same name (bg-surface is
 * --rssb-bg-surface); bg-transparent and border-transparent mean no fill or no stroke. Hover and
 * pressed are CSS :hover and :active; disabled is [data-disabled], set on a disabled button and on
 * a disabled asChild link alike. Optional: shadow and shadowDisabled (a shadow token; none when
 * left out), and ring, the focus ring colour when it is not border-focus (focus-ring-error reads
 * border-focus-error). npm run check:contrast and npm run specs read this table.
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
};

const colours: Record<ButtonVariant, VariantColours> = {
  primary: {
    bg: "bg-primary",
    bgHover: "hover:bg-primary-hover",
    bgPressed: "active:bg-primary-pressed",
    bgDisabled: "data-[disabled]:bg-primary-disabled",
    fg: "text-on-primary",
    fgHover: "hover:text-on-primary",
    fgPressed: "active:text-on-primary",
    fgDisabled: "data-[disabled]:text-on-primary-disabled",
    border: "border-transparent",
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
};

/* While loading, hover and pressed keep the default colours: the button ignores presses. */
function colourClasses(variant: ButtonVariant, loading: boolean) {
  const c = colours[variant];
  const interactive = loading ? [] : [c.bgHover, c.fgHover, c.bgPressed, c.fgPressed];
  const extra = [c.shadow, c.shadowDisabled, c.ring].filter(Boolean);
  return [c.bg, c.fg, c.border, ...interactive, c.bgDisabled, c.fgDisabled, c.borderDisabled, ...extra].join(" ");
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
  /** Visual emphasis. Default "primary". "destructive-confirm" (solid red) only confirms a destructive action, as the last step of a confirmation; "destructive" (outlined red) everywhere else. "link": an underlined label in the link colour with no padding, for an action that must line up with text (a card footer); navigation uses asChild with an <a>. */
  variant?: ButtonVariant;
  /** sm 36, md 40 (default), lg 48. With variant="link" only the label and icon: sm caption-bold and 16 icons, md and lg content-bold and 20 icons. */
  size?: ButtonSize;
  /** RSSB icon name drawn before the label, sized by the button. Decorative: hidden from screen readers. */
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
      <Icon name={leadingIcon} size={iconSize[size]} />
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
      <Slot ref={ref} {...linkProps} className={classes} style={style} data-rssb="button" {...inert}>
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
