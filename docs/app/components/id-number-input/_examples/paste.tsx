"use client";

import * as React from "react";
import { IdNumberInput } from "@/registry/ui/id-number-input";

export function PasteCleanup() {
  const [clean, setClean] = React.useState("");
  return (
    <div className="flex flex-col gap-8">
      <IdNumberInput required hint="Paste 1199-0800 1234 5012 to see it cleaned" onValueChange={(c) => setClean(c)} />
      <p className="m-0 text-caption-regular text-secondary">
        Sent as: <span className="text-primary">{clean || "nothing yet"}</span>
      </p>
    </div>
  );
}
