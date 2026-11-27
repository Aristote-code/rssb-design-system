"use client";

import { useState } from "react";
import { Button } from "@/registry/ui/button";
import { Skeleton, SkeletonGroup, useLoadingDelay } from "@/registry/ui/skeleton";

/** Loading toggled by the test: [data-start] starts, [data-stop] stops; the skeleton shows per useLoadingDelay. */
export function TimingHarness() {
  const [loading, setLoading] = useState(false);
  const show = useLoadingDelay(loading);
  return (
    <div data-case="timing" className="grid max-w-measure-narrow gap-16">
      <div className="flex gap-8">
        <Button variant="outline" size="sm" data-start onClick={() => setLoading(true)}>
          Start
        </Button>
        <Button variant="outline" size="sm" data-stop onClick={() => setLoading(false)}>
          Stop
        </Button>
      </div>
      {show ? (
        <SkeletonGroup label="Loading members">
          <Skeleton lines={2} />
        </SkeletonGroup>
      ) : null}
    </div>
  );
}
