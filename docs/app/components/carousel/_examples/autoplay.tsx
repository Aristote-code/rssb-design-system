"use client";
import { Carousel, CarouselSlide } from "@/registry/ui/carousel";

const notices = [
  { title: "Pay contributions by the 15th", body: "Declarations after the 15th of the month carry a penalty." },
  { title: "New: download your statement", body: "Members can now download a pension statement in the app." },
  { title: "Offices closed on 1 December", body: "Online services stay open." },
];

/* autoplay: avoid it. When used, Pause comes first, it pauses on hover and focus, and starts paused under reduced motion. */
export function Autoplay() {
  return (
    <Carousel label="Notices" controls="below" autoplay={6000}>
      {notices.map((n) => (
        <CarouselSlide key={n.title} label={n.title} className="flex flex-col gap-4 bg-surface p-24">
          <h3 className="m-0 text-content-bold text-primary">{n.title}</h3>
          <p className="m-0 text-content-regular text-secondary">{n.body}</p>
        </CarouselSlide>
      ))}
    </Carousel>
  );
}
