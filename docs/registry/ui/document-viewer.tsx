"use client";

/**
 * RSSB DocumentViewer.
 *
 * Shows the pages of a document inside the product, so people read it without leaving the screen: a
 * contribution statement, a medical report sent with a claim, a scanned national ID, a pension
 * certificate. A toolbar above the pages moves between them and zooms; Print and Download sit at
 * its end when the document can be printed or kept. On wide viewers a rail of page thumbnails runs
 * down the start. It lives in a page, a Modal (document preview) or a Drawer (a claim's evidence).
 *
 *   root        a <div> group named by the document (label); the pages scroll in a region of the
 *               same name, the thumbnails in one named "Page thumbnails, <label>"
 *   toolbar     Previous and Next page (ButtonGroup, icon only) with "Page 2 of 5" between them
 *               (read when it changes); Zoom out, the zoom level and Zoom in (ButtonGroup); Print
 *               (Button outline) and Download (Button secondary), icon only below the sm breakpoint
 *   thumbnails  from a viewer 640 wide: one button per page (the page in small, "Page 2" under it),
 *               the current one with a border-primary edge and aria-current="page"
 *   pages       a ScrollArea on bg-muted, the pages one under the other, space-16 apart, each a
 *               bg-surface sheet with shadow-subtle; the keyboard scrolls it (arrows, Page up/down)
 *
 * Pages are images (pages: [{ src, alt }], what a server renders a PDF into, or the photo of a
 * scanned document) or React content (pages: [{ content }]), drawn at the width of the viewer at
 * 100% and scaled by the zoom (50% to 200%). Scrolling sets the current page; Previous, Next and a
 * thumbnail scroll to a page. A product that renders PDFs in the browser (pdf.js) passes each
 * rendered page as content.
 *
 * Needs: button.tsx, button-group.tsx, scroll-area.tsx, skeleton.tsx, icon.tsx and icon-data.ts beside this file,
 * the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn
 * helper. Every class is an RSSB preset class; the page width comes from the viewer's own width.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { ButtonGroup, ButtonGroupItem } from "./button-group";
import { Icon } from "./icon";
import { ScrollArea } from "./scroll-area";
import { Skeleton, SkeletonGroup } from "./skeleton";

/** One page: an image (src with alt) or React content. */
export type DocumentViewerPage = {
  /** The page as an image: what the server renders a PDF page into, or a scan or photo. */
  src?: string;
  /** What the image shows, for screen readers: "Contribution statement, page 1: member details and contributions January to June". */
  alt?: string;
  /** The page as React content, in place of src: the product's own page, or a page rendered by pdf.js. Drawn at 640 wide and scaled. */
  content?: React.ReactNode;
};

/** The words, from the translation files; English by default. */
export type DocumentViewerText = {
  previous: string;
  next: string;
  pageOf: (page: number, count: number) => string;
  page: (page: number) => string;
  zoomOut: string;
  zoomIn: string;
  zoom: string;
  pages: string;
  thumbnails: string;
  print: string;
  download: string;
  loading: string;
};

export const defaultDocumentViewerText: DocumentViewerText = {
  previous: "Previous page",
  next: "Next page",
  pageOf: (page, count) => `Page ${page} of ${count}`,
  page: (page) => `Page ${page}`,
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  zoom: "Zoom",
  pages: "Pages",
  thumbnails: "Page thumbnails",
  print: "Print",
  download: "Download",
  loading: "Loading document",
};

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs.
 *   frame      the toolbar and the thumbnail rail: text-secondary (the page count, the zoom level)
 *              on bg-surface, a border-default line between them and the pages (decorative)
 *   canvas     behind the pages: bg-muted; each page is a bg-surface sheet with shadow-subtle
 *   thumbnail  a thumbnail's number, text-secondary (bg-muted and text-primary under the pointer);
 *              the current one on bg-primary-subtle with text-primary, its page in a border-primary
 *              edge (3:1), the others in border-default
 */
const colours = {
  frame: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  canvas: {
    bg: "bg-muted",
    fg: "text-secondary",
  },
  thumbnail: {
    bg: "bg-surface",
    fg: "text-secondary",
    bgHover: "hover:bg-muted",
    fgHover: "hover:text-primary",
  },
  thumbnailCurrent: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
  },
};

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2];
/* At 100% a page is the width of the canvas less space-16 a side, at most 800 (dialog-xl-width);
   React content is laid out at 640 (dialog-lg-width) and scaled to that width. */
