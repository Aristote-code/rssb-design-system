/**
 * The live Don'ts of Button's Figma page, drawn with the real component so designers see the
 * mistake itself. Each is the bad example of the same title in specs/button.md, so rssb check
 * reports here what it reports on that bad example (two primaries, "Yes" / "OK"): that is the
 * point of a Don't. Everything else on the page is clean.
 */
import type * as React from "react";
import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

function TwoPrimaries() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Button tabIndex={-1}>Yes</Button>
      <Button tabIndex={-1}>OK</Button>
    </div>
  );
}

function SolidRedFirstStep() {
  return (
    <div className="flex w-full items-center justify-between gap-16 border-b border-default py-8">
      <span className="text-caption-regular text-primary">Claim CLM-2026-0142</span>
      <Button variant="destructive-confirm" size="sm" tabIndex={-1}>
        Delete
      </Button>
    </div>
  );
}

function LinkAsMainAction() {
  return (
    <div className="flex items-center gap-8">
      <Button variant="outline" tabIndex={-1}>
        Back
      </Button>
      <Button variant="link" tabIndex={-1}>
        Submit claim
      </Button>
    </div>
  );
}

/* Looks the same as the bad example; the mistake (no name, onClick that navigates) is in its code. */
function IconButtonThatNavigates() {
  return (
    <Button iconOnly variant="ghost" aria-label="Search members" tabIndex={-1}>
      <Icon name="search-normal" />
    </Button>
  );
}

/** Keyed by the ### title of the bad example in specs/button.md. The hand-styled <button> and the
    other library's props cannot be drawn with RSSB components, so those two show their code only. */
export function liveDonts(): Record<string, React.ReactNode> {
  return {
    "Two primaries and labels that say nothing": <TwoPrimaries />,
    "Solid red as the first step": <SolidRedFirstStep />,
    "A link Button as the main action of a form": <LinkAsMainAction />,
    "An unlabelled icon button that navigates": <IconButtonThatNavigates />,
  };
}
