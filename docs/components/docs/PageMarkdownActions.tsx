"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/ui/button";
import { copyText } from "./CopyButton";

/** Writes the markdown to the clipboard. The promise form keeps Safari's user-activation window open across the fetch. */
async function copyMarkdown(url: string) {
  const fetchText = () =>
    fetch(url).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    });
  try {
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      const blob = fetchText().then((t) => new Blob([t], { type: "text/plain" }));
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
      return true;
    }
  } catch {
    /* fall through */
  }
  try {
    return await copyText(await fetchText());
  } catch {
    return false;
  }
}

/**
 * "Copy page" and "View as Markdown", in the page header. Both use the page's
 * markdown twin at `{path}.md` (app/[...file]/route.ts), the same text agents read.
 */
export function PageMarkdownActions() {
  const pathname = usePathname();
  const href = `${pathname.replace(/\/$/, "")}.md`;
  const [state, setState] = useState<"idle" | "copying" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function onCopy() {
    setState("copying");
    const ok = await copyMarkdown(href);
    setState(ok ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2000);
  }

  const copied = state === "copied";
  // RSSB outline Buttons, sm: neutral header actions (Untitled's page "Copy" control is a ringed button).
  return (
    <div className="flex w-full shrink-0 items-center gap-8 pt-4 md:ml-auto md:w-auto md:pt-0">
      <Button variant="outline" size="sm" leadingIcon={copied ? "tick-circle" : "copy"} onClick={onCopy} aria-label="Copy page as Markdown">
        {copied ? "Copied" : state === "failed" ? "Copy failed" : "Copy page"}
      </Button>
      <Button asChild variant="outline" size="sm" leadingIcon="eye">
        <a href={href} type="text/markdown">
          View as Markdown
        </a>
      </Button>
      <span className="sr-only" role="status">
        {copied ? "Page copied as Markdown" : state === "failed" ? "Copy failed" : ""}
      </span>
    </div>
  );
}