const PAGE_MAX = 800;
const CONTENT_WIDTH = 640;
const GUTTER = 16;
/* The viewer is wide enough for the thumbnail rail from 640. */
const RAIL_FROM = 640;

export type DocumentViewerProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The pages, in order. */
  pages: DocumentViewerPage[];
  /** Names the viewer and its scrolling pages for screen readers: the document's title or file name ("Contribution statement, October 2026"). */
  label: string;
  /** Shows Download as a link to the file (the PDF), with the download attribute. */
  downloadHref?: string;
  /** The file name the download is saved as: "rssb-statement-2026-10.pdf". */
  fileName?: string;
  /** Shows Print; called when it is pressed (open the PDF in a print frame, or window.print() on a print layout). */
  onPrint?: () => void;
  /** Shows the thumbnail rail on a viewer 640 or more wide (breakpoint-sm). Default true. */
  thumbnails?: boolean;
  /** The first zoom level: 0.5, 0.75, 1 (default: the page fits the width), 1.25, 1.5 or 2. */
  defaultZoom?: number;
  /** The page to open at, 1-based. Default 1. */
  defaultPage?: number;
  /** Called when the current page changes (scrolling, Previous, Next, a thumbnail), 1-based. */
  onPageChange?: (page: number) => void;
  /** Fills the height of its parent (a Drawer body, a full-height page); otherwise the pages scroll within dialog-max-height (640). */
  fill?: boolean;
  /** Shows the pages loading (Skeleton sheets, "Loading document" read once). */
  loading?: boolean;
  /** Shown in place of the pages when the document cannot be opened: an EmptyState (variant="error") with a way forward, such as Download. */
  error?: React.ReactNode;
  /** The words, from the translation files; English by default. */
  text?: Partial<DocumentViewerText>;
};

