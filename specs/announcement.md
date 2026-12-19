# Announcement: rules for agents

The "What's new" window shown once after a release, when people sign in: the new screen shrunk into a browser frame on the brand gradient, playing a short silent clip or a live demo, with the title and one or two sentences under it and a footer that steps through up to four features. Built on the RSSB Modal (xl, 800; a full-height sheet on phones). Facts (props, types, defaults) are in [announcement.spec.json](announcement.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/announcement.tsx` to `components/ui/announcement.tsx` unchanged (it needs `modal.tsx`, the Button and the Icon), then:

```tsx
import { Announcement } from "@/components/ui/announcement";

export function WhatsNew({ open, onOpenChange, onSeen }: { open: boolean; onOpenChange: (open: boolean) => void; onSeen: (release: string) => void }) {
  return (
    <Announcement
      open={open}
      onOpenChange={onOpenChange}
      release="2026-12"
      onSeen={onSeen}
      steps={[
        {
          id: "claim-filters",
          title: "Filter claims by status",
          description: "Find approved, pending or rejected claims in one tap, above your claims list.",
          media: { type: "video", src: "/whats-new/2026-12/claim-filters.mp4", poster: "/whats-new/2026-12/claim-filters.png" },
          action: { label: "Open claims", href: "/claims" },
        },
        {
          id: "statement-pdf",
          title: "Download statements as PDF",
          description: "Keep a copy of any month's contribution statement for your records or your bank.",
          media: { type: "video", src: "/whats-new/2026-12/statement-pdf.mp4", poster: "/whats-new/2026-12/statement-pdf.png" },
        },
      ]}
    />
  );
}
```

## Anatomy

| Part | What it is |
|---|---|
| Stage | The top of the window, inset 16, radius-lg, on the brand gradient (bg-primary-subtle into bg-primary off the bottom-right corner) |
| Progress | One segment per step across the top of the stage; the current one fills while it plays |
| Frame | A browser window (three dots, radius-md, shadow-float) holding the whole new screen at a smaller size: a video, an image or a live demo |
| Pause / play | An icon-only Button: small outline in the stage's corner while playing; large primary in the middle before anything has played |
| Words | The step's title (h2, highlight-medium) and one or two sentences (caption-regular, text-secondary), centred |
| Footer | "2 of 3", an optional action (outline Button), Back (not on step 1), Next; the last step says Got it and closes |

## Rules

1. **Once per release, after sign-in.** Open it on the home page when the person has not seen the release; save the release in `onSeen` (it fires however the window closes) with their account, not the browser. Offer a "What's new" item in the User chip menu to see it again. Never open it over another modal, in the middle of a task, or for something the person must act on (that is a Modal or an Alert).
2. **One feature per step, at most four.** Lead with the change people will use most.
3. **Words.** The title says what is new in six words or fewer ("Filter claims by status"); the text says the benefit and where it lives, in one or two sentences. Every word is in the title and text, never in the clip, so Kinyarwanda, English and French read the same clip. Translate the buttons and the step count with `text`.
4. **Show the whole screen, then the change.** Clips are silent and wordless, 6 to 12 seconds, 16:10 (1280 x 800 or larger), MP4 (H.264) in the video `src` with an optional WebM alongside, and a poster frame. Start on the whole screen, ease into the changed area, show the tap and the result. An image is a 16:10 still with alt text that says what the screen shows. A live demo is any React node: build it from RSSB components and read the clock with `useAnnouncementPlayback()` so pause stops it.
5. **Motion is pausable.** The component always shows Pause / Play when something moves (WCAG 2.2.2) and, under prefers-reduced-motion, plays nothing on its own and never advances. Do not hide the button or autoplay with sound; use `reducedMotion` for a product's own motion setting.
6. **The action goes where the feature lives** ("Open claims"), one per step at most. Next and Got it never navigate.
7. **Never restyle.** The window is a Modal at xl; do not set its width, padding, colours or the stage's gradient. `className` is for layout only.

## Good examples

### Three features after sign-in

```tsx
import * as React from "react";
import { Announcement } from "@/components/ui/announcement";

export function DecemberNews({ seen, onSeen }: { seen: boolean; onSeen: (release: string) => void }) {
  const [open, setOpen] = React.useState(!seen);
  return (
    <Announcement
      open={open}
      onOpenChange={setOpen}
      release="2026-12"
      onSeen={onSeen}
      steps={[
        { id: "claim-filters", title: "Filter claims by status", description: "Find approved, pending or rejected claims in one tap, above your claims list.", media: { type: "video", src: "/whats-new/2026-12/claim-filters.mp4", poster: "/whats-new/2026-12/claim-filters.png" } },
        { id: "statement-pdf", title: "Download statements as PDF", description: "Keep a copy of any month's contribution statement for your records or your bank.", media: { type: "video", src: "/whats-new/2026-12/statement-pdf.mp4", poster: "/whats-new/2026-12/statement-pdf.png" } },
        { id: "add-dependants", title: "Add dependants online", description: "Add your spouse or children from Dependants. No visit to an RSSB branch needed.", media: { type: "video", src: "/whats-new/2026-12/add-dependants.mp4", poster: "/whats-new/2026-12/add-dependants.png" } },
      ]}
    />
  );
}
```

### One feature with a link to it

```tsx
import { Announcement } from "@/components/ui/announcement";

export function PensionEstimateNews({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Announcement
      open={open}
      onOpenChange={onOpenChange}
      release="2027-01-pension"
      steps={[
        {
          id: "pension-estimate",
          title: "See your pension estimate",
          description: "Your monthly pension at 60, from the contributions RSSB has received so far.",
          media: { type: "image", src: "/whats-new/2027-01/pension-estimate.png", alt: "Pensions page with an estimate card showing a monthly amount in RWF" },
          action: { label: "Open pensions", href: "/pensions" },
        },
      ]}
    />
  );
}
```

### Reopened from the account menu

```tsx
import * as React from "react";
import { Announcement, type AnnouncementStep } from "@/components/ui/announcement";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { UserChip } from "@/components/ui/user-chip";

export function AccountMenu({ latest }: { latest: { release: string; steps: AnnouncementStep[] } }) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <UserChip name="Uwase Mutoni" role="Member">
        <DropdownMenuItem leadingIcon="profile-circle">Profile</DropdownMenuItem>
        <DropdownMenuItem leadingIcon="notification" onSelect={() => setOpen(true)}>
          What&apos;s new
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem leadingIcon="logout">Sign out</DropdownMenuItem>
      </UserChip>
      <Announcement open={open} onOpenChange={setOpen} release={latest.release} steps={latest.steps} />
    </>
  );
}
```

### Translated, for a product setting that turns motion off

```tsx
import { Announcement, type AnnouncementStep } from "@/components/ui/announcement";

