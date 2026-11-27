"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/ui/button";
import { Spinner, useLoadingDelay } from "@/registry/ui/spinner";

export function ContributionsTiming() {
  const [loading, setLoading] = useState(false);
  const [loadedIn, setLoadedIn] = useState<number | null>(null);
  const showSpinner = useLoadingDelay(loading);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const load = (ms: number) => {
    clearTimeout(timer.current);
    setLoadedIn(null);
    setLoading(true);
    timer.current = setTimeout(() => {
      setLoading(false);
      setLoadedIn(ms);
    }, ms);
  };

  return (
    <div className="grid justify-items-center gap-16">
      <div className="flex flex-wrap justify-center gap-8">
        <Button variant="outline" onClick={() => load(400)}>
          Load in 0.4 seconds
        </Button>
        <Button variant="outline" onClick={() => load(3000)}>
          Load in 3 seconds
        </Button>
      </div>
      <div className="flex min-h-control-md-height items-center">
        {showSpinner ? (
          <Spinner label="Loading contributions" />
        ) : loading ? null : loadedIn !== null ? (
          <p className="text-content-regular text-primary">12 contributions, last paid 30 November</p>
        ) : null}
      </div>
    </div>
  );
}
