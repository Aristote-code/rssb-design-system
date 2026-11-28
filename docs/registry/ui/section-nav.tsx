"use client";

/**
 * RSSB Section nav: the in-page links of a long page, such as a claims officer's case review
 * (Summary, Member, Employer, Incident, Medical reports, Documents, Decision). Each link jumps to its
 * section; as the person scrolls, the section in view is marked (scroll-spy), so they always know
 * where they are on the page.
 *
 *   <SectionNav
 *     title="Case sections"
 *     items={[
 *       { id: "summary", label: "Summary" },
 *       { id: "documents", label: "Documents", count: 4 },
 *       { id: "decision", label: "Decision" },
 *     ]}
 *     className="lg:sticky lg:top-24"
 *   />
 *   …
 *   <section id="summary" aria-labelledby="summary-title">…</section>
 *
 * A <nav> landmark (named by title, or "On this page") with a list of links to #id. The section in
 * view carries aria-current="location". Two looks:
 *   fill (default)  rows like AlignUI's vertical tab menu (reference/alignui/ui-tab-menu-vertical):
 *                   36 tall (padding 8), radius-md, 4 apart, caption-medium text-secondary with an
 *                   optional 20 icon; hover bg-subtle; the current row bg-primary-subtle with
 *                   text-link and the icon bold. A side rail beside a case review.
 *   line            a border-default rule down the start edge; each link 12 from it, caption-medium
 *                   text-secondary; the current one text-link with a 2 wide bg-primary bar over the
 *                   rule. Untitled UI's "on this page" pattern; a quieter rail at the end of a
 *                   long reading page (a policy, a guide).
 * A count (documents, open queries) is a Badge sm after the label, part of the link's name.
 *
 * layout="auto" (default): the vertical rail from breakpoint-lg (1024); below it a row that scrolls
 * sideways (the fill look, the current item kept in view), to sit at the top of the content.
 * layout="vertical" or "horizontal" pin one.
 *
 * Scroll-spy: the current section is the last one whose top has passed offset (default 96: under a
 * 64 TopBar with space-32); at the very end of the page, the last section. Pressing a link scrolls to
 * the section (smoothly unless the person asked for reduced motion), moves focus to it and marks it
 * at once. Sections need an id; give each a heading.
 *
 * Needs: the RSSB Badge and Icon (badge.tsx, icon.tsx, icon-data.ts), the RSSB tokens (tokens.css)
 * and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./badge";
import { Icon, type IconName } from "./icon";

/** fill (default): rows with a fill on the current one, a side rail beside a case review. line: links along a rule, the current one marked by a bar, for long reading pages. */
export type SectionNavStyle = "fill" | "line";
/** auto (default): vertical from 1024, a sideways-scrolling row below. vertical / horizontal: one at every width. */
export type SectionNavLayout = "auto" | "vertical" | "horizontal";
/** Tone of a count: "primary" (default) for things to look at, "error" for problems to fix. */
export type SectionNavCountTone = "primary" | "error";

