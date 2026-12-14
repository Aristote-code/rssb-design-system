"use client";

/**
 * RSSB FileUpload: where people add the documents a form needs (a medical report on a claim, a
 * birth certificate on a survivor's pension, an employer's payslip file). A labelled drop zone with
 * a "Choose file" Button and the accepted types and maximum size under its title; the files added
 * are listed under it, one FileUploadItem each, with their progress, outcome and Remove.
 *
 *   FileUpload       the label, the drop zone, the error under it, then the rows (children)
 *   FileUploadItem   one file: its tile, name and progress (ProgressBar sm), the outcome, Cancel
 *                    or Remove, and Try again after an error
 *   formatFileSize   1536 -> "1.5 KB": the size words the rows print
 *
 * Anatomy (AlignUI FileUpload and Untitled UI's file uploader, measured in
 * docs/_review/file-upload/measurements.md): the zone is radius-lg, a 1px dashed border-soft edge
 * on bg-surface, padding 32, its parts 16 apart and centred: the file tile (40, radius-md,
 * bg-primary-subtle, bulk icon 24), the title (caption-medium), the hint (caption-regular
 * text-muted), the Button (outline sm). Hover fills bg-subtle; a file dragged over it turns it
 * bg-primary-subtle with a border-primary edge; an error gives it border-error and the message
 * under it (FieldError). A row is the DocumentItem anatomy (bordered, radius-lg, padding 16, the
 * same tile) with a ProgressBar sm in place of the meta line.
 *
 * The files themselves are the product's: FileUpload checks each against accept and maxSize, calls
 * onFilesChange with the ones that pass (onReject with the others, and shows why under the zone),
 * and the product uploads them and renders a FileUploadItem per file with its progress.
 *
 * actions puts more Buttons beside Choose (outline sm), the way PhotoCapture adds "Take photo".
 *
 * Needs: field.tsx, button.tsx, progress-bar.tsx, document-item.tsx (its DocumentFileType),
 * icon.tsx and icon-data.ts beside this file, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import type { DocumentFileType } from "./document-item";
import { FieldError, FieldLabel } from "./field";
import { Icon, type IconName } from "./icon";
import { ProgressBar } from "./progress-bar";

/** uploading: on its way (the bar moves). complete: stored. error: stopped, with the reason and Try again. */
export type FileUploadStatus = "uploading" | "complete" | "error";

/** A file FileUpload did not take, and why: type (not in accept) or size (over maxSize). */
export type FileRejection = { file: File; reason: "type" | "size" };

/* ---- Words ------------------------------------------------------------------------------------ */

/** Every word FileUpload and FileUploadItem show or announce. English by default; pass the translations. */
export type FileUploadText = {
  /** The zone's title: "Choose a file or drag and drop it here" (multiple: "Choose files or drag and drop them here"). */
  title: (multiple: boolean) => string;
  /** The Button: "Choose file" (multiple: "Choose files"). Its name adds the field's label. */
  choose: (multiple: boolean) => string;
  /** The title while a file is dragged over the zone. */
  drop: string;
  /** Announced after files are added: "2 files added". */
  added: (count: number) => string;
  /** Under the zone when a file is too large: "payslip.pdf is larger than 5 MB. Choose a smaller file". */
  tooLarge: (name: string, max: string) => string;
  /** Under the zone when a file's type is not accepted. */
  wrongType: (name: string) => string;
  /** A row's line while uploading: "1.2 MB of 2.4 MB". */
  progress: (done: string, total: string) => string;
  /** A row's outcome when stored: "Uploaded". */
  uploaded: string;
  /** A row's Cancel button name: "Cancel upload of payslip.pdf". */
  cancel: (name: string) => string;
  /** A row's Remove button name: "Remove payslip.pdf". */
  remove: (name: string) => string;
  /** A failed row's Button: "Try again". */
  retry: string;
};

