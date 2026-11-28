# Carousel: rules for agents

One slide at a time from a short set, moved with Previous and Next, dots, swipe or the arrow keys; it never moves by itself unless `autoplay` is set, and then with Pause. Facts (props, values, tokens) are in [carousel.spec.json](carousel.spec.json), generated from the code; this file says how to choose. Copy `docs/registry/ui/carousel.tsx` to `components/ui/carousel.tsx` unchanged (it needs the RSSB Button and Icon, `docs/lib/cn.ts`, `tokens.css` and the RSSB preset), then:

```tsx
"use client";
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function EvidencePhotos() {
  return (
    <Carousel label="Photos of the accident scene" aspect="photo">
      <CarouselSlide label="Wet floor in the workshop">
        <img src="/claims/4811/floor.jpg" alt="Wet floor in the workshop" className="size-full object-cover" />
      </CarouselSlide>
      <CarouselSlide label="The broken ladder">
        <img src="/claims/4811/ladder.jpg" alt="The ladder with a broken step" className="size-full object-cover" />
      </CarouselSlide>
    </Carousel>
  );
}
```

## Rules

1. **For a short set seen one at a time:** photos of evidence, a three-screen onboarding. Anything to compare or read in full goes in a list or a grid.
2. **Two to about seven slides.**
3. **No autoplay.** If a notice must rotate, `autoplay={6000}` or more: Pause comes with it, and it pauses on hover, focus and reduced motion.
4. **Name it and every slide:** `label` on the carousel, `label` on each `CarouselSlide`, alt text on each photo.
5. **`controls="overlay"` for photos, `"below"` for slides with text.**
6. **Never put the only copy of something important on a slide after the first.**
7. **Never restyle.** `className` is layout only.

## Good examples

### Photos of evidence

```tsx
"use client";
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function Evidence({ photos }: { photos: { src: string; alt: string }[] }) {
  return (
    <Carousel label="Photos of the accident scene" aspect="photo">
      {photos.map((p) => (
        <CarouselSlide key={p.src} label={p.alt}>
          <img src={p.src} alt={p.alt} className="size-full object-cover" />
        </CarouselSlide>
      ))}
    </Carousel>
  );
}
```

### Onboarding with controls below

```tsx
"use client";
import { NoClaimsIllustration } from "@/components/illustrations";
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function Welcome() {
  return (
    <Carousel label="Welcome to RSSB" controls="below">
      <CarouselSlide label="Follow your claims" className="flex flex-col items-center gap-16 bg-surface p-32 text-center">
        <NoClaimsIllustration />
        <h3 className="m-0 text-highlight-medium text-primary">Follow your claims</h3>
      </CarouselSlide>
      <CarouselSlide label="Download statements" className="flex flex-col items-center gap-16 bg-surface p-32 text-center">
        <h3 className="m-0 text-highlight-medium text-primary">Download statements</h3>
      </CarouselSlide>
    </Carousel>
  );
}
```

### Controlled

```tsx
"use client";
import * as React from "react";
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function Pages({ urls }: { urls: string[] }) {
  const [index, setIndex] = React.useState(0);
  return (
    <Carousel label="Documents sent with the claim" aspect="square" index={index} onIndexChange={setIndex}>
      {urls.map((u, i) => (
        <CarouselSlide key={u} label={`Document ${i + 1}`}>
          <img src={u} alt={`Document ${i + 1}`} className="size-full object-contain" />
        </CarouselSlide>
      ))}
    </Carousel>
  );
}
```

### A rotating notice, with Pause

```tsx
"use client";
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function Notices() {
  return (
    <Carousel label="Notices" controls="below" autoplay={6000}>
      <CarouselSlide className="bg-surface p-24">Pay contributions by the 15th</CarouselSlide>
      <CarouselSlide className="bg-surface p-24">Offices closed on 1 December</CarouselSlide>
    </Carousel>
  );
}
```

## Bad examples, with the fix

### Controls that do not exist

```tsx bad unknown-value
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function Photos() {
  return (
    <Carousel label="Photos" controls="side">
      <CarouselSlide>One</CarouselSlide>
    </Carousel>
  );
}
```

Fix: `controls="overlay"` or `"below"`.

### A fixed height

```tsx bad arbitrary-length
import { Carousel, CarouselSlide } from "@/components/ui/carousel";

export function Photos() {
  return (
    <Carousel label="Photos" className="h-[420px]">
      <CarouselSlide>One</CarouselSlide>
    </Carousel>
  );
}
```

Fix: `aspect="photo"` (4:3), `"video"` (16:9) or `"square"`; the width comes from layout.
