"use client";

/**
 * RSSB Announcement: the "What's new" window shown once after a release. A Modal (xl, 800) with a
 * media stage on top (the whole new screen, shrunk into a browser frame on the brand gradient),
 * the words below it, and a footer that steps through up to four features. Built on the RSSB Modal:
 * the same Radix dialog, scrim, focus trap, close button, radius, shadow and type.
 *
 *   <Announcement
 *     open={open}
 *     onOpenChange={setOpen}
 *     release="2026-12"
 *     onSeen={(release) => saveSeen(user.id, release)}
 *     steps={[
 *       { id: "filters", title: "Filter claims by status", description: "Find approved or pending claims in one tap.", media: { type: "video", src: "/whats-new/filters.mp4", poster: "/whats-new/filters.png" } },
 *       { id: "pdf", title: "Download statements as PDF", description: "Keep a copy of any month for your records.", media: { type: "image", src: "/whats-new/pdf.png", alt: "Statements page with a Download PDF button" } },
 *     ]}
 *   />
 *
 * Anatomy, top to bottom: the stage (brand gradient, radius-lg, inset space-16 in the panel) holding
 * the progress segments, the browser frame with the media, and the pause / play button; the title and
 * one or two sentences; the footer ("2 of 3", an optional action, Back, Next / Got it).
 *
 * Motion: the current segment fills with the video's progress, or over `duration` (6 s) for an image
 * or a live demo, then the next step starts. Pause stops the fill and the video (WCAG 2.2.2). Under
 * prefers-reduced-motion (or reducedMotion) nothing plays on its own: the poster or still frame shows
 * with a play button, and a step never advances by itself.
 *
 * Keyboard: focus opens on Next; Left and Right arrows move between steps (not while typing in a
 * field); Tab cycles inside; Escape and the close button dismiss. Step changes are announced politely
 * ("Step 2 of 3: Download statements as PDF").
 *
 * Seen: the component stores nothing. onSeen(release) fires when the window closes (Got it, close,
 * Escape); keep it per person per release and open the announcement on sign-in only when unseen.
 *
 * Needs: modal.tsx (and its @radix-ui/react-dialog, Button and Icon), the RSSB tokens (tokens.css)
 * and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper. Every class is an RSSB
 * preset class or reads an RSSB token.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";
import { Modal, ModalContent, ModalDescription, ModalTitle, ModalTrigger } from "./modal";

/**
 * Colour classes per part, read by npm run check:contrast: the panel (bg-raised) under the title
 * (text-primary) and under the description and the step count (text-secondary).
 */
const colours = {
  panel: {
    bg: "bg-raised",
    fg: "text-primary",
  },
  description: {
    bg: "bg-raised",
    fg: "text-secondary",
  },
};

/* The stage: the brand gradient from the indigo tokens, light at the top-left and deepening into
   bg-primary off the bottom-right corner. Semantic tokens only, so dark mode follows on its own
   (primary-900 into primary-600). RSSB-GAP: a gradient token (proposed in tokens/PROPOSALS.md as
   gradient-stage) would replace this arbitrary background-image. */
const stageGradient =
  "[background-image:radial-gradient(120%_90%_at_100%_100%,var(--rssb-bg-primary)_0%,transparent_70%),linear-gradient(160deg,var(--rssb-bg-primary-subtle)_0%,var(--rssb-bg-primary-subtle-pressed)_100%)]";

/* Horizontal padding of the words and the footer: Modal's, space-32 (space-24 on phones). */
const inset = "px-24 sm:px-32";

/* ---- Types --------------------------------------------------------------------------------------- */

/** A recorded clip: silent, wordless, 6 to 12 s, 16:10, MP4 (H.264) or WebM, with a poster frame. */
export type AnnouncementVideo = {
  type: "video";
  /** The clip (MP4, H.264). */
  src: string;
  /** The first frame, shown until it plays and if it cannot load. */
  poster: string;
  /** Other encodings tried first, in order (a WebM: { src: "/clip.webm", type: "video/webm" }); src is the last fallback. */
  sources?: { src: string; type: string }[];
};
/** A still of the new screen, 16:10. alt says what the screen shows. */
export type AnnouncementImage = { type: "image"; src: string; alt: string };

