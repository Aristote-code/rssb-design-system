"use client";
import { CouldNotLoadIllustration } from "@/registry/illustrations";

import * as React from "react";
import { Button } from "@/registry/ui/button";
import { Card, CardHeader, CardTitle } from "@/registry/ui/card";
import { EmptyState } from "@/registry/ui/empty-state";

const MEMBERS = ["Aline Mukamana", "Eric Habimana", "Grace Uwase"];

export function MembersRetry() {
  const [phase, setPhase] = React.useState<"failed" | "retrying" | "loaded">("failed");
  const [announced, setAnnounced] = React.useState("");
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  function tryAgain() {
    setPhase("retrying");
    setAnnounced("Loading members");
    // A real product calls the server again here; this example succeeds after a second.
    setTimeout(() => {
      setPhase("loaded");
      setAnnounced(`${MEMBERS.length} members loaded`);
      // Try again leaves with the empty state: focus goes to the region's heading, not the page.
      requestAnimationFrame(() => headingRef.current?.focus());
    }, 1000);
  }

  return (
    <Card as="section" aria-labelledby="members-retry-title">
      <CardHeader>
        {/* Focusable from script only, so focus can land here when the list replaces the empty state. */}
        <CardTitle ref={headingRef} as="h2" id="members-retry-title" tabIndex={-1} className="rounded-sm focus-visible:focus-ring">
          Members
        </CardTitle>
      </CardHeader>
      <p role="status" className="sr-only">
        {announced}
      </p>
      {phase === "loaded" ? (
        <ul className="grid">
          {MEMBERS.map((name) => (
            <li key={name} className="border-b border-default py-12 text-content-regular text-primary">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState media={<CouldNotLoadIllustration />}
          size="sm"
          variant="error"
          titleAs="h3"
          title="Members could not load"
          description="Check your connection and try again. If it keeps happening, contact RSSB support."
          actions={
            <>
              <Button asChild variant="tertiary">
                <a href="#support">Contact RSSB support</a>
              </Button>
              <Button leadingIcon="refresh" loading={phase === "retrying"} onClick={tryAgain}>
                Try again
              </Button>
            </>
          }
        />
      )}
    </Card>
  );
}
