/**
 * RSSB DocumentItem: one file attached to a record, in a list: a medical report on a claim, a birth
 * certificate on a survivor's pension, an employer's payslip file. A row with the file-type icon,
 * the file name, its meta (type, size, date), an optional review status Badge and the actions:
 * View (a Button outline sm), Download and Remove (Button ghost sm, icon only, named with the file).
 *
 * In a review screen each row's View opens the document in a right-hand Drawer where the reviewer
 * records a decision; the row's status then changes from "To review" to "Reviewed" or "Rejected",
 * and the page's Approve stays disabled until every document is reviewed. That flow is composition:
 * the row only shows the status it is given.
 *
 * Anatomy (Untitled UI's file upload item and AlignUI's file upload, measured): a bordered row,
 * radius-lg, padding 16; a 40 file tile (radius-md, bg-primary-subtle, bulk icon 24 in
 * text-icon-brand); 12 between tile, text and actions; name caption-medium text-primary, meta
 * caption-regular text-secondary; actions 36 tall (Button sm), 4 apart.
 *
 * Needs: badge.tsx, button.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge, type BadgeVariant } from "./badge";
import { Button } from "./button";
import { Icon, type IconName } from "./icon";

/** The review status: to-review (waiting for a reviewer), reviewed (accepted), rejected (refused, with the reason in note). */
export type DocumentStatus = "to-review" | "reviewed" | "rejected";
/** What the file is, for its icon: document (PDF, Word: the default), image (a photo or a scan), spreadsheet (Excel, CSV). Worked out from the name when left out. */
export type DocumentFileType = "document" | "image" | "spreadsheet";

/** Every word the DocumentItem prints or announces, from the product's translation files. */
export type DocumentItemText = {
  /** The status words: "To review", "Reviewed", "Rejected". */
  status: Record<DocumentStatus, string>;
  /** The View button: "View". In a review list, "Review" (French "Examiner"). Its accessible name adds the file name: "View medical-report.pdf". */
  view: string;
  /** The Download button's name, with the file: "Download medical-report.pdf". */
  download: (name: string) => string;
  /** The Remove button's name, with the file: "Remove medical-report.pdf". */
  remove: (name: string) => string;
};

/** The English words. Pass a Partial<DocumentItemText> in text to translate. */
export const defaultDocumentItemText: DocumentItemText = {
  status: { "to-review": "To review", reviewed: "Reviewed", rejected: "Rejected" },
  view: "View",
  download: (name) => `Download ${name}`,
  remove: (name) => `Remove ${name}`,
};

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs.
 *   row    the bordered row and the file name
 *   meta   type, size and date
 *   note   the reviewer's note (a rejection reason)
 * The status is a Badge and the actions are Buttons: their colours are theirs.
 */
const colours = {
  row: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  meta: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
  note: {
    bg: "bg-surface",
    fg: "text-error",
  },
};

/* The file-type tile: a bg-primary-subtle square with its bulk icon in text-icon-brand (an icon
   colour, checked against bg-primary-subtle from the icon-brand token note). */
const tile = { bg: "bg-primary-subtle", fg: "text-icon-brand" };

/* The status Badge per status: the word carries it, the colour backs it up. */
export const documentStatusBadge: Record<DocumentStatus, BadgeVariant> = {
  "to-review": "warning",
  reviewed: "success",
  rejected: "error",
};

const fileIcons: Record<DocumentFileType, IconName> = {
  document: "document-text",
  image: "gallery",
  spreadsheet: "chart",
};

function fileTypeOf(name: string): DocumentFileType {
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "heic", "webp", "gif", "tif", "tiff"].includes(ext)) return "image";
  if (["xls", "xlsx", "csv", "ods"].includes(ext)) return "spreadsheet";
  return "document";
}

/* Tile, text and actions on one row; below 640 the actions drop under the text, lined up with it. */
const base = cn("grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-12 gap-y-12 rounded-lg border border-solid p-16 font-sans sm:grid-cols-[auto_minmax(0,1fr)_auto]", colours.row.bg, colours.row.border);

