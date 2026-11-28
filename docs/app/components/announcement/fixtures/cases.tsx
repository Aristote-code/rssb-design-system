"use client";

import * as React from "react";
import { Announcement, type AnnouncementStep, useAnnouncementPlayback } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, DependantsDemo, StatementPdfDemo } from "../_examples/demos";

/* A plain node that prints the clock, so tests can read it. */
function Clock({ name }: { name: string }) {
  const { progress, playing, reducedMotion, step } = useAnnouncementPlayback();
  return (
    <div data-clock={name} data-progress={progress.toFixed(3)} data-playing={String(playing)} data-reduced={String(reducedMotion)} data-step={step} className="flex size-full items-center justify-center bg-surface text-content-bold text-primary">
      {name}
    </div>
  );
}

const STEPS: AnnouncementStep[] = [
  { id: "one", title: "Filter claims by status", description: "Find approved, pending or rejected claims in one tap.", media: <Clock name="one" />, duration: 1200 },
  { id: "two", title: "Download statements as PDF", description: "Keep a copy of any month for your records.", media: <Clock name="two" />, duration: 1200, action: { label: "Open statements", href: "#statements" } },
  { id: "three", title: "Add dependants online", description: "Add your spouse or children from Dependants.", media: <Clock name="three" />, duration: 1200 },
];

export function AnnouncementCases() {
  const [seen, setSeen] = React.useState<string[]>([]);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [scene, setScene] = React.useState(0);
  React.useEffect(() => {
    (window as unknown as { __setScene: (p: number) => void }).__setScene = setScene;
  }, []);
  return (
    <div className="flex flex-col items-start gap-16">
      <div data-case="three">
        <Announcement release="r-three" onSeen={(r) => setSeen((s) => [...s, r])} steps={STEPS} trigger={<Button data-testid="three">Three steps</Button>} />
      </div>
      <div data-case="slow">
        <Announcement release="r-slow" steps={STEPS.map((s) => ({ ...s, duration: 60000 }))} trigger={<Button data-testid="slow">Slow steps</Button>} />
      </div>
      <div data-case="reduced">
        <Announcement release="r-reduced" reducedMotion steps={STEPS.map((s) => ({ ...s, duration: 600 }))} trigger={<Button data-testid="reduced">Reduced motion</Button>} />
      </div>
      <div data-case="image">
        <Announcement
          release="r-image"
          steps={[{ id: "img", title: "Filter claims by status", description: "Find approved, pending or rejected claims in one tap.", media: { type: "image", src: "/announcement/claims-filter.png", alt: "Claims page with a status filter" } }]}
          trigger={<Button data-testid="image">Image</Button>}
        />
      </div>
      <div data-case="video">
        <Announcement
          release="r-video"
          steps={[{ id: "vid", title: "Filter claims by status", description: "Find approved, pending or rejected claims in one tap.", media: { type: "video", src: "/announcement/claims-filter.mp4", sources: [{ src: "/announcement/claims-filter.webm", type: "video/webm" }], poster: "/announcement/claims-filter.png" } }]}
          trigger={<Button data-testid="video">Video</Button>}
        />
      </div>
      <div data-case="demos">
        <Announcement
          release="r-demos"
          steps={[
            { id: "a", title: "Filter claims by status", description: "Find approved, pending or rejected claims in one tap.", media: <ClaimFiltersDemo /> },
            { id: "b", title: "Download statements as PDF", description: "Keep a copy of any month for your records.", media: <StatementPdfDemo /> },
          ]}
          trigger={<Button data-testid="demos">Live demos</Button>}
        />
      </div>
      <div data-case="controlled">
        <Button data-testid="controlled" onClick={() => setMenuOpen(true)}>
          Controlled
        </Button>
        <Announcement open={menuOpen} onOpenChange={setMenuOpen} release="r-controlled" steps={STEPS.slice(0, 2)} />
      </div>
      <p data-testid="seen" className="text-caption-regular text-secondary">
        {seen.join(",")}
      </p>
      {/* Scene stage for posters and frame strips: the claims demo pinned at window.__setScene(p). */}
      <div data-scene="claims" aria-hidden="true" inert className="relative h-[calc(var(--rssb-space-64)*12.5)] w-[calc(var(--rssb-space-64)*20)] overflow-hidden">
        <ClaimFiltersDemo at={scene} />
      </div>
      <div data-scene="statements" aria-hidden="true" inert className="relative h-[calc(var(--rssb-space-64)*12.5)] w-[calc(var(--rssb-space-64)*20)] overflow-hidden">
        <StatementPdfDemo at={0} />
      </div>
      <div data-scene="dependants" aria-hidden="true" inert className="relative h-[calc(var(--rssb-space-64)*12.5)] w-[calc(var(--rssb-space-64)*20)] overflow-hidden">
        <DependantsDemo at={0} />
      </div>
    </div>
  );
}
