"use client";

/**
 * RSSB App shell: the frame of every RSSB product screen. The skip link, the Side navigation, the
 * Top bar and the page's one <main>, laid out the same way in every product, with the navigation
 * each kind of user gets. Build pages inside it; never hand-write the frame.
 *
 *   <AppShell
 *     variant="staff"
 *     navigation={
 *       <>
 *         <SideNavigationHeader title="Claims desk" subtitle="RSSB" />
 *         <SideNavigationSection>
 *           <SideNavigationItem href="/queue" icon="task-square" current count={4}>My queue</SideNavigationItem>
 *         </SideNavigationSection>
 *         <SideNavigationFooter>…</SideNavigationFooter>
 *       </>
 *     }
 *     topBar={<TopBar search={<TopBarSearchTrigger label="Search by case ID, name or ID number" />}>…</TopBar>}
 *   >
 *     <PageHeader title="My queue" />
 *     …
 *   </AppShell>
 *
 * Variants (who uses the product):
 *   staff     RSSB officers. The Side navigation from 1024, collapsible to the 80 rail (the choice is
 *             saved in the browser, or pass collapsed and save it per person); the Drawer below 1024,
 *             opened by the Menu button the Top bar draws; the app switcher is allowed in the header.
 *   employer  Employers and health facilities. As staff without the collapse button.
 *   member    Members and pensioners. The Side navigation from 1024; below 1024 the Bottom navigation
 *             at the foot of the screen and no Menu button (one menu at a time), with room left under
 *             the page so the bar never covers the last line.
 *   public    No navigation: the Top bar with the product's logo, the page, and a footer.
 *
 * Layout: the page is bg-page and the window scrolls. From breakpoint-lg (1024) the Side navigation
 * floats space-16 from the window's edges and stays in place (sticky) while the page scrolls under the
 * Top bar, which sticks to the top (z-sticky). The page's <main id="main" tabIndex={-1}> is padded
 * space-16 across and space-24 down (space-32 both from 1024), and its children stack space-24 apart
 * (space-32 from 1024): the PageHeader first, then the page's sections.
 *
 * Accessibility: the Skip link comes first, then the navigation, the Top bar and the main region.
 * One <main>, one banner (the Top bar's <header>), the navigation landmarks named (navigationLabel;
 * the Side navigation and the Bottom navigation are never shown at once), a <footer> on public pages.
 * useRouteFocus(pathname) moves focus to the page's <h1> after a client-side route change.
 *
 * contained draws the shell inside a box of a set height (a preview, a design review frame): the
 * page scrolls inside the box, the Bottom navigation sits in the flow, and the main region is a named
 * region, so the host page keeps its own <main>. layout="wide" or "compact" pins the 1024 layout or
 * the phone layout for a box narrower or wider than the window.
 *
 * Needs: side-navigation.tsx (and so drawer.tsx, dropdown-menu.tsx, tooltip.tsx), top-bar.tsx (the
 * product passes it), bottom-navigation.tsx, skip-link.tsx, the RSSB Button, Badge and Icon
 * (button.tsx, badge.tsx, icon.tsx, icon-data.ts), the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { BottomNavigation } from "./bottom-navigation";
import { SideNavigation, SideNavigationProvider } from "./side-navigation";
import { SkipLink } from "./skip-link";

/** Who uses the product: staff (officers), employer (employers and health facilities), member (members and pensioners), public (no sign-in). */
export type AppShellVariant = "staff" | "employer" | "member" | "public";

/** "auto" (default): the 1024 layout from breakpoint-lg, the phone layout below. "wide" or "compact" pins one (a preview box). */
export type AppShellLayout = "auto" | "wide" | "compact";

/**
 * Colour classes per variant, read by npm run check:contrast and npm run specs. Each class is a
 * semantic token of the same name. Every variant is the page level: bg-page with text-primary (the
 * Side navigation, Top bar and Bottom navigation bring their own bg-surface).
 */
