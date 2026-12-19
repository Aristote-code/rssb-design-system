"use client";

/**
 * RSSB Side navigation: the main navigation of a signed-in product (the employer portal, member
 * self-service, Ishema, RSSB's officer tools). The product's logo and name, its sections as links
 * with 20 bulk icons, an optional count on an item, collapsible groups of sub-pages, and a footer
 * for Settings and the User chip.
 *
 *   <SideNavigationProvider>
 *     <TopBar title="Contributions">…</TopBar>            // TopBar shows the "Menu" button below 1024
 *     <SideNavigation className="lg:sticky lg:top-0 lg:h-dvh">
 *       <SideNavigationHeader logo={<img src="/rssb-logo.svg" alt="" />} title="Employer portal" subtitle="Umucyo Builders Ltd" />
 *       <SideNavigationSection>
 *         <SideNavigationItem href="/" icon="home-3">Dashboard</SideNavigationItem>
 *         <SideNavigationItem href="/declarations" icon="document-text" current count={2}>Declarations</SideNavigationItem>
 *       </SideNavigationSection>
 *       <SideNavigationFooter>…</SideNavigationFooter>
 *     </SideNavigation>
 *   </SideNavigationProvider>
 *
 * From breakpoint-lg (1024) the navigation is an always-visible panel, full height and flush to the
 * start edge of the window, top to bottom (the App shell places it): a quiet bg-canvas fill against
 * the bg-page page, no border, no radius, never a card floating inside the window, w-sidenav-width
 * (272); the header and footer stay in place and the items scroll between them. In the App shell
 * the window itself is that canvas (bg-canvas) from 1024, so the menu has no fill or edge of its own:
 * it is the canvas, beside the page's white panel.
 *
 * Every side menu starts with the RSSB logo: SideNavigationHeader with logo (the RSSB logo,
 * public/rssb-logo.svg, drawn logo-height tall), then the product's name and, under it, the
 * organisation or the person's role: space-24 above the logo, its start edge on the same line as
 * the items' icons (space-16 + space-12; centred in the collapsed rail), space-32 from the logo block
 * to the first item. Collapsed, the logo alone. In development
 * the header warns when it has no logo; npm run lint:usage flags it (side-nav-logo). Below 1024 it is a modal drawer (the WAI-ARIA APG Dialog (Modal)
 * pattern) opened by SideNavigationTrigger, a "Menu" Button that TopBar draws for you: it slides in
 * from the left over bg-scrim, flush to the edge, 272 wide (never wider than the window minus
 * space-48); focus is trapped; Escape, a tap on the scrim, the close button or following a link
 * closes it, and focus goes back to the Menu button. Member apps use no drawer: below 1024 the Bottom
 * navigation takes over (the App shell's member variant). There is no automatic rail. mode="panel"
 * or mode="drawer" pin one of the two.
 *
 * Items: a link in a list (<ul>), 48 tall at least (control-lg-height: space-12 above and below a 24
 * line), space-4 apart, space-24 between sections, radius-md, a 20 icon then the
 * label in content-accent; labels wrap, never cut. Rest: no fill, text-secondary, icon-default.
 * Hover: bg-muted (one step above the bg-canvas panel), text-primary, icon-strong. Current (aria-current="page"): bg-primary-subtle with
 * the label and icon in text-link. A count is a Badge sm after the label (primary; error for
 * overdue or failed work) and part of the link's name ("Declarations, 2 new").
 *
 * apps on SideNavigationHeader adds the app switcher for people who work in more than one RSSB
 * product (an officer's claims desk, compliance and benefits tools): a ghost icon Button (category)
 * at the end of the header opening a Dropdown menu of the products as links, the current one marked
 * "Current". Collapsed, it sits under the logo.
 *
 * collapsible (officer tools) adds a "Collapse menu" / "Expand menu" button at the foot, at the end
 * of the bottom link's line (Help and support at the start, the button at the end): collapsed,
 * the panel is w-sidenav-collapsed-width (80) and shows icons only, each with its label as a tooltip
 * and as the link's accessible name; a count becomes a dot on the icon.
 *
 * Needs: the RSSB Drawer (drawer.tsx, and so @radix-ui/react-dialog) below 1024, the RSSB Dropdown menu (dropdown-menu.tsx, the app switcher), the RSSB Tooltip (tooltip.tsx, the collapsed labels), the
 * RSSB Button, Badge and Icon (button.tsx, badge.tsx, icon.tsx, icon-data.ts), the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Button } from "./button";
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "./drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "./dropdown-menu";
import { Icon, type IconName } from "./icon";
import { Tooltip, TooltipProvider } from "./tooltip";

/** "auto" (default): the panel from breakpoint-lg (1024), the drawer below. "panel": always the panel. "drawer": always the drawer. */
export type SideNavigationMode = "auto" | "panel" | "drawer";

