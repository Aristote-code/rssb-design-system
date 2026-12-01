/**
 * RSSB Page header: the top of a product screen. It names the page (the one <h1>), says in a line
 * what it is for, and holds the page's own actions at the end. Above the title, an optional way
 * back: a back link (arrow-left and the parent page's name) or Breadcrumbs.
 *
 * As a record header, it names one member, employer, claim or application: an Avatar before the
 * title, a status Badge beside it, and a meta line under it (RSSB number, case ID, incident type),
 * with the record's actions at the end.
 *
 *   nav         backHref + backLabel (the RSSB Link, standalone sm, arrow back; backAs for a router
 *               link, onBack for a step back without an address, drawn as a button) or breadcrumbs
 *               (the RSSB Breadcrumbs), 16 above the title row
 *   avatar      an Avatar (xl, 64) at the start of the title row, 16 from the text
 *   icon        in place of the avatar, for a record that is not a person or an organisation (a
 *               claim, an application, a case): a bulk RSSB icon at 24 on a 64 round
 *               bg-primary-subtle holder (icon-brand), as the EmptyState's
 *   title       feature-bold (24/32) text-primary, an h1 (titleAs h2 inside a dialog or a tab)
 *   badge       one Badge (md) after the title, 12 from it, on the title's line
 *   description content-regular text-secondary, 4 under the title
 *   meta        caption-regular text-secondary items, 4 under the title, separated by a middle dot
 *   actions     Buttons (and a Dropdown menu), 12 apart, at the end of the title row from the md
 *               breakpoint up and 16 under the text below it; they wrap. In a narrow column the
 *               text and the actions share the row by their content widths, so the title never
 *               collapses behind the actions
 *   hideTitle   every page reached from the side menu (dashboard, list, settings, statements,
 *               reports): the title stays the page's h1 for screen readers but is visually hidden,
 *               because the menu's selected item already says where the person is; with no back
 *               link and no actions the whole header is visually hidden and the page starts with
 *               its content. The page's actions go to the end of its first section's title row.
 *               A record page or a step of a flow keeps its visible title: it names the record or
 *               the step, which the menu cannot
 *   divider     a border-default line 16 under the title row: off by default (space separates the
 *               header from the page); only for the rare page that needs it, never when Tabs follow
 *   illustration  the intro of a landing page that opens a group of services ("Apply for services"):
 *               an RSSB illustration (160 by 120, decorative) at the end of the row, 24 from the
 *               text, centred on it; the title, the one sentence (description) and the action
 *               (actions, 16 under the sentence) stack at the start. Not tinted: plain on the page,
 *               the illustration carries the colour. Below breakpoint-sm the illustration is left
 *               out and the text takes the width. Never on a list, a record or a step of a flow
 *
 * Measured from Untitled UI's page headers (reference/untitledui/components-page-headers): nav 16
 * over the title row, title 20/30 semibold, description 16/24 in a secondary grey 2 under it,
 * actions 12 apart at the end from lg (16 under the text below it), an avatar 12 before the text,
 * a 1px divider 16 under the row. AlignUI v1.2 has no page header. RSSB: title feature-bold (24/32),
 * text gap space-4, avatar gap space-16, stacked below md (768).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+, the
 * cn helper and the RSSB Link (link.tsx, with icon.tsx + icon-data.ts) beside this file. Every class
 * is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Icon, type IconName } from "./icon";
import { Link } from "./link";

/** The title's heading element: h1 (default, the page's title) or h2 (a header inside a dialog, drawer or tab panel). */
export type PageHeaderTitleElement = "h1" | "h2";

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs. The fill is the page
 * or card behind the header (bg-page, bg-surface); every text token names both in its usage note.
 * The divider is decorative (border-default).
 */
const colours = {
  title: {
    fg: "text-primary",
  },
  description: {
    fg: "text-secondary",
  },
  meta: {
    fg: "text-secondary",
  },
  divider: {
    border: "border-default",
  },
};

/* The record icon's holder: icon-brand on bg-primary-subtle (an icon colour, checked from the
   icon-brand token note), as the EmptyState and Stat card featured icons. */