export type SectionNavItem = {
  /** The id of the section on the page (without #). */
  id: string;
  /** The section's heading, word for word, sentence case. */
  label: string;
  /** A 20 icon before the label (fill only). Give every item one, or none. */
  icon?: IconName;
  /** A number after the label: documents attached, open queries. */
  count?: number;
  /** "primary" (default) or "error" (problems to fix). */
  countTone?: SectionNavCountTone;
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class is
 * a semantic token of the same name. Items: no fill at rest (the page or surface shows through),
 * text-secondary; hover bg-subtle and text-primary; current bg-primary-subtle (fill) with text-link.
 * line: the rule border-default, the current bar bg-primary (2 wide). The title is text-secondary.
 */
const colours = {
  item: {
    bg: "bg-surface",
    fg: "text-secondary",
    bgHover: "hover:bg-subtle",
    fgHover: "hover:text-primary",
  },
  current: {
    bg: "bg-primary-subtle",
    fg: "text-link",
  },
  lineCurrent: {
    bg: "bg-surface",
    fg: "text-link",
    bar: "bg-primary",
  },
  rule: {
    border: "border-default",
  },
  title: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

export type SectionNavProps = Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> & {
  /** The sections, in page order. Three or more; fewer need no section nav. */
  items: SectionNavItem[];
  /** fill (default) or line. */
  variant?: SectionNavStyle;
  /** auto (default): vertical from 1024, a sideways row below. */
  layout?: SectionNavLayout;
  /** A heading over the links ("Case sections"), caption-bold text-secondary. Also the landmark's name. Leave out and the landmark is named by label. */
  title?: string;
  /** The landmark's name when there is no title. Default "On this page"; from the translation files. */
  label?: string;
  /** The section marked current, controlled (an id). Leave out to let scroll-spy decide. */
  current?: string;
  /** Called with the id of the section that becomes current, by scrolling or by a press. */
  onCurrentChange?: (id: string) => void;
  /** Pixels from the top of the window (or of scrollRoot) where a section counts as reached: the height of sticky headers plus a little. Default 96. */
  offset?: number;
  /** The scrolling element, when the sections scroll inside a panel rather than the window. */
  scrollRoot?: React.RefObject<HTMLElement | null>;
};

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The in-page links of a long page, with the section in view marked as the person scrolls. */
export const SectionNav = React.forwardRef<HTMLElement, SectionNavProps>(function SectionNav(
  { items, variant = "fill", layout = "auto", title, label = "On this page", current: currentProp, onCurrentChange, offset = 96, scrollRoot, className, ...props },
  ref,
) {
  const [spied, setSpied] = React.useState<string>(items[0]?.id ?? "");
  const current = currentProp ?? spied;
  const titleId = `${React.useId()}-title`;
  const rowRef = React.useRef<HTMLUListElement | null>(null);
  const lock = React.useRef(0);
  const onChange = React.useRef(onCurrentChange);
  onChange.current = onCurrentChange;
  const ids = items.map((i) => i.id).join("|");

  if (process.env.NODE_ENV !== "production" && items.length < 3) console.warn("SectionNav: fewer than three sections need no section nav.");

  const mark = React.useCallback((id: string) => {
    setSpied((prev) => {
      if (prev !== id) onChange.current?.(id);
      return id;
    });
  }, []);

  /* Scroll-spy: the last section whose top has passed offset; the last one at the very end. */
  React.useEffect(() => {
    const root = scrollRoot?.current ?? null;
    const target: HTMLElement | Window = root ?? window;
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (Date.now() < lock.current) return;
      const list = ids.split("|").filter(Boolean);
      const top = root ? root.getBoundingClientRect().top : 0;
      let found = list[0];
      let any = false;
      for (const id of list) {
        const el = document.getElementById(id);
        if (!el) continue;
        any = true;
        if (el.getBoundingClientRect().top - top <= offset + 1) found = id;
      }
      /* No section on the page (yet): leave the mark where it is. */
      if (!any) return;
      const atEnd = root
        ? root.scrollTop + root.clientHeight >= root.scrollHeight - 2
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const scrolled = root ? root.scrollTop > 0 : window.scrollY > 0;
      if (atEnd && scrolled) found = list[list.length - 1];
      if (found) mark(found);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    target.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      target.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, offset, scrollRoot, mark]);

  /* Keep the current item in view in the sideways row, without scrolling the page. */
  React.useEffect(() => {
    const row = rowRef.current;
    if (!row || row.scrollWidth <= row.clientWidth) return;
    const link = row.querySelector<HTMLElement>('[aria-current="location"]');
    if (!link) return;
    const l = link.offsetLeft - row.offsetLeft;
    if (l < row.scrollLeft || l + link.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: Math.max(0, l - 16), behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  }, [current]);

  const go = (id: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById(id);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    if (!el) {
      mark(id);
      return;
    }
    event.preventDefault();
    const root = scrollRoot?.current ?? null;
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    const delta = el.getBoundingClientRect().top - (root ? root.getBoundingClientRect().top : 0) - offset + 8;
    lock.current = Date.now() + 800;
    if (root) root.scrollBy({ top: delta, behavior });
    else window.scrollBy({ top: delta, behavior });
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
    mark(id);
  };

  const vertical = layout === "vertical";
  const horizontal = layout === "horizontal";
  /* The list's own layout per layout (auto switches at breakpoint-lg). */
  const listLayout = vertical
    ? "flex-col"
    : horizontal
      ? "flex-row overflow-x-auto"
      : "flex-row overflow-x-auto lg:flex-col lg:overflow-visible";
  /* line only draws on the vertical rail; the sideways row always uses the fill look. Literal classes
     per layout so Tailwind sees them: vertical at every width, or from breakpoint-lg in auto. */
  /* line only draws on the vertical rail; the sideways row always uses the fill look. cn does not
     merge classes, so each layout gets its own literal set (auto layers lg: overrides on the fill). */
  const line = variant === "line" && !horizontal;
  const lineList = !line ? "" : vertical ? "gap-0 border-0 border-s border-solid" : "lg:gap-0 lg:border-0 lg:border-s lg:border-solid";
  const minRow = "min-h-[calc(var(--rssb-space-32)_+_var(--rssb-space-4))]";
  const itemClass = (isCurrent: boolean) => {
    const fill = cn(
      "flex items-center gap-8 rounded-md px-12 py-8",
      minRow,
      isCurrent ? cn(colours.current.bg, colours.current.fg, "text-caption-bold") : cn("text-caption-medium", colours.item.fg, colours.item.bgHover, colours.item.fgHover),
    );
    /* line: the current link draws a 2 wide bg-primary bar over the rule (a ::before at its start). */
    const bar = "before:absolute before:inset-y-0 before:start-0 before:w-2 before:rounded-full before:bg-primary before:content-['']";
    const lineOnly = cn(
      "relative -ms-[var(--rssb-border-width)] flex items-center gap-8 py-4 pe-12 ps-12",
      minRow,
      isCurrent ? cn(colours.lineCurrent.fg, "text-caption-bold", bar) : cn("text-caption-medium", colours.item.fg, colours.item.fgHover),
    );
    const lineAtLg = cn(
      "lg:relative lg:-ms-[var(--rssb-border-width)] lg:rounded-none lg:bg-transparent lg:py-4 lg:ps-12",
      isCurrent
        ? "lg:before:absolute lg:before:inset-y-0 lg:before:start-0 lg:before:w-2 lg:before:rounded-full lg:before:bg-primary lg:before:content-['']"
        : "lg:hover:bg-transparent",
    );
    /* The vertical rail lets labels wrap; the sideways row keeps each on one line. */
    const wrap = vertical ? "whitespace-normal break-words" : horizontal ? "whitespace-nowrap" : "whitespace-nowrap lg:whitespace-normal lg:break-words";
    if (line && vertical) return cn(lineOnly, wrap);
    if (line) return cn(fill, lineAtLg, wrap);
    return cn(fill, wrap);
  };

  return (
    <nav
      ref={ref}
      aria-label={title ? undefined : label}
      aria-labelledby={title ? titleId : undefined}
      data-rssb="section-nav"
      data-variant={variant}
      data-layout={layout}
      {...props}
      className={cn("flex min-w-0 flex-col gap-8 font-sans", className)}
    >
      {title ? (
        <p id={titleId} data-part="title" className={cn("m-0 text-caption-bold", colours.title.fg, !vertical && "hidden", layout === "auto" && "lg:block", horizontal && "hidden")}>
          {title}
        </p>
      ) : null}
      <ul
        ref={rowRef}
        data-part="list"
        className={cn(
          "m-0 flex min-w-0 list-none gap-4 p-0",
          listLayout,
          line && cn(lineList, colours.rule.border),
        )}
      >
        {items.map((item) => {
          const isCurrent = item.id === current;
          return (
            <li key={item.id} className={cn("flex shrink-0", vertical ? "w-full" : layout === "auto" && "lg:w-full")}>
              <a
                href={`#${item.id}`}
                aria-current={isCurrent ? "location" : undefined}
                data-part="item"
                data-current={isCurrent ? "" : undefined}
                onClick={go(item.id)}
                className={cn(
                  itemClass(isCurrent),
                  "w-full min-w-0 no-underline outline-none focus-visible:focus-ring",
                  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
                )}
              >
                {item.icon && variant !== "line" ? (
                  <span data-part="icon" className={cn("flex shrink-0", isCurrent ? "text-link" : "text-icon-default")}>
                    <Icon name={item.icon} size={20} variant={isCurrent ? "bold" : "linear"} />
                  </span>
                ) : null}
                <span data-part="label" className="min-w-0 flex-1">
                  {item.label}
                </span>
                {typeof item.count === "number" ? (
                  <Badge size="sm" variant={item.countTone === "error" ? "error" : "primary"} data-part="count">
                    {item.count}
                  </Badge>
                ) : null}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