/** Tone of an item's count: "primary" (default) for new work, "error" for overdue or failed work only. */
export type SideNavigationCountTone = "primary" | "error";

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. The panel is bg-canvas (a quiet tint against the bg-page page),
 * with no border; items have no fill at rest (bg-transparent: the
 * panel shows through), bg-muted on hover and bg-primary-subtle when current, with the label in
 * text-secondary, text-primary on hover and text-link when current. Icons follow: icon-default,
 * icon-strong on hover, text-link when current.
 */
const colours = {
  panel: {
    bg: "bg-canvas",
    fg: "text-primary",
  },
  item: {
    bg: "bg-canvas",
    fg: "text-secondary",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
  },
  current: {
    bg: "bg-primary-subtle",
    fg: "text-link",
  },
  sectionLabel: {
    bg: "bg-canvas",
    fg: "text-secondary",
  },
  subtitle: {
    bg: "bg-canvas",
    fg: "text-secondary",
  },
};

/* ---- Context ------------------------------------------------------------------------------------ */

type ProviderValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  mode: SideNavigationMode;
  setMode: (mode: SideNavigationMode) => void;
};
const ProviderContext = React.createContext<ProviderValue | null>(null);

type NavValue = {
  /** Icons only (the collapsed panel). Never in the drawer. */
  collapsed: boolean;
  /** Inside the drawer. */
  drawer: boolean;
  /** Expands a collapsed panel (a group's button does this). */
  expand: () => void;
};
const NavContext = React.createContext<NavValue>({ collapsed: false, drawer: false, expand: () => {} });

/* Inside a SideNavigationGroup: items are sub-pages, indented, without icons. */
const NestedContext = React.createContext(false);

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const set = React.useCallback(
    (v: T) => {
      if (!controlled) setInner(v);
      onChange?.(v);
    },
    [controlled, onChange],
  );
  return [current, set];
}

/* ---- Provider ----------------------------------------------------------------------------------- */

export type SideNavigationProviderProps = {
  /** The app shell: TopBar (which draws the Menu button) and SideNavigation, anywhere inside. */
  children: React.ReactNode;
  /** Controlled open state of the drawer (below 1024). Leave out to let the navigation manage it. */
  open?: boolean;
  /** Open the drawer on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when the drawer opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

/** Holds the drawer's open state, so the Menu button in TopBar and the SideNavigation can live apart in the layout. Wrap the app shell in it once. */
export function SideNavigationProvider({ children, open: openProp, defaultOpen = false, onOpenChange }: SideNavigationProviderProps) {
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [mode, setMode] = React.useState<SideNavigationMode>("auto");
  const value = React.useMemo(() => ({ open, setOpen, mode, setMode }), [open, setOpen, mode]);
  return (
    <ProviderContext.Provider value={value}>
      <Drawer open={open} onOpenChange={setOpen}>
        {children}
      </Drawer>
    </ProviderContext.Provider>
  );
}

/* ---- Words -------------------------------------------------------------------------------------- */

/** The Side navigation's own words, from the translation files. English by default. Each part takes the keys it shows. */
export type SideNavigationText = {
  /** SideNavigationTrigger: the visible word on the button that opens the drawer: "Menu" (the same in Kinyarwanda and French). */
  menu: string;
  /** SideNavigation: the drawer's title, for screen readers: "Menu". */
  drawerTitle: string;
  /** SideNavigation: the name of the drawer's close button: "Close menu". */
  close: string;
  /** SideNavigation collapsible: the name of the collapse button while the panel is open: "Collapse menu". */
  collapse: string;
  /** SideNavigation collapsible: the name of the same button while the panel is collapsed: "Expand menu". */
  expand: string;
  /** SideNavigationHeader: the app switcher Button's name and the menu's heading: "Switch product". */
  switchProduct: string;
  /** SideNavigationHeader: read after the current product in the app switcher: "Current". */
  current: string;
};
export const defaultSideNavigationText: SideNavigationText = {
  menu: "Menu",
  drawerTitle: "Menu",
  close: "Close menu",
  collapse: "Collapse menu",
  expand: "Expand menu",
  switchProduct: "Switch product",
  current: "Current",
};

/* ---- Trigger ------------------------------------------------------------------------------------ */

export type SideNavigationTriggerProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  /** The words, from the translation files (text.menu, the visible word on the button); English by default. */
  text?: Partial<SideNavigationText>;
  /** @deprecated Use text.menu. Removed in the next minor version. */
  label?: string;
};

/**
 * The Menu button that opens the drawer: a ghost Button md with the menu icon and the visible word
 * "Menu", aria-expanded and aria-controls (from the dialog). In mode="auto" it shows below 1024 only.
 * TopBar draws it for you; place it yourself only in a header that is not TopBar. Draws nothing
 * outside a SideNavigationProvider.
 */
