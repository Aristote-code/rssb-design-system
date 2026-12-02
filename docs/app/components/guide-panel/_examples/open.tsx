"use client";

import { Button } from "@/registry/ui/button";
import { useGuide } from "@/registry/ui/guide";

/** Opens this site's own helper panel: the launcher in the corner of this page is the live Guide panel. */
export function OpenHelper() {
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
      <Button variant="outline" onClick={() => guide.ask("I need to install checkboxes")}>
        Ask for checkboxes
      </Button>
    </div>
  );
}
