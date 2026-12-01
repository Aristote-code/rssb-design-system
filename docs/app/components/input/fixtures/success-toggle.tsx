"use client";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";

/* Fixture: a success that appears after a press (the polite announcement), and one that an error overrides. */
export function SuccessToggle() {
  const [on, setOn] = React.useState(false);
  return (
    <div className="grid gap-16">
      <Input id="fx-success-late" label="RSSB number" hint="8 numbers and a letter" required defaultValue="10467015E" success={on ? "Found in the RSSB member register" : undefined} />
      <div className="flex gap-8">
        <Button id="fx-success-toggle" variant="outline" onClick={() => setOn((v) => !v)}>
          Check RSSB number
        </Button>
      </div>
    </div>
  );
}