export const SideNavigationTrigger = React.forwardRef<HTMLButtonElement, SideNavigationTriggerProps>(function SideNavigationTrigger(
  { text: textProp, label, className, ...props },
  ref,
) {
  // The words: text wins over the old label.
  const text: SideNavigationText = { ...defaultSideNavigationText, ...(label !== undefined ? { menu: label } : {}), ...textProp };
  const ctx = React.useContext(ProviderContext);
  if (!ctx || ctx.mode === "panel") return null;
  return (
    <DrawerTrigger>
      <Button
        ref={ref}
        variant="ghost"
        size="md"
        leadingIcon="menu"
        data-part="side-navigation-trigger"
        {...props}
        className={cn(ctx.mode === "auto" && "lg:hidden", "shrink-0", className)}
      >
        {text.menu}
      </Button>
    </DrawerTrigger>
  );
});

/* ---- Root --------------------------------------------------------------------------------------- */

export type SideNavigationProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** SideNavigationHeader, then SideNavigationSection (one or more), then SideNavigationFooter. */
  children: React.ReactNode;
  /** "auto" (default): the floating panel from 1024, the drawer below. "panel": always the panel (a back-office tool used on desktops only). "drawer": always the drawer. */
  mode?: SideNavigationMode;
  /** Adds the "Collapse menu" button at the foot of the panel (officer tools). Members' products leave it off. */
  collapsible?: boolean;
  /** Controlled collapsed state (with collapsible). Save it per user and pass it back. */
  collapsed?: boolean;
  /** Start collapsed (uncontrolled). */
  defaultCollapsed?: boolean;
  /** Called with true when the panel collapses and false when it expands. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The landmark's name. Default "Main". */
  "aria-label"?: string;
  /** The words, from the translation files (text.collapse and text.expand, the collapse button's names; text.close and text.drawerTitle, the drawer's close button and title); English by default. */
  text?: Partial<SideNavigationText>;
  /** @deprecated Use text.collapse. Removed in the next minor version. */
  collapseLabel?: string;
  /** @deprecated Use text.expand. Removed in the next minor version. */
  expandLabel?: string;
  /** @deprecated Use text.close. Removed in the next minor version. */
  closeLabel?: string;
  /** @deprecated Use text.drawerTitle. Removed in the next minor version. */
  drawerTitle?: string;
};

/* Split the children into header, body and footer: the body scrolls between the other two. */
function partition(children: React.ReactNode) {
  let header: React.ReactNode = null;
  let footer: React.ReactNode = null;
  const body: React.ReactNode[] = [];
  /* A fragment (the App shell's navigation={<>…</>}) is opened, so its header and footer are found. */
  const walk = (nodes: React.ReactNode): void =>
    React.Children.toArray(nodes).forEach((child) => {
      if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment) walk(child.props.children);
      else if (React.isValidElement(child) && child.type === SideNavigationHeader) header = child;
      else if (React.isValidElement(child) && child.type === SideNavigationFooter) footer = child;
      else body.push(child);
    });
  walk(children);
  return { header, body, footer };
}

/* The panel: bg-canvas, no border, no radius (it is flush to the window's edges, top to bottom).
   Header, a scrolling body, footer. */
const panelBase = "flex min-h-0 flex-col overflow-hidden font-sans transition-[width] duration-fast ease-standard motion-reduce:transition-none";

/* The drawer is the RSSB Drawer with side="start": flush with the start edge, full height, sliding in
   from the start (reduced motion: no slide). Its width is the navigation's, 272, but never wider than
   the window minus space-48. */
/* RSSB-GAP: prop · Drawer width for the navigation (sidenav-width) · the Drawer's sizes are 400 / 480 / 560, so the navigation sets its own width with a layout class */
const drawerLayout = "!w-[min(var(--rssb-sidenav-width),calc(100vw_-_var(--rssb-space-48)))] !max-w-none";

