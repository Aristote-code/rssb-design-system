"use client";

/**
 * RSSB Top bar: the header of a signed-in product, above the page. Where you are (breadcrumbs: the
 * menu's section, then the page) or a search at the start, then at the end the search (when there
 * is a breadcrumb), the language, the notifications and the signed-in person's User chip. Below
 * 1024 it starts with the "Menu" button that opens the Side navigation drawer, and the breadcrumb
 * takes its short form, one back link to the parent, on a row of its own under the controls.
 *
 * With a breadcrumb, from 1024, the bar has three places: the trail at the start, the search on the
 * bar's true centre (equal side columns), the notifications, language and User chip at the end. When
 * the start is too narrow for the trail even with its parents folded (the current page would get less
 * than 160, or a parent would run under the search), the bar leaves the trail out; the page's own
 * heading still says where the person is.
 *
 * In the App shell (from 1024) the bar is a thin strip on the canvas (bg-canvas): no fill, no line,
 * space-16 above and below its controls; the search and the User chip take bg-surface there (the
 * search with its border-default hairline, the chip with no edge), so they stand off the tint.
 *
 *   <SideNavigationProvider>
 *     <TopBar title="Declarations">
 *       <TopBarLanguage defaultValue="en" />
 *       <TopBarNotifications count={3} onClick={openNotifications} />
 *       <UserChip name="Uwase Mutoni" role="Employer administrator">…</UserChip>
 *     </TopBar>
 *     <SideNavigation>…</SideNavigation>
 *   </SideNavigationProvider>
 *
 * A <header> (the banner landmark when it is not inside <main>), bg-surface with a border-default
 * line under it, space-8 above and below the 48 User chip (64 in all), space-16 across (space-32 from
 * breakpoint-lg). Below breakpoint-sm the title moves to its own row under the controls; when the
 * actions do not fit beside the title or search they wrap to a row of their own, and the User chip
 * cuts its name with an ellipsis before anything overflows. Controls in it are 40 tall (Button md) beside the 48 chip, space-8 apart.
 *
 * Parts: TopBarSearchTrigger (a search button drawn as a quiet field, with the ⌘K / Ctrl K shortcut,
 * that opens your search: a bg-subtle fill with no edge at rest, the field's border-primary edge on
 * hover and the edge and focus ring on keyboard focus), TopBarLanguage (a Dropdown menu: Kinyarwanda, English, Français) and
 * TopBarNotifications (a ghost icon Button with a dot and the count in its name).
 *
 * Needs: breadcrumbs.tsx (the breadcrumbs slot's two forms), side-navigation.tsx (the Menu button), language-switcher.tsx (and so dropdown-menu.tsx), the RSSB Button and Icon
 * (button.tsx, icon.tsx, icon-data.ts), the RSSB Kbd (kbd.tsx), the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Breadcrumbs, type BreadcrumbsProps } from "./breadcrumbs";
import { Button, type ButtonProps } from "./button";
import { Icon } from "./icon";
import { Kbd } from "./kbd";
import { LanguageSwitcher, RSSB_LANGUAGES, type LanguageOption } from "./language-switcher";
import { SideNavigationTrigger } from "./side-navigation";

/**
 * Colour classes per part, read by npm run check:contrast and npm run specs. Each class is a semantic
 * token of the same name. The bar: bg-surface, text-primary, a border-default line under it. The
 * search trigger: a quiet field (bg-subtle, no edge and no shadow at rest, text-secondary placeholder;
 * the field's border-primary edge on hover and on keyboard focus, with the focus ring) with its
 * shortcut in text-secondary on a border-default chip. The notification dot is bg-error. On the App
 * shell's canvas (the strip's wrapper carries data-canvas): the strip is bg-canvas with text-primary;
 * the search a bg-surface field with a border-default hairline (searchCanvas); the breadcrumb's links
 * text-secondary (text-primary on hover) and its current page text-primary on bg-canvas; the User
 * chip bg-surface, bg-muted on hover (user-chip.tsx draws it).
 */
