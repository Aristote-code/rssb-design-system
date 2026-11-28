"use client";

/**
 * RSSB Carousel: one slide at a time from a short set: the photos of evidence on a claim, the
 * three screens of an app's onboarding, the documents a member sent. People move with the
 * Previous and Next buttons, the dots, a swipe or the arrow keys. It never moves by itself unless
 * `autoplay` is set, and then it has a Pause button (WCAG 2.2.2), pauses while pointed at or
 * focused, and starts paused under reduced motion.
 *
 *   region    <section aria-roledescription="carousel"> named by `label`
 *   slides    a horizontal scroll-snap track (native swipe and momentum on touch), each slide a
 *             role="group" aria-roledescription="slide" named "2 of 5" (and its own label);
 *             slides out of view are inert, so Tab skips what cannot be seen. radius-lg, clipped
 *   controls  controls="overlay" (default, for photos): Previous and Next (Button outline sm, icon
 *             only, chevrons) over the slide's sides, the dots in a bg-surface pill with
 *             shadow-subtle at the bottom. controls="below" (onboarding, text slides): Previous,
 *             the dots and Next in a row under the slides
 *   dots      one Button per slide, a 24 target with an 8 dot (in the icon-default colour, the 3:1 an icon has; the current one a 16
 *             wide bg-primary pill, aria-current), named "Go to slide 3"
 *
 * Anatomy from Untitled UI's carousels (arrows over the image, dots in a white pill at the bottom,
 * radius 12), measured in docs/_review/d11/measurements.md.
 *
 * Needs: button.tsx, icon.tsx and icon-data.ts, the RSSB tokens (tokens.css) and Tailwind preset
 * (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { Icon } from "./icon";

/** overlay (default): buttons and dots over the slides, for photos. below: in a row under them, for text and illustrations. */
export type CarouselControls = "overlay" | "below";
/** The slides' shape: video 16:9, photo 4:3, square; auto (default) is as tall as the tallest slide. */
export type CarouselAspect = "auto" | "video" | "photo" | "square";

/** Every word the Carousel says. English by default; pass the translations. */
export type CarouselText = {
  previous: string;
  next: string;
  goTo: (n: number) => string;
  /** A slide's name: "2 of 5". */
  slide: (n: number, total: number) => string;
  pause: string;
  play: string;
  /** The dots' group name. */
  slides: string;
};

export const defaultCarouselText: CarouselText = {
  previous: "Previous slide",
  next: "Next slide",
  goTo: (n) => `Go to slide ${n}`,
  slide: (n, total) => `${n} of ${total}`,
  pause: "Pause slides",
  play: "Play slides",
  slides: "Slides",
};

/**
 * Colour classes per part and state, read by npm run check:contrast and npm run specs.
 *   frame    the slides' box (bg-subtle behind a photo that does not fill it)
 *   pill     the dots' pill over a photo
 *   dotCurrent  the current dot (the others are drawn in icon-default, hover icon-strong, as icons)
 */
const colours = {
  frame: {
    bg: "bg-subtle",
    fg: "text-primary",
  },
  pill: {
    bg: "bg-surface",
    fg: "text-primary",
  },
  dotCurrent: {
    bg: "bg-primary",
    fg: "text-on-primary",
  },
};

const aspects: Record<CarouselAspect, string> = { auto: "", video: "aspect-video", photo: "aspect-[4/3]", square: "aspect-square" };

export type CarouselProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> & {
  /** What the slides are, for screen readers: "Photos of the accident scene", "Welcome to RSSB". */
  label: string;
  /** CarouselSlide elements, two to about seven. */
  children: React.ReactNode;
  /** overlay (default) or below. */
  controls?: CarouselControls;
  /** The slides' shape. */
  aspect?: CarouselAspect;
  /** The slide shown first (uncontrolled), from 0. */
  defaultIndex?: number;
  /** The slide shown (controlled), from 0. */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** Moves to the next slide every this many milliseconds (at least 5000), with a Pause button. Off by default: avoid it. */
  autoplay?: number;
  /** The words, from the translation files. */
  text?: Partial<CarouselText>;
};

