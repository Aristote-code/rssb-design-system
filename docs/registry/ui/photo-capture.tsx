"use client";

/**
 * RSSB PhotoCapture: a FileUpload for one photo taken with the camera: a national ID card, a
 * medical document, a member's face for the card. On a phone "Take photo" opens the camera through
 * the file input's `capture` attribute; on a computer with a camera it opens a viewfinder in a
 * Modal (getUserMedia) once the person allows it; with no camera, or when access is refused, it
 * falls back to choosing a file. Choosing a photo from the device is always there.
 *
 *   empty     the RSSB FileUpload zone (camera tile, title, hint, Choose photo) with Take photo
 *             (outline sm, camera) beside Choose
 *   camera    a Modal (md, align start): the live picture in a radius-lg bg-subtle frame, the guide
 *             for the frame (id-card 85.6 x 54, document A4 upright, face square) with bg-scrim
 *             outside it, then Cancel and Take photo; after the shot, the still with Retake and Use
 *             photo. Starting, refused and failed states say what happened and offer Choose a file
 *   photo     the preview in the frame's shape (radius-lg, border-default, bg-subtle, object-contain),
 *             its name and size, Retake (outline sm) and Remove (ghost sm, trash)
 *
 * The viewfinder shot is cropped to the guide, so an ID card photo is the card. A chosen file is
 * used as it is: the system has no free crop tool yet (RSSB-GAP: crop).
 *
 * Needs: file-upload.tsx (FileUpload, formatFileSize, defaultFileUploadText), modal.tsx,
 * button.tsx, spinner.tsx, field.tsx, icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { FieldError, FieldHint, FieldLabel } from "./field";
import { defaultFileUploadText, FileUpload, formatFileSize } from "./file-upload";
import { Icon } from "./icon";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "./modal";
import { Spinner } from "./spinner";

/** The guide in the viewfinder and the preview's shape: id-card (85.6 x 54, landscape), document (A4, upright), face (square). */
export type PhotoFrame = "id-card" | "document" | "face";
/** environment: the back camera (documents, cards; default). user: the front camera (a face). */
export type PhotoFacing = "environment" | "user";

/** Every word PhotoCapture says. English by default; pass the translations. */
export type PhotoCaptureText = {
  title: string;
  choose: string;
  take: string;
  retake: string;
  remove: (name: string) => string;
  usePhoto: string;
  cancel: string;
  /** The camera Modal's title and description. */
  cameraTitle: string;
  cameraDescription: (frame: PhotoFrame) => string;
  starting: string;
  /** When the person refused camera access. */
  denied: string;
  /** When the camera could not start (none, busy, failed). */
  failed: string;
  chooseInstead: string;
  /** The live picture's name. */
  viewfinder: string;
  /** Under a wrong file. */
  notImage: (name: string) => string;
  /** Announced when a photo is added or removed. */
  added: string;
  removed: string;
  /** The preview's alt text: "Photo of your ID card". */
  previewAlt: string;
};

export const defaultPhotoCaptureText: PhotoCaptureText = {
  title: "Take a photo or choose one from your device",
  choose: "Choose photo",
  take: "Take photo",
  retake: "Retake",
  remove: (n) => `Remove ${n}`,
  usePhoto: "Use photo",
  cancel: "Cancel",
  cameraTitle: "Take a photo",
  cameraDescription: (f) =>
    f === "id-card" ? "Hold the card flat inside the frame, in good light, with all four corners showing." : f === "document" ? "Lay the page flat inside the frame, in good light, with every edge showing." : "Look at the camera with your face inside the frame, in good light.",
  starting: "Starting the camera",
  denied: "Camera access is off. Allow it in your browser settings, or choose a photo instead.",
  failed: "The camera could not start. Choose a photo instead.",
  chooseInstead: "Choose a photo",
  viewfinder: "Camera picture",
  notImage: (n) => `${n} is not a photo. Choose a JPG, PNG or HEIC image`,
  added: "Photo added",
  removed: "Photo removed",
  previewAlt: "The photo you added",
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   frame    the viewfinder and preview box (bg-subtle behind a letterboxed picture), its edge
 *   guide    the guide's edge over the live picture
 *   meta     the photo's size under its name
 *   message  the camera state message
 */
const colours = {
  frame: {
    bg: "bg-subtle",
    fg: "text-primary",
    border: "border-default",
  },
  guide: {
    bg: "bg-subtle",
    fg: "text-primary",
    border: "border-primary",
  },
  meta: {
    bg: "bg-surface",
    fg: "text-muted",
  },
  message: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
};

const aspectClass: Record<PhotoFrame, string> = { "id-card": "aspect-[856/540]", document: "aspect-[210/297]", face: "aspect-square" };
/* The guide inside the 4:3 viewfinder: as large as fits, with space-24 clear around it. */
const guideClass: Record<PhotoFrame, string> = { "id-card": "w-4/5", document: "h-4/5", face: "h-3/4" };

const isImage = (f: File) => f.type.startsWith("image/") || /\.(jpe?g|png|heic|heif|webp)$/i.test(f.name);
const coarse = () => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
const hasCamera = () => typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);

