"use client";
import { NoClaimsIllustration, NoContributionsIllustration } from "@/registry/illustrations";
import { Carousel, CarouselSlide } from "@/registry/ui/carousel";

/* Kinyarwanda: the slide names and buttons come from text. */
export function Translated() {
  return (
    <div lang="rw">
      <Carousel label="Murakaza neza kuri RSSB" controls="below" text={{ previous: "Ibanziriza", next: "Ikurikira", goTo: (n) => `Jya ku ya ${n}`, slide: (n, t) => `${n} kuri ${t}`, slides: "Amashusho" }}>
        <CarouselSlide label="Imisanzu yawe" className="flex flex-col items-center gap-16 bg-surface p-32 text-center">
          <div aria-hidden="true">
            <NoContributionsIllustration />
          </div>
          <h3 className="m-0 text-highlight-medium text-primary">Reba imisanzu yawe</h3>
          <p className="m-0 text-content-regular text-secondary">Buri kwezi umukoresha wawe atangaza, ahantu hamwe.</p>
        </CarouselSlide>
        <CarouselSlide label="Ibirego byawe" className="flex flex-col items-center gap-16 bg-surface p-32 text-center">
          <div aria-hidden="true">
            <NoClaimsIllustration />
          </div>
          <h3 className="m-0 text-highlight-medium text-primary">Kurikirana ibyo wasabye</h3>
          <p className="m-0 text-content-regular text-secondary">Menya aho buri busabe bugeze n'ibikenewe.</p>
        </CarouselSlide>
      </Carousel>
    </div>
  );
}