/** The carousel: the slides, then the controls over or under them. */
export const Carousel = React.forwardRef<HTMLElement, CarouselProps>(function Carousel(
  { label, children, controls = "overlay", aspect = "auto", defaultIndex = 0, index: indexProp, onIndexChange, autoplay, text: textProp, className, ...props },
  ref,
) {
  const t = { ...defaultCarouselText, ...textProp };
  const slides = React.Children.toArray(children).filter(React.isValidElement);
  const total = slides.length;
  const [own, setOwn] = React.useState(defaultIndex);
  const index = Math.min(total - 1, Math.max(0, indexProp ?? own));
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const programmatic = React.useRef(false);
  const [playing, setPlaying] = React.useState(Boolean(autoplay));
  const [held, setHeld] = React.useState(false);
  const auto = React.useId().replace(/:/g, "");
  const trackId = `carousel-${auto}`;

  const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  React.useEffect(() => {
    if (autoplay && reduced()) setPlaying(false);
  }, [autoplay]);

  const setIndex = React.useCallback(
    (i: number) => {
      if (indexProp === undefined) setOwn(i);
      onIndexChange?.(i);
    },
    [indexProp, onIndexChange],
  );

  /* Scroll the track to a slide (the track is the truth while someone swipes). */
  const scrollTo = React.useCallback((i: number, smooth = true) => {
    const tr = trackRef.current;
    if (!tr) return;
    programmatic.current = true;
    const rtl = getComputedStyle(tr).direction === "rtl";
    tr.scrollTo({ left: (rtl ? -1 : 1) * i * tr.clientWidth, behavior: smooth && !reduced() ? "smooth" : "auto" });
    window.setTimeout(() => (programmatic.current = false), 500);
  }, []);

  const go = (i: number) => {
    const next = (i + total) % total;
    setIndex(next);
    scrollTo(next);
  };

  // Follow a controlled index, and keep the slide in place on resize.
  React.useEffect(() => {
    scrollTo(index, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indexProp]);
  React.useEffect(() => {
    const tr = trackRef.current;
    if (!tr || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => scrollTo(index, false));
    ro.observe(tr);
    return () => ro.disconnect();
  }, [index, scrollTo]);

  const onScroll = () => {
    const tr = trackRef.current;
    if (!tr || !tr.clientWidth) return;
    const i = Math.round(Math.abs(tr.scrollLeft) / tr.clientWidth);
    if (i !== index && !programmatic.current) setIndex(Math.min(total - 1, Math.max(0, i)));
  };

  // Autoplay: on a timer, paused while pointed at, focused or stopped.
  React.useEffect(() => {
    if (!autoplay || !playing || held || total < 2) return;
    const id = window.setInterval(() => {
      const next = (index + 1) % total;
      setIndex(next);
      scrollTo(next);
    }, Math.max(5000, autoplay));
    return () => window.clearInterval(id);
  }, [autoplay, playing, held, index, total, setIndex, scrollTo]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if ((event.target as HTMLElement).closest("input, textarea, [contenteditable]")) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0);
    } else if (event.key === "End") {
      event.preventDefault();
      go(total - 1);
    }
  };

  const dots = (
    <div role="group" aria-label={t.slides} data-part="dots" className={cn("flex items-center", controls === "overlay" && cn("rounded-full px-4 shadow-subtle", colours.pill.bg))}>
      {slides.map((_, i) => (
        <button
          key={i}
          type="button"
          aria-label={t.goTo(i + 1)}
          aria-current={i === index ? "true" : undefined}
          aria-controls={trackId}
          data-part="dot"
          onClick={() => go(i)}
          className="group/dot inline-flex size-avatar-24 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:focus-ring"
        >
          <span aria-hidden="true" className={cn("block h-8 rounded-full transition-[width,background-color] duration-fast ease-standard motion-reduce:transition-none", i === index ? cn("w-16", colours.dotCurrent.bg) : "w-8 bg-current text-icon-default group-hover/dot:text-icon-strong")} />
        </button>
      ))}
    </div>
  );
  const prev = (
    <Button type="button" variant="outline" size="sm" iconOnly aria-label={t.previous} aria-controls={trackId} onClick={() => go(index - 1)} data-part="previous">
      <Icon name="chevron-left" className="rtl:-scale-x-100" />
    </Button>
  );
  const next = (
    <Button type="button" variant="outline" size="sm" iconOnly aria-label={t.next} aria-controls={trackId} onClick={() => go(index + 1)} data-part="next">
      <Icon name="chevron-right" className="rtl:-scale-x-100" />
    </Button>
  );
  const pause = autoplay ? (
    <Button type="button" variant="outline" size="sm" iconOnly aria-label={playing ? t.pause : t.play} onClick={() => setPlaying((p) => !p)} data-part="pause">
      <Icon name={playing ? "pause" : "play"} />
    </Button>
  ) : null;

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label={label}
      {...props}
      data-rssb="carousel"
      data-controls={controls}
      className={cn("flex min-w-0 flex-col gap-12 font-sans", className)}
      onKeyDown={onKeyDown}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
    >
      {controls === "overlay" && pause ? <div className="flex justify-end">{pause}</div> : null}
      <div className={cn("relative rounded-lg has-[[data-part=track]:focus-visible]:focus-ring", colours.frame.bg)}>
        <div
          ref={trackRef}
          id={trackId}
          data-part="track"
          // A scroll area takes focus so the arrow keys reach it; the frame draws the ring.
          tabIndex={0}
          aria-live={autoplay && playing && !held ? "off" : "polite"}
          className={cn("flex snap-x snap-mandatory overflow-x-auto rounded-lg outline-none overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", aspects[aspect])}
          onScroll={onScroll}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={[t.slide(i + 1, total), (slide.props as { label?: string }).label].filter(Boolean).join(": ")}
              inert={i !== index ? true : undefined}
              data-part="slide"
              data-current={i === index ? "" : undefined}
              className="w-full shrink-0 snap-center snap-always"
            >
              {slide}
            </div>
          ))}
        </div>
        {controls === "overlay" ? (
          <>
            <div className="pointer-events-none absolute inset-x-12 top-1/2 flex -translate-y-1/2 justify-between [&>*]:pointer-events-auto">
              {prev}
              {next}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center [&>*]:pointer-events-auto">{dots}</div>
          </>
        ) : null}
      </div>
      {controls === "below" ? (
        <div className="flex items-center justify-between gap-12">
          {prev}
          <div className="flex items-center gap-8">
            {dots}
            {pause}
          </div>
          {next}
        </div>
      ) : null}
    </section>
  );
});

export type CarouselSlideProps = React.HTMLAttributes<HTMLDivElement> & {
  /** What the slide shows, added to its name ("2 of 3: Floor where the member fell"). */
  label?: string;
  children: React.ReactNode;
};

/** One slide: anything (a photo with object-cover, an illustration with a title and a sentence). It fills the carousel's width and shape. */
export const CarouselSlide = React.forwardRef<HTMLDivElement, CarouselSlideProps>(function CarouselSlide({ label: _label, className, children, ...props }, ref) {
  return (
    <div ref={ref} {...props} data-rssb="carousel-slide" className={cn("size-full", className)}>
      {children}
    </div>
  );
});