export type PhotoCaptureProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children" | "defaultValue"> & {
  /** What the photo is of, a noun phrase: "Photo of your national ID card". */
  label: React.ReactNode;
  /** The types and the largest size, and what a good photo shows: "JPG, PNG or HEIC, up to 10 MB". */
  hint?: React.ReactNode;
  /** The product's error under it: "Add a photo of your ID card". */
  error?: React.ReactNode;
  /** The guide and the preview's shape. Default id-card. */
  frame?: PhotoFrame;
  /** Which camera: environment (back, default) or user (front, for a face). */
  facing?: PhotoFacing;
  /** The largest photo taken, in bytes. */
  maxSize?: number;
  /** The photo (controlled): the File, or null. */
  value?: File | null;
  /** Called with the photo taken or chosen, or null when removed. */
  onPhotoChange?: (file: File | null) => void;
  /** File name for a viewfinder shot: "national-id.jpg". */
  fileName?: string;
  /** Must be added: no mark. Without it the label ends with "(Optional)". */
  required?: boolean;
  disabled?: boolean;
  /** The words, from the translation files. */
  text?: Partial<PhotoCaptureText>;
};

/** One photo: Take photo (camera) or Choose photo (device), then the preview with Retake and Remove. */
export const PhotoCapture = React.forwardRef<HTMLDivElement, PhotoCaptureProps>(function PhotoCapture(
  { label, hint, error, frame = "id-card", facing = "environment", maxSize, value: valueProp, onPhotoChange, fileName = "photo.jpg", required = false, disabled = false, text: textProp, id, className, ...props },
  ref,
) {
  const t = { ...defaultPhotoCaptureText, ...textProp };
  const auto = React.useId().replace(/:/g, "");
  const base = id ?? `photo-${auto}`;
  const [own, setOwn] = React.useState<File | null>(null);
  const photo = valueProp !== undefined ? valueProp : own;
  const [url, setUrl] = React.useState<string | null>(null);
  const [ownError, setOwnError] = React.useState<string | undefined>();
  const [announce, setAnnounce] = React.useState("");
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [canCamera, setCanCamera] = React.useState(false);
  const captureRef = React.useRef<HTMLInputElement | null>(null);
  const pickRef = React.useRef<HTMLInputElement | null>(null);
  const message = error ?? ownError;
  const hasError = message !== undefined && message !== null && message !== false && message !== "";

  // Camera support is known only in the browser: Take photo appears after mount.
  React.useEffect(() => setCanCamera(coarse() || hasCamera()), []);

  React.useEffect(() => {
    if (!photo) return setUrl(null);
    const u = URL.createObjectURL(photo);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);

  const set = (f: File | null) => {
    if (valueProp === undefined) setOwn(f);
    onPhotoChange?.(f);
    setAnnounce(f ? t.added : t.removed);
  };
  const take = (f: File | undefined) => {
    if (!f) return;
    if (!isImage(f)) return setOwnError(t.notImage(f.name));
    if (maxSize !== undefined && f.size > maxSize) return setOwnError(defaultFileUploadText.tooLarge(f.name, formatFileSize(maxSize)));
    setOwnError(undefined);
    set(f);
  };
  const startCamera = () => {
    if (disabled) return;
    // A phone opens its own camera app through capture; a computer gets the viewfinder.
    if (coarse() || !hasCamera()) captureRef.current?.click();
    else setCameraOpen(true);
  };

  const hidden = (
    <>
      <input ref={captureRef} type="file" accept="image/*" capture={facing} tabIndex={-1} aria-hidden="true" className="sr-only" data-part="capture-input" onChange={(e) => (take(e.target.files?.[0]), (e.target.value = ""))} />
      <input ref={pickRef} type="file" accept="image/*" tabIndex={-1} aria-hidden="true" className="sr-only" data-part="pick-input" onChange={(e) => (take(e.target.files?.[0]), (e.target.value = ""))} />
    </>
  );

  const camera = (
    <CameraModal
      open={cameraOpen}
      onOpenChange={setCameraOpen}
      frame={frame}
      facing={facing}
      fileName={fileName}
      text={t}
      onCapture={(f) => {
        setCameraOpen(false);
        take(f);
      }}
      onChooseInstead={() => {
        setCameraOpen(false);
        pickRef.current?.click();
      }}
    />
  );

  if (!photo) {
    return (
      <div ref={ref} {...props} id={id} data-rssb="photo-capture" data-state="empty" className={cn("min-w-0", className)}>
        <FileUpload
          label={label}
          hint={hint}
          error={message}
          accept="image/*"
          maxSize={maxSize}
          required={required}
          disabled={disabled}
          icon="camera"
          onFilesChange={(files) => take(files[0])}
          onReject={([r]) => r && setOwnError(r.reason === "type" ? t.notImage(r.file.name) : defaultFileUploadText.tooLarge(r.file.name, formatFileSize(maxSize ?? 0)))}
          text={{ title: () => t.title, choose: () => t.choose }}
          actions={
            canCamera ? (
              <Button type="button" variant="outline" size="sm" leadingIcon="camera" disabled={disabled} onClick={startCamera} data-part="take">
                {t.take}
              </Button>
            ) : null
          }
        />
        {hidden}
        {camera}
        <span role="status" className="sr-only">
          {announce}
        </span>
      </div>
    );
  }

  return (
    <div ref={ref} {...props} id={id} data-rssb="photo-capture" data-state="photo" className={cn("flex min-w-0 flex-col gap-4 font-sans", className)}>
      <FieldLabel id={`${base}-label`} required={required}>
        {label}
      </FieldLabel>
      <div className="flex flex-col gap-12">
        <div data-part="preview" className={cn("relative w-full overflow-hidden rounded-lg border", aspectClass[frame], frame === "document" && "w-1/2 self-start", colours.frame.bg, colours.frame.border)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {url ? <img src={url} alt={t.previewAlt} className="size-full object-contain" /> : null}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-12">
          <div className="flex min-w-0 flex-col">
            <span data-part="name" className="break-all text-caption-medium text-primary">
              {photo.name}
            </span>
            <span className={cn("text-caption-regular", colours.meta.fg)}>{formatFileSize(photo.size)}</span>
          </div>
          <div className="flex flex-wrap gap-8">
            <Button type="button" variant="outline" size="sm" leadingIcon="camera" disabled={disabled} onClick={() => (canCamera ? startCamera() : pickRef.current?.click())} aria-label={`${t.retake}: ${photo.name}`}>
              {t.retake}
            </Button>
            <Button type="button" variant="ghost" size="sm" iconOnly aria-label={t.remove(photo.name)} disabled={disabled} onClick={() => set(null)}>
              <Icon name="trash" />
            </Button>
          </div>
        </div>
      </div>
      {hasError ? <FieldError id={`${base}-error`}>{message}</FieldError> : hint ? <FieldHint id={`${base}-hint`}>{hint}</FieldHint> : null}
      {hidden}
      {camera}
      <span role="status" className="sr-only">
        {announce}
      </span>
    </div>
  );
});

/* ---- The viewfinder ------------------------------------------------------------------------- */

type CameraState = "starting" | "live" | "shot" | "denied" | "failed";

function CameraModal({ open, onOpenChange, frame, facing, fileName, text: t, onCapture, onChooseInstead }: { open: boolean; onOpenChange: (o: boolean) => void; frame: PhotoFrame; facing: PhotoFacing; fileName: string; text: PhotoCaptureText; onCapture: (f: File) => void; onChooseInstead: () => void }) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const guideRef = React.useRef<HTMLDivElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [state, setState] = React.useState<CameraState>("starting");
  const [shot, setShot] = React.useState<{ blob: Blob; url: string } | null>(null);

  const stop = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  };

  React.useEffect(() => {
    if (!open) {
      stop();
      setShot((s) => (s && URL.revokeObjectURL(s.url), null));
      return;
    }
    let cancelled = false;
    setState("starting");
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false })
      .then((stream) => {
        if (cancelled) return stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          void v.play().catch(() => undefined);
        }
        setState("live");
      })
      .catch((err: DOMException) => !cancelled && setState(err?.name === "NotAllowedError" || err?.name === "SecurityError" ? "denied" : "failed"));
    return () => {
      cancelled = true;
      stop();
    };
  }, [open, facing]);

  /* The shot: the part of the frame inside the guide, at the camera's own resolution. */
  const capture = () => {
    const v = videoRef.current;
    const g = guideRef.current;
    if (!v || !g || !v.videoWidth) return;
    const vr = v.getBoundingClientRect();
    const gr = g.getBoundingClientRect();
    // object-cover: the video is scaled to cover the box and centred.
    const scale = Math.max(vr.width / v.videoWidth, vr.height / v.videoHeight);
    const ox = (v.videoWidth * scale - vr.width) / 2;
    const oy = (v.videoHeight * scale - vr.height) / 2;
    const mirror = facing === "user" ? -1 : 1;
    let sx = (gr.left - vr.left + ox) / scale;
    const sy = (gr.top - vr.top + oy) / scale;
    const sw = gr.width / scale;
    const sh = gr.height / scale;
    if (mirror === -1) sx = v.videoWidth - sx - sw;
    const c = document.createElement("canvas");
    c.width = Math.round(sw);
    c.height = Math.round(sh);
    c.getContext("2d")?.drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
    c.toBlob((blob) => blob && setShot({ blob, url: URL.createObjectURL(blob) }), "image/jpeg", 0.92);
    setState("shot");
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent size="md" align="start">
        <ModalHeader>
          <ModalTitle>{t.cameraTitle}</ModalTitle>
          <ModalDescription>{t.cameraDescription(frame)}</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <div data-part="viewfinder" className={cn("relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg", colours.frame.bg)}>
            {/* The live picture, mirrored for the front camera as a mirror is. */}
            <video ref={videoRef} muted playsInline aria-label={t.viewfinder} className={cn("absolute inset-0 size-full object-cover", facing === "user" && "-scale-x-100", state !== "live" && "invisible")} />
            {shot ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shot.url} alt={t.previewAlt} className={cn("relative max-h-full max-w-full rounded-md object-contain", aspectClass[frame])} />
            ) : null}
            {state === "live" ? (
              <div
                ref={guideRef}
                aria-hidden="true"
                data-part="guide"
                className={cn("relative rounded-md border border-dashed shadow-[0_0_0_100vmax_var(--rssb-bg-scrim)]", colours.guide.border, aspectClass[frame], guideClass[frame])}
              />
            ) : null}
            {state === "starting" ? <Spinner label={t.starting} /> : null}
            {state === "denied" || state === "failed" ? (
              <div role="alert" className="flex max-w-measure-narrow flex-col items-center gap-16 p-24 text-center">
                <Icon name="camera" variant="bulk" size={24} className="text-icon-brand" />
                <p className={cn("m-0 text-caption-medium", colours.message.fg)}>{state === "denied" ? t.denied : t.failed}</p>
                <Button type="button" variant="outline" size="sm" onClick={onChooseInstead}>
                  {t.chooseInstead}
                </Button>
              </div>
            ) : null}
          </div>
        </ModalBody>
        <ModalFooter>
          {state === "shot" ? (
            <>
              <Button
                type="button"
                variant="outline"
                leadingIcon="refresh"
                onClick={() => {
                  setShot((s) => (s && URL.revokeObjectURL(s.url), null));
                  setState(streamRef.current ? "live" : "starting");
                }}
              >
                {t.retake}
              </Button>
              <Button type="button" onClick={() => shot && onCapture(new File([shot.blob], fileName, { type: "image/jpeg" }))}>
                {t.usePhoto}
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t.cancel}
              </Button>
              <Button type="button" leadingIcon="camera" disabled={state !== "live"} onClick={capture}>
                {t.take}
              </Button>
            </>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
