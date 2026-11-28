/**
 * RSSB Kbd: one keyboard key, drawn as a small chip, in a shortcut hint ("⌘K" in the Top bar
 * search, "↑ ↓ to move" in the command menu footer, "G then D" beside a command) or in help text
 * ("Press Esc to close"). Read-only: a <kbd>, never focusable, no states. Several keys are several
 * chips, 4 apart.
 *
 *   <Kbd>⌘K</Kbd>                  one chip for a chord the product always writes together
 *   <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>   one chip per key
 *   <Kbd size="sm">Esc</Kbd>       in a dense row (a menu item, a tooltip)
 *
 * Symbols are read by their names: a chip whose text is one key symbol (⌘ ⇧ ⌥ ⌃ ↵ ⌫ ↑ ↓ ← →)
 * shows the symbol and gives screen readers the word ("Command", "Shift"), from the translation
 * files through `label`. When the chips sit inside a control that already says its shortcut
 * (aria-keyshortcuts on a button or a menu item), hide them with aria-hidden.
 *
 * Measured from AlignUI's Kbd (reference/alignui/ui-kbd: 20 tall, 6 across, radius 4, a 1px inset
 * stroke-soft ring, 11px text in the soft grey, white fill) and the key chips of Untitled UI's
 * command menus and search fields (reference/untitledui/components-page-headers: a "⌘K" chip at
 * the end of the search field, 12 medium, a 1px border, radius 4). RSSB: md 24 tall
 * (caption-medium 14/20, the existing command-menu and Top bar chip), sm 20 (label-sm 12/16),
 * 4 across, radius-sm, a border-default edge, text-secondary, no fill of its own so it sits on a
 * highlighted menu row.
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+
 * and the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/** sm 20 tall (label-sm) in a dense row; md 24 tall (caption-medium, the default). */
export type KbdSize = "sm" | "md";

/**
 * Colour classes, read by npm run check:contrast and npm run specs. Each class is a semantic token
 * of the same name. The chip has no fill (bg-transparent: it takes the surface or highlighted row
 * it sits on) and a decorative border-default edge: it is not a control. The key is text-secondary.
 */
const colours: Record<"default", { bg: string; fg: string; border: string }> = {
  default: {
    bg: "bg-transparent",
    fg: "text-secondary",
    border: "border-default",
  },
};

/* Per size: the height (icon-20, icon-24: the size of an icon beside it), the minimum width (a
   square chip for one letter) and the type. npm run specs reads this map. */
const sizes: Record<KbdSize, string> = {
  sm: "h-icon-20 min-w-[var(--rssb-icon-20)] text-label-sm",
  md: "h-icon-24 min-w-[var(--rssb-icon-24)] text-caption-medium",
};

/* One line, centred, never shrinking in a flex row; space-4 across, radius-sm. */
const base = "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sm border border-solid px-4 font-sans tabular-nums";

/** The words screen readers say for each key symbol, from the translation files. */
export type KbdText = Record<KbdSymbol, string>;
/** The key symbols a chip may show on its own. */
export type KbdSymbol = "⌘" | "⇧" | "⌥" | "⌃" | "↵" | "⌫" | "↑" | "↓" | "←" | "→";

export const defaultKbdText: KbdText = {
  "⌘": "Command",
  "⇧": "Shift",
  "⌥": "Option",
  "⌃": "Control",
  "↵": "Enter",
  "⌫": "Backspace",
  "↑": "Up arrow",
  "↓": "Down arrow",
  "←": "Left arrow",
  "→": "Right arrow",
};

export type KbdProps = React.HTMLAttributes<HTMLElement> & {
  /** md (default) 24 tall with a 14px key; sm 20 tall with a 12px key, in a dense row (a menu item, a tooltip). */
  size?: KbdSize;
  /** The key as it is printed on the keyboard: "Esc", "Ctrl", "K", "⌘", or a chord the product always writes as one ("⌘K"). */
  children: React.ReactNode;
  /** The words for the key symbols, from the translation files (French "Commande", "Maj"). Any left out stay English. */
  text?: Partial<KbdText>;
};

/** One keyboard key as a chip. Several keys are several Kbds, 4 apart. */
export const Kbd = React.forwardRef<HTMLElement, KbdProps>(function Kbd({ size = "md", text, className, children, ...props }, ref) {
  const words = { ...defaultKbdText, ...text };
  const c = colours.default;
  const symbol = typeof children === "string" && children in words ? words[children as KbdSymbol] : null;
  return (
    <kbd ref={ref} {...props} data-rssb="kbd" data-size={size} className={cn(base, sizes[size] ?? sizes.md, c.bg, c.fg, c.border, className)}>
      {symbol ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="sr-only">{symbol}</span>
        </>
      ) : (
        children
      )}
    </kbd>
  );
});
