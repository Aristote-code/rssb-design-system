"use client";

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
 * A document still to upload (status "to-upload"): a named slot for one required document in an
 * application. A quiet bg-subtle tile with no edge (in dark, the border-default hairline: bg-subtle is bg-surface there), a 20 bulk icon, the document's name
 * ("Work cease letter", with "(Optional)" when it is not required), a line saying what is accepted
 * ("PDF or photo, up to 5 MB") and one Upload Button (outline sm) that opens the file picker. The
 * chosen file is checked against accept and maxSize with FileUpload's own checks and words
 * (checkFiles); while it is being sent (progress), the name sits over a ProgressBar sm, as in
 * FileUpload. A rejected document with onUpload gets "Upload again" beside the actions. A list of
 * required documents is a stack of DocumentItems in different states.
 *
 * Needs: badge.tsx, button.tsx, file-upload.tsx, progress-bar.tsx, icon.tsx and icon-data.ts beside this file, the RSSB tokens
 * (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Badge, type BadgeVariant } from "./badge";
import { Button } from "./button";
import { checkFiles, defaultFileUploadText } from "./file-upload";
import { Icon, type IconName } from "./icon";
import { ProgressBar } from "./progress-bar";

/** The status: to-upload (a required document not sent yet: the Upload slot), to-review (waiting for a reviewer), reviewed (accepted), rejected (refused, with the reason in note). */
export type DocumentStatus = "to-upload" | "to-review" | "reviewed" | "rejected";
/** What the file is, for its icon: document (PDF, Word: the default), image (a photo or a scan), spreadsheet (Excel, CSV). Worked out from the name when left out. */
export type DocumentFileType = "document" | "image" | "spreadsheet";

/** Every word the DocumentItem prints or announces, from the product's translation files. */
export type DocumentItemText = {
  /** The status Badge words: "To review", "Reviewed", "Rejected". A document to upload has no Badge: its Upload button says it. */
  status: Record<Exclude<DocumentStatus, "to-upload">, string>;
  /** The View button: "View". In a review list, "Review" (French "Examiner"). Its accessible name adds the file name: "View medical-report.pdf". */
  view: string;
  /** The Download button's name, with the file: "Download medical-report.pdf". */
  download: (name: string) => string;
  /** The Remove button's name, with the file: "Remove medical-report.pdf". */
  remove: (name: string) => string;
  /** The Upload button of a document to upload: "Upload". Its accessible name adds the document: "Upload Work cease letter". */
  upload: string;
  /** The button on a rejected document with onUpload: "Upload again". Its accessible name adds the document. */
  uploadAgain: string;
  /** After the name of a document that is not required: "(Optional)". */
  optional: string;
  /** Under the name when the chosen file is too large (FileUpload's words): "payslip.pdf is larger than 5 MB. Choose a smaller file". */
  tooLarge: (name: string, max: string) => string;
  /** Under the name when the chosen file's type is not accepted (FileUpload's words). */
  wrongType: (name: string) => string;
};

/** The English words. Pass a Partial<DocumentItemText> in text to translate. */
export const defaultDocumentItemText: DocumentItemText = {
  status: { "to-review": "To review", reviewed: "Reviewed", rejected: "Rejected" },
  view: "View",
  download: (name) => `Download ${name}`,
  remove: (name) => `Remove ${name}`,
  upload: "Upload",
  uploadAgain: "Upload again",
  optional: "(Optional)",
  tooLarge: defaultFileUploadText.tooLarge,
  wrongType: defaultFileUploadText.wrongType,
};

/**
 * Colour tokens per part, read by npm run check:contrast and npm run specs.
 *   row    the bordered row and the file name
 *   meta   type, size and date
 *   note   the reviewer's note (a rejection reason), and a refused file under a document to upload
 *   slot      a document to upload: the quiet fill (no edge) and its name
 *   slotHint  what it accepts ("PDF or photo, up to 5 MB")
 *   optional  "(Optional)" after the name of a document that is not required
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
  slot: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
  slotHint: {
    bg: "bg-subtle",
    fg: "text-secondary",
  },
  optional: {
    bg: "bg-subtle",
    fg: "text-secondary",
  },
  slotNote: {
    bg: "bg-subtle",
    fg: "text-error",
  },
};

/* A document to upload: its 20 bulk icon in text-icon-default (an icon colour, checked against
   bg-subtle from the icon-default token note). */
const slotIcon = "text-icon-default";

