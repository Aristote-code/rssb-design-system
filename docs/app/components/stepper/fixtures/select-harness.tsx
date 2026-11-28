"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Stepper } from "@/registry/ui/stepper";

/** onStepSelect: complete steps are buttons; pressing one goes back to it. */
export function SelectHarness() {
  const [current, setCurrent] = useState(4);
  const [orientation, setOrientation] = useState<"vertical" | "horizontal">("vertical");
  return (
    <div data-case="harness" data-current={current} className="grid gap-8">
      <Stepper
        layout="full"
        orientation={orientation}
        steps={[{ label: "Personal details" }, { label: "Employment" }, { label: "Bank account" }, { label: "Documents" }, { label: "Review and submit" }]}
        current={current}
        onStepSelect={setCurrent}
        text={{ label: "harness" }}
      />
      <div className="flex gap-8">
        <Button variant="outline" size="sm" data-reset onClick={() => setCurrent(4)}>
          Reset
        </Button>
        <Button variant="outline" size="sm" data-orientation-toggle onClick={() => setOrientation((o) => (o === "vertical" ? "horizontal" : "vertical"))}>
          Toggle orientation
        </Button>
      </div>
    </div>
  );
}
