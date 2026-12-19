"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { ProgressBar, type ProgressBarTone } from "@/registry/ui/progress-bar";

/** The test presses [data-to=success] or [data-to=error] and reads the status region. */
export function StatusHarness() {
  const [tone, setTone] = useState<ProgressBarTone>("primary");
  const hint = tone === "primary" ? "About 15 seconds left" : tone === "success" ? "Uploaded" : "The connection was lost. Upload the file again";
  return (
    <div data-case="harness" className="grid max-w-measure-narrow gap-16">
      <ProgressBar label="payslip.pdf" value={tone === "success" ? 100 : 40} tone={tone} hint={hint} />
      <div className="flex gap-8">
        <Button variant="outline" size="sm" data-to="success" onClick={() => setTone("success")}>
          Succeed
        </Button>
        <Button variant="outline" size="sm" data-to="error" onClick={() => setTone("error")}>
          Fail
        </Button>
      </div>
    </div>
  );
}
