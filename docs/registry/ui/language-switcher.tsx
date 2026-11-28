"use client";

/**
 * RSSB Language switcher: lets a person read the product in Kinyarwanda, English or Français. Each
 * language is named in its own language, never translated ("Français", not "French"), with lang on
 * it, so a screen reader says it in the right voice. Picking one sets lang on <html> at once (screen
 * readers switch voice and the browser hyphenates the right way) and calls onValueChange, where the
 * product saves the choice and loads the words.
 *
 *   <LanguageSwitcher defaultValue="rw" onValueChange={saveLanguage} />          // menu, in a header
 *   <LanguageSwitcher variant="inline" value={lang} getHref={(l) => `/${l}/pensions`} />  // public footer
 *
 * Two variants.
 *   menu (default)  a Button (ghost md: the global icon, the language's name, a chevron; below the sm
 *                   breakpoint (640) its short form "RW") opening a Dropdown menu with one radio item
 *                   per language under the "Language" heading. In the TopBar (TopBarLanguage is this
 *                   variant) and in the header of a public page; outline on a public header that has
 *                   no other ghost controls.
 *   inline          every language in a row, 16 apart with a border-default rule between them:
 *                   caption-medium text-secondary, the current one caption-bold text-primary with
 *                   aria-current. Links (getHref, a URL per language, so search engines and shared links
 *                   keep the language) or buttons with aria-pressed. In a public page's footer, on the
 *                   sign-in page and on the first screen of the member app, where the switch must be
 *                   seen without opening anything.
 *
 * Measured from Untitled UI's header navigations (reference/untitledui/components-header-navigations:
 * header actions are 40 tall ghost or secondary buttons 8 apart) and the RSSB TopBar. Neither
 * reference has a language control; the menu is the RSSB Dropdown menu's radio group.
 *
 * Needs: dropdown-menu.tsx, the RSSB Button and Icon (button.tsx, icon.tsx, icon-data.ts), the RSSB
 * tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "./dropdown-menu";

/** menu (default): a Button opening a menu of the languages. inline: every language in a row, the current one marked. */
export type LanguageSwitcherStyle = "menu" | "inline";
/** The menu Button's look: ghost (default, beside other ghost header controls) or outline (alone on a public header). */
export type LanguageSwitcherTrigger = "ghost" | "outline";

/** One language the product offers: its code (BCP 47), its name in its own language, and a two-letter short form for phones. */
export type LanguageOption = { value: string; label: string; short: string };

/** Kinyarwanda, English and Français, each named in its own language. */
export const RSSB_LANGUAGES: LanguageOption[] = [
  { value: "rw", label: "Kinyarwanda", short: "RW" },
  { value: "en", label: "English", short: "EN" },
  { value: "fr", label: "Français", short: "FR" },
];

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. The menu trigger is Button ghost or outline: its colours are
 * Button's. Inline: languages in text-secondary, text-primary with an underline on hover, the
 * current one text-primary; the rules between them border-default (decorative). The fill is the page
 * or surface behind the switcher.
 */
const colours = {
  option: {
    bg: "bg-surface",
    fg: "text-secondary",
    fgHover: "hover:text-primary",
  },
  current: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  rule: {
    border: "border-default",
  },
};

export type LanguageSwitcherProps = Omit<React.HTMLAttributes<HTMLElement>, "defaultValue" | "onChange" | "children" | "dir"> & {
  /** menu (default): a Button opening a menu. inline: every language in a row. */
  variant?: LanguageSwitcherStyle;
  /** The chosen language's code, controlled ("rw", "en", "fr"). */
  value?: string;
  /** The language on first render (uncontrolled). Default "en". */
  defaultValue?: string;
  /** Called with the code when the person picks a language. Save it (profile, cookie) and load the words. */
  onValueChange?: (value: string) => void;
  /** The languages offered. Default Kinyarwanda, English, Français. */
  languages?: LanguageOption[];
  /** The menu's heading, the start of the Button's name ("Language: English") and the inline row's landmark name, from the translation files. Default "Language". */
  label?: string;
  /** Inline only: the URL of the page in a language ("/rw/pensions"). The languages are then links with hreflang; leave it out for buttons. */
  getHref?: (value: string) => string;
  /** Sets lang on <html> when the person picks a language. Default true; false when the product reloads the page in the new language itself. */
  setDocumentLang?: boolean;
  /** Menu only: the Button's look. ghost (default) or outline. */
  trigger?: LanguageSwitcherTrigger;
};