export type AnnouncementStep = {
  /** Stable id (React key, analytics). */
  id: string;
  /** What is new, in six words or fewer ("Filter claims by status"). Names the dialog while the step shows. */
  title: string;
  /** One or two sentences: the benefit and where to find it. */
  description: React.ReactNode;
  /** A video, an image, or any React node (a live demo built from RSSB components; it is decorative and inert). */
  media: AnnouncementVideo | AnnouncementImage | React.ReactNode;
  /** Milliseconds an image or a node shows before the next step. Default 6000. A video uses its own length. */
  duration?: number;
  /** An optional link to the feature ("Open claims"), shown in the footer before Back. */
  action?: { label: string; href?: string; onClick?: () => void };
};

/** Every word the component prints or announces, from the translation files. English by default. */
export type AnnouncementText = {
  /** The main button before the last step: "Next". */
  next: string;
  /** The button back to the step before: "Back". */
  back: string;
  /** The last step's main button, which closes: "Got it". */
  done: string;
  /** The name of the button that starts a paused demo: "Play". */
  play: string;
  /** The name of the button that pauses a playing demo: "Pause". */
  pause: string;
  /** The name of the close button: "Close". */
  close: string;
  /** The footer's step count: (2, 3) => "2 of 3". */
  stepOf: (step: number, total: number) => string;
  /** Read out when the step changes: (2, 3, title) => "Step 2 of 3: <title>". */
  stepAnnouncement: (step: number, total: number, title: string) => string;
};

/** @deprecated Use AnnouncementText. Removed in the next minor version. */
export type AnnouncementLabels = AnnouncementText;

export const defaultAnnouncementText: AnnouncementText = {
  next: "Next",
  back: "Back",
  done: "Got it",
  play: "Play",
  pause: "Pause",
  close: "Close",
  stepOf: (step, total) => `${step} of ${total}`,
  stepAnnouncement: (step, total, title) => `Step ${step} of ${total}: ${title}`,
};

/** Default time an image or a live demo shows, in milliseconds. */
const DEFAULT_DURATION = 6000;

const isVideo = (m: AnnouncementStep["media"]): m is AnnouncementVideo =>
  typeof m === "object" && m !== null && !React.isValidElement(m) && (m as { type?: unknown }).type === "video";
const isImage = (m: AnnouncementStep["media"]): m is AnnouncementImage =>
  typeof m === "object" && m !== null && !React.isValidElement(m) && (m as { type?: unknown }).type === "image";

/* ---- Playback context (for live demos in the media slot) ------------------------------------------ */

export type AnnouncementPlayback = {
  /** 0 to 1: how far the current step has played. */
  progress: number;
  /** True while the step plays (not paused, not finished). */
  playing: boolean;
  /** True under prefers-reduced-motion or the reducedMotion prop: show a still frame until the person presses play. */
  reducedMotion: boolean;
  /** The current step, from 0. */
  step: number;
};

const PlaybackContext = React.createContext<AnnouncementPlayback>({ progress: 0, playing: false, reducedMotion: false, step: 0 });

/** Read inside a step's media node to drive a live demo from the announcement's own clock. */
export function useAnnouncementPlayback(): AnnouncementPlayback {
  return React.useContext(PlaybackContext);
}

/* prefers-reduced-motion, read live (false on the server). */
function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const TEXT_CONTROL = "input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='slider'], [role='spinbutton']";

/* ---- Announcement ------------------------------------------------------------------------------- */

