"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/ui/button";

/**
 * Loading example: pressing Save changes runs a two-second "save". While it
 * runs the spinner takes the leading icon's place (so the width holds), the
 * button keeps focus and ignores further presses.
 * The result is announced in a status message. data-saves counts the onClick
 * calls (scripts/test-button.mjs reads it to prove loading ignores clicks).
 */
export function LoadingDemo() {
  const [loading, setLoading] = useState(false);
  const [saves, setSaves] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex flex-col items-center gap-12" data-saves={saves}>
      <Button
        loading={loading}
        leadingIcon="tick-circle"
        onClick={() => {
          setSaves((n) => n + 1);
          setLoading(true);
          timer.current = setTimeout(() => setLoading(false), 2000);
        }}
      >
        Save changes
      </Button>
      <p role="status" className="min-h-20 text-sm text-text-muted">
        {loading ? "Saving…" : saves > 0 ? "Changes saved." : ""}
      </p>
    </div>
  );
}
