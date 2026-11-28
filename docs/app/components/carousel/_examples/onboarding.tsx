"use client";
import { NoClaimsIllustration, NoContributionsIllustration, NoStatementsIllustration } from "@/registry/illustrations";
import { Carousel, CarouselSlide } from "@/registry/ui/carousel";

const steps = [
  { art: <NoContributionsIllustration />, title: "See your contributions", body: "Every month your employer declares, in one place." },
  { art: <NoClaimsIllustration />, title: "Follow your claims", body: "Know where each claim is and what is still needed." },
  { art: <NoStatementsIllustration />, title: "Download statements", body: "Your pension statement whenever you need it." },
];

/* controls="below": text and an illustration per slide, the buttons and dots under them. */
export function Onboarding() {
  return (
    <Carousel label="Welcome to RSSB" controls="below">
      {steps.map((s) => (
        <CarouselSlide key={s.title} label={s.title} className="flex flex-col items-center gap-16 bg-surface p-32 text-center">
          <div aria-hidden="true">{s.art}</div>
          <h3 className="m-0 text-highlight-medium text-primary">{s.title}</h3>
          <p className="m-0 text-content-regular text-secondary">{s.body}</p>
        </CarouselSlide>
      ))}
    </Carousel>
  );
}