export type AnnouncementProps = Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "title" | "role"> & {
  /** The features, one per step, in order. One to four. */
  steps: AnnouncementStep[];
  /** Controlled open state (open it on sign-in when this release is unseen). */
  open?: boolean;
  /** Open on first render (uncontrolled). */
  defaultOpen?: boolean;
  /** Called with true when it opens and false when it closes. */
  onOpenChange?: (open: boolean) => void;
  /** An RSSB Button (or a menu item's button) that opens it, for a "What's new" entry the person can come back to. */
  trigger?: React.ReactElement;
  /** The release this announcement belongs to ("2026-12"); passed back to onSeen. */
  release: string;
  /** Called with the release when the announcement closes, however it closes. Store it per person. */
  onSeen?: (release: string) => void;
  /** The words, from the translation files (see AnnouncementText); anything left out stays English. */
  text?: Partial<AnnouncementText>;
  /** @deprecated Use text. Removed in the next minor version. */
  labels?: Partial<AnnouncementText>;
  /** Treat motion as reduced whatever the system says (a product setting): no autoplay, no auto-advance. Default: follows prefers-reduced-motion. */
  reducedMotion?: boolean;
};

/**
 * The What's new window: a Modal at xl (800; a full-height sheet below 640) with the media stage,
 * the words and the step footer. role="dialog", named by the current step's title and described by
 * its text. Focus opens on Next and returns to the trigger (or the element that opened it).
 */
