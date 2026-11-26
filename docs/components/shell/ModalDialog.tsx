"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/cn";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Props = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  /** Blurred, tinted overlay behind the panel (search). Off for the full-screen drawer. */
  overlay?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  /**
   * The panel. Give it `anim-panel` (fade + zoom) or `anim-drawer` (slide)
   * and it animates in and out with the dialog.
   */
  children: ReactNode;
};

/**
 * Native modal <dialog> as a full-viewport layer, with: explicit Tab focus trap,
 * Esc to close, click outside the panel to close, focus restored to the trigger,
 * page scroll lock, and enter and exit animations.
 */
export function ModalDialog({ open, onClose, labelledBy, overlay = true, initialFocus, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"open" | "closed">("closed");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) dialog.showModal();
      setState("open");
      document.documentElement.style.overflow = "hidden";
      const target = initialFocus?.current ?? dialog.querySelector<HTMLElement>(FOCUSABLE);
      target?.focus();
      return;
    }
    if (!dialog.open) return;
    setState("closed");
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      dialog.close();
      document.documentElement.style.overflow = "";
      returnTo.current?.focus?.();
    };
    dialog.addEventListener("animationend", finish, { once: true });
    const t = window.setTimeout(finish, 500);
    return () => window.clearTimeout(t);
  }, [open, initialFocus]);

  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    [],
  );

  function onKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key !== "Tab" || !ref.current) return;
    const items = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.getClientRects().length > 0,
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !ref.current.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !ref.current.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      data-state={state}
      onKeyDown={onKeyDown}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "fixed inset-0 z-dialog m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent p-0",
        overlay && "anim-overlay bg-overlay backdrop-blur-[var(--space-10)]",
      )}
    >
      {children}
    </dialog>
  );
}