const colours = {
  bar: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  search: {
    bg: "bg-subtle",
    fg: "text-secondary",
    border: "border-transparent",
    borderHover: "hover:border-primary",
    borderFocus: "focus-visible:border-primary",
  },
  shortcut: {
    bg: "bg-surface",
    fg: "text-secondary",
    border: "border-default",
  },
  canvas: {
    bg: "bg-canvas",
    fg: "text-primary",
  },
  searchCanvas: {
    bg: "lg:[:where([data-canvas=auto])_&]:bg-surface lg:[:where([data-canvas=auto])_&]:hover:bg-surface sm:[:where([data-canvas=wide])_&]:bg-surface sm:[:where([data-canvas=wide])_&]:hover:bg-surface",
    fg: "text-secondary",
    border: "lg:[:where([data-canvas=auto])_&]:border-default sm:[:where([data-canvas=wide])_&]:border-default",
  },
  breadcrumbCanvas: {
    bg: "bg-canvas",
    fg: "text-secondary",
    bgHover: "hover:bg-canvas",
    fgHover: "hover:text-primary",
  },
  breadcrumbCurrentCanvas: {
    bg: "bg-canvas",
    fg: "text-primary",
  },
  chipCanvas: {
    bg: "bg-surface",
    fg: "text-primary",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
  },
};

/* The current page's least width in the bar's trail (specs/top-bar.md): below it, with every parent
   folded, the trail is left out. */
const TRAIL_CURRENT_MIN = 160;

/* useLayoutEffect in the browser, nothing on the server (the trail is measured after it is drawn). */
const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : React.useLayoutEffect;

/* ---- Words -------------------------------------------------------------------------------------- */

/** The Top bar's own words, from the translation files. English by default. Each part takes the keys it shows. */
export type TopBarText = {
  /** TopBar: the visible word on the Menu button that opens the Side navigation drawer: "Menu". */
  menu: string;
  /** TopBarNotifications: the button's name: "Notifications" (Kinyarwanda "Ubutumwa"). */
  notifications: string;
  /** TopBarNotifications: read after the name while some are unread: "3 new" gives "Notifications, 3 new". */
  unread: (count: number) => string;
  /** TopBarLanguage: the menu's heading and the start of the button's name ("Language: English"). */
  language: string;
};
export const defaultTopBarText: TopBarText = {
  menu: "Menu",
  notifications: "Notifications",
  unread: (count) => `${count} new`,
  language: "Language",
};

/* ---- Bar ---------------------------------------------------------------------------------------- */

export type TopBarProps = Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  /** The page's title, sentence case ("Declarations"). Drawn as the page's <h1> in highlight-medium. Leave it out when the page has its own heading under the bar. */
  title?: React.ReactNode;
  /** The title's element: "h1" (default, the page's heading). "p" when the page already has its <h1> below the bar and the bar repeats the section's name. */
  titleAs?: "h1" | "p";
  /** The product's logo or name, for a product without a Side navigation (a public or single-page tool). */
  logo?: React.ReactNode;
  /** Where the person is, and the page's one way back: the RSSB Breadcrumbs, from the menu's section through the list the person came from to this page ("Applications › Possible duplicates › Possible duplicate member"; "Home" alone on the home page). From breakpoint-lg the trail starts the bar and the search moves to the end, before the actions; below it the short form, one back link to the parent, on its own row under the bar (the bar sets collapseBelow="lg"). Not a heading: the page keeps its own h1. */
  breadcrumbs?: React.ReactNode;
  /** A TopBarSearchTrigger (or a SearchField with hideLabel) between the title and the actions. */
  search?: React.ReactNode;
  /** The actions at the end, in this order: TopBarLanguage, TopBarNotifications, UserChip. */
  children?: React.ReactNode;
  /** Draw the Menu button that opens the Side navigation drawer (inside a SideNavigationProvider, below 1024). Default true. */
  menuButton?: boolean;
  /** The words, from the translation files (text.menu, the Menu button's visible word); English by default. */
  text?: Partial<TopBarText>;
  /** @deprecated Use text.menu. Removed in the next minor version. */
  menuLabel?: string;
};

