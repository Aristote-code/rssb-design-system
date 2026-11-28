"use client";

/**
 * RSSB VideoPlayer: a native <video> with RSSB controls, for tutorials ("How to declare your
 * employees", "How to follow a claim"). Captions are required for any video with speech; the
 * player shows a captions button and turns the first (or default) track on.
 *
 *   frame     a Card-like box: radius-lg, border-default, clipped; the video 16:9 (or `aspect`) on
 *             bg-subtle, object-contain
 *   play      before the first play, a 64 bg-raised circle with shadow-float and the play icon in
 *             the middle of the picture (Untitled UI's video player)
 *   controls  a bar under the picture on bg-surface: Play / Pause, the time ("0:12 / 1:30",
 *             caption-medium, tabular), the seek bar, Mute, Captions and Full screen (Button
 *             ghost sm, icon only). Captions pressed: aria-pressed, the icon bold
 *   seek      role="slider" ("Seek", valuetext "0:12 of 1:30"): an 8 track (bg-muted), what is
 *             loaded (bg-muted-hover), the played part bg-primary, a 16 thumb
 *             (bg-surface, border-primary edge) shown on hover and focus
 *   states    loading (Spinner), error (the reason in the picture), ended (play again)
 *
 * Keyboard, while focus is in the player (and not on the seek bar, which takes the arrows
 * itself): Space or K plays and pauses, Left and Right go back and forward 5 seconds, M mutes, C
 * turns captions on and off, F goes full screen. Nothing plays by itself.
 *
 * Needs: button.tsx, spinner.tsx, icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and
 * Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";
import { Spinner } from "./spinner";

/** One captions or subtitles file (WebVTT). */
export type VideoCaptions = { src: string; srclang: string; label: string; default?: boolean };
/** video 16:9 (default), screen 16:10 (a screen recording), square. */
export type VideoAspect = "video" | "screen" | "square";

/** Every word the VideoPlayer says. English by default; pass the translations. */
export type VideoPlayerText = {
  play: string;
  pause: string;
  replay: string;
  mute: string;
  unmute: string;
  /** The captions button (a toggle: aria-pressed says whether they show). */
  captions: string;
  fullscreen: string;
  exitFullscreen: string;
  seek: string;
  /** The seek bar's valuetext: "12 seconds of 1 minute 30". */
  position: (current: string, total: string) => string;
  loading: string;
  error: string;
};

export const defaultVideoPlayerText: VideoPlayerText = {
  play: "Play",
  pause: "Pause",
  replay: "Play again",
  mute: "Mute",
  unmute: "Unmute",
  captions: "Captions",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  seek: "Seek",
  position: (c, t) => `${c} of ${t}`,
  loading: "Loading the video",
  error: "The video could not load. Check your connection and try again.",
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   frame    the box and the picture's letterbox
 *   bar      the controls bar and the time
 *   play     the big play button over the picture
 *   track    the seek bar's track and played part
 */
const colours = {
  frame: {
    bg: "bg-subtle",
    fg: "text-primary",
    border: "border-default",
  },
  bar: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  play: {
    bg: "bg-raised",
    fg: "text-primary",
  },
  track: {
    bg: "bg-muted",
    fg: "text-primary",
  },
  played: {
    bg: "bg-primary",
    fg: "text-on-primary",
  },
};

const aspects: Record<VideoAspect, string> = { video: "aspect-video", screen: "aspect-[16/10]", square: "aspect-square" };

/** 75 -> "1:15", 3725 -> "1:02:05". */
export function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
}

export type VideoPlayerProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** The video file, or several sources (webm and mp4) in order of preference. */
  src: string | { src: string; type: string }[];
  /** The still shown before playing. */
  poster?: string;
  /** What the video is, for screen readers and as the player's name: "How to filter your claims". */
  title: string;
  /** Captions (WebVTT), one per language. Required when anyone speaks. */
  captions?: VideoCaptions[];
  /** The video has no speech, so it needs no captions (a silent screen recording). */
  noSpeech?: boolean;
  /** The picture's shape: video 16:9 (default), screen 16:10, square. */
  aspect?: VideoAspect;
  /** The words, from the translation files. */
  text?: Partial<VideoPlayerText>;
};