export const defaultFileUploadText: FileUploadText = {
  title: (multiple) => (multiple ? "Choose files or drag and drop them here" : "Choose a file or drag and drop it here"),
  choose: (multiple) => (multiple ? "Choose files" : "Choose file"),
  drop: "Drop to add",
  added: (n) => (n === 1 ? "1 file added" : `${n} files added`),
  tooLarge: (name, max) => `${name} is larger than ${max}. Choose a smaller file`,
  wrongType: (name) => `${name} is not a type of file you can add here. Choose one of the types listed`,
  progress: (done, total) => `${done} of ${total}`,
  uploaded: "Uploaded",
  cancel: (name) => `Cancel upload of ${name}`,
  remove: (name) => `Remove ${name}`,
  retry: "Try again",
};

/** 85 KB, 1.2 MB: a byte count as people read it (1 KB = 1024 bytes; one decimal under 10). */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let v = bytes / 1024;
  let u = 0;
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024;
    u += 1;
  }
  return `${v < 10 ? Math.round(v * 10) / 10 : Math.round(v)} ${units[u]}`;
}

/** Whether a file matches an accept list (".pdf,image/*,application/pdf"). */
function accepts(file: File, accept?: string) {
  if (!accept?.trim()) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return accept
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
    .some((a) => (a.startsWith(".") ? name.endsWith(a) : a.endsWith("/*") ? type.startsWith(a.slice(0, -1)) : type === a));
}

/** The outcome of checking chosen files against accept and maxSize: the files taken, the ones refused, and the message for the first refused one. */
export type FileCheck = { accepted: File[]; rejected: FileRejection[]; message?: string };

/**
 * Checks chosen or dropped files against accept and maxSize, as FileUpload does: the files taken,
 * the ones refused (type, then size), and the message for the first refused one ("payslip.pdf is
 * larger than 5 MB. Choose a smaller file"). Without multiple only the first file is looked at.
 * DocumentItem's Upload uses it too, so both say the same thing.
 */
export function checkFiles(
  list: FileList | File[] | null,
  { accept, maxSize, multiple = false, text }: { accept?: string; maxSize?: number; multiple?: boolean; text?: Partial<FileUploadText> } = {},
): FileCheck {
  const t = { ...defaultFileUploadText, ...text };
  const files = Array.from(list ?? []).slice(0, multiple ? undefined : 1);
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const f of files) {
    if (!accepts(f, accept)) rejected.push({ file: f, reason: "type" });
    else if (maxSize !== undefined && f.size > maxSize) rejected.push({ file: f, reason: "size" });
    else accepted.push(f);
  }
  const first = rejected[0];
  const message = first ? (first.reason === "size" ? t.tooLarge(first.file.name, formatFileSize(maxSize ?? 0)) : t.wrongType(first.file.name)) : undefined;
  return { accepted, rejected, message };
}

/* ---- Colours ---------------------------------------------------------------------------------- */

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs. Each class
 * is a semantic token of the same name.
 *   zone      the drop zone at rest (dashed border-soft edge, the light edge every control shares), its hover fill, disabled (the
 *             words stay readable in text-secondary: people must still read what it was for)
 *   dragging  a file is dragged over the zone
 *   invalid   the zone while its error shows
 *   hint      the accepted types and size, inside the zone
 *   row       a file row (FileUploadItem) and its name
 *   rowError  a row whose upload failed
 */
const colours = {
  zone: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-soft",
    bgHover: "hover:bg-subtle",
    bgDisabled: "bg-subtle",
    fgDisabled: "text-secondary",
    borderDisabled: "border-soft-disabled",
  },
  dragging: {
    bg: "bg-primary-subtle",
    fg: "text-primary",
    border: "border-primary",
  },
  invalid: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
  hint: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  row: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  rowError: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-error",
  },
};

/* The file tile, as DocumentItem draws it: 40, radius-md, bg-primary-subtle, bulk icon 24 in
   text-icon-brand (checked against bg-primary-subtle from the icon-brand token note). */
