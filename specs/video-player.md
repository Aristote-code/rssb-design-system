# Video player: rules for agents

A native video with RSSB controls for tutorials: play and pause, the time, a seek bar, mute, captions and full screen, with keyboard shortcuts; nothing plays by itself. Facts (props, values, tokens) are in [video-player.spec.json](video-player.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/video-player.tsx` to `components/ui/video-player.tsx` unchanged (it needs the RSSB Button, Spinner and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { VideoPlayer } from "@/components/ui/video-player";

export function Tutorial() {
  return <VideoPlayer title="How to filter your claims" src="/help/claims-filter.mp4" captions={[{ src: "/help/claims-filter.en.vtt", srclang: "en", label: "English", default: true }]} />;
}
```

## Rules

1. **For tutorials and explainers.** A short silent clip in an announcement is the Announcement's media.
2. **Captions for every video with speech,** one WebVTT file per language you offer, one `default`. `noSpeech` only for silent recordings.
3. **Name it with `title`** as people would search for it, and give a `poster` that shows what it is about.
4. **Offer the words another way too:** a transcript or the steps in text beside it.
5. **Never autoplay.** There is no autoplay prop on purpose.
6. **Give sources in order of preference** (WebM, then MP4).
7. **Never restyle.** `className` is layout only.

## Good examples

### A tutorial with captions in three languages

```tsx
"use client";
import { VideoPlayer } from "@/components/ui/video-player";

export function Tutorial() {
  return (
    <VideoPlayer
      title="How to filter your claims"
      src={[{ src: "/help/claims-filter.webm", type: "video/webm" }, { src: "/help/claims-filter.mp4", type: "video/mp4" }]}
      poster="/help/claims-filter.png"
      captions={[
        { src: "/help/claims-filter.en.vtt", srclang: "en", label: "English", default: true },
        { src: "/help/claims-filter.rw.vtt", srclang: "rw", label: "Kinyarwanda" },
        { src: "/help/claims-filter.fr.vtt", srclang: "fr", label: "Français" },
      ]}
    />
  );
}
```

### A silent screen recording

```tsx
"use client";
import { VideoPlayer } from "@/components/ui/video-player";

export function WhereStatement() {
  return <VideoPlayer title="Where to find your statement" src="/help/statement.mp4" aspect="screen" noSpeech />;
}
```

### Kinyarwanda controls

```tsx
"use client";
import { VideoPlayer } from "@/components/ui/video-player";

export function TutorialRw() {
  return <VideoPlayer title="Uko wayungurura ubusabe bwawe" src="/help/claims-filter.mp4" captions={[{ src: "/help/claims-filter.rw.vtt", srclang: "rw", label: "Kinyarwanda", default: true }]} text={{ play: "Tangira", pause: "Hagarara", captions: "Inyandiko" }} />;
}
```

### A square video

```tsx
"use client";
import { VideoPlayer } from "@/components/ui/video-player";

export function MobileTip() {
  return <VideoPlayer title="Pay with MoMo in three steps" src="/help/momo.mp4" aspect="square" captions={[{ src: "/help/momo.en.vtt", srclang: "en", label: "English", default: true }]} />;
}
```

## Bad examples, with the fix

### Autoplay

```tsx bad unknown-prop
import { VideoPlayer } from "@/components/ui/video-player";

export function Promo() {
  return <VideoPlayer autoPlay title="Welcome" src="/help/welcome.mp4" noSpeech />;
}
```

Fix: nothing plays by itself; people press Play.

### A shape that does not exist

```tsx bad unknown-value
import { VideoPlayer } from "@/components/ui/video-player";

export function Wide() {
  return <VideoPlayer aspect="cinema" title="Welcome" src="/help/welcome.mp4" noSpeech />;
}
```

Fix: `aspect="video"` (16:9), `"screen"` (16:10) or `"square"`.
