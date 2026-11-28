"use client";

import * as React from "react";
import { Announcement } from "@/registry/ui/announcement";
import { Button } from "@/registry/ui/button";
import { ClaimFiltersDemo, DependantsDemo, StatementPdfDemo } from "./demos";

const RELEASE = "2026-12";

/* In a product the seen releases come from the person's account (an API), so they follow them to
   every device; this example keeps them in memory. */
function useSeenReleases() {
  const [seen, setSeen] = React.useState<string[]>([]);
  return { hasSeen: (release: string) => seen.includes(release), markSeen: (release: string) => setSeen((s) => (s.includes(release) ? s : [...s, release])), reset: () => setSeen([]) };
}

export function ShowOnSignIn() {
  const { hasSeen, markSeen, reset } = useSeenReleases();
  const [open, setOpen] = React.useState(false);
  const [signedIn, setSignedIn] = React.useState(false);

  // After sign-in, open once per release.
  const signIn = () => {
    setSignedIn(true);
    if (!hasSeen(RELEASE)) setOpen(true);
  };

  return (
    <div className="flex flex-col items-center gap-12">
      <div className="flex flex-wrap justify-center gap-12">
        <Button onClick={signIn} disabled={signedIn}>
          Sign in
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setSignedIn(false);
            reset();
          }}
        >
          Sign out and forget
        </Button>
      </div>
      <p className="text-caption-regular text-secondary" aria-live="polite">
        {signedIn ? (hasSeen(RELEASE) ? "Signed in. December's news is marked as seen." : "Signed in.") : "Signed out."}
      </p>
      <Announcement
        open={open}
        onOpenChange={setOpen}
        release={RELEASE}
        onSeen={markSeen}
        steps={[
          { id: "claim-filters", title: "Filter claims by status", description: "Find approved, pending or rejected claims in one tap, above your claims list.", media: <ClaimFiltersDemo /> },
          { id: "statement-pdf", title: "Download statements as PDF", description: "Keep a copy of any month's contribution statement for your records or your bank.", media: <StatementPdfDemo /> },
          { id: "add-dependants", title: "Add dependants online", description: "Add your spouse or children from Dependants. No visit to an RSSB branch needed.", media: <DependantsDemo /> },
        ]}
      />
    </div>
  );
}
