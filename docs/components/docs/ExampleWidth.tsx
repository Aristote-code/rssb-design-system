"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The width of an example inside its preview frame. Every example is a block centred in the frame,
 * as on AlignUI and Untitled; the text inside it stays left-aligned. Widths are the references'
 * own, measured from the local extracts (docs/_review/t15/measurements.md):
 *
 * - `fit`   the content's own width: one control, a row of controls, a checkbox or radio group,
 *           a menu trigger, a code input. Both references shrink these to fit and centre them.
 * - `field` 320: one text field, select or search field with its label, hint and error
 *           (Untitled max-w-xs 320, AlignUI 300).
 * - `form`  400: a textarea, a short form, an error summary over its form, a phone's column
 *           (AlignUI 384-400 for textarea, alert, file upload; Untitled 360-448 for login form,
 *           textarea).
 * - `wide`  768: a form with fields side by side, cards in a row (Untitled max-w-3xl 768).
 * - `full`  the whole frame: tables, toolbars and matrices (Untitled tables and pagination,
 *           AlignUI data table).
 *
 * Below each cap the block fills the frame (minus its padding), so nothing overflows at 390.
 * Two things meant to be compared side by side go in one block; the pair is centred.
 *
 * A `fit` block that holds one item keeps the width it is first drawn at (measured once the fonts are in, and again
 * when the frame changes width), so a status line or a follow-up question that appears after a
 * click wraps inside the block instead of widening it and shifting the example sideways.
 *
 * `forceField` draws a field's hover or focus statically (states.css).
 */
export type ExampleWidthName = "fit" | "field" | "form" | "wide" | "full";

export function ExampleWidth({
  id,
  width = "fit",
  forceField,
  children,
}: {
  /** The example's id, on the block as data-example (tests find examples by it). */
  id: string;
  width?: ExampleWidthName;
  forceField?: "hover" | "focus";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const frame = el?.parentElement;
    // Only a single block is locked (a group whose status line grows after a click). A row of
    // items (Buttons, sizes side by side) keeps its natural width so its gaps never force a wrap.
    if (width !== "fit" || !el || !frame || el.children.length !== 1) return;
    let frameWidth = -1;
    const lock = () => {
      const w = frame.clientWidth;
      // Skip while the Code tab hides the preview, and when the frame width has not changed.
      if (w === 0 || w === frameWidth) return;
      frameWidth = w;
      el.style.width = "";
      el.style.width = `${Math.ceil(el.getBoundingClientRect().width)}px`;
    };
    lock();
    let live = true;
    document.fonts?.ready.then(() => {
      if (!live) return;
      frameWidth = -1;
      lock();
    });
    const observer = new ResizeObserver(lock);
    observer.observe(frame);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [width]);

  return (
    <div ref={ref} className="docs-example" data-example={id} data-example-width={width} data-force-field={forceField}>
      {children}
    </div>
  );
}
