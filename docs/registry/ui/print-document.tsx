"use client";
/**
 * RSSB PrintDocument: a document people print or save as PDF: a payment receipt, a contribution
 * statement, a membership certificate. On screen it is an A4 sheet; printed, it is the page itself,
 * on A4 with RSSB's margins, always in the light theme.
 *
 *   sheet       an <article> on bg-surface, border-default, radius-lg, shadow-subtle on screen; at
 *               most A4 wide (210mm), at least A4 tall from the sm breakpoint; space-24 inside
 *               (space-48 from sm). Printed: no edge, no shadow, no padding (the page margins do it)
 *   header      the logo (logo-height) and the organisation's name and address (caption-regular)
 *               at the start; the document's title (feature-bold), its reference and date at the end
 *   meta        who and what it is for: a DescriptionList (member, employer, period)
 *   body        the children: a Table of lines, a SummaryTotal
 *   footer      the legal line and how to check the document (caption-regular, text-secondary), a
 *               QrCode (size sm) at the end that opens the verification page
 *   PrintButton an outline Button (printer icon) that prints only this document
 *
 * Print CSS (one hoisted <style>, tokens only, no colour literal): @page A4 with 16mm margins and the
 * page number at the bottom; rows, the meta, a SummaryTotal and the footer never split across pages; a table's header repeats
 * on every page; anything marked data-print="hide" is left out. While a PrintButton prints, every
 * other part of the page is left out and the sheet's ancestors lose their own layout, so only the
 * sheet prints, in the flow (a long statement runs on over several pages). Before printing, a dark page switches
 * to the light theme (data-theme="light") and switches back after, so the sheet always prints dark
 * text on white.
 *
 * Needs: button.tsx, icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+, React 19 (the hoisted <style>) and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

/* Tokens only: lengths in mm are paper sizes (A4 and its margins), not screen lengths. */
const PRINT_CSS = `
@media print {
  @page { size: A4; margin: 16mm 16mm 20mm; @bottom-right { content: counter(page) " / " counter(pages); font-family: var(--rssb-font-sans); font-size: var(--rssb-type-caption-regular-size); color: var(--rssb-text-secondary); } }
  html:has([data-rssb="print-document"][data-printing]) body { background: var(--rssb-bg-surface); }
  body :not([data-rssb="print-document"][data-printing], [data-rssb="print-document"][data-printing] *, :has([data-rssb="print-document"][data-printing])) { display: none !important; }
  body :has(> * [data-rssb="print-document"][data-printing]), body :has(> [data-rssb="print-document"][data-printing]) { position: static !important; display: block !important; overflow: visible !important; height: auto !important; min-height: 0 !important; max-width: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; box-shadow: none !important; background: none !important; transform: none !important; }
  [data-rssb="print-document"] { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  [data-rssb="print-document"] tr, [data-rssb="print-document"] [data-part="footer"], [data-rssb="print-document"] [data-part="header"], [data-rssb="print-document"] [data-rssb="summary-total"], [data-rssb="print-document"] [data-part="meta"] { break-inside: avoid; }
  [data-rssb="print-document"] thead { display: table-header-group; }
  [data-rssb="print-document"] [data-print="hide"] { display: none !important; }
}`;

/* While printing, the light theme: the sheet prints dark text on white whatever the reader chose. The
   reader's own value waits on <html> (data-rssb-print-theme), so two copies of this module, or two
   listeners, restore it once and correctly. */
let printers = 0;
const SAVED = "data-rssb-print-theme";
function onBeforePrint() {
  const root = document.documentElement;
  if (root.hasAttribute(SAVED)) return;
  root.setAttribute(SAVED, root.getAttribute("data-theme") ?? "");
  root.setAttribute("data-theme", "light");
}
function onAfterPrint() {
  const root = document.documentElement;
  const saved = root.getAttribute(SAVED);
  if (saved === null) return;
  if (saved === "") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", saved);
  root.removeAttribute(SAVED);
}

/** Prints one PrintDocument alone: every other part of the page is hidden while the print dialog is open. */
export function printDocument(sheet: HTMLElement) {
  sheet.setAttribute("data-printing", "");
  const done = () => {
    sheet.removeAttribute("data-printing");
    window.removeEventListener("afterprint", done);
  };
  window.addEventListener("afterprint", done);
  window.print();
}

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the sheet and its edge, its text,
 * and the secondary lines (address, reference, footer).
 */