const colours: Record<AppShellVariant, { bg: string; fg: string }> = {
  staff: {
    bg: "bg-page",
    fg: "text-primary",
  },
  employer: {
    bg: "bg-page",
    fg: "text-primary",
  },
  member: {
    bg: "bg-page",
    fg: "text-primary",
  },
  public: {
    bg: "bg-page",
    fg: "text-primary",
  },
};

/* The public footer: bg-surface with a border-default line on top, its words in text-secondary. */
const footerColours = { bg: "bg-surface", fg: "text-secondary", border: "border-default" };

/** Every word the shell itself shows or reads out, from the translation files. */
export type AppShellText = {
  /** The skip link. */
  skipLink: string;
  /** The name of the main region when contained (a preview inside another page's <main>). */
  main: string;
  /** The Side navigation's collapse and expand buttons (staff). */
  collapseMenu: string;
  expandMenu: string;
  /** The Side navigation drawer's close button and its title for screen readers (staff and employer, below 1024). */
  closeMenu: string;
  menu: string;
};

export const defaultAppShellText: AppShellText = {
  skipLink: "Skip to main content",
  main: "Page content",
  collapseMenu: "Collapse menu",
  expandMenu: "Expand menu",
  closeMenu: "Close menu",
  menu: "Menu",
};

/** The browser key the staff shell saves the collapsed rail under, unless collapsed is controlled. */
export const APP_SHELL_COLLAPSED_KEY = "rssb-side-navigation-collapsed";

export type AppShellProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Who uses the product. Default "employer". */
  variant?: AppShellVariant;
  /** The Side navigation's content: SideNavigationHeader, one or more SideNavigationSection, SideNavigationFooter. Not for public. */
  navigation?: React.ReactNode;
  /** The navigation landmarks' name. Default "Main"; from the translation files. */
  navigationLabel?: string;
  /** member: three to five BottomNavigationItem, the same destinations as the Side navigation, shown below 1024. */
  bottomNavigation?: React.ReactNode;
  /** The product's TopBar: search or nothing at the start (the PageHeader holds the page title), then language, notifications and the UserChip. public: the TopBar with logo. */
  topBar?: React.ReactNode;
  /** public: the footer's content (links to help, privacy and terms, the copyright line), in a <footer>. */
  footer?: React.ReactNode;
  /** The page: the PageHeader first, then its sections. */
  children: React.ReactNode;
  /** staff: controlled collapsed rail. Save it per person and pass it back. */
  collapsed?: boolean;
  /** staff: start collapsed (uncontrolled). */
  defaultCollapsed?: boolean;
  /** staff: called with true when the rail collapses and false when it expands. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** staff, uncontrolled: save the collapsed rail in the browser (localStorage) under this key, or false to not save it. Default APP_SHELL_COLLAPSED_KEY. */
  persistCollapsed?: string | false;
  /** staff and employer: controlled open state of the navigation drawer below 1024. */
  navigationOpen?: boolean;
  /** staff and employer: open the drawer on first render (uncontrolled). */
  defaultNavigationOpen?: boolean;
  /** Called with true when the drawer opens and false when it closes. */
  onNavigationOpenChange?: (open: boolean) => void;
  /** "auto" (default) switches at 1024; "wide" or "compact" pins one layout, for a box narrower or wider than the window. */
  layout?: AppShellLayout;
  /** Draws the shell inside a box of a set height (previews): the page scrolls inside it and the main region is a named region, not a second <main>. Products leave it off. */
  contained?: boolean;
  /** The id of the main region, the skip link's target. Default "main". */
  mainId?: string;
  /** The words, from the translation files. */
  text?: Partial<AppShellText>;
};