export type DocumentItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The file name as it was uploaded or generated: "medical-report.pdf". Wraps; never cut. */
  name: string;
  /** The file's type and size, as people read it: "PDF, 85 KB". Printed first in the meta line. */
  fileSize?: string;
  /** When it was uploaded or issued: "12 Nov 2026". Printed after the size. */
  date?: string;
  /** The icon: worked out from the name's extension when left out. */
  fileType?: DocumentFileType;
  /** The review status Badge: "to-review", "reviewed" or "rejected". Leave it out where documents are not reviewed. */
  status?: DocumentStatus;
  /** One line under the meta: the reviewer's reason when rejected ("The photo is blurred. Ask for a new scan"), in text-error. */
  note?: string;
  /** Shows View (Button outline sm). In a review list it opens the document in a Drawer. */
  onView?: () => void;
  /** Shows Download (Button ghost sm, icon only) as a link to the file. */
  downloadHref?: string;
  /** Shows Download as a button, for files fetched on demand. downloadHref is preferred. */
  onDownload?: () => void;
  /** Shows Remove (Button ghost sm, icon only). Only while the person can still change the files: before they send them. */
  onRemove?: () => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<DocumentItemText>;
};

export const DocumentItem = React.forwardRef<HTMLDivElement, DocumentItemProps>(function DocumentItem(
  { name, fileSize, date, fileType, status, note, onView, downloadHref, onDownload, onRemove, text: textProp, id, className, ...props },
  ref,
) {
  const text = { ...defaultDocumentItemText, ...textProp, status: { ...defaultDocumentItemText.status, ...textProp?.status } };
  const auto = React.useId();
  const baseId = id ?? `document-${auto.replace(/:/g, "")}`;
  const nameId = `${baseId}-name`;
  const viewId = `${baseId}-view`;
  const type = fileType ?? fileTypeOf(name);
  const meta = [fileSize, date].filter(Boolean) as string[];
  const hasActions = Boolean(onView || downloadHref || onDownload || onRemove);

  return (
    <div ref={ref} id={id} data-rssb="document-item" data-status={status} className={cn(base, className)} {...props}>
      <span aria-hidden="true" data-part="tile" className={cn("inline-flex size-avatar-40 shrink-0 items-center justify-center rounded-md", tile.bg, tile.fg)}>
        <Icon name={fileIcons[type]} variant="bulk" size={24} />
      </span>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-4">
          <span id={nameId} data-part="name" className={cn("min-w-0 text-caption-medium [overflow-wrap:anywhere]", colours.row.fg)}>
            {name}
          </span>
          {status ? (
            <Badge variant={documentStatusBadge[status]} data-part="status">
              {text.status[status]}
            </Badge>
          ) : null}
        </div>
        {meta.length ? (
          <p data-part="meta" className={cn("m-0 flex flex-wrap items-center gap-x-8 text-caption-regular", colours.meta.fg)}>
            {meta.map((m, i) => (
              <span key={i} className="whitespace-nowrap">
                {i > 0 ? (
                  <span aria-hidden="true" className="mr-8">
                    ·
                  </span>
                ) : null}
                {m}
              </span>
            ))}
          </p>
        ) : null}
        {note ? (
          <p data-part="note" className={cn("m-0 break-words text-caption-regular", colours.note.fg)}>
            {note}
          </p>
        ) : null}
      </div>
      {hasActions ? (
        <div data-part="actions" className="col-start-2 flex items-center gap-4 sm:col-start-3 sm:row-start-1">
          {onView ? (
            <Button id={viewId} variant="outline" size="sm" aria-labelledby={`${viewId} ${nameId}`} onClick={onView}>
              {text.view}
            </Button>
          ) : null}
          {downloadHref ? (
            <Button asChild variant="ghost" size="sm" iconOnly aria-label={text.download(name)}>
              <a href={downloadHref} download>
                <Icon name="import" />
              </a>
            </Button>
          ) : onDownload ? (
            <Button variant="ghost" size="sm" iconOnly aria-label={text.download(name)} onClick={onDownload}>
              <Icon name="import" />
            </Button>
          ) : null}
          {onRemove ? (
            <Button variant="ghost" size="sm" iconOnly aria-label={text.remove(name)} onClick={onRemove}>
              <Icon name="trash" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});