const colours = {
  sheet: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  secondary: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

export type PrintDocumentProps = Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  /** The document's name, its h1: "Payment receipt", "Contribution statement". */
  title: React.ReactNode;
  /** Its reference: "Receipt RCT-2026-118734". */
  reference?: React.ReactNode;
  /** When it was issued, as text: "Issued 28 November 2026". */
  issued?: React.ReactNode;
  /** The logo: an <img> (alt "RSSB"). */
  logo?: React.ReactNode;
  /** The issuer's name and address, one line each: ["Rwanda Social Security Board", "KN 3 Rd, Kigali"]. */
  organisation?: React.ReactNode[];
  /** Who and what it is for: a DescriptionList (member, employer, period). */
  meta?: React.ReactNode;
  /** The legal line and how to check the document: "Check this receipt at rssb.rw/verify". */
  footer?: React.ReactNode;
  /** A QrCode (size sm) at the end of the footer, for the verification page. */
  qr?: React.ReactNode;
  /** The lines: a Table, a SummaryTotal. */
  children: React.ReactNode;
};

/** An A4 document on screen that prints as the page itself: receipt, statement, certificate. */
export const PrintDocument = React.forwardRef<HTMLElement, PrintDocumentProps>(function PrintDocument(
  { title, reference, issued, logo, organisation, meta, footer, qr, className, children, ...props },
  ref,
) {
  React.useEffect(() => {
    if (printers++ === 0) {
      window.addEventListener("beforeprint", onBeforePrint);
      window.addEventListener("afterprint", onAfterPrint);
    }
    return () => {
      if (--printers === 0) {
        window.removeEventListener("beforeprint", onBeforePrint);
        window.removeEventListener("afterprint", onAfterPrint);
      }
    };
  }, []);

  return (
    <article
      ref={ref}
      {...props}
      data-rssb="print-document"
      className={cn(
        "mx-auto flex w-full max-w-[210mm] flex-col gap-32 rounded-lg border border-solid p-24 font-sans shadow-subtle sm:min-h-[297mm] sm:p-48",
        "print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none sm:print:min-h-0",
        colours.sheet.bg,
        colours.sheet.fg,
        colours.sheet.border,
        className,
      )}
    >
      <style href="rssb-print-document" precedence="default">
        {PRINT_CSS}
      </style>
      <header data-part="header" className={cn("flex flex-col gap-24 border-b border-solid pb-24 sm:flex-row sm:items-start sm:justify-between", colours.sheet.border)}>
        <div className="flex items-start gap-12">
          {logo ? <div className="flex h-logo-height shrink-0 items-center [&>img]:h-full [&>img]:w-auto">{logo}</div> : null}
          {organisation?.length ? (
            <div className={cn("flex flex-col text-caption-regular", colours.secondary.fg)}>
              {organisation.map((line, i) => (
                <span key={i} className={i === 0 ? cn("text-caption-bold", colours.sheet.fg) : undefined}>
                  {line}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-4 sm:items-end sm:text-end">
          <h1 className="m-0 text-feature-bold">{title}</h1>
          {reference ? <p className="m-0 text-caption-medium">{reference}</p> : null}
          {issued ? <p className={cn("m-0 text-caption-regular", colours.secondary.fg)}>{issued}</p> : null}
        </div>
      </header>
      {meta ? <div data-part="meta">{meta}</div> : null}
      <div data-part="body" className="flex flex-col gap-24">
        {children}
      </div>
      {footer || qr ? (
        <footer data-part="footer" className={cn("mt-auto flex flex-col gap-16 border-t border-solid pt-24 sm:flex-row sm:items-end sm:justify-between", colours.sheet.border)}>
          <div className={cn("flex max-w-measure-narrow flex-col gap-4 text-caption-regular", colours.secondary.fg)}>{footer}</div>
          {qr ? <div className="shrink-0">{qr}</div> : null}
        </footer>
      ) : null}
    </article>
  );
});

export type PrintButtonProps = {
  /** The id of the PrintDocument to print. */
  documentId: string;
  /** The Button's words: "Print receipt", "Print statement". Default "Print". */
  children?: React.ReactNode;
  /** Layout only. */
  className?: string;
};

/** An outline Button that prints one PrintDocument alone. Hidden in the print itself. */
export function PrintButton({ documentId, children = "Print", className }: PrintButtonProps) {
  return (
    <Button
      variant="outline"
      leadingIcon="printer"
      data-print="hide"
      className={className}
      onClick={() => {
        const sheet = document.getElementById(documentId);
        if (sheet) printDocument(sheet);
      }}
    >
      {children}
    </Button>
  );
}