/** The pages of a document, with page navigation, zoom, thumbnails, Print and Download. */
export const DocumentViewer = React.forwardRef<HTMLDivElement, DocumentViewerProps>(function DocumentViewer(
  {
    pages,
    label,
    downloadHref,
    fileName,
    onPrint,
    thumbnails = true,
    defaultZoom = 1,
    defaultPage = 1,
    onPageChange,
    fill = false,
    loading = false,
    error,
    text: textProp,
    className,
    ...props
  },
  ref,
) {
  const text = { ...defaultDocumentViewerText, ...textProp };
  const count = pages.length;
  const [zoom, setZoom] = React.useState(ZOOMS.includes(defaultZoom) ? defaultZoom : 1);
  const [page, setPage] = React.useState(Math.min(Math.max(1, defaultPage), Math.max(1, count)));
  const [rootWidth, setRootWidth] = React.useState(0);
  const [canvasWidth, setCanvasWidth] = React.useState(0);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLDivElement | null>(null);
  const pageRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const thumbRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  // While a button scrolls to a page, the scroll position must not reset the page on the way.
  const jumping = React.useRef<number | null>(null);
  const opened = React.useRef(false);

  const setRootRef = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => {
      setRootWidth(root.clientWidth);
      if (canvasRef.current) setCanvasWidth(canvasRef.current.clientWidth);
    });
    ro.observe(root);
    if (canvas) ro.observe(canvas);
    setRootWidth(root.clientWidth);
    if (canvas) setCanvasWidth(canvas.clientWidth);
    return () => ro.disconnect();
  }, [loading, error]);

  const showRail = thumbnails && count > 1 && rootWidth >= RAIL_FROM && !loading && !error;
  const fit = Math.max(0, Math.min(PAGE_MAX, (canvasWidth || 0) - GUTTER * 2));
  const pageWidth = Math.round(fit * zoom);

  // The page as last reported, so onPageChange fires once per change (never from a state updater).
  const pageRef = React.useRef(page);
  const changePage = React.useCallback(
    (next: number) => {
      if (pageRef.current === next) return;
      pageRef.current = next;
      setPage(next);
      onPageChange?.(next);
    },
    [onPageChange],
  );

  // The current page: the one whose sheet covers the middle of the canvas, or the last one at the bottom.
  const onScroll = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !count) return;
    if (jumping.current != null) return;
    const box = canvas.getBoundingClientRect();
    const atEnd = canvas.scrollTop + canvas.clientHeight >= canvas.scrollHeight - 2;
    let current = 1;
    if (atEnd) current = count;
    else {
      const line = box.top + Math.min(canvas.clientHeight / 3, 160);
      pageRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) current = i + 1;
      });
    }
    changePage(current);
  }, [count, changePage]);

  const goTo = (target: number, focusThumb = false) => {
    const next = Math.min(Math.max(1, target), count);
    const el = pageRefs.current[next - 1];
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    jumping.current = next;
    const top = el.offsetTop - GUTTER;
    const smooth = typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    canvas.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    changePage(next);
    if (focusThumb) thumbRefs.current[next - 1]?.focus();
    window.setTimeout(() => {
      jumping.current = null;
    }, smooth ? 450 : 0);
  };

  // Open at defaultPage once the pages have their size.
  React.useEffect(() => {
    if (opened.current || !pageWidth || loading || error) return;
    opened.current = true;
    if (page > 1) {
      const el = pageRefs.current[page - 1];
      if (el && canvasRef.current) canvasRef.current.scrollTop = el.offsetTop - GUTTER;
    }
  }, [pageWidth, page, loading, error]);

  // Zoom keeps the current page in view.
  const zoomTo = (next: number) => {
    setZoom(next);
    requestAnimationFrame(() => {
      const el = pageRefs.current[page - 1];
      if (el && canvasRef.current) canvasRef.current.scrollTop = el.offsetTop - GUTTER;
    });
  };
  const z = ZOOMS.indexOf(zoom);

  // A thumbnail rail is one Tab stop: the arrow keys move between pages (and go there).
  const onRailKey = (event: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowDown: page + 1, ArrowRight: page + 1, ArrowUp: page - 1, ArrowLeft: page - 1, Home: 1, End: count };
    if (!(event.key in keys)) return;
    event.preventDefault();
    goTo(keys[event.key], true);
  };

  const renderPage = (p: DocumentViewerPage, i: number, width: number, thumb = false) =>
    p.src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={p.src} alt={thumb ? "" : (p.alt ?? text.page(i + 1))} draggable={false} className="block h-auto w-full select-none" />
    ) : (
      <div aria-hidden={thumb || undefined} style={{ width: CONTENT_WIDTH, zoom: width / CONTENT_WIDTH }} className={cn("bg-surface", thumb && "pointer-events-none select-none")}>
        {p.content}
      </div>
    );

  const toolbar = (
    <div data-part="toolbar" className={cn("flex flex-wrap items-center justify-between gap-8 border-b border-solid border-default px-12 py-8", colours.frame.bg)}>
      <div className="flex items-center gap-8">
        <ButtonGroup size="sm" aria-label={text.pages}>
          <ButtonGroupItem iconOnly aria-label={text.previous} disabled={loading || !!error || page <= 1} onClick={() => goTo(page - 1)}>
            <Icon name="chevron-left" />
          </ButtonGroupItem>
          <ButtonGroupItem iconOnly aria-label={text.next} disabled={loading || !!error || page >= count} onClick={() => goTo(page + 1)}>
            <Icon name="chevron-right" />
          </ButtonGroupItem>
        </ButtonGroup>
        <span data-part="page-count" aria-live="polite" className={cn("whitespace-nowrap text-caption-medium tabular-nums", colours.frame.fg)}>
          {count ? text.pageOf(page, count) : ""}
        </span>
      </div>
      <div className="flex items-center gap-8">
        <ButtonGroup size="sm" aria-label={text.zoom}>
          <ButtonGroupItem iconOnly aria-label={text.zoomOut} disabled={loading || !!error || z <= 0} onClick={() => zoomTo(ZOOMS[z - 1])}>
            <Icon name="minus" />
          </ButtonGroupItem>
          <ButtonGroupItem iconOnly aria-label={text.zoomIn} disabled={loading || !!error || z >= ZOOMS.length - 1} onClick={() => zoomTo(ZOOMS[z + 1])}>
            <Icon name="add" />
          </ButtonGroupItem>
        </ButtonGroup>
        <span data-part="zoom" aria-live="polite" className={cn("min-w-control-sm-height whitespace-nowrap text-end text-caption-medium tabular-nums", colours.frame.fg)}>
          {Math.round(zoom * 100)}%
        </span>
        {onPrint || downloadHref ? <span aria-hidden="true" className="mx-4 h-icon-20 border-s border-solid border-default" /> : null}
        {onPrint ? (
          <>
            <Button variant="outline" size="sm" leadingIcon="printer" className="hidden sm:inline-flex" onClick={onPrint} disabled={loading}>
              {text.print}
            </Button>
            <Button variant="outline" size="sm" iconOnly aria-label={text.print} className="sm:hidden" onClick={onPrint} disabled={loading}>
              <Icon name="printer" />
            </Button>
          </>
        ) : null}
        {downloadHref ? (
          <>
            <Button asChild variant="secondary" size="sm" leadingIcon="document-download" className="hidden sm:inline-flex">
              <a href={downloadHref} download={fileName ?? true}>
                {text.download}
              </a>
            </Button>
            <Button asChild variant="secondary" size="sm" iconOnly aria-label={text.download} className="sm:hidden">
              <a href={downloadHref} download={fileName ?? true}>
                <Icon name="document-download" />
              </a>
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );

  return (
    <div
      ref={setRootRef}
      role="group"
      aria-label={label}
      {...props}
      data-rssb="document-viewer"
      data-thumbnails={showRail ? "" : undefined}
      className={cn("flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border border-solid border-default font-sans", colours.frame.bg, fill && "h-full", className)}
    >
      {toolbar}
      <div className={cn("flex min-h-0 flex-1", !fill && "max-h-dialog-max-height")}>
        {showRail ? (
          <ScrollArea aria-label={`${text.thumbnails}, ${label}`} fade={false} className={cn("shrink-0 border-e border-solid border-default", colours.frame.bg)}>
            <div role="list" aria-label={text.thumbnails} onKeyDown={onRailKey} className="flex flex-col gap-12 p-12">
              {pages.map((p, i) => {
                const current = i + 1 === page;
                return (
                  <div role="listitem" key={i}>
                    <button
                      ref={(el) => {
                        thumbRefs.current[i] = el;
                      }}
                      type="button"
                      tabIndex={current ? 0 : -1}
                      aria-current={current ? "page" : undefined}
                      aria-label={text.page(i + 1)}
                      data-part="thumbnail"
                      onClick={() => goTo(i + 1)}
                      className={cn(
                        "group/thumb flex flex-col items-center gap-4 rounded-md p-4 text-label-sm focus-visible:focus-ring",
                        current ? cn(colours.thumbnailCurrent.bg, colours.thumbnailCurrent.fg) : cn(colours.thumbnail.fg, colours.thumbnail.bgHover, colours.thumbnail.fgHover),
                      )}
                    >
                      <span
                        className={cn(
                          "block w-avatar-64 overflow-hidden rounded-sm border border-solid bg-surface",
                          current ? "border-primary" : "border-default group-hover/thumb:border-strong",
                        )}
                      >
                        {renderPage(p, i, 64, true)}
                      </span>
                      <span aria-hidden="true" className="tabular-nums">
                        {i + 1}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        ) : null}
        <ScrollArea
          ref={canvasRef}
          aria-label={label}
                    orientation="both"
          fade={false}
          onScroll={onScroll}
          className={cn("min-w-0 flex-1", colours.canvas.bg)}
        >
          {error ? (
            <div data-part="error" className="flex min-h-full items-center justify-center bg-surface p-24">
              {error}
            </div>
          ) : loading ? (
            <SkeletonGroup label={text.loading} data-part="loading" className="flex flex-col items-center gap-16 p-16">
              {[0, 1].map((i) => (
                <div key={i} style={{ width: fit || undefined }} className="flex w-full flex-col gap-16 rounded-sm bg-surface p-32 shadow-subtle">
                  <Skeleton textStyle="feature-bold" className="w-1/2" />
                  <Skeleton textStyle="caption-regular" lines={8} />
                </div>
              ))}
            </SkeletonGroup>
          ) : (
            <div data-part="pages" className="flex w-max min-w-full flex-col items-center gap-16 p-16">
              {pageWidth
                ? pages.map((p, i) => (
                    <div
                      key={i}
                      ref={(el) => {
                        pageRefs.current[i] = el;
                      }}
                      role="group"
                      aria-label={text.pageOf(i + 1, count)}
                      data-part="page"
                      data-page={i + 1}
                      style={{ width: pageWidth }}
                      className="shrink-0 overflow-hidden rounded-sm bg-surface shadow-subtle"
                    >
                      {renderPage(p, i, pageWidth)}
                    </div>
                  ))
                : null}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
});