function Inner({
  header,
  body,
  footer,
  collapsed,
  collapsible,
  onToggle,
  words,
  navId,
  drawer,
}: {
  header: React.ReactNode;
  body: React.ReactNode[];
  footer: React.ReactNode;
  collapsed: boolean;
  collapsible: boolean;
  onToggle: () => void;
  words: SideNavigationText;
  navId?: string;
  drawer: boolean;
}) {
  /* Panel padding: space-16 across (space-12 collapsed, so the 56 rail holds the User chip's avatar).
     The header row: space-24 above the logo, the logo on the items' icon line (the panel's space-16
     plus the item's space-12; collapsed, centred in the rail), and space-24 under it
     plus the body's space-8 (32) before the first item (collapsed: centred in the rail). The footer
     ends space-24 above the bottom edge. */
  const inset = collapsed ? "px-12" : "px-16";
  /* The footer's promo card (SideNavigationFooter promo) sits in a row of its own above the footer:
     never in the collapsed rail; in the drawer, at its foot. It gives way first when the window is
     short: it shows only while the items keep at least three rows (or all of them) on screen, so it
     never pushes the links or the User chip off screen. */
  const promo = React.isValidElement<SideNavigationFooterProps>(footer) ? footer.props.promo : null;
  const bodyRef = React.useRef<HTMLDivElement | null>(null);
  const promoRef = React.useRef<HTMLDivElement | null>(null);
  const [roomy, setRoomy] = React.useState(true);
  React.useLayoutEffect(() => {
    const body = bodyRef.current;
    const card = promoRef.current;
    if (!promo || collapsed || !body || !card) return;
    let promoHeight = 0;
    const measure = () => {
      if (card.offsetHeight) promoHeight = card.offsetHeight;
      // The room the items have with the card shown, against what three rows (or all) need.
      const room = body.clientHeight - (card.offsetHeight ? 0 : promoHeight);
      const items = Array.from(body.querySelectorAll<HTMLElement>("li, [data-part='side-navigation-item']"));
      const row = items[0]?.offsetHeight || 48;
      const need = Math.min(body.scrollHeight, row * 3 + 8);
      setRoomy(room >= need);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(body.parentElement ?? body);
    return () => ro.disconnect();
  }, [promo, collapsed]);
  const footerShown = React.isValidElement<SideNavigationFooterProps>(footer) && promo ? React.cloneElement(footer, { promo: undefined }) : footer;
  return (
    <>
      {header || drawer ? (
        <div data-part="header-row" className={cn("flex shrink-0 items-center gap-8 pt-24 pb-24", inset, drawer && "pe-64 min-h-[calc(var(--rssb-control-md-height)_+_var(--rssb-space-24))]")}>
          <div className={cn("min-w-0 flex-1", !collapsed && "ps-12")}>{header}</div>
        </div>
      ) : null}
      <div ref={bodyRef} data-part="body" className={cn("flex min-h-0 flex-1 flex-col gap-24 overflow-y-auto py-8", inset)}>
        {body}
      </div>
      {promo && !collapsed ? (
        <div ref={promoRef} data-part="promo-row" data-hidden={roomy ? undefined : ""} className={cn("shrink-0 pt-16", inset, !roomy && "hidden")}>
          {promo}
        </div>
      ) : null}
      {footer || (collapsible && !drawer) ? (
        /* The footer row, space-24 from the bottom edge. Expanded, the bottom link sits at the start and
           the collapse button at the end of the same line, centred on the last link (the 40 button
           sits space-4 above the 48 item's foot); collapsed, they stack, centred. */
        <div data-part="footer-row" className={cn("flex shrink-0 gap-8 pt-8 pb-24", collapsed || drawer || !collapsible ? "flex-col" : "flex-row items-end", inset)}>
          {footer ? <div className={cn("min-w-0", !collapsed && !drawer && collapsible && "flex-1")}>{footerShown}</div> : null}
          {collapsible && !drawer ? (
            <div data-part="toggle" className={cn("flex shrink-0", collapsed ? "justify-center" : "mb-4 justify-end")}>
              <Button
                variant="ghost"
                size="md"
                iconOnly
                aria-label={collapsed ? words.expand : words.collapse}
                aria-expanded={!collapsed}
                aria-controls={navId}
                onClick={onToggle}
              >
                <Icon name={collapsed ? "arrow-square-right" : "arrow-square-left"} />
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

/** The navigation: a <nav> landmark, as a floating panel from 1024 and a drawer below. */
export const SideNavigation = React.forwardRef<HTMLElement, SideNavigationProps>(function SideNavigation(
  {
    children,
    mode = "auto",
    collapsible = false,
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    "aria-label": ariaLabel = "Main",
    text: textProp,
    collapseLabel,
    expandLabel,
    closeLabel,
    drawerTitle,
    className,
    id,
    ...props
  },
  ref,
) {
  // The words: text wins over the old collapseLabel, expandLabel, closeLabel and drawerTitle.
  const words: SideNavigationText = {
    ...defaultSideNavigationText,
    ...(collapseLabel !== undefined ? { collapse: collapseLabel } : {}),
    ...(expandLabel !== undefined ? { expand: expandLabel } : {}),
    ...(closeLabel !== undefined ? { close: closeLabel } : {}),
    ...(drawerTitle !== undefined ? { drawerTitle } : {}),
    ...textProp,
  };
  const provider = React.useContext(ProviderContext);
  const [collapsedState, setCollapsed] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange);
  const collapsed = collapsible && collapsedState;
  const autoId = React.useId();
  const navId = id ?? `${autoId}-nav`;
  const { header, body, footer } = partition(children);

  const setMode = provider?.setMode;
  React.useEffect(() => {
    setMode?.(mode);
  }, [mode, setMode]);

  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !provider && mode !== "panel") {
      console.warn('SideNavigation: wrap the app shell in <SideNavigationProvider> so the Menu button can open the drawer below 1024, or set mode="panel".');
    }
  }, [provider, mode]);

  /* In mode="auto", close the drawer when the window grows past breakpoint-lg (the panel takes over). */
  const open = provider?.open ?? false;
  const setOpen = provider?.setOpen;
  React.useEffect(() => {
    if (mode !== "auto" || !open || !setOpen) return;
    const lg = getComputedStyle(document.documentElement).getPropertyValue("--rssb-breakpoint-lg").trim() || "1024px";
    const mq = window.matchMedia(`(min-width: ${lg})`);
    const check = () => {
      if (mq.matches) setOpen(false);
    };
    check();
    mq.addEventListener("change", check);
    return () => mq.removeEventListener("change", check);
  }, [mode, open, setOpen]);

  const expand = React.useCallback(() => setCollapsed(false), [setCollapsed]);
  const panelCtx = React.useMemo(() => ({ collapsed, drawer: false, expand }), [collapsed, expand]);
  const drawerCtx = React.useMemo(() => ({ collapsed: false, drawer: true, expand: () => {} }), []);
  const c = colours.panel;

  const panel =
    mode === "drawer" ? null : (
      <NavContext.Provider value={panelCtx}>
        <TooltipProvider>
          <nav
            ref={ref}
            id={navId}
            aria-label={ariaLabel}
            data-rssb="side-navigation"
            data-mode={mode}
            data-collapsed={collapsed ? "" : undefined}
            {...props}
            className={cn(
              panelBase,
              c.bg,
              c.fg,
              collapsed ? "w-sidenav-collapsed-width" : "w-sidenav-width",
              mode === "auto" ? "hidden lg:flex" : "flex",
              className,
            )}
          >
            <Inner
              header={header}
              body={body}
              footer={footer}
              collapsed={collapsed}
              collapsible={collapsible}
              onToggle={() => setCollapsed(!collapsed)}
              words={words}
              navId={navId}
              drawer={false}
            />
          </nav>
        </TooltipProvider>
      </NavContext.Provider>
    );

  return (
    <>
      {panel}
      {mode !== "panel" && provider ? (
        <DrawerContent
          data-part="side-navigation-drawer"
          side="start"
          text={{ close: words.close }}
          className={drawerLayout}
          onClick={(e) => {
            /* Following a link closes the drawer. */
            if ((e.target as HTMLElement).closest("a[href]")) provider.setOpen(false);
          }}
        >
          <DrawerTitle className="sr-only">{words.drawerTitle}</DrawerTitle>
          <NavContext.Provider value={drawerCtx}>
            <nav aria-label={ariaLabel} data-rssb="side-navigation" data-mode="drawer" className="flex min-h-0 flex-1 flex-col">
              <Inner
                header={header}
                body={body}
                footer={footer}
                collapsed={false}
                collapsible={false}
                onToggle={() => {}}
                words={words}
                drawer
              />
            </nav>
          </NavContext.Provider>
        </DrawerContent>
      ) : null}
    </>
  );
});

/* ---- Header ------------------------------------------------------------------------------------- */

/** One RSSB product in the app switcher: its name, address and icon. */
export type SideNavigationApp = {
  /** The product's name, as in its own header: "Employer portal", "Ishema", "Claims desk". */
  label: string;
  /** The product's home. */
  href: string;
  /** A 16 linear icon before the name. Give every product one. */
  icon: IconName;
  /** The product open now: listed with text.current ("Current") after its name. */
  current?: boolean;
};

export type SideNavigationHeaderProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> & {
  /** The RSSB logo, always: <img src="/rssb-logo.svg" alt="" /> (alt="" because the title names the product). Drawn logo-height (40) tall; collapsed, it is all the header shows. Warns in development when left out. */
  logo?: React.ReactNode;
  /** The product's name ("Employer portal", "Ishema"). In content-bold text-primary. */
  title: string;
  /** Who the person acts for, or the product's owner ("Umucyo Builders Ltd", "RSSB"). In caption-regular text-secondary. */
  subtitle?: string;
  /** Makes the logo and name a link to the product's home ("/"). */
  href?: string;
  /** The other RSSB products this person can open (officers move between the claims desk, compliance and benefits tools). Adds the app switcher: a ghost icon Button (category) at the end of the header that opens a menu of the products. Two or more, the current one among them. */
  apps?: SideNavigationApp[];
  /** The words, from the translation files (text.switchProduct, the app switcher's name and heading; text.current, read after the current product); English by default. */
  text?: Partial<SideNavigationText>;
  /** @deprecated Use text.switchProduct. Removed in the next minor version. */
  appsLabel?: string;
  /** @deprecated Use text.current. Removed in the next minor version. */
  currentLabel?: string;
};

/** The RSSB logo, the product's name and the organisation or role at the top of the navigation. Collapsed, only the logo shows. */
export const SideNavigationHeader = React.forwardRef<HTMLDivElement, SideNavigationHeaderProps>(function SideNavigationHeader(
  { logo, title, subtitle, href, apps, text: textProp, appsLabel, currentLabel, className, ...props },
  ref,
) {
  // The words: text wins over the old appsLabel and currentLabel.
  const text: SideNavigationText = {
    ...defaultSideNavigationText,
    ...(appsLabel !== undefined ? { switchProduct: appsLabel } : {}),
    ...(currentLabel !== undefined ? { current: currentLabel } : {}),
    ...textProp,
  };
  const { collapsed } = React.useContext(NavContext);
  if (process.env.NODE_ENV !== "production" && apps && apps.length < 2) console.warn("SideNavigationHeader: the app switcher needs two products or more.");
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !logo) console.warn('SideNavigationHeader: every side menu starts with the RSSB logo. Pass logo={<img src="/rssb-logo.svg" alt="" />}.');
  }, [logo]);
  const switcher =
    apps && apps.length > 1 ? (
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant="ghost" size="md" iconOnly aria-label={text.switchProduct} data-part="app-switcher" className="shrink-0">
            <Icon name="category" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={collapsed ? "start" : "end"}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>{text.switchProduct}</DropdownMenuLabel>
            {apps.map((app) => (
              <DropdownMenuItem key={app.href} asChild leadingIcon={app.icon} trailingText={app.current ? text.current : undefined}>
                <a href={app.href} aria-current={app.current ? "page" : undefined}>
                  {app.label}
                </a>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;
  const content = (
    <>
      {logo ? (
        <span data-part="logo" aria-hidden="true" className="flex h-logo-height shrink-0 items-center [&>img]:h-full [&>img]:w-auto">
          {logo}
        </span>
      ) : null}
      <span data-part="title-block" className={cn("flex min-w-0 flex-col break-words", collapsed && "sr-only")}>
        <span data-part="title" className="text-content-bold text-primary">
          {title}
        </span>
        {subtitle ? (
          <span data-part="subtitle" className={cn("text-caption-regular", colours.subtitle.fg)}>
            {subtitle}
          </span>
        ) : null}
      </span>
    </>
  );
  const layout = cn("flex min-w-0 flex-1 items-center gap-12", collapsed && "justify-center");
  return (
    <div
      ref={ref}
      data-part="side-navigation-header"
      {...props}
      className={cn("flex min-w-0 gap-8", collapsed ? "flex-col items-center" : "items-center", className)}
    >
      {href ? (
        <a href={href} className={cn(layout, "rounded-md no-underline outline-none focus-visible:focus-ring")}>
          {content}
        </a>
      ) : (
        <div className={layout}>{content}</div>
      )}
      {switcher}
    </div>
  );
});

/* ---- Section ------------------------------------------------------------------------------------ */

export type SideNavigationSectionProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** A heading for the section, sentence case ("Claims", "Reports"). Only when the navigation has two or more real groups; never a generic "Menu". Collapsed, it stays for screen readers. */
  label?: string;
  /** SideNavigationItem and SideNavigationGroup. */
  children: React.ReactNode;
};

/** A list of items, with an optional heading that names the list. */
export const SideNavigationSection = React.forwardRef<HTMLDivElement, SideNavigationSectionProps>(function SideNavigationSection(
  { label, children, className, ...props },
  ref,
) {
  const { collapsed } = React.useContext(NavContext);
  const id = React.useId();
  return (
    <div ref={ref} data-part="side-navigation-section" {...props} className={cn("flex flex-col gap-4", className)}>
      {label ? (
        <p id={`${id}-label`} data-part="section-label" className={cn("m-0 px-12 pb-4 text-caption-medium", colours.sectionLabel.fg, collapsed && "sr-only")}>
          {label}
        </p>
      ) : null}
      <ul aria-labelledby={label ? `${id}-label` : undefined} className="m-0 flex list-none flex-col gap-4 p-0">
        {children}
      </ul>
    </div>
  );
});

/* ---- Item --------------------------------------------------------------------------------------- */

/* 48 tall at least (content line 24 + space-12 x 2 = control-lg-height); radius-md; space-12 across;
   20 icon, space-8, the label in content-accent, the count at the end. Labels wrap; the item grows. */
const itemBase = [
  "group/item relative flex w-full items-center gap-8 rounded-md px-12 py-12 text-left font-sans text-content-accent no-underline",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none outline-none focus-visible:focus-ring",
].join(" ");

function itemColours(current: boolean) {
  const c = colours.item;
  return current ? cn(colours.current.bg, colours.current.fg) : cn("bg-transparent", c.fg, c.bgHover, c.fgHover);
}

function iconColour(current: boolean) {
  return current ? "text-link" : "text-icon-default group-hover/item:text-icon-strong";
}

/* The plain text of a label (the Tooltip takes a string). */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/* In the collapsed panel, every item gets its label as an RSSB Tooltip on hover and focus, to the right. */
function WithTooltip({ label, enabled, children }: { label: React.ReactNode; enabled: boolean; children: React.ReactElement }) {
  if (!enabled) return children;
  return (
    <Tooltip content={textOf(label)} side="right">
      {children}
    </Tooltip>
  );
}

export type SideNavigationItemProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
  /** Where the item goes. Items are links. With asChild, put the href on your router's link instead. */
  href?: string;
  /** The item's 20 icon, drawn bulk. Required at the top level; leave it out for a sub-page inside a SideNavigationGroup. */
  icon?: IconName;
  /** The page shown now: bg-primary-subtle, text-link and aria-current="page". Set it from the router. */
  current?: boolean;
  /** Things that need action ("2 new"), never totals. Shown as a Badge sm after the label; collapsed, as a dot on the icon. */
  count?: number;
  /** Read after the count: "Declarations, 2 new". Default "new"; from the translation files. */
  countLabel?: string;
  /** "primary" (default) for new work; "error" only for overdue or failed work. */
  countTone?: SideNavigationCountTone;
  /** Render your router's link (Next.js <Link>) as the item: pass it as the only child, with the label as its children. */
  asChild?: boolean;
  /** The label: one or two nouns, sentence case, the same words as the page title it opens. With asChild, the link element. */
  children: React.ReactNode;
};

/** One destination: a link with an icon and a label, inside a SideNavigationSection or a SideNavigationGroup. */
export const SideNavigationItem = React.forwardRef<HTMLAnchorElement, SideNavigationItemProps>(function SideNavigationItem(
  { href, icon, current = false, count, countLabel = "new", countTone = "primary", asChild = false, className, children, ...props },
  ref,
) {
  const { collapsed } = React.useContext(NavContext);
  const nested = React.useContext(NestedContext);
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && !icon && !nested) console.warn("SideNavigationItem: give every top-level item an icon (a 20 Icon name, drawn bulk).");
  }, [icon, nested]);

  const child = asChild ? (React.Children.only(children) as React.ReactElement<{ children?: React.ReactNode; className?: string }>) : null;
  const label = child ? child.props.children : children;
  const hasCount = typeof count === "number" && count > 0;
  const rail = collapsed && !nested;

  const inner = (
    <>
      {nested && !icon ? <span data-part="dot" aria-hidden="true" className="shrink-0 rounded-full bg-current p-2" /> : null}
      {icon ? (
        <span data-part="icon" aria-hidden="true" className={cn("relative flex shrink-0", iconColour(current))}>
          <Icon name={icon} size={20} variant="bulk" />
          {rail && hasCount ? (
            <span data-part="count-dot" className={cn("absolute -right-2 -top-2 rounded-full p-4", countTone === "error" ? "bg-error" : "bg-primary")} />
          ) : null}
        </span>
      ) : null}
      <span data-part="label" className={cn("min-w-0 flex-1 break-words", rail && "sr-only")}>
        {label}
      </span>
      {/* A space between the label and the count, so the visible text ("Declarations 2") stays a part of
          the accessible name ("Declarations, 2 new"), as WCAG 2.5.3 asks; a flex row does not draw it. */}
      {hasCount && !rail ? " " : null}
      {hasCount && !rail ? (
        <Badge data-part="count" tone={countTone === "error" ? "error" : "primary"} size="sm" aria-hidden="true" className="shrink-0">
          {count}
        </Badge>
      ) : null}
    </>
  );

  /* With a count, the link's name is its label then the count: "Declarations, 2 new" (the visible label first, so voice control still finds it). */
  const labelText = textOf(label);
  const shared = {
    ...(hasCount && labelText ? { "aria-label": `${labelText}, ${count} ${countLabel}` } : {}),
    "data-rssb": "side-navigation-item",
    "data-current": current ? "" : undefined,
    "aria-current": current ? ("page" as const) : undefined,
    className: cn(itemBase, itemColours(current), nested && "pl-24", rail && "justify-center px-0", className),
  };

  const link = child ? (
    React.cloneElement(child as React.ReactElement<Record<string, unknown>>, { ...props, ...shared, ref, className: cn(shared.className, child.props.className) }, inner)
  ) : (
    <a ref={ref} href={href} {...props} {...shared}>
      {inner}
    </a>
  );

  return (
    <li className="flex">
      <WithTooltip label={label} enabled={rail}>
        {link}
      </WithTooltip>
    </li>
  );
});

