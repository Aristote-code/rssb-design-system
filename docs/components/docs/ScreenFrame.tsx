"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Docs only. A pattern's screen as the real page it is: its /screens route in a same-origin frame at
 * a real window width (1440 for desktop, 390 for a phone), the whole page shown, no crop and no inner
 * scrollbar. Desktop is scaled to the preview's width (transform, so the page keeps its 1440 layout);
 * a phone is drawn at 390, unscaled and centred. The frame is as tall as the page: at least a window
 * (900, or 844 on a phone), growing to the page's own height. That height is read from the bottom of
 * the main region's last child plus the main region's bottom padding, never from the document, whose
 * height follows the frame's (100dvh inside) and would feed back. The frame follows the docs theme
 * live (data-theme on <html>) and loads lazily; it stays a working page.
 */
const WINDOW = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } } as const;

export function ScreenFrame({ src, title, device }: { src: string; title: string; device: "desktop" | "phone" }) {
  const win = WINDOW[device];
  const outer = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(device === "desktop" ? 0.7 : 1);
  const [height, setHeight] = useState<number>(win.height);

  /* Desktop: scale to the preview's width (never above 1). */
  useEffect(() => {
    const el = outer.current;
    if (!el || device !== "desktop") return;
    const fit = () => el.clientWidth && setScale(Math.min(1, el.clientWidth / win.width));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [device, win.width]);

  /* The theme: copy the docs page's data-theme into the frame, now and on every change. */
  const syncTheme = useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc?.documentElement) return;
    const t = document.documentElement.getAttribute("data-theme");
    if (t) doc.documentElement.setAttribute("data-theme", t);
    else doc.documentElement.removeAttribute("data-theme");
  }, []);
  useEffect(() => {
    const mo = new MutationObserver(syncTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, [syncTheme]);

  /* The page's height, once loaded and whenever its content changes size. */
  const cleanup = useRef<(() => void) | null>(null);
  const onLoad = useCallback(() => {
    cleanup.current?.();
    syncTheme();
    const win2 = frame.current?.contentWindow;
    const doc = frame.current?.contentDocument;
    if (!win2 || !doc) return;
    const measure = () => {
      const main = doc.querySelector<HTMLElement>("[data-rssb=app-shell] [data-part=main]");
      if (!main) return;
      const last = main.lastElementChild as HTMLElement | null;
      /* The main's bottom padding, plus the App shell panel's bottom margin (the canvas under the
         panel, space-12 from 1024), so the frame holds the whole page with no inner scroll. */
      const panel = main.closest<HTMLElement>("[data-part=panel]");
      const pad = (parseFloat(win2.getComputedStyle(main).paddingBottom) || 0) + (panel ? parseFloat(win2.getComputedStyle(panel).marginBottom) || 0 : 0);
      const bottom = (last ? last.getBoundingClientRect().bottom : main.getBoundingClientRect().top) + pad + win2.scrollY;
      setHeight(Math.max(win.height, Math.ceil(bottom)));
    };
    measure();
    const RO = (win2 as Window & { ResizeObserver: typeof ResizeObserver }).ResizeObserver;
    const ro = new RO(measure);
    const main = doc.querySelector("[data-rssb=app-shell] [data-part=main]");
    if (main) for (const child of Array.from(main.children)) ro.observe(child);
    if (main) ro.observe(main);
    cleanup.current = () => ro.disconnect();
  }, [syncTheme, win.height]);
  useEffect(() => {
    /* The frame may finish loading before hydration attaches onLoad. */
    const doc = frame.current?.contentDocument;
    if (doc?.readyState === "complete" && doc.querySelector("[data-screen]")) onLoad();
    return () => cleanup.current?.();
  }, [onLoad]);

  if (device === "phone") {
    return (
      <div ref={outer} data-screen-frame="phone" className="flex justify-center bg-bg-subtle">
        <iframe
          ref={frame}
          src={src}
          title={title}
          loading="lazy"
          onLoad={onLoad}
          scrolling="no"
          className="block border-0 border-x border-solid border-border bg-surface"
          style={{ width: win.width, height }}
        />
      </div>
    );
  }
  return (
    <div ref={outer} data-screen-frame="desktop" data-scale={scale.toFixed(3)} className="relative w-full overflow-hidden" style={{ height: Math.ceil(height * scale) }}>
      <iframe
        ref={frame}
        src={src}
        title={title}
        loading="lazy"
        onLoad={onLoad}
        scrolling="no"
        className="absolute left-0 top-0 block border-0"
        style={{ width: win.width, height, transform: `scale(${scale})`, transformOrigin: "0 0" }}
      />
    </div>
  );
}