/* Literal class strings per layout (Tailwind reads them from the source; never build them). */
const LAYOUT = {
  auto: {
    body: "lg:gap-16",
    nav: "lg:my-16 lg:ms-16",
    navSticky: "lg:sticky lg:top-16 lg:h-[calc(100dvh_-_var(--rssb-space-32))]",
    main: "px-16 py-24 gap-24 lg:px-32 lg:py-32 lg:gap-32",
    bottomClearance: "pb-[calc(var(--rssb-space-64)_+_var(--rssb-space-24)_+_env(safe-area-inset-bottom))] lg:pb-32",
    bottomBar: "lg:hidden",
    memberPanel: "hidden lg:flex",
  },
  wide: {
    body: "gap-16",
    nav: "my-16 ms-16",
    navSticky: "sticky top-16 h-[calc(100dvh_-_var(--rssb-space-32))]",
    main: "px-32 py-32 gap-32",
    bottomClearance: "",
    bottomBar: "hidden",
    memberPanel: "",
  },
  compact: {
    body: "",
    nav: "",
    navSticky: "",
    main: "px-16 py-24 gap-24",
    bottomClearance: "pb-[calc(var(--rssb-space-64)_+_var(--rssb-space-24)_+_env(safe-area-inset-bottom))]",
    bottomBar: "",
    memberPanel: "hidden",
  },
} as const;

/* The collapsed rail, saved in the browser for an uncontrolled staff shell. Read after the first
   render, so the server and the first client render agree. */
function useSavedCollapsed(enabled: boolean, key: string | false, defaultValue: boolean, onChange?: (v: boolean) => void) {
  const [value, setValue] = React.useState(defaultValue);
  React.useEffect(() => {
    if (!enabled || !key) return;
    try {
      const saved = window.localStorage.getItem(key);
      if (saved === "true" || saved === "false") setValue(saved === "true");
    } catch {
      /* Storage blocked: keep the default. */
    }
  }, [enabled, key]);
  const set = React.useCallback(
    (v: boolean) => {
      setValue(v);
      if (enabled && key) {
        try {
          window.localStorage.setItem(key, String(v));
        } catch {
          /* Storage blocked: the choice lasts for this page only. */
        }
      }
      onChange?.(v);
    },
    [enabled, key, onChange],
  );
  return [value, set] as const;
}

