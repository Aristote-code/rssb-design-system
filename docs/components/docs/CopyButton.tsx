"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** Copy state with a 2 s "Copied" window. */
export function useCopy() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy(text: string) {
    const ok = await copyText(text);
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  }
  return { state, copy };
}

type Props = {
  text: string;
  /** "label": ghost sm Button with "Copy" (preview toolbar). "icon": ghost sm icon-only Button (code block caption). */
  variant?: "label" | "icon";
  label?: string;
};

/** Copy to clipboard, drawn with the RSSB Button (ghost, sm) and RSSB icons (copy, tick-circle when done). */
export function CopyButton({ text, variant = "label", label = "Copy code" }: Props) {
  const { state, copy } = useCopy();
  const copied = state === "copied";
  const status = copied ? "Copied to clipboard" : state === "failed" ? "Copy failed" : "";

  if (variant === "icon") {
    return (
      <span className="inline-flex items-center gap-6">
        {state !== "idle" && (
          <span aria-hidden="true" className="text-caption-medium text-secondary">
            {copied ? "Copied" : "Copy failed"}
          </span>
        )}
        <Button variant="ghost" size="sm" iconOnly onClick={() => copy(text)} aria-label={label}>
          <Icon name={copied ? "tick-circle" : "copy"} />
        </Button>
        <span className="sr-only" role="status">
          {status}
        </span>
      </span>
    );
  }

  return (
    <>
      <Button variant="ghost" size="sm" leadingIcon={copied ? "tick-circle" : "copy"} onClick={() => copy(text)} aria-label={copied ? undefined : label}>
        {copied ? "Copied" : state === "failed" ? "Copy failed" : "Copy"}
      </Button>
      <span className="sr-only" role="status">
        {status}
      </span>
    </>
  );
}