export const Announcement = React.forwardRef<HTMLDivElement, AnnouncementProps>(function Announcement(
  { steps, open: openProp, defaultOpen = false, onOpenChange, trigger, release, onSeen, text: textProp, labels: labelsProp, reducedMotion: reducedProp, className, onKeyDown, ...props },
  ref,
) {
  // The words: text wins over the old labels, key by key.
  const words: AnnouncementText = { ...defaultAnnouncementText, ...labelsProp, ...textProp };
  const systemReduced = usePrefersReducedMotion();
  const reduced = reducedProp ?? systemReduced;

  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const total = steps.length;

  const [index, setIndex] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [videoFailed, setVideoFailed] = React.useState(false);
  const [message, setMessage] = React.useState("");

  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  // The video element as state too: the dialog mounts its content a render after it opens, so the
  // play effect must run again once the element exists.
  const [videoEl, setVideoEl] = React.useState<HTMLVideoElement | null>(null);
  const attachVideo = React.useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    setVideoEl(el);
  }, []);
  const nextRef = React.useRef<HTMLButtonElement | null>(null);
  const wasOpen = React.useRef(false);

  const step = steps[Math.min(index, total - 1)];
  const media = step?.media;
  const video = isVideo(media) && !videoFailed ? media : null;
  const duration = step?.duration ?? DEFAULT_DURATION;
  const last = index >= total - 1;

  // Every opening starts at the first step; it plays at once unless motion is reduced.
  React.useEffect(() => {
    if (open && !wasOpen.current) {
      setIndex(0);
      setProgress(0);
      setVideoFailed(false);
      setMessage("");
      setPlaying(!reduced);
    }
    if (!open && wasOpen.current) onSeen?.(release);
    wasOpen.current = open;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Motion turned off while open: stop.
  React.useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const goTo = React.useCallback(
    (to: number) => {
      if (to < 0 || to >= total) return;
      setIndex(to);
      setProgress(0);
      setVideoFailed(false);
      setMessage(words.stepAnnouncement(to + 1, total, steps[to].title));
    },
    // words is rebuilt each render; the functions it holds are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [total, steps, labelsProp, textProp],
  );

  // The clock: a video reports its own time; an image or a node fills over `duration`.
  React.useEffect(() => {
    if (!open || !playing) return;
    let raf = 0;
    let before = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - before, 100); // a hidden tab never jumps a whole step
      before = now;
      const v = videoRef.current;
      if (video && v) {
        if (Number.isFinite(v.duration) && v.duration > 0) setProgress(Math.min(1, v.currentTime / v.duration));
      } else {
        setProgress((p) => Math.min(1, p + dt / duration));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, playing, index, video, duration]);

  // The end of a step: on to the next one, or stop on the last one (and always under reduced motion).
  React.useEffect(() => {
    if (progress < 1 || !playing) return;
    if (reduced || last) setPlaying(false);
    else goTo(index + 1);
  }, [progress, playing, reduced, last, index, goTo]);

  // Keep the video in step with play / pause.
  React.useEffect(() => {
    const v = videoEl;
    if (!v || !video) return;
    if (playing && open) {
      const p = v.play();
      // Autoplay refused: show the play button. An AbortError only means a newer play or pause won.
      if (p && typeof p.catch === "function") p.catch((e: unknown) => (e as { name?: string })?.name !== "AbortError" && setPlaying(false));
    } else v.pause();
  }, [playing, open, index, video, videoEl]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (progress >= 1) {
      setProgress(0);
      if (videoRef.current) videoRef.current.currentTime = 0;
    }
    setPlaying(true);
  };

  const back = () => {
    goTo(index - 1);
    // Back goes away on the first step: keep focus in the footer.
    if (index - 1 === 0) requestAnimationFrame(() => nextRef.current?.focus());
  };
  const next = () => {
    if (last) setOpen(false);
    else goTo(index + 1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    if (target.closest?.(TEXT_CONTROL)) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    if (event.key === forward && !last) {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === backward && index > 0) {
      event.preventDefault();
      back();
    }
  };

  const playback = React.useMemo<AnnouncementPlayback>(() => ({ progress, playing, reducedMotion: reduced, step: index }), [progress, playing, reduced, index]);

  // One segment only shows for motion: a single still image has nothing to time.
  const showProgress = total > 1 || !isImage(media);
  // Before anything has played (reduced motion, or autoplay refused): a large play button in the middle.
  const poster = !playing && progress === 0;

  return (
    <Modal open={open} onOpenChange={setOpen}>
      {trigger ? <ModalTrigger>{trigger}</ModalTrigger> : null}
      <ModalContent
        ref={ref}
        {...props}
        size="xl"
        text={{ close: words.close }}
        data-rssb-announcement=""
        data-step={index + 1}
        data-playing={playing ? "" : undefined}
        data-reduced-motion={reduced ? "" : undefined}
        // The stage sits space-16 in from the panel's outer edge (the panel's rim, rim-width, is part
        // of the 16); below 640 the panel is a full-height sheet.
        className={cn("h-full pt-[calc(var(--rssb-space-16)-var(--rssb-rim-width))] sm:h-auto", className)}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          nextRef.current?.focus();
        }}
        onKeyDown={handleKeyDown}
      >
        <PlaybackContext.Provider value={playback}>
          {/* ---- Stage ---- */}
          <div
            data-part="stage"
            className={cn("relative mx-[calc(var(--rssb-space-16)-var(--rssb-rim-width))] flex aspect-[16/10] min-h-0 shrink items-center justify-center overflow-hidden rounded-lg", stageGradient)}
          >
            {showProgress && (
              <div aria-hidden="true" data-part="progress" className="absolute inset-x-64 top-16 flex h-8 items-center gap-4">
                {steps.map((s, i) => {
                  const fill = i < index ? 1 : i === index ? progress : 0;
                  return (
                    <span key={s.id} data-part="segment" data-fill={fill.toFixed(3)} className="relative h-4 min-w-0 flex-1 overflow-hidden rounded-full bg-surface">
                      <span className="absolute inset-0 origin-left bg-progress rtl:origin-right" style={{ transform: `scaleX(${fill})` }} />
                    </span>
                  );
                })}
              </div>
            )}

            {/* The browser frame: the whole screen at a smaller size, centred a little low under the progress. */}
            <div
              data-part="frame"
              className="mt-24 flex aspect-[16/11] h-[76%] max-w-[88%] flex-col overflow-hidden rounded-md border border-default bg-surface shadow-float"
            >
              <div aria-hidden="true" data-part="window-bar" className="flex h-16 shrink-0 items-center gap-4 border-b border-default px-8">
                <span className="size-4 rounded-full bg-muted" />
                <span className="size-4 rounded-full bg-muted" />
                <span className="size-4 rounded-full bg-muted" />
              </div>
              <div data-part="screen" className="relative min-h-0 flex-1 overflow-hidden bg-page">
                {video ? (
                  <video
                    key={step.id}
                    ref={attachVideo}
                    data-part="video"
                    src={video.sources?.length ? undefined : video.src}
                    poster={video.poster}
                    muted
                    playsInline
                    preload="metadata"
                    disablePictureInPicture
                    aria-hidden="true"
                    tabIndex={-1}
                    className="absolute inset-0 size-full object-cover object-top"
                    onEnded={() => setProgress(1)}
                    onError={() => setVideoFailed(true)}
                  >
                    {video.sources?.length
                      ? [...video.sources, { src: video.src, type: "video/mp4" }].map((s, i, all) => (
                          // The last source failing means none can play: the poster stands in.
                          <source key={s.src} src={s.src} type={s.type} onError={i === all.length - 1 ? () => setVideoFailed(true) : undefined} />
                        ))
                      : null}
                  </video>
                ) : isVideo(media) ? (
                  // The clip failed to load: its poster stands in and the step is timed instead.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={step.id} data-part="poster" src={media.poster} alt="" className="absolute inset-0 size-full object-cover object-top" />
                ) : isImage(media) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={step.id} data-part="image" src={media.src} alt={media.alt} className="absolute inset-0 size-full object-cover object-top" />
                ) : (
                  <div key={step.id} data-part="node" aria-hidden="true" inert className="absolute inset-0">
                    {media as React.ReactNode}
                  </div>
                )}
              </div>
            </div>

            {showProgress && (
              <div data-part="play-holder" className={poster ? "absolute inset-0 flex items-center justify-center" : "absolute bottom-8 start-8 flex sm:bottom-16 sm:start-16"}>
                <Button
                  variant={poster ? "primary" : "outline"}
                  size={poster ? "lg" : "sm"}
                  iconOnly
                  aria-label={playing ? words.pause : words.play}
                  data-part="play"
                  onClick={togglePlay}
                >
                  <Icon name={playing ? "pause" : "play"} />
                </Button>
              </div>
            )}
          </div>

          {/* ---- Words: every step's text sits in one grid cell, so the window keeps the height of the longest. ---- */}
          <div data-part="body" className={cn("grid flex-1 pt-24 text-center", inset)}>
            {steps.map((s, i) =>
              i === index ? (
                <div key={s.id} className="col-start-1 row-start-1 flex min-w-0 flex-col gap-4 break-words">
                  <ModalTitle>{s.title}</ModalTitle>
                  <ModalDescription>{s.description}</ModalDescription>
                </div>
              ) : (
                <div key={s.id} aria-hidden="true" className="invisible col-start-1 row-start-1 flex min-w-0 flex-col gap-4 break-words">
                  <p className="m-0 text-highlight-medium">{s.title}</p>
                  <p className="m-0 text-caption-regular">{s.description}</p>
                </div>
              ),
            )}
          </div>
          <p aria-live="polite" aria-atomic="true" data-part="live" className="sr-only">
            {message}
          </p>

          {/* ---- Footer ---- */}
          <div data-part="footer" className={cn("flex shrink-0 flex-col gap-12 pt-24 sm:flex-row sm:items-center", inset)}>
            {total > 1 && (
              <p data-part="step" className={cn("m-0 text-center text-caption-regular sm:me-auto sm:text-start", colours.description.fg)}>
                {words.stepOf(index + 1, total)}
              </p>
            )}
            <div className={cn("flex flex-col-reverse gap-12 sm:flex-row sm:items-center", total === 1 && "sm:ms-auto")}>
              {step?.action &&
                (step.action.href ? (
                  <Button variant="outline" asChild data-part="action">
                    <a href={step.action.href} onClick={step.action.onClick}>
                      {step.action.label}
                    </a>
                  </Button>
                ) : (
                  <Button variant="outline" data-part="action" onClick={step.action.onClick}>
                    {step.action.label}
                  </Button>
                ))}
              <div className="flex gap-12 [&>*]:flex-1 sm:[&>*]:flex-none">
                {index > 0 && (
                  <Button variant="outline" data-part="back" onClick={back}>
                    {words.back}
                  </Button>
                )}
                <Button ref={nextRef} data-part="next" onClick={next}>
                  {last ? words.done : words.next}
                </Button>
              </div>
            </div>
          </div>
        </PlaybackContext.Provider>
      </ModalContent>
    </Modal>
  );
});