const iconHolder = { bg: "bg-primary-subtle", fg: "text-icon-brand" };

export type PageHeaderProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The page's name, sentence case: "Pension applications". For a record, the person or thing: "Kamikazi Eliane". */
  title: React.ReactNode;
  /** h1 (default): the page's title, one per page. h2 when the header is inside a dialog, a drawer or a tab panel. */
  titleAs?: PageHeaderTitleElement;
  /** One line on what the page is for, or the record's subtitle ("Deceased member"). content-regular, text-secondary. */
  description?: React.ReactNode;
  /** The parent page's address: draws a back link (arrow-left and backLabel) above the title. */
  backHref?: string;
  /** Your router's link component (next/link's Link) for the back link: it renders with the back link's look and gets backHref. */
  backAs?: React.ElementType;
  /** Runs when the back link is pressed. Without backHref the back link is a button (a step back in a phone flow or a wizard: router.back()); with it, a link that also calls this. */
  onBack?: (event: React.MouseEvent<HTMLElement>) => void;
  /** The back link's words: the parent page's name ("Applications"), or "Back to applications". Default "Back". */
  backLabel?: React.ReactNode;
  /** Breadcrumbs (or a router Link with arrow="back") above the title, in place of backHref. */
  breadcrumbs?: React.ReactNode;
  /** A record header's Avatar, xl (64), with the record's name: a person, or kind="organisation" for an employer. */
  avatar?: React.ReactNode;
  /** A record header for a claim, an application or a case: an RSSB icon name (document-text, health, briefcase), drawn bulk at 24 on a 64 round bg-primary-subtle holder in place of the avatar. Decorative. */
  icon?: IconName;
  /** One Badge (size md) after the title: the record's status ("In review", "Deceased"). */
  badge?: React.ReactNode;
  /** The record's key facts on one line under the title, separated by a middle dot: ["RSSB number 10467015E", "Case ID OH260600010"]. */
  meta?: React.ReactNode[];
  /** The page's actions, most important last: Buttons (one primary at most) and a Dropdown menu for the rest. At the end of the title row from md, under the text below it. */
  actions?: React.ReactNode;
  /** Every page reached from the side menu (dashboard, list, settings, statements): the title is for screen readers only (still the page's h1), so the page starts with its content; the menu's selected item says where the person is. A back link and actions, if any, stay visible (better: move the actions to the end of the first section's title row). Not on a record page or a step of a flow, whose title names the record or the step. */
  hideTitle?: boolean;
  /** A border-default line 16 under the title row. Default false: space separates the header from the page. Only for the rare page that needs a line; never when Tabs follow (their own line is the only one). */
  divider?: boolean;
  /** The intro of a landing page that opens a group of services: an RSSB illustration (NoStatementsIllustration ...) at the end of the row, decorative, left out below 640. The title, one sentence in description and an optional action under it stack at the start. Not with avatar, icon, badge, meta or hideTitle; never on a list, a record or a step of a flow. */
  illustration?: React.ReactNode;
};