const tile = "inline-flex size-avatar-40 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-icon-brand";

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

const zoneBase = cn(
  "flex w-full flex-col items-center gap-16 rounded-lg border border-dashed p-32 text-center font-sans",
  "transition-colors duration-fast ease-standard motion-reduce:transition-none",
);

/* ---- FileUpload ------------------------------------------------------------------------------- */

export type FileUploadProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
  /** What to add, a noun phrase in sentence case, above the zone ("Medical report", "Payslip file"). */
  label: React.ReactNode;
  /** The accepted types and the maximum size, inside the zone under its title: "PDF, JPG or PNG, up to 5 MB". Always say both. */
  hint?: React.ReactNode;
  /** The product's error under the zone: "Add the medical report" (nothing added on submit), or why an upload cannot be used. Replaces the zone's own type and size messages. */
  error?: React.ReactNode;
  /** The file types taken, as the native accept attribute: ".pdf,.jpg,.png" or "application/pdf,image/*". Checked on drop too. */
  accept?: string;
  /** The largest file taken, in bytes (5 * 1024 * 1024 for 5 MB). Larger files are refused with a message. */
  maxSize?: number;
  /** Lets people add several files at once; the words become plural. */
  multiple?: boolean;
  /** Called with the files that pass accept and maxSize, each time some are chosen or dropped. */
  onFilesChange?: (files: File[]) => void;
  /** Called with the files refused and why. The zone also shows why under it. */
  onReject?: (rejections: FileRejection[]) => void;
  /** At least one file must be added: no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  /** Hides "(Optional)". */
  hideNecessity?: boolean;
  /** Unavailable: faded zone, the Button disabled, drops ignored. Say why nearby. */
  disabled?: boolean;
  /** The files added, one FileUploadItem each, listed under the zone. Without multiple, the zone goes once a row is in: the row's Remove brings it back. */
  children?: React.ReactNode;
  /** More ways to add a file, beside the Choose Button in the zone: outline sm Buttons ("Take photo", which PhotoCapture puts here). */
  actions?: React.ReactNode;
  /** The bulk icon in the zone's tile: document-upload (default), or what is added (camera for a photo). */
  icon?: IconName;
  /** The words, from the translation files; English by default. */
  text?: Partial<FileUploadText>;
};

/**
 * The label, the drop zone (title, hint, Choose Button), the error under it, then the rows. The
 * Button is the control: Enter or Space opens the file chooser; a press anywhere on the zone does
 * too; files can be dropped on it.
 */