/** The frame of a product screen: skip link, navigation, top bar and the page's one main region. */
export const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  {
    variant = "employer",
    navigation,
    navigationLabel = "Main",
    bottomNavigation,
    topBar,
    footer,
    children,
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    persistCollapsed = APP_SHELL_COLLAPSED_KEY,
    navigationOpen,
    defaultNavigationOpen,
    onNavigationOpenChange,
    layout = "auto",
    contained = false,
    mainId = "main",
    text: textProp,
    className,
    ...props
  },
  ref,
) {
  const text = { ...defaultAppShellText, ...textProp };
  const L = LAYOUT[layout];
  const staff = variant === "staff";
  const member = variant === "member";
  const isPublic = variant === "public";
  const controlled = collapsedProp !== undefined;
  const [savedCollapsed, setSavedCollapsed] = useSavedCollapsed(staff && !controlled, persistCollapsed, defaultCollapsed, onCollapsedChange);
  const collapsed = staff ? (controlled ? collapsedProp : savedCollapsed) : false;

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!isPublic && !navigation) console.warn(`AppShell: variant="${variant}" needs navigation (SideNavigationHeader, SideNavigationSection, SideNavigationFooter).`);
    if (member && !bottomNavigation) console.warn('AppShell: variant="member" needs bottomNavigation (three to five BottomNavigationItem) for phones.');
    if (!member && bottomNavigation) console.warn(`AppShell: bottomNavigation is for variant="member" only; variant="${variant}" uses the Side navigation drawer below 1024.`);
    if (!isPublic && footer) console.warn("AppShell: footer is for variant=\"public\" only; signed-in products put Support in the Side navigation footer.");
  }, [variant, isPublic, member, navigation, bottomNavigation, footer]);

  const c = colours[variant];
  const root = cn(
    "relative flex w-full flex-col font-sans",
    contained ? "h-full min-h-0 overflow-hidden" : "min-h-dvh",
    c.bg,
    c.fg,
    className,
  );

  const mainClasses = cn(
    "flex min-w-0 flex-1 flex-col outline-none [&_h1:focus]:outline-none",
    L.main,
    member && !contained && L.bottomClearance,
  );
  const main = contained ? (
    <div id={mainId} role="region" aria-label={text.main} tabIndex={-1} data-part="main" className={mainClasses}>
      {children}
    </div>
  ) : (
    <main id={mainId} tabIndex={-1} data-part="main" className={mainClasses}>
      {children}
    </main>
  );

  /* The Top bar sticks to the top of the page (or of the box when contained). */
  const bar = topBar ? (
    <div data-part="top-bar" className="sticky top-0 z-sticky">
      {topBar}
    </div>
  ) : null;

  if (isPublic) {
    const f = footerColours;
    return (
      <div ref={ref} data-rssb="app-shell" data-variant={variant} data-layout={layout} {...props} className={root}>
        <SkipLink href={`#${mainId}`}>{text.skipLink}</SkipLink>
        <div data-part="column" className={cn("flex min-h-0 min-w-0 flex-1 flex-col", contained && "overflow-y-auto")}>
          {bar}
          {main}
          {footer ? (
            <footer data-part="footer" className={cn("border-0 border-t border-solid px-16 py-24 text-caption-regular lg:px-32", f.bg, f.fg, f.border)}>
              {footer}
            </footer>
          ) : null}
        </div>
      </div>
    );
  }

  /* The Side navigation: sticky beside the page (in the box when contained), collapsible for staff.
     member: the panel only (no drawer: the Bottom navigation takes over below 1024). */
  const navLayout = cn("shrink-0", L.nav, contained ? (layout === "compact" ? "" : "self-stretch") : L.navSticky, member && L.memberPanel);
  const sideNavigation = (
    <SideNavigation
      aria-label={navigationLabel}
      mode={member ? "panel" : layout === "wide" ? "panel" : layout === "compact" ? "drawer" : "auto"}
      collapsible={staff}
      collapsed={collapsed}
      onCollapsedChange={staff ? (controlled ? onCollapsedChange : setSavedCollapsed) : undefined}
      collapseLabel={text.collapseMenu}
      expandLabel={text.expandMenu}
      closeLabel={text.closeMenu}
      drawerTitle={text.menu}
      className={navLayout}
    >
      {navigation}
    </SideNavigation>
  );

  const showBottom = member && layout !== "wide";
  const content = (
    <div ref={ref} data-rssb="app-shell" data-variant={variant} data-layout={layout} data-collapsed={collapsed ? "" : undefined} {...props} className={root}>
      <SkipLink href={`#${mainId}`}>{text.skipLink}</SkipLink>
      <div data-part="body" className={cn("flex min-h-0 w-full flex-1", contained ? "items-stretch overflow-hidden" : "items-start", L.body)}>
        {member && layout === "compact" ? null : sideNavigation}
        <div data-part="column" className={cn("flex min-w-0 flex-1 flex-col", contained ? "min-h-0 overflow-y-auto" : "self-stretch")}>
          {bar}
          {main}
        </div>
      </div>
      {showBottom ? (
        <BottomNavigation aria-label={navigationLabel} position={contained ? "static" : "fixed"} className={cn("shrink-0", L.bottomBar)}>
          {bottomNavigation}
        </BottomNavigation>
      ) : null}
    </div>
  );

  /* member: no provider, so the Top bar draws no Menu button and there is no drawer. */
  if (member) return content;
  return (
    <SideNavigationProvider open={navigationOpen} defaultOpen={defaultNavigationOpen} onOpenChange={onNavigationOpenChange}>
      {content}
    </SideNavigationProvider>
  );
});

/**
 * Moves focus to the page's <h1> (or the main region) after a client-side route change, so a screen
 * reader announces the new page and the next Tab starts in it. Pass the path from your router:
 * useRouteFocus(usePathname()). Does nothing on the first render.
 */
export function useRouteFocus(routeKey: string, mainId = "main") {
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const main = document.getElementById(mainId);
    if (!main) return;
    const heading = main.querySelector<HTMLElement>("h1");
    const target = heading ?? main;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [routeKey, mainId]);
}
