"use client";

/*
 * A live "what changed" clip for the Announcement's media slot: a full RSSB screen (1280 x 800,
 * built from RSSB components) shrunk into the browser frame, with a camera that eases from the whole
 * screen into the changed area, a tap point that presses the new control, and a highlight ring.
 * Everything runs off the announcement's own clock (useAnnouncementPlayback), so pause stops it and
 * it stays sharp at any size. Under reduced motion the scene shows one still frame until the person
 * presses play.
 */
import * as React from "react";
import { useAnnouncementPlayback } from "@/registry/ui/announcement";

/** A camera key: at `at` (0 to 1 of the step) the camera is `zoom` times closer, centred on `focus` (a data-demo name) or on the whole screen. */
export type CameraKey = { at: number; zoom: number; focus?: string };
/** The tap point: appears at `start` near `target`, arrives on it at `press`, presses, and fades by `leave`. */
export type PointerPath = { target: string; start: number; press: number; leave: number };
/** The highlight ring around `target`, shown from `from` to `to`. */
export type RingSpan = { target: string; from: number; to: number };

type Rect = { x: number; y: number; w: number; h: number };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);

/* Layout position of an element inside the screen, unaffected by the camera's transform. */
function layoutRect(el: HTMLElement, root: HTMLElement): Rect {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

export function DemoScreen({
  camera,
  pointer,
  ring,
  phases,
  still,
  render,
  at,
}: {
  camera: CameraKey[];
  pointer?: PointerPath;
  ring?: RingSpan;
  /** Progress points where the screen's content changes (a click lands): render gets how many have passed. */
  phases: number[];
  /** The content phase shown in the still frame under reduced motion (before the click: the change ringed). */
  still: number;
  render: (phase: number) => React.ReactNode;
  /** Pins the clip at this progress instead of the announcement's clock (posters, frame strips). */
  at?: number;
}) {
  const { progress, playing, reducedMotion } = useAnnouncementPlayback();
  // The still frame (reduced motion, before play): the whole screen with the change ringed.
  const isStill = at === undefined && reducedMotion && !playing && progress === 0;
  const p = at ?? (isStill ? still : progress);

  const box = React.useRef<HTMLDivElement | null>(null);
  const screen = React.useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = React.useState<{ scale: number; ratio: number } | null>(null);
  const [rects, setRects] = React.useState<Record<string, Rect>>({});

  const phase = phases.filter((t) => p >= t).length;
  const content = React.useMemo(() => render(phase), [render, phase]);

  // Fit the 1280-wide screen to the frame, and measure the named targets in screen coordinates.
  React.useLayoutEffect(() => {
    const b = box.current;
    const s = screen.current;
    if (!b || !s) return;
    const measure = () => {
      const scale = b.clientWidth / s.offsetWidth;
      setFit({ scale, ratio: b.clientHeight / (s.offsetHeight * scale) });
      const next: Record<string, Rect> = {};
      s.querySelectorAll<HTMLElement>("[data-demo]").forEach((el) => {
        next[el.dataset.demo as string] = layoutRect(el, s);
      });
      setRects(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(b);
    ro.observe(s);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [phase]);

  const W = screen.current?.offsetWidth ?? 1;
  const H = screen.current?.offsetHeight ?? 1;
  const centre = (focus?: string) => {
    const r = focus ? rects[focus] : undefined;
    return r ? { x: (r.x + r.w / 2) / W, y: (r.y + r.h / 2) / H } : { x: 0.5, y: 0.5 };
  };

  // Camera: interpolate zoom and centre between the keys around p.
  let zoom = camera[0]?.zoom ?? 1;
  let c = centre(camera[0]?.focus);
  for (let i = 0; i < camera.length - 1; i++) {
    const a = camera[i];
    const b = camera[i + 1];
    if (p >= a.at && p <= b.at) {
      const t = ease(ramp(p, a.at, b.at));
      const ca = centre(a.focus);
      const cb = centre(b.focus);
      zoom = a.zoom + (b.zoom - a.zoom) * t;
      c = { x: ca.x + (cb.x - ca.x) * t, y: ca.y + (cb.y - ca.y) * t };
    } else if (p > b.at) {
      zoom = b.zoom;
      c = centre(b.focus);
    }
  }
  if (isStill) {
    zoom = 1;
    c = { x: 0.5, y: 0.5 };
  }
  const scale = fit?.scale ?? 1;
  const visibleX = 1 / zoom;
  const visibleY = (fit?.ratio ?? 1) / zoom;
  const left = clamp(c.x - visibleX / 2, 0, Math.max(0, 1 - visibleX));
  const top = clamp(c.y - visibleY / 2, 0, Math.max(0, 1 - visibleY));

  // Tap point: glides in from below and to the end side, presses, lets go, fades.
  let tap: React.ReactNode = null;
  if (pointer && rects[pointer.target] && !isStill) {
    const r = rects[pointer.target];
    const tx = (r.x + r.w / 2) / W;
    const ty = (r.y + r.h / 2) / H;
    const glide = ease(ramp(p, pointer.start, pointer.press));
    const x = tx + (1 - glide) * 0.06;
    const y = ty + (1 - glide) * 0.1;
    const opacity = p < pointer.start ? 0 : Math.min(ramp(p, pointer.start, pointer.start + 0.04), 1 - ramp(p, pointer.leave - 0.04, pointer.leave));
    const press = p > pointer.press && p < pointer.press + 0.06 ? 0.8 : 1;
    tap = (
      <span
        aria-hidden="true"
        className="absolute flex size-32 items-center justify-center rounded-full border border-primary bg-surface shadow-control"
        style={{ left: `${x * 100}%`, top: `${y * 100}%`, opacity, transform: `translate(-50%, -50%) scale(${(1.5 / zoom) * press})` }}
      >
        <span className="block size-12 rounded-full bg-primary" />
      </span>
    );
  }

  // Highlight ring around the changed control.
  let halo: React.ReactNode = null;
  if (ring && rects[ring.target]) {
    const r = rects[ring.target];
    const opacity = isStill ? 1 : Math.min(ramp(p, ring.from, ring.from + 0.05), 1 - ramp(p, ring.to - 0.05, ring.to));
    halo = (
      <span
        aria-hidden="true"
        className="absolute rounded-lg focus-ring"
        style={{ left: `${(r.x / W) * 100}%`, top: `${(r.y / H) * 100}%`, width: `${(r.w / W) * 100}%`, height: `${(r.h / H) * 100}%`, opacity }}
      />
    );
  }

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-page">
      <div
        ref={screen}
        className="absolute left-0 top-0 h-[calc(var(--rssb-space-64)*12.5)] w-[calc(var(--rssb-space-64)*20)] origin-top-left bg-page"
        style={{ transform: `scale(${scale * zoom}) translate(${-left * 100}%, ${-top * 100}%)`, opacity: fit ? 1 : 0 }}
      >
        {content}
        {halo}
        {tap}
      </div>
    </div>
  );
}
