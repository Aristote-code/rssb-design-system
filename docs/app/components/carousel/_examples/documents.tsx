"use client";
import * as React from "react";
import { Carousel, CarouselSlide } from "@/registry/ui/carousel";

const pages = ["/modal/member-photo.jpg", "/modal/evidence-floor.jpg", "/modal/evidence-ladder.jpg"];

/* Controlled: the page number beside the title follows the carousel. */
export function Documents() {
  const [index, setIndex] = React.useState(0);
  return (
    <div className="flex flex-col gap-12">
      <p className="m-0 text-caption-medium text-secondary" aria-live="polite">
        Document {index + 1} of {pages.length}
      </p>
      <Carousel label="Documents sent with the claim" aspect="square" index={index} onIndexChange={setIndex}>
        {pages.map((src, i) => (
          <CarouselSlide key={src} label={`Document ${i + 1}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Document ${i + 1} sent with the claim`} className="size-full object-contain" />
          </CarouselSlide>
        ))}
      </Carousel>
    </div>
  );
}