/* The file-type tile: a bg-primary-subtle square with its bulk icon in text-icon-brand (an icon
   colour, checked against bg-primary-subtle from the icon-brand token note). */
const tile = { bg: "bg-primary-subtle", fg: "text-icon-brand" };

/* The status Badge per status: the word carries it, the colour backs it up. */
export const documentStatusBadge: Record<Exclude<DocumentStatus, "to-upload">, BadgeVariant> = {
  "to-review": "warning",
  reviewed: "success",
  rejected: "error",
};

const fileIcons: Record<DocumentFileType, IconName> = {
  document: "document-text",
  image: "gallery",
  spreadsheet: "document",
};

function fileTypeOf(name: string): DocumentFileType {
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "heic", "webp", "gif", "tif", "tiff"].includes(ext)) return "image";
  if (["xls", "xlsx", "csv", "ods"].includes(ext)) return "spreadsheet";
  return "document";
}

/* Tile, text and actions on one row; below 640 the actions drop under the text, lined up with it. */
const layout = "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-12 gap-y-12 rounded-lg p-16 font-sans sm:grid-cols-[auto_minmax(0,1fr)_auto]";
const base = cn(layout, "border border-solid", colours.row.bg, colours.row.border);
/* A document to upload: a fill tile with no visible edge (no box in a box inside a Card). Its border
   is transparent but there, so its icon slot and name start on the same lines as a bordered row's
   tile and name in a stack.
   In dark, bg-subtle is the same colour as bg-surface (neutral-800), so on a Card the tile would
   vanish, and no fill token separates from both bg-page and bg-surface there while keeping the
   ProgressBar track (bg-muted) and the Outline Button visible. So in dark only the edge shows: the
   hairline border-default, as a Card's outline. Dark is data-theme="dark" on an ancestor (dark:), or
   a dark system setting unless the page forces light (as Card subtle). */
const slotDarkEdge = "dark:border-default [@media(prefers-color-scheme:dark)]:[:root:not([data-theme=light])_&]:border-default";
const slotBase = cn(layout, "border border-solid border-transparent", slotDarkEdge, colours.slot.bg);