/* ---- Group -------------------------------------------------------------------------------------- */

export type SideNavigationGroupProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "type"> & {
  /** The group's name ("Applications", "Benefits"). The disclosure button's label. */
  label: string;
  /** The group's 20 icon, drawn bulk. */
  icon: IconName;
  /** SideNavigationItem sub-pages, without icons. */
  children: React.ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Open on first render. Default: open when one of its items is current. */
  defaultOpen?: boolean;
  /** Called with true when the group opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
};

/* True when an item among the children is current. */
function hasCurrent(children: React.ReactNode): boolean {
  let found = false;
  React.Children.forEach(children, (child) => {
    if (React.isValidElement<{ current?: boolean }>(child) && child.props.current) found = true;
  });
  return found;
}

/**
 * A collapsible group of sub-pages (the WAI-ARIA APG Disclosure pattern): a button with the group's
 * icon, name and a chevron-down that turns over when open, then its items indented under it, each
 * with a small dot (decorative, in the label's colour) before its label.
 * Opens on its own when one of its items is current. Collapsed panel: the button expands the panel
 * and opens the group.
 */
export const SideNavigationGroup = React.forwardRef<HTMLButtonElement, SideNavigationGroupProps>(function SideNavigationGroup(
  { label, icon, children, open: openProp, defaultOpen, onOpenChange, className, onClick, ...props },
  ref,
) {
  const { collapsed, expand } = React.useContext(NavContext);
  const containsCurrent = hasCurrent(children);
  const [open, setOpen] = useControllable(openProp, defaultOpen ?? containsCurrent, onOpenChange);
  const listId = React.useId();
  const shown = open && !collapsed;
  return (
    <li className="flex flex-col gap-4">
      <WithTooltip label={label} enabled={collapsed}>
        <button
          ref={ref}
          type="button"
          data-rssb="side-navigation-group"
          aria-expanded={shown}
          aria-controls={shown ? listId : undefined}
          {...props}
          onClick={(e) => {
            onClick?.(e);
            if (e.defaultPrevented) return;
            if (collapsed) {
              expand();
              setOpen(true);
            } else setOpen(!open);
          }}
          className={cn(itemBase, itemColours(false), "cursor-pointer border-0", collapsed && "justify-center px-0", className)}
        >
          <span data-part="icon" aria-hidden="true" className={cn("flex shrink-0", iconColour(false))}>
            <Icon name={icon} size={20} variant="bulk" />
          </span>
          <span data-part="label" className={cn("min-w-0 flex-1 break-words", collapsed && "sr-only")}>
            {label}
          </span>
          {!collapsed ? (
            <span
              data-part="chevron"
              aria-hidden="true"
              className={cn("flex shrink-0 text-icon-default transition-transform duration-fast ease-standard motion-reduce:transition-none", shown && "rotate-180")}
            >
              <Icon name="chevron-down" size={20} />
            </span>
          ) : null}
        </button>
      </WithTooltip>
      {shown ? (
        <NestedContext.Provider value>
          <ul id={listId} aria-label={label} className="m-0 flex list-none flex-col gap-4 p-0">
            {children}
          </ul>
        </NestedContext.Provider>
      ) : null}
    </li>
  );
});

/* ---- Footer ------------------------------------------------------------------------------------- */

export type SideNavigationFooterProps = React.HTMLAttributes<HTMLDivElement> & {
  /** A SideNavigationSection with Settings and Support, then the UserChip (align="start", className="w-full"). */
  children?: React.ReactNode;
  /** One PromoCard size="compact", above the footer's links and the User chip. Member products only, never a staff menu. Not shown in the collapsed rail; in the drawer, at its foot; on a short window it gives way first, so the items keep three rows on screen. */
  promo?: React.ReactNode;
};

/**
 * The foot of the navigation, always visible: Settings and Support, then the signed-in person's
 * User chip. Collapsed, the chip shows the avatar only (its name stays its accessible name).
 */
export const SideNavigationFooter = React.forwardRef<HTMLDivElement, SideNavigationFooterProps>(function SideNavigationFooter({ className, promo: _promo, ...props }, ref) {
  const { collapsed } = React.useContext(NavContext);
  return (
    <div
      ref={ref}
      data-part="side-navigation-footer"
      {...props}
      className={cn(
        "flex flex-col gap-16",
        /* Collapsed: the chip keeps its avatar; its text is visually hidden and the chevron goes. */
        collapsed && "items-center [&_[data-rssb=user-chip]_[data-part=chevron]]:hidden [&_[data-rssb=user-chip]_[data-part=text]]:sr-only [&_[data-rssb=user-chip]]:w-auto",
        className,
      )}
    />
  );
});
