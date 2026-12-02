"use client";

import { Button } from "@/registry/ui/button";
import { useGuide } from "@/registry/ui/guide";

/** Starts plans on this site's helper: the orb in the corner of this page is the live Guide. */
export function ShowMe() {
  const guide = useGuide();
  if (!guide) return null;
  if (guide.hidden) {
    return (
      <Button variant="outline" onClick={() => guide.setHidden(false)}>
        Show the helper
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap justify-center gap-8">
      <Button variant="outline" onClick={() => guide.open()}>
        Open the helper
      </Button>
      <Button variant="outline" onClick={() => guide.start("go|/components/guide|api-reference")}>
        Show me the props
      </Button>
      <Button variant="outline" onClick={() => guide.ask("I need to install checkboxes")}>
        Ask for checkboxes
      </Button>
    </div>
  );
}
