"use client";
import { Carousel, CarouselSlide } from "@/registry/ui/carousel";

const photos = [
  { src: "/modal/evidence-floor.jpg", alt: "Wet floor in the workshop where the member slipped" },
  { src: "/modal/evidence-ladder.jpg", alt: "The ladder the member was using, with a broken step" },
  { src: "/modal/evidence-scaffold.jpg", alt: "Scaffolding on the site, seen from the street" },
];

/* A claims officer looks through the photos of evidence on an employment injury claim. */
export function EvidencePhotos() {
  return (
    <Carousel label="Photos of the accident scene" aspect="photo">
      {photos.map((p) => (
        <CarouselSlide key={p.src} label={p.alt}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt={p.alt} className="size-full object-cover" />
        </CarouselSlide>
      ))}
    </Carousel>
  );
}