/** The video with its RSSB controls under it, as a <figure> named by title. */
export const VideoPlayer = React.forwardRef<HTMLElement, VideoPlayerProps>(function VideoPlayer(
  { src, poster, title, captions = [], noSpeech = false, aspect = "video", text: textProp, className, ...props },
  ref,
) {
  const t = { ...defaultVideoPlayerText, ...textProp };
  const rootRef = React.useRef<HTMLElement | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [started, setStarted] = React.useState(false);
  const [ended, setEnded] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [buffered, setBuffered] = React.useState(0);
  const [muted, setMuted] = React.useState(false);
  const [cc, setCc] = React.useState(captions.length > 0);
  const [full, setFull] = React.useState(false);
  const [canFull, setCanFull] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (!captions.length && !noSpeech) console.warn("VideoPlayer: add captions for any video with speech (WCAG 1.2.2), or set noSpeech for a silent video.");
  }, [captions.length, noSpeech]);

  React.useEffect(() => {
    setCanFull(typeof document !== "undefined" && Boolean(document.fullscreenEnabled || (videoRef.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void })?.webkitEnterFullscreen));
    const on = () => setFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  /* The video starts loading before React attaches its handlers: read what already happened. */
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.readyState >= 1 && Number.isFinite(v.duration)) setDuration(v.duration);
    if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) setFailed(true);
  }, []);

  /* Captions: show the default (or first) track while cc is on, hide every track when off. */
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const apply = () => {
      const tracks = Array.from(v.textTracks);
      const pick = Math.max(0, captions.findIndex((c) => c.default));
      tracks.forEach((tr, i) => (tr.mode = cc && i === pick ? "showing" : "disabled"));
    };
    apply();
    v.textTracks.addEventListener?.("addtrack", apply);
    return () => v.textTracks.removeEventListener?.("addtrack", apply);
  }, [cc, captions]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) void v.play().catch(() => setFailed(true));
    else v.pause();
  };
  const seekTo = (s: number) => {
    const v = videoRef.current;
    if (!v || !Number.isFinite(v.duration)) return;
    v.currentTime = Math.min(v.duration, Math.max(0, s));
    setTime(v.currentTime);
  };
  const toggleFull = () => {
    const root = rootRef.current;
    const v = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (root?.requestFullscreen) void root.requestFullscreen();
    else v?.webkitEnterFullscreen?.();
  };
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const fromPointer = (x: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r || !r.width) return 0;
    return Math.min(1, Math.max(0, (x - r.left) / r.width)) * duration;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.getAttribute("role") === "slider" || event.altKey || event.ctrlKey || event.metaKey) return;
    const k = event.key.toLowerCase();
    const onButton = target.tagName === "BUTTON";
    if ((k === " " && !onButton) || k === "k") return event.preventDefault(), toggle();
    if (k === "arrowleft") return event.preventDefault(), seekTo(time - 5);
    if (k === "arrowright") return event.preventDefault(), seekTo(time + 5);
    if (k === "m") return event.preventDefault(), toggleMute();
    if (k === "c" && captions.length) return event.preventDefault(), setCc((c) => !c);
    if (k === "f" && canFull) return event.preventDefault(), toggleFull();
  };

  const pct = duration ? (time / duration) * 100 : 0;
  const sources = typeof src === "string" ? [{ src, type: undefined }] : src;

  return (
    <figure
      ref={(el) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      aria-label={title}
      {...props}
      data-rssb="video-player"
      data-playing={playing ? "" : undefined}
      data-fullscreen={full ? "" : undefined}
      className={cn("m-0 flex min-w-0 flex-col overflow-hidden rounded-lg border font-sans", colours.frame.border, colours.bar.bg, full && "rounded-none border-0", className)}
      onKeyDown={onKeyDown}
    >
      <div className={cn("relative w-full", full ? "min-h-0 flex-1" : aspects[aspect], colours.frame.bg)}>
        <video
          ref={videoRef}
          poster={poster}
          preload="metadata"
          playsInline
          crossOrigin="anonymous"
          title={title}
          data-part="video"
          className="absolute inset-0 size-full cursor-pointer object-contain"
          onClick={toggle}
          onPlay={() => (setPlaying(true), setStarted(true), setEnded(false))}
          onPause={() => setPlaying(false)}
          onEnded={() => (setPlaying(false), setEnded(true))}
          onTimeUpdate={(e) => !dragging && setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => (setDuration(e.currentTarget.duration), setFailed(false))}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onProgress={(e) => {
            const b = e.currentTarget.buffered;
            if (b.length && e.currentTarget.duration) setBuffered((b.end(b.length - 1) / e.currentTarget.duration) * 100);
          }}
          onWaiting={() => setWaiting(true)}
          onPlaying={() => setWaiting(false)}
          onCanPlay={() => setWaiting(false)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          onError={() => setFailed(true)}
        >
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} onError={sources.length === 1 ? () => setFailed(true) : undefined} />
          ))}
          {captions.map((c) => (
            <track key={c.src} kind="captions" src={c.src} srcLang={c.srclang} label={c.label} default={c.default} />
          ))}
        </video>
        {!started && !failed ? (
          <button
            type="button"
            aria-label={t.play}
            data-part="big-play"
            onClick={toggle}
            className={cn("absolute start-1/2 top-1/2 inline-flex size-avatar-64 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 shadow-float outline-none focus-visible:focus-ring rtl:translate-x-1/2", colours.play.bg, "text-icon-strong")}
          >
            <Icon name="play" size={24} />
          </button>
        ) : null}
        {waiting && playing ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className={cn("rounded-md p-8 shadow-float", colours.play.bg)}>
              <Spinner label={t.loading} size={24} showLabel={false} />
            </span>
          </div>
        ) : null}
        {failed ? (
          <div role="alert" data-part="error" className="absolute inset-0 flex flex-col items-center justify-center gap-8 p-24 text-center">
            <Icon name="status-error" size={24} className="text-error" />
            <p className="m-0 max-w-measure-narrow text-caption-medium text-primary">{t.error}</p>
          </div>
        ) : null}
      </div>
      <div data-part="controls" className={cn("flex flex-wrap items-center gap-x-8 gap-y-4 px-8 py-4", colours.bar.bg)}>
        <Button type="button" variant="ghost" size="sm" iconOnly aria-label={playing ? t.pause : ended ? t.replay : t.play} onClick={toggle} disabled={failed} data-part="play">
          <Icon name={playing ? "pause" : ended ? "refresh" : "play"} />
        </Button>
        <span data-part="time" className={cn("shrink-0 text-caption-medium tabular-nums", colours.bar.fg)}>
          <span className="sr-only">{t.position(formatTime(time), formatTime(duration))}</span>
          <span aria-hidden="true">
            {formatTime(time)} / {formatTime(duration)}
          </span>
        </span>
        <div
          ref={trackRef}
          data-part="seek"
          className={cn("group/seek relative order-last flex h-control-sm-height min-w-0 basis-full touch-none items-center sm:order-none sm:flex-1 sm:basis-0", failed ? "pointer-events-none" : "cursor-pointer")}
          onPointerDown={(e) => {
            if (e.button !== 0 || !duration) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            seekTo(fromPointer(e.clientX));
          }}
          onPointerMove={(e) => dragging && seekTo(fromPointer(e.clientX))}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
            setDragging(false);
          }}
          onPointerCancel={() => setDragging(false)}
        >
          <div className={cn("relative h-4 w-full overflow-hidden rounded-full transition-[height] duration-fast ease-standard motion-reduce:transition-none group-hover/seek:h-8 group-focus-within/seek:h-8", colours.track.bg)}>
            <div data-part="buffered" className="absolute inset-y-0 start-0 rounded-full bg-muted-hover" style={{ width: `${buffered}%` }} />
            <div data-part="played" className={cn("absolute inset-y-0 start-0 rounded-full", colours.played.bg)} style={{ width: `${pct}%` }} />
          </div>
          <span
            role="slider"
            tabIndex={failed ? -1 : 0}
            aria-label={t.seek}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration) || 0}
            aria-valuenow={Math.round(time)}
            aria-valuetext={t.position(formatTime(time), formatTime(duration))}
            data-part="thumb"
            onKeyDown={(e) => {
              const map: Record<string, number> = { ArrowRight: time + 5, ArrowUp: time + 5, ArrowLeft: time - 5, ArrowDown: time - 5, PageUp: time + duration / 10, PageDown: time - duration / 10, Home: 0, End: duration };
              if (!(e.key in map)) return;
              e.preventDefault();
              seekTo(map[e.key]);
            }}
            className="absolute top-1/2 size-icon-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary bg-surface opacity-0 shadow-subtle outline-none transition-opacity duration-fast ease-standard focus-visible:opacity-100 focus-visible:focus-ring group-hover/seek:opacity-100 motion-reduce:transition-none rtl:translate-x-1/2"
            style={{ insetInlineStart: `${pct}%` }}
          />
        </div>
        <div className="ms-auto flex items-center gap-4 sm:ms-0">
          <Button type="button" variant="ghost" size="sm" iconOnly aria-label={muted ? t.unmute : t.mute} onClick={toggleMute} data-part="mute">
            <Icon name={muted ? "volume-slash" : "volume-high"} />
          </Button>
          {captions.length ? (
            <Button type="button" variant="ghost" size="sm" iconOnly aria-label={t.captions} aria-pressed={cc} onClick={() => setCc((c) => !c)} data-part="captions">
              <Icon name="subtitle" variant={cc ? "bold" : "linear"} />
            </Button>
          ) : null}
          {canFull ? (
            <Button type="button" variant="ghost" size="sm" iconOnly aria-label={full ? t.exitFullscreen : t.fullscreen} onClick={toggleFull} data-part="fullscreen">
              <Icon name="maximize" />
            </Button>
          ) : null}
        </div>
      </div>
    </figure>
  );
});
