"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { ProgressBar, type ProgressBarStatus } from "@/registry/ui/progress-bar";

/** The test presses [data-to=success] or [data-to=error] and reads the status region. */
export function StatusHarness() {
  const [status, setStatus] = useState<ProgressBarStatus>("active");
  const hint = status === "active" ? "About 15 seconds left" : status === "success" ? "Uploaded" : "The connection was lost. Upload the file again";
  return (
    <div data-case="harness" className="grid max-w-measure-narrow gap-16">
      <ProgressBar label="payslip.pdf" value={status === "success" ? 100 : 40} status={status} hint={hint} />
      <div className="flex gap-8">
        <Button variant="outline" size="sm" data-to="success" onClick={() => setStatus("success")}>
          Succeed
        </Button>
        <Button variant="outline" size="sm" data-to="error" onClick={() => setStatus("error")}>
          Fail
        </Button>
      </div>
    </div>
  );
}