/** The top of a product screen: the way back, the title, a line about it and the page's actions. With avatar, badge and meta, a record header. */
export const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(function PageHeader(
  { title, titleAs = "h1", description, backHref, backAs, onBack, backLabel = "Back", breadcrumbs, avatar, icon, badge, meta, actions, hideTitle = false, divider = false, illustration, className, ...props },
  ref,
) {
  if (process.env.NODE_ENV !== "production" && (backHref || onBack) && breadcrumbs) {
    console.warn("PageHeader: give a back link (backHref or onBack) or breadcrumbs, not both; Breadcrumbs already show the way back.");
  }
  if (process.env.NODE_ENV !== "production" && avatar && icon) {
    console.warn("PageHeader: give avatar or icon, not both; the avatar is shown.");
  }
  const intro = illustration != null;
  if (process.env.NODE_ENV !== "production" && intro && (avatar || icon || badge || meta?.length || hideTitle)) {
    console.warn("PageHeader: illustration is the intro of a landing page; leave out avatar, icon, badge, meta and hideTitle (those are a record header's or a menu page's).");
  }
  const Heading = titleAs;
  const items = (meta ?? []).filter((m) => m !== null && m !== undefined && m !== false && m !== "");
  const BackAs = backAs;
  const back = backHref ? (
    BackAs ? (
      <Link asChild variant="standalone" size="sm" arrow="back" className="self-start">
        <BackAs href={backHref} onClick={onBack} data-part="back">
          {backLabel}
        </BackAs>
      </Link>
    ) : (
      <Link href={backHref} variant="standalone" size="sm" arrow="back" className="self-start" onClick={onBack} data-part="back">
        {backLabel}
      </Link>
    )
  ) : onBack ? (
    /* A step back (router.back(), the previous step of a phone flow): a button with the back link's look. */
    <Link asChild variant="standalone" size="sm" arrow="back" className="self-start">
      <button type="button" onClick={onBack} data-part="back" className="cursor-pointer appearance-none border-0 bg-transparent p-0">
        {backLabel}
      </button>
    </Link>
  ) : null;
  const nav = breadcrumbs ?? back;
  /* hideTitle with nothing else to show: the whole header is for screen readers only (out of the flow). */
  const hiddenWhole = hideTitle && !nav && !actions && !intro;

  return (
    <div ref={ref} {...props} data-rssb="page-header" data-record={avatar || icon ? "" : undefined} data-intro={intro ? "" : undefined} data-hide-title={hideTitle ? "" : undefined} className={cn("flex min-w-0 flex-col gap-16 font-sans", hiddenWhole && "sr-only", className)}>
      {nav ? (
        <div data-part="nav" className="flex min-w-0">
          {nav}
        </div>
      ) : null}
      <div
        data-part="row"
        className={cn(
          intro ? "flex min-w-0 flex-col gap-24 sm:flex-row sm:items-center" : "flex min-w-0 flex-col gap-16 md:flex-row md:items-start",
          divider && cn("border-0 border-b border-solid pb-16", colours.divider.border),
        )}
      >
        <div data-part="heading" className={cn("flex min-w-0 flex-auto items-center gap-16", hideTitle && !hiddenWhole && !intro && "sr-only")}>
          {avatar ? (
            <div data-part="avatar" className="flex shrink-0">
              {avatar}
            </div>
          ) : icon ? (
            <span data-part="icon" aria-hidden="true" className={cn("flex size-avatar-64 shrink-0 items-center justify-center rounded-full", iconHolder.bg, iconHolder.fg)}>
              <Icon name={icon} size={24} variant="bulk" />
            </span>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="flex min-w-0 flex-wrap items-center gap-x-12 gap-y-4">
              <Heading data-part="title" className={cn("m-0 min-w-0 break-words text-feature-bold", colours.title.fg)}>
                {title}
              </Heading>
              {badge ? (
                <span data-part="badge" className="flex shrink-0">
                  {badge}
                </span>
              ) : null}
            </div>
            {description ? (
              <p data-part="description" className={cn("m-0 break-words text-content-regular", colours.description.fg)}>
                {description}
              </p>
            ) : null}
            {items.length ? (
              <p data-part="meta" className={cn("m-0 flex flex-wrap items-center gap-x-8 text-caption-regular", colours.meta.fg)}>
                {items.map((item, i) => (
                  <React.Fragment key={i}>
                    {i > 0 ? (
                      <>
                        <span aria-hidden="true">{"·"}</span>
                        <span className="sr-only">, </span>
                      </>
                    ) : null}
                    <span data-part="meta-item" className="min-w-0 break-words">
                      {item}
                    </span>
                  </React.Fragment>
                ))}
              </p>
            ) : null}
            {intro && actions ? (
              <div data-part="actions" className="mt-12 flex flex-wrap items-center gap-12">
                {actions}
              </div>
            ) : null}
          </div>
        </div>
        {actions && !intro ? (
          <div data-part="actions" className="flex flex-initial flex-wrap items-center gap-12">
            {actions}
          </div>
        ) : null}
        {intro ? (
          <div aria-hidden="true" data-part="illustration" className="hidden shrink-0 sm:flex">
            {illustration}
          </div>
        ) : null}
      </div>
    </div>
  );
});