export function NouveautesEmployeur({ open, onOpenChange, steps, motionOff }: { open: boolean; onOpenChange: (open: boolean) => void; steps: AnnouncementStep[]; motionOff: boolean }) {
  return (
    <Announcement
      open={open}
      onOpenChange={onOpenChange}
      release="2026-12-employer"
      lang="fr"
      reducedMotion={motionOff}
      text={{
        next: "Suivant",
        back: "Retour",
        done: "Compris",
        play: "Lire",
        pause: "Pause",
        close: "Fermer",
        stepOf: (step, total) => `${step} sur ${total}`,
        stepAnnouncement: (step, total, title) => `Étape ${step} sur ${total} : ${title}`,
      }}
      steps={steps}
    />
  );
}
```

## Bad examples, with the fix

### A Modal rebuilt by hand, with a wider panel and a gradient literal

```tsx bad arbitrary-length colour-literal
import { Modal, ModalContent, ModalTitle } from "@/components/ui/modal";

export function WhatsNew() {
  return (
    <Modal defaultOpen>
      <ModalContent size="xl" className="max-w-[960px]">
        <div className="aspect-[16/10] bg-[linear-gradient(#ebe9f9,#3725c7)]" />
        <ModalTitle>What&apos;s new</ModalTitle>
      </ModalContent>
    </Modal>
  );
}
```

Fix: use `Announcement`. It already draws the stage, the gradient from tokens, the progress and the step footer at the Modal's xl width.

### Props the component does not have

```tsx bad unknown-prop
import { Announcement } from "@/components/ui/announcement";

export function WhatsNew() {
  return <Announcement release="2026-12" autoPlay={false} slides={[]} steps={[]} />;
}
```

Fix: motion is off under prefers-reduced-motion on its own, or with `reducedMotion`; the features go in `steps`.

### Words inside the clip, five features, and a title that sells

```tsx bad
import { Announcement } from "@/components/ui/announcement";

export function WhatsNew() {
  return (
    <Announcement
      release="2026-12"
      steps={[
        { id: "1", title: "Big news: a brand new, faster, better claims experience is here!", description: "", media: { type: "video", src: "/promo-with-captions.mp4", poster: "/promo.png" } },
        { id: "2", title: "Filters", description: "Filters.", media: { type: "image", src: "/a.png", alt: "" } },
        { id: "3", title: "PDF", description: "PDF.", media: { type: "image", src: "/b.png", alt: "" } },
        { id: "4", title: "Dependants", description: "Dependants.", media: { type: "image", src: "/c.png", alt: "" } },
        { id: "5", title: "Dark mode", description: "Dark mode.", media: { type: "image", src: "/d.png", alt: "" } },
      ]}
    />
  );
}
```

Fix (review only: no rule can catch it): at most four steps, one feature each; a title of six words or fewer that names the feature, and a sentence on the benefit; no captions or words in the clip; alt text that says what the screen shows.

### The words in labels

```tsx bad unknown-prop
import { Announcement } from "@/components/ui/announcement";

export function WhatsNew({ steps }: { steps: React.ComponentProps<typeof Announcement>["steps"] }) {
  return <Announcement steps={steps} release="2026-12" lang="rw" labels={{ next: "Ibikurikira" }} />;
}
```

Fix: `text={{ next: "Ibikurikira" }}`. Every fixed word of a component is in `text`; The old prop and its type still work for one release.