export type DocumentItemProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The file name as it was uploaded or generated: "medical-report.pdf". Wraps; never cut. */
  name: string;
  /** The file's type and size, as people read it: "PDF, 85 KB". Printed first in the meta line. */
  fileSize?: string;
  /** When it was uploaded or issued: "12 Nov 2026". Printed after the size. */
  date?: string;
  /** The icon: worked out from the name's extension when left out. */
  fileType?: DocumentFileType;
  /** "to-upload": a required document not sent yet (the Upload slot, no Badge; name is the document's name, "Work cease letter"). "to-review", "reviewed" or "rejected": the review status Badge. Leave it out where documents are not reviewed. */
  status?: DocumentStatus;
  /** to-upload: what is accepted, in words, under the name: "PDF or photo, up to 5 MB". Always say the types and the size. */
  hint?: string;
  /** to-upload: the document must be sent. Without it the name ends with "(Optional)". */
  required?: boolean;
  /** to-upload: the file types taken, as the native accept attribute (".pdf,image/*"). Checked as FileUpload checks them. */
  accept?: string;
  /** to-upload: the largest file in bytes (5 * 1024 * 1024). Checked as FileUpload checks it, with its message. */
  maxSize?: number;
  /** to-upload: shows Upload (Button outline sm), which opens the file picker; called with the file once it passes accept and maxSize. rejected: shows "Upload again". */
  onUpload?: (files: File[]) => void;
  /** to-upload: percent sent, 0 to 100, while the chosen file is on its way: the name over a ProgressBar sm, as FileUpload shows it, in place of Upload. */
  progress?: number;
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
  { name, fileSize, date, fileType, status, note, hint, required = false, accept, maxSize, onUpload, progress, onView, downloadHref, onDownload, onRemove, text: textProp, id, className, ...props },
  ref,
) {
  const text = { ...defaultDocumentItemText, ...textProp, status: { ...defaultDocumentItemText.status, ...textProp?.status } };
  const auto = React.useId();
  const baseId = id ?? `document-${auto.replace(/:/g, "")}`;
  const nameId = `${baseId}-name`;
  const viewId = `${baseId}-view`;
  const uploadId = `${baseId}-upload`;
  const type = fileType ?? fileTypeOf(name);
  const meta = [fileSize, date].filter(Boolean) as string[];
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [refused, setRefused] = React.useState<string | undefined>();
  const canUpload = Boolean(onUpload) && (status === "to-upload" || status === "rejected");
  const hasActions = Boolean(onView || downloadHref || onDownload || onRemove || canUpload);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || status !== "to-upload") return;
    if ((accept || maxSize) && !hint) console.warn('DocumentItem: say what is accepted in hint ("PDF or photo, up to 5 MB").');
  }, [status, accept, maxSize, hint]);

  /* The file picker, shared by Upload and Upload again: the same checks and words as FileUpload. */
  const picker = canUpload ? (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      tabIndex={-1}
      aria-hidden="true"
      className="sr-only"
      onChange={(event) => {
        const { accepted, message } = checkFiles(event.target.files, { accept, maxSize, text: { tooLarge: text.tooLarge, wrongType: text.wrongType } });
        setRefused(message);
        if (accepted.length) onUpload?.(accepted);
        event.target.value = "";
      }}
    />
  ) : null;
  const uploadButton = (label: string) => (
    <Button id={uploadId} variant="outline" size="sm" aria-labelledby={`${uploadId} ${nameId}`} onClick={() => inputRef.current?.click()}>
      {label}
    </Button>
  );
  /* The refused file's message: under the name, with the status-error icon, and said once politely
     (the status region stays mounted, so the announcement is heard). */
  const refusedLine = refused ? (
    <p data-part="refused" className={cn("m-0 flex gap-4 break-words text-caption-regular", colours.note.fg)}>
      <Icon name="status-error" size={16} className="mt-2 shrink-0" />
      <span className="min-w-0">{refused}</span>
    </p>
  ) : null;
  const refusedStatus = (
    <span role="status" className="sr-only">
      {refused ?? ""}
    </span>
  );
  const refusal = (
    <>
      {refusedLine}
      {refusedStatus}
    </>
  );

  if (status === "to-upload") {
    const sending = progress !== undefined;
    return (
      <div ref={ref} id={id} data-rssb="document-item" data-status={status} className={cn(slotBase, className)} {...props}>
        <span aria-hidden="true" data-part="icon" className={cn("inline-flex size-avatar-40 shrink-0 items-center justify-center", slotIcon)}>
          <Icon name="document-upload" size={20} variant="bulk" />
        </span>
        <div className="flex min-w-0 flex-col gap-4 self-center">
          {sending ? (
            <ProgressBar size="sm" label={name} value={Math.min(100, Math.max(0, progress))} status="active" />
          ) : (
            <>
              <span id={nameId} data-part="name" className={cn("min-w-0 text-caption-medium [overflow-wrap:anywhere]", colours.slot.fg)}>
                {name}
                {required ? null : (
                  <>
                    {" "}
                    <span data-part="optional" className={cn("text-caption-regular", colours.optional.fg)}>
                      {text.optional}
                    </span>
                  </>
                )}
              </span>
              {hint ? (
                <p data-part="hint" className={cn("m-0 break-words text-caption-regular", colours.slotHint.fg)}>
                  {hint}
                </p>
              ) : null}
            </>
          )}
          {refusal}
        </div>
        {!sending && canUpload ? (
          <div data-part="actions" className="col-start-2 flex items-center gap-4 sm:col-start-3 sm:row-start-1 sm:self-center">
            {uploadButton(text.upload)}
            {picker}
          </div>
        ) : null}
      </div>
    );
  }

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
            <Badge variant={documentStatusBadge[status as Exclude<DocumentStatus, "to-upload">]} data-part="status">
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
        {note && !canUpload ? (
          <p data-part="note" className={cn("m-0 break-words text-caption-regular", colours.note.fg)}>
            {note}
          </p>
        ) : null}
      </div>
      {/* With Upload again beside it, the reason (and a refused file's message) takes its own line under
          the name and its facts, across the row's whole width to its end, 4 under the facts; the
          buttons stay at the end of the first line. */}
      {canUpload && (note || refused) ? (
        <div data-part="reason" className="col-start-2 -mt-8 flex min-w-0 flex-col gap-4 sm:col-end-4">
          {note ? (
            <p data-part="note" className={cn("m-0 break-words text-caption-regular", colours.note.fg)}>
              {note}
            </p>
          ) : null}
          {refusedLine}
        </div>
      ) : null}
      {canUpload ? refusedStatus : null}
      {hasActions ? (
        <div data-part="actions" className="col-start-2 flex flex-wrap items-center gap-4 sm:col-start-3 sm:row-start-1">
          {canUpload ? (
            <>
              {uploadButton(text.uploadAgain)}
              {picker}
            </>
          ) : null}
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
