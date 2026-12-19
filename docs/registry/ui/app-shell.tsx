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
 *         <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Claims desk" subtitle="RSSB" />
 *         <SideNavigationSection>
 *           <SideNavigationItem href="/queue" icon="task-square" current count={4}>My queue</SideNavigationItem>
 *         </SideNavigationSection>
 *         <SideNavigationFooter>…</SideNavigationFooter>
 *       </>
 *     }
 *     topBar={
 *       <TopBar breadcrumbs={<Breadcrumbs><BreadcrumbItem>My queue</BreadcrumbItem></Breadcrumbs>}
 *         search={<TopBarSearchTrigger label="Search by case ID, name or ID number" />}>…</TopBar>
 *     }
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
 * Layout, the canvas (staff, employer and member alike; from breakpoint-lg, 1024): the window is one
 * tinted canvas, bg-canvas. The Side navigation sits directly on it (the same tint, no edge of its
 * own), full height, flush to the start edge, the RSSB logo at its top (SideNavigationHeader logo),
 * and stays in place (sticky) while the page scrolls. The Top bar is a thin strip on the same canvas,
 * no fill of its own and no line, space-16 above and below its controls (80 tall with the 48 User
 * chip), sticky at the top (z-sticky): where you are (TopBar breadcrumbs) at its start, on the
 * panel's start edge + space-40 (the content's start line up to the 1600 cap); the search, notifications, language and the User chip at its end, on the
 * panel's end edge. On the canvas the search and the chip are bg-surface. The page's content is a
 * panel set into the canvas: bg-page, radius-xl on all four corners, no border, no shadow, from the
 * menu's end edge, directly under the strip, space-12 from the window's end and bottom edges, at
 * least as tall as the window allows. The document scrolls, never the panel (find-in-page, anchors,
 * the skip link, scroll restoration and printing keep working); a radius-xl band under the strip
 * keeps the panel's top corners round while the page scrolls under it. Below breakpoint-lg there is
 * no canvas: the page is bg-page edge to edge, under the Top bar as before (Menu button, search,
 * chip; no breadcrumb). The public variant has no canvas.
 *
 * Spacing, one rhythm: 8 inside a group, 16 between related things, 24 inside cards and between cards,
 * 48 between a page's sections from 1024 (32 below). From 1024, inside the panel: space-40 at the
 * start and the end, space-32 above the first block (the PageHeader, or the first block of a page
 * whose title is hidden) and space-48 under the last. The content fills the panel, space-40 from each
 * edge, up to a cap of 1600; on a wider panel it is centred, equal room at the start and the end. The
 * strip follows the panel: the breadcrumb starts space-40 from the panel's start edge and the User
 * chip ends on the panel's end edge, at every width. Below 1024: space-16 at the sides,
 * space-24 above the page, space-32 between sections and under the last one. The page's <main
 * id="main" tabIndex={-1}> holds the PageHeader first, then the page's sections, as its direct
 * children (a page returns them in a fragment).
 *
 * Accessibility: the Skip link comes first, then the navigation, the Top bar and the main region.
 * One <main>, one banner (the Top bar's <header>), the navigation landmarks named (text.navigation;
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
 * page's panel, and the whole window below breakpoint-lg). From breakpoint-lg the signed-in
 * variants lay the canvas, bg-canvas, under it (canvasColours); the Side navigation brings the same
 * bg-canvas, the Bottom navigation its bg-surface.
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

/* The canvas (from breakpoint-lg in a signed-in shell): the window is one tint, bg-canvas, the same
   fill as the Side navigation, so the menu and the Top bar's strip read as one surface with no edge.
   The page is a bg-page panel set into it (canvas.panel). Below breakpoint-lg there is no canvas:
   the page is bg-page edge to edge. */
const canvasColours = { canvas: "bg-canvas", panel: "bg-page" };

/* The Top bar inside a signed-in shell: no fill or line of its own (the strip it sits in paints the
   canvas, or the page below breakpoint-lg). The child selectors restyle the bar from its parent, so
   the bar keeps its own look anywhere else. */
const barColours = "[&>header]:border-b-0 [&>header]:bg-transparent";

/* The page's content fills the panel, space-40 from each edge, up to a cap of 1600 (space-64 x 25)
   plus the page margins; on a panel wider than that it is centred, with equal room at the start and
   the end. The Top bar's strip follows the panel, not the content: the breadcrumb starts space-40
   from the panel's start edge at every width (so on a very wide window it no longer shares the
   content's start line, by design) and the User chip ends on the panel's end edge. */
/* RSSB-GAP: token · content-max-width (1600) · app-shell.tsx · calc on space-64 and space-40 · no width token for a page's content column */
const contentCap = "mx-auto w-full max-w-[calc(var(--rssb-space-64)_*_25_+_var(--rssb-space-40)_*_2)]";

/* measure="form", a page for filling in: a reading measure, centred in the panel the same way. A
   column of fields as wide as the Form wizard's step (dialog-lg-width, 640) plus room for one
   companion column beside it (a Section nav or an aside: sidenav-width, 272) and the gap between
   them (space-32), plus the page margins: 944 of content. */
const formCap = "mx-auto w-full max-w-[calc(var(--rssb-dialog-lg-width)_+_var(--rssb-sidenav-width)_+_var(--rssb-space-32)_+_var(--rssb-space-40)_*_2)]";

/* The public footer: bg-surface with a border-default line on top, its words in text-secondary. */
const footerColours = { bg: "bg-surface", fg: "text-secondary", border: "border-default" };

/** Every word the shell itself shows or reads out, from the translation files. */
export type AppShellText = {
  /** The skip link: "Skip to main content". */
  skipLink: string;
  /** The name of the main region when contained (a preview inside another page's <main>). */
  main: string;
  /** The name of the navigation landmarks (the Side navigation and the Bottom navigation): "Main". */
  navigation: string;
  /** The Side navigation's collapse button while the panel is open (staff): "Collapse menu". */
  collapseMenu: string;
  /** The same button while the panel is collapsed (staff): "Expand menu". */
  expandMenu: string;
  /** The Side navigation drawer's close button (staff and employer, below 1024): "Close menu". */
  closeMenu: string;
  /** The Side navigation drawer's title for screen readers: "Menu". */
  menu: string;
};

export const defaultAppShellText: AppShellText = {
  skipLink: "Skip to main content",
  main: "Page content",
  navigation: "Main",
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
  /** @deprecated Use text.navigation. Removed in the next minor version. */
  navigationLabel?: string;
  /** member: three to five BottomNavigationItem, the same destinations as the Side navigation, shown below 1024. */
  bottomNavigation?: React.ReactNode;
  /** The product's TopBar: where you are (breadcrumbs) at the start, then the search, language, notifications and the UserChip at the end (the PageHeader holds the page title). public: the TopBar with logo. */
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
  /** "page" (default): the content fills the panel up to 1600, then centres. "form": a page for filling in (a long form, a single task, a booking, a payment, a declaration, settings, a task list): its column of fields keeps a reading measure (640, plus a Section nav or an aside beside it: 944 in all), centred in the panel. */
  measure?: "page" | "form";
  /** Draws the shell inside a box of a set height (previews): the page scrolls inside it and the main region is a named region, not a second <main>. Products leave it off. */
  contained?: boolean;
  /** The id of the main region, the skip link's target. Default "main". */
  mainId?: string;
  /** The words, from the translation files. */
  text?: Partial<AppShellText>;
};

/* Literal class strings per layout (Tailwind reads them from the source; never build them). */
/* The canvas parts per layout:
   canvas   the window's fill (the root and the strip): bg-page, bg-canvas from breakpoint-lg.
   panel    the page's panel: bg-page, radius-xl on all four corners, space-12 from the window's end
            and bottom edges, starting at the menu's end edge, directly under the strip.
   bar      the strip: space-16 above and below its controls; the breadcrumb on the content's start
            line (the panel's start edge + space-40, at every width), the User chip on the panel's
            end edge (the strip ends space-12 from the window, as the panel does).
   corners  a band as tall as radius-xl under the strip, the canvas with the panel's rounded top
            edge drawn in it, so the panel keeps its top corners while the page scrolls under the strip. */
const LAYOUT = {
  auto: {
    body: "",
    nav: "",
    navSticky: "lg:sticky lg:top-0 lg:h-dvh",
    main: "px-16 pt-24 pb-32 gap-32 lg:px-40 lg:pt-32 lg:pb-48 lg:gap-48",
    canvas: "lg:bg-canvas",
    panel: "lg:me-12 lg:mb-12 lg:rounded-xl",
    bar: "[&>header]:px-16 lg:pe-12 lg:[&>header]:py-16 lg:[&>header]:px-0 lg:[&>header>[data-part=breadcrumbs]]:ps-40",
    corners: "hidden lg:block",
    bottomClearance: "pb-[calc(var(--rssb-space-64)_+_var(--rssb-space-24)_+_env(safe-area-inset-bottom))] lg:pb-48",
    bottomBar: "lg:hidden",
    memberPanel: "hidden lg:flex",
  },
  wide: {
    body: "",
    nav: "",
    navSticky: "sticky top-0 h-dvh",
    main: "px-40 pt-32 pb-48 gap-48",
    canvas: "bg-canvas",
    panel: "me-12 mb-12 rounded-xl",
    bar: "pe-12 [&>header]:py-16 [&>header]:px-0 [&>header>[data-part=breadcrumbs]]:ps-40",
    corners: "block",
    bottomClearance: "",
    bottomBar: "hidden",
    memberPanel: "",
  },
  compact: {
    body: "",
    nav: "",
    navSticky: "",
    main: "px-16 pt-24 pb-32 gap-32",
    canvas: "",
    panel: "",
    bar: "[&>header]:px-16",
    corners: "hidden",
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
    navigationLabel,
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
    measure = "page",
    contained = false,
    mainId = "main",
    text: textProp,
    className,
    ...props
  },
  ref,
) {
  // The words: text wins over the old navigationLabel.
  const text: AppShellText = { ...defaultAppShellText, ...(navigationLabel !== undefined ? { navigation: navigationLabel } : {}), ...textProp };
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
    !isPublic && L.canvas,
    c.fg,
    className,
  );

  const mainClasses = cn(
    "flex min-w-0 flex-1 flex-col outline-none [&_h1:focus]:outline-none",
    !isPublic && (measure === "form" ? formCap : contentCap),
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

  /* The Top bar sticks to the top of the page (or of the box when contained). Signed-in variants: it
     is a strip on the canvas (bg-page below breakpoint-lg) with no fill or line of its own, ever:
     space, not rules, separates the parts of a page. data-canvas tells the controls in it (the Top
     bar search, the User chip) that they stand on the canvas, so they take bg-surface. The corners
     band keeps the panel's rounded top edge under the strip while the page scrolls. Public keeps the
     bar's own look. */
  const bar = topBar ? (
    isPublic ? (
      <div data-part="top-bar" className="sticky top-0 z-sticky">
        {topBar}
      </div>
    ) : (
      <div data-part="top-bar" data-canvas={layout === "compact" ? undefined : layout} className={cn("sticky top-0 z-sticky", c.bg, L.canvas, barColours, L.bar)}>
        {topBar}
        <div aria-hidden="true" data-part="corners" className={cn("pointer-events-none absolute start-0 end-12 top-full h-16", canvasColours.canvas, L.corners)}>
          <div className={cn("h-full rounded-t-xl", canvasColours.panel)} />
        </div>
      </div>
    )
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
      aria-label={text.navigation}
      mode={member ? "panel" : layout === "wide" ? "panel" : layout === "compact" ? "drawer" : "auto"}
      collapsible={staff}
      collapsed={collapsed}
      onCollapsedChange={staff ? (controlled ? onCollapsedChange : setSavedCollapsed) : undefined}
      text={{ collapse: text.collapseMenu, expand: text.expandMenu, close: text.closeMenu, drawerTitle: text.menu }}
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
          {/* The panel: grows to the foot of the window, so a short page still shows a whole panel. The
              document scrolls (never the panel), so find-in-page, anchors, the skip link, scroll
              restoration and printing keep working. */}
          <div data-part="panel" className={cn("flex min-w-0 flex-1 flex-col", canvasColours.panel, L.panel)}>
            {main}
          </div>
        </div>
      </div>
      {showBottom ? (
        <BottomNavigation aria-label={text.navigation} position={contained ? "static" : "fixed"} className={cn("shrink-0", L.bottomBar)}>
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
