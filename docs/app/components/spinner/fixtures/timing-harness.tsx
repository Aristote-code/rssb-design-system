"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Spinner, useLoadingDelay } from "@/registry/ui/spinner";

/** Loading toggled by the test: [data-start] starts, [data-stop] stops; the spinner shows per useLoadingDelay. */
export function TimingHarness() {
  const [loading, setLoading] = useState(false);
  const show = useLoadingDelay(loading);
  return (
    <div data-case="timing" data-loading={loading ? "" : undefined} className="flex items-center gap-16">
      <Button variant="outline" size="sm" data-start onClick={() => setLoading(true)}>
        Start
      </Button>
      <Button variant="outline" size="sm" data-stop onClick={() => setLoading(false)}>
        Stop
      </Button>
      {show ? <Spinner label="Loading statements" /> : null}
    </div>
  );
}
