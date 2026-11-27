"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/ui/button";
import { Skeleton, SkeletonGroup, useLoadingDelay } from "@/registry/ui/skeleton";

const claims = [
  { id: "CL-20418", what: "Medical: Kibagabaga Hospital", amount: "RWF 48,500" },
  { id: "CL-20377", what: "Maternity leave", amount: "RWF 312,000" },
];

export function ClaimsTiming() {
  const [loading, setLoading] = useState(false);
  const showSkeleton = useLoadingDelay(loading);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reload = (ms: number) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => setLoading(false), ms);
  };

  return (
    <section aria-labelledby="claims-timing-title" className="grid gap-16 rounded-lg border border-default bg-surface p-24">
      <div className="flex flex-wrap items-center justify-between gap-8">
        <h4 id="claims-timing-title" className="text-content-bold text-primary">
          Your claims
        </h4>
        <div className="flex flex-wrap gap-8">
          <Button variant="outline" size="sm" onClick={() => reload(400)}>
            Reload in 0.4 seconds
          </Button>
          <Button variant="outline" size="sm" onClick={() => reload(3000)}>
            Reload in 3 seconds
          </Button>
        </div>
      </div>
      <ul className="grid gap-16">
        {showSkeleton ? (
          <li>
            <SkeletonGroup label="Loading claims" className="grid gap-16">
              {claims.map((c) => (
                <div key={c.id} className="grid">
                  <Skeleton textStyle="content-regular" className="w-1/2" />
                  <Skeleton textStyle="caption-regular" className="w-1/3" />
                </div>
              ))}
            </SkeletonGroup>
          </li>
        ) : loading ? null : (
          claims.map((c) => (
            <li key={c.id} className="grid">
              <span className="text-content-regular text-primary">{c.what}</span>
              <span className="text-caption-regular text-secondary">
                {c.id} · {c.amount}
              </span>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
