"use client";
import { Carousel, CarouselSlide } from "@/registry/ui/carousel";

const photos = ["/modal/evidence-floor.jpg", "/modal/evidence-ladder.jpg", "/modal/evidence-scaffold.jpg"];

/** Test fixture (not in the nav, not indexed): overlay photos, below with buttons inside slides, autoplay and Kinyarwanda, one per [data-case] cell, for tests/carousel.test.mjs. */
export default function CarouselFixtures() {
  return (
    <main id="main" className="flex max-w-measure-narrow flex-col gap-32 p-24">
      <h1 className="m-0 text-feature-bold text-primary">Carousel fixtures</h1>
      <div data-case="overlay">
        <Carousel label="Photos" aspect="photo">
          {photos.map((src, i) => (
            <CarouselSlide key={src} label={`Photo ${i + 1}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Photo ${i + 1}`} className="size-full object-cover" />
            </CarouselSlide>
          ))}
        </Carousel>
      </div>
      <div data-case="below">
        <Carousel label="Welcome" controls="below">
          {["One", "Two", "Three"].map((n) => (
            <CarouselSlide key={n} label={n} className="flex flex-col gap-8 bg-surface p-24">
              <h2 className="m-0 text-content-bold text-primary">Step {n}</h2>
              <a href={`#${n}`} className="text-link">
                Read more about step {n}
              </a>
            </CarouselSlide>
          ))}
        </Carousel>
      </div>
      <div data-case="autoplay">
        <Carousel label="Notices" controls="below" autoplay={5000}>
          {["A", "B"].map((n) => (
            <CarouselSlide key={n} className="bg-surface p-24">
              <p className="m-0 text-content-regular text-primary">Notice {n}</p>
            </CarouselSlide>
          ))}
        </Carousel>
      </div>
      <div data-case="rw" lang="rw">
        <Carousel label="Murakaza neza" controls="below" text={{ previous: "Ibanziriza", next: "Ikurikira", goTo: (n) => `Jya ku ya ${n}`, slide: (n, t) => `${n} kuri ${t}` }}>
          <CarouselSlide className="bg-surface p-24">
            <p className="m-0 text-content-regular text-primary">Reba imisanzu yawe buri kwezi</p>
          </CarouselSlide>
          <CarouselSlide className="bg-surface p-24">
            <p className="m-0 text-content-regular text-primary">Kurikirana ibyo wasabye</p>
          </CarouselSlide>
        </Carousel>
      </div>
    </main>
  );
}