export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(function FileUpload(
  { label, hint, error, accept, maxSize, multiple = false, onFilesChange, onReject, required = false, hideNecessity = false, disabled = false, id, children, actions, icon = "document-upload", text: textProp, className, ...props },
  ref,
) {
  const t = React.useMemo(() => ({ ...defaultFileUploadText, ...textProp }), [textProp]);
  const auto = React.useId().replace(/:/g, "");
  const base = id ?? `file-upload-${auto}`;
  const ids = { label: `${base}-label`, choose: id ?? `${base}-choose`, hint: `${base}-hint`, error: `${base}-error`, input: `${base}-input` };
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const depth = React.useRef(0);
  const [dragging, setDragging] = React.useState(false);
  const [own, setOwn] = React.useState<string | undefined>();
  const [announce, setAnnounce] = React.useState("");
  const message = error ?? own;
  const hasError = message !== undefined && message !== null && message !== false && message !== "";
  const hasChildren = React.Children.toArray(children).length > 0;
  // One file only: once it is in, its row stands in for the zone (Remove brings the zone back).
  const zoneShown = multiple || !hasChildren;

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if ((accept || maxSize) && !hint) console.warn('FileUpload: say the accepted types and the maximum size in hint ("PDF, JPG or PNG, up to 5 MB").');
  }, [accept, maxSize, hint]);

  const take = (list: FileList | File[] | null) => {
    if (!Array.from(list ?? []).length) return;
    const { accepted: ok, rejected, message: refused } = checkFiles(list, { accept, maxSize, multiple, text: t });
    setOwn(refused);
    if (ok.length) {
      onFilesChange?.(ok);
      setAnnounce(t.added(ok.length));
    }
    if (rejected.length) onReject?.(rejected);
  };

  const open = () => {
    if (!disabled) inputRef.current?.click();
  };

  const zone = disabled
    ? cn("cursor-not-allowed", colours.zone.bgDisabled, colours.zone.borderDisabled)
    : dragging
      ? cn(colours.dragging.bg, colours.dragging.border)
      : hasError
        ? cn("cursor-pointer", colours.invalid.bg, colours.invalid.border, colours.zone.bgHover)
        : cn("cursor-pointer", colours.zone.bg, colours.zone.border, colours.zone.bgHover);

  return (
    <div ref={ref} {...props} data-rssb="file-upload" className={cn("flex min-w-0 flex-col gap-4 font-sans", className)}>
      <FieldLabel id={ids.label} htmlFor={zoneShown ? ids.choose : undefined} required={required} hideNecessity={hideNecessity}>
        {label}
      </FieldLabel>
      {zoneShown ? (
        <div
          data-part="zone"
          data-dragging={dragging ? "" : undefined}
          data-invalid={hasError ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(zoneBase, zone)}
          onClick={(event) => {
            // A press on the zone opens the chooser; the Button opens it itself.
            if ((event.target as HTMLElement).closest("button, a, input")) return;
            open();
          }}
          onDragEnter={(event) => {
            if (disabled) return;
            event.preventDefault();
            depth.current += 1;
            setDragging(true);
          }}
          onDragOver={(event) => {
            if (disabled) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
          }}
          onDragLeave={() => {
            depth.current = Math.max(0, depth.current - 1);
            if (depth.current === 0) setDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            depth.current = 0;
            setDragging(false);
            if (!disabled) take(event.dataTransfer.files);
          }}
        >
          <span aria-hidden="true" data-part="tile" className={cn(tile, disabled && "bg-subtle text-icon-disabled")}>
            <Icon name={icon} variant="bulk" size={24} />
          </span>
          <div className="flex flex-col gap-4">
            <p data-part="title" className={cn("m-0 text-caption-medium", disabled ? "text-secondary" : colours.zone.fg)}>
              {dragging ? t.drop : t.title(multiple)}
            </p>
            {hint ? (
              <p id={ids.hint} data-part="hint" className={cn("m-0 text-caption-regular", disabled ? "text-secondary" : colours.hint.fg)}>
                {hint}
              </p>
            ) : null}
          </div>
          <div data-part="actions" className="flex flex-wrap items-center justify-center gap-8">
            <Button
              id={ids.choose}
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              aria-labelledby={`${ids.choose} ${ids.label}`}
              aria-describedby={[hint ? ids.hint : null, hasError ? ids.error : null].filter(Boolean).join(" ") || undefined}
              aria-invalid={hasError || undefined}
              onClick={open}
            >
              {t.choose(multiple)}
            </Button>
            {actions}
          </div>
        </div>
      ) : null}
      <input
        ref={inputRef}
        id={ids.input}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(event) => {
          take(event.target.files);
          // Lets the same file be chosen again after it was removed.
          event.target.value = "";
        }}
      />
      {hasError ? <FieldError id={ids.error}>{message}</FieldError> : null}
      {hasChildren ? (
        <ul data-part="files" aria-labelledby={zoneShown ? undefined : ids.label} className={cn("m-0 flex list-none flex-col gap-12 p-0", zoneShown && "mt-12")}>
          {children}
        </ul>
      ) : null}
      <span role="status" className="sr-only">
        {announce}
      </span>
    </div>
  );
});

/* ---- FileUploadItem --------------------------------------------------------------------------- */