/** The language control: a menu Button (default) or a row of the languages. Picking one sets <html lang> and calls onValueChange. */
export const LanguageSwitcher = React.forwardRef<HTMLElement, LanguageSwitcherProps>(function LanguageSwitcher(
  {
    variant = "menu",
    value,
    defaultValue = "en",
    onValueChange,
    languages = RSSB_LANGUAGES,
    label = "Language",
    getHref,
    setDocumentLang = true,
    trigger = "ghost",
    className,
    ...props
  },
  ref,
) {
  const [inner, setInner] = React.useState(defaultValue);
  const current = value ?? inner;
  const chosen = languages.find((l) => l.value === current) ?? languages[0];

  if (process.env.NODE_ENV !== "production") {
    if (variant === "menu" && getHref) console.warn('LanguageSwitcher: getHref is for variant="inline"; the menu calls onValueChange.');
    if (languages.length < 2) console.warn("LanguageSwitcher: offer two languages or more.");
  }

  const change = (v: string) => {
    if (value === undefined) setInner(v);
    if (setDocumentLang && typeof document !== "undefined") document.documentElement.lang = v;
    onValueChange?.(v);
  };

  if (variant === "inline") {
    return (
      <nav
        ref={ref}
        aria-label={label}
        data-rssb="language-switcher"
        data-variant="inline"
        {...props}
        className={cn("flex min-w-0 font-sans", className)}
      >
        <ul className="m-0 flex list-none flex-wrap items-center gap-y-4 p-0">
          {languages.map((l, i) => {
            const isCurrent = l.value === chosen.value;
            const tone = cn(
              "relative rounded-sm no-underline underline-offset-4 outline-none focus-visible:focus-ring",
              "transition-colors duration-fast ease-standard motion-reduce:transition-none",
              /* A transparent area 4 above and below the 20 line: a 28 target (WCAG 2.5.8). */
              "before:absolute before:inset-x-0 before:-inset-y-4 before:content-['']",
              isCurrent ? cn("text-caption-bold", colours.current.fg) : cn("text-caption-medium hover:underline", colours.option.fg, colours.option.fgHover),
            );
            return (
              <li
                key={l.value}
                className={cn("flex items-center", i > 0 && cn("border-0 border-s border-solid ps-16", colours.rule.border), i < languages.length - 1 && "pe-16")}
              >
                {getHref ? (
                  <a
                    href={getHref(l.value)}
                    hrefLang={l.value}
                    lang={l.value}
                    aria-current={isCurrent ? "true" : undefined}
                    data-part="option"
                    className={tone}
                    onClick={() => {
                      if (!isCurrent) change(l.value);
                    }}
                  >
                    {l.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    lang={l.value}
                    aria-pressed={isCurrent}
                    data-part="option"
                    className={cn("cursor-pointer appearance-none border-0 bg-transparent p-0 font-sans", tone)}
                    onClick={() => {
                      if (!isCurrent) change(l.value);
                    }}
                  >
                    {l.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <span ref={ref as React.Ref<HTMLSpanElement>} data-rssb="language-switcher" data-variant="menu" {...props} className={cn("inline-flex shrink-0", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant={trigger} size="md" leadingIcon="global" trailingIcon="chevron-down" data-part="trigger">
            <span className="sr-only">{`${label}: `}</span>
            <span lang={chosen.value} className="hidden sm:inline">
              {chosen.label}
            </span>
            <span lang={chosen.value} className="sm:hidden">
              {chosen.short}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuRadioGroup value={chosen.value} onValueChange={change}>
            <DropdownMenuLabel>{label}</DropdownMenuLabel>
            {languages.map((l) => (
              <DropdownMenuRadioItem key={l.value} value={l.value} lang={l.value}>
                {l.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  );
});