/** The product header: Menu button (below 1024), logo or title, search, then language, notifications and the User chip. */
export const TopBar = React.forwardRef<HTMLElement, TopBarProps>(function TopBar(
  { title, titleAs: TitleTag = "h1", logo, breadcrumbs, search, children, menuButton = true, text: textProp, menuLabel, className, ...props },
  ref,
) {
  // The words: text wins over the old menuLabel.
  const text: TopBarText = { ...defaultTopBarText, ...(menuLabel !== undefined ? { menu: menuLabel } : {}), ...textProp };
  const c = colours.bar;
  /* From breakpoint-lg: does the trail fit its column? Measured after the Breadcrumbs have folded
     what they can (a fold changes the list, so the MutationObserver sees it), and again when the bar's
     width changes. The trail is hidden with visibility, so its column and its width stay the same and
     the measure does not swing. */
  const trailRef = React.useRef<HTMLDivElement>(null);
  const [trailFits, setTrailFits] = React.useState(true);
  const hasBreadcrumbs = Boolean(breadcrumbs);
  useIsoLayoutEffect(() => {
    const box = trailRef.current;
    if (!box) return;
    const check = () => {
      const trail = box.querySelector<HTMLElement>('[data-part="trail"]');
      if (!trail || !trail.getClientRects().length) return setTrailFits(true);
      const label = trail.querySelector<HTMLElement>('[aria-current] [data-part="label"]');
      const over = trail.scrollWidth > Math.min(trail.clientWidth, box.clientWidth) + 1;
      const short = label ? label.clientWidth + 1 < Math.min(label.scrollWidth, TRAIL_CURRENT_MIN) : false;
      setTrailFits(!over && !short);
    };
    check();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(check);
    ro.observe(box);
    const mo = new MutationObserver(check);
    mo.observe(box, { childList: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [hasBreadcrumbs]);
  return (
    <header
      ref={ref}
      data-rssb="top-bar"
      {...props}
      className={cn(
        "flex w-full min-w-0 flex-wrap items-center gap-x-12 gap-y-8 border-b px-16 py-8 font-sans lg:gap-x-16 lg:px-32",
        /* With a breadcrumb, from breakpoint-lg: three places on a grid whose side columns are equal, so
           the search sits on the bar's true centre whatever the widths of the two sides: the trail at
           the start, the search (top-bar-search-max-width) in the centre, the actions at the end,
           space-24 at least between them. No search: an empty centre. */
        Boolean(breadcrumbs) && "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,var(--rssb-top-bar-search-max-width))_minmax(max-content,1fr)] lg:gap-x-24",
        c.bg,
        c.fg,
        c.border,
        className,
      )}
    >
      {menuButton ? <SideNavigationTrigger text={{ menu: text.menu }} /> : null}
      {logo ? (
        <div data-part="logo" className="flex h-logo-height shrink-0 items-center [&>img]:h-full [&>img]:w-auto">
          {logo}
        </div>
      ) : null}
      {title ? (
        <TitleTag data-part="title" className="order-last m-0 w-full min-w-0 break-words text-highlight-medium text-primary sm:order-none sm:w-auto sm:flex-1">
          {title}
        </TitleTag>
      ) : null}
      {breadcrumbs ? (
        /* From breakpoint-lg the trail takes the start, on one line: the parents keep their names and
           the current page is cut (Breadcrumbs folds the middle first). Below it the
           Breadcrumbs take their short form, one back link to the parent, on a row of its own under
           the Menu button, the search and the chip; a page the menu opens has no parent, so no row.
           A trail that still does not fit from breakpoint-lg is hidden (data-fits="false"). */
        <div ref={trailRef} data-part="breadcrumbs" data-fits={trailFits ? undefined : "false"} className="hidden min-w-0 lg:data-[fits=false]:invisible items-center has-[[data-part=back]]:flex max-lg:order-last max-lg:w-full lg:col-start-1 lg:row-start-1 lg:flex lg:flex-1 lg:[&_[data-part=trail]>li:has([aria-current])]:min-w-0 lg:[&_[data-part=trail]>li:not(:has([aria-current]))]:shrink-0 lg:[&_[data-part=trail]]:flex-nowrap lg:[&_[aria-current]_[data-part=label]]:block lg:[&_[aria-current]_[data-part=label]]:truncate">
          {React.isValidElement<BreadcrumbsProps>(breadcrumbs) && breadcrumbs.type === Breadcrumbs ? React.cloneElement(breadcrumbs, { collapseBelow: "lg" }) : breadcrumbs}
        </div>
      ) : null}
      {search ? (
        <div data-part="search" className={cn("flex min-w-0 flex-1 justify-end sm:max-w-top-bar-search-max-width sm:justify-start", Boolean(breadcrumbs) && "lg:col-start-2 lg:row-start-1 lg:max-w-none")}>
          {search}
        </div>
      ) : null}
      {children ? (
        <div data-part="actions" className={cn("ml-auto flex min-w-0 max-w-full items-center gap-8", Boolean(breadcrumbs) && "lg:col-start-3 lg:row-start-1 lg:justify-self-end")}>
          {children}
        </div>
      ) : null}
    </header>
  );
});

/* ---- Search trigger ----------------------------------------------------------------------------- */

export type TopBarSearchTriggerProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> & {
  /** The button's name and the words shown in it. Say what can be found: "Search members, employers and claims". Default "Search". */
  label?: string;
  /** The letter of the shortcut: ⌘ + letter on Apple devices, Ctrl + letter elsewhere. Default "k"; false for no shortcut. */
  shortcut?: string | false;
};

/**
 * A button drawn as a quiet search field (40 tall, control-md-height; bg-subtle, no edge at rest) that opens the product's search
 * (a command dialog or a search page): onClick, and the ⌘K / Ctrl K shortcut anywhere on the page.
 * Below breakpoint-sm it is a ghost icon Button with the same name.
 */
export const TopBarSearchTrigger = React.forwardRef<HTMLButtonElement, TopBarSearchTriggerProps>(function TopBarSearchTrigger(
  { label = "Search", shortcut = "k", className, onClick, ...props },
  ref,
) {
  const local = React.useRef<HTMLButtonElement | null>(null);
  const [apple, setApple] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    setApple(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  React.useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === shortcut.toLowerCase() && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        local.current?.click();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);
  const setRefs = (node: HTMLButtonElement | null) => {
    local.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
  const keys = shortcut ? (apple === false ? `Ctrl ${shortcut.toUpperCase()}` : `⌘${shortcut.toUpperCase()}`) : null;
  const s = colours.search;
  return (
    <button
      ref={setRefs}
      type="button"
      data-rssb="top-bar-search"
      aria-label={label}
      aria-keyshortcuts={shortcut ? `Meta+${shortcut.toUpperCase()} Control+${shortcut.toUpperCase()}` : undefined}
      {...props}
      onClick={onClick}
      className={cn(
        "group/search inline-flex h-control-md-height min-w-0 cursor-pointer items-center gap-8 rounded-md border font-sans text-left outline-none focus-visible:focus-ring",
        "transition-colors duration-fast ease-standard motion-reduce:transition-none",
        /* Below breakpoint-sm: a 40 square icon button, as a ghost icon Button. */
        "w-control-md-height justify-center border-transparent bg-transparent px-0",
        /* From breakpoint-sm: a quiet field, as wide as the bar allows: the fill, no edge at rest;
           border-primary on hover and keyboard focus (with the focus ring). Below sm the icon button
           keeps a bg-subtle hover, as a ghost icon Button. */
        "sm:w-full sm:max-w-measure-narrow sm:justify-start sm:px-12",
        "hover:bg-subtle sm:bg-subtle",
        /* On the App shell's canvas (bg-canvas, from breakpoint-lg): a bg-surface field with a
           border-default hairline, so it stands off the tint; hover and focus keep border-primary. */
        colours.searchCanvas.bg,
        colours.searchCanvas.border,
        s.borderHover,
        s.borderFocus,
        className,
      )}
    >
      <span aria-hidden="true" className="flex shrink-0 text-icon-default">
        <Icon name="search-normal" size={20} variant="twotone" />
      </span>
      {/* The words show from breakpoint-sm, cut with an ellipsis when the bar is narrow; aria-label keeps them as the name at every width. */}
      <span data-part="placeholder" aria-hidden="true" className={cn("hidden min-w-0 flex-1 truncate text-caption-regular sm:block", s.fg)}>
        {label}
      </span>
      {keys ? (
        <Kbd data-part="shortcut" aria-hidden="true" className="hidden sm:inline-flex">
          {keys}
        </Kbd>
      ) : null}
    </button>
  );
});

/* ---- Language ----------------------------------------------------------------------------------- */

/** One language the product offers: its code (BCP 47), its name in its own language, and a two-letter short form for phones. */
export type TopBarLanguageOption = LanguageOption;

/** Kinyarwanda, English and Français, each named in its own language. */
export const TOP_BAR_LANGUAGES: TopBarLanguageOption[] = RSSB_LANGUAGES;

export type TopBarLanguageProps = {
  /** The chosen language's code, controlled ("rw", "en", "fr"). */
  value?: string;
  /** The language on first render (uncontrolled). Default "en". */
  defaultValue?: string;
  /** Called with the code when the person picks a language. Save it and reload the words. */
  onValueChange?: (value: string) => void;
  /** The languages offered. Default Kinyarwanda, English, Français. */
  languages?: TopBarLanguageOption[];
  /** The words, from the translation files (text.language, the menu's heading and the start of the button's name); English by default. */
  text?: Partial<TopBarText>;
  /** @deprecated Use text.language. Removed in the next minor version. */
  label?: string;
  /** Sets lang on <html> when the person picks a language. Default true. */
  setDocumentLang?: boolean;
};

/**
 * The language menu: the RSSB Language switcher (language-switcher.tsx), variant menu. A ghost
 * Button md (global icon, the language's name, a chevron; below breakpoint-sm its short form "EN")
 * opening a Dropdown menu with one radio item per language, each named in its own language with
 * lang on it. Picking one sets lang on <html>.
 */
export function TopBarLanguage({ value, defaultValue = "en", onValueChange, languages = TOP_BAR_LANGUAGES, text: textProp, label, setDocumentLang = true }: TopBarLanguageProps) {
  // The words: text wins over the old label.
  const text: TopBarText = { ...defaultTopBarText, ...(label !== undefined ? { language: label } : {}), ...textProp };
  return (
    <LanguageSwitcher
      data-part="top-bar-language"
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      languages={languages}
      label={text.language}
      setDocumentLang={setDocumentLang}
    />
  );
}

/* ---- Notifications ------------------------------------------------------------------------------ */

export type TopBarNotificationsProps = Omit<ButtonProps, "children" | "variant" | "size" | "iconOnly" | "leadingIcon" | "trailingIcon" | "loading"> & {
  /** Unread notifications. Above 0, a dot shows on the bell and the count joins the button's name. */
  count?: number;
  /** The words, from the translation files (text.notifications, the button's name; text.unread, read after it while some are unread); English by default. */
  text?: Partial<TopBarText>;
  /** @deprecated Use text.notifications. Removed in the next minor version. */
  label?: string;
  /** @deprecated Use text.unread. Removed in the next minor version. */
  countLabel?: string;
};

/** The notifications button: a ghost icon Button md with the notification icon, a bg-error dot when there are unread ones, and the count in its name. */
export const TopBarNotifications = React.forwardRef<HTMLButtonElement, TopBarNotificationsProps>(function TopBarNotifications(
  { count = 0, text: textProp, label, countLabel, className, ...props },
  ref,
) {
  // The words: text wins over the old label and countLabel ("Notifications, 3 new").
  const text: TopBarText = {
    ...defaultTopBarText,
    ...(label !== undefined ? { notifications: label } : {}),
    ...(countLabel !== undefined ? { unread: (n: number) => `${n} ${countLabel}` } : {}),
    ...textProp,
  };
  const unread = count > 0;
  return (
    <span data-part="top-bar-notifications" className={cn("relative inline-flex shrink-0", className)}>
      <Button ref={ref} variant="ghost" size="md" iconOnly aria-label={unread ? `${text.notifications}, ${text.unread(count)}` : text.notifications} {...props}>
        <Icon name="notification" />
      </Button>
      {unread ? <span data-part="dot" aria-hidden="true" className="pointer-events-none absolute right-8 top-8 rounded-full bg-error p-4" /> : null}
    </span>
  );
});