export type FileUploadItemProps = Omit<React.LiHTMLAttributes<HTMLLIElement>, "children"> & {
  /** The file name as chosen: "medical-report.pdf". Names the progress bar; wraps, never cut. */
  name: string;
  /** The file's size in bytes: the row says "1.2 MB of 2.4 MB" while uploading. */
  size?: number;
  /** "uploading" (default) while it goes; "complete" once stored; "error" when it stopped. */
  status?: FileUploadStatus;
  /** Percent sent, 0 to 100, while uploading (and where it stopped on error). */
  progress?: number;
  /** Time left in words while uploading: "About 10 seconds left". */
  timeLeft?: string;
  /** Why it stopped and what to do, with status "error": "The upload stopped. Check your connection and try again". */
  error?: string;
  /** The icon: worked out from the name's extension when left out. */
  fileType?: DocumentFileType;
  /** While uploading: shows Cancel (Button ghost sm, icon only, "Cancel upload of …"). */
  onCancel?: () => void;
  /** Once complete or failed: shows Remove (Button ghost sm, icon only, "Remove …"). */
  onRemove?: () => void;
  /** After an error: shows "Try again" (Button link sm) under the reason. */
  onRetry?: () => void;
  /** The words, from the translation files; English by default. */
  text?: Partial<FileUploadText>;
};

/**
 * One file under the zone: its tile, then a ProgressBar sm named by the file name with the percent
 * at the end, and one line under it: the size sent while uploading, "Uploaded" once stored, the
 * reason after an error (announced once, by the ProgressBar). Cancel or Remove at the end.
 */
export const FileUploadItem = React.forwardRef<HTMLLIElement, FileUploadItemProps>(function FileUploadItem(
  { name, size, status = "uploading", progress = 0, timeLeft, error, fileType, onCancel, onRemove, onRetry, text: textProp, className, ...props },
  ref,
) {
  const t = { ...defaultFileUploadText, ...textProp };
  const pct = status === "complete" ? 100 : Math.min(100, Math.max(0, progress));
  const total = size !== undefined ? formatFileSize(size) : undefined;
  const sent = size !== undefined ? formatFileSize(Math.round((size * pct) / 100)) : undefined;
  const hint =
    status === "complete"
      ? total
        ? `${t.uploaded}, ${total}`
        : t.uploaded
      : status === "error"
        ? (error ?? "")
        : [sent && total ? t.progress(sent, total) : null, timeLeft].filter(Boolean).join(" · ") || undefined;
  const c = status === "error" ? colours.rowError : colours.row;

  return (
    <li
      ref={ref}
      {...props}
      data-rssb="file-upload-item"
      data-status={status}
      className={cn("grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-12 rounded-lg border p-16 font-sans", c.bg, c.fg, c.border, className)}
    >
      <span aria-hidden="true" data-part="tile" className={tile}>
        <Icon name={fileIcons[fileType ?? fileTypeOf(name)]} variant="bulk" size={24} />
      </span>
      <div className="flex min-w-0 flex-col gap-8">
        <ProgressBar size="sm" label={name} value={pct} status={status === "uploading" ? "active" : status === "complete" ? "success" : "error"} hint={hint} />
        {status === "error" && onRetry ? (
          <div>
            <Button variant="link" size="sm" onClick={onRetry} aria-label={`${t.retry}: ${name}`}>
              {t.retry}
            </Button>
          </div>
        ) : null}
      </div>
      {status === "uploading" && onCancel ? (
        <Button variant="ghost" size="sm" iconOnly aria-label={t.cancel(name)} onClick={onCancel} className="-mt-8 -me-8">
          <Icon name="close" />
        </Button>
      ) : status !== "uploading" && onRemove ? (
        <Button variant="ghost" size="sm" iconOnly aria-label={t.remove(name)} onClick={onRemove} className="-mt-8 -me-8">
          <Icon name="trash" />
        </Button>
      ) : (
        <span aria-hidden="true" />
      )}
    </li>
  );
});
