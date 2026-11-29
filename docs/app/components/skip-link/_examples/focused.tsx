import { Button } from "@/registry/ui/button";

/* How the link looks once it has focus: a primary Button md, space-16 from the top start corner. Drawn
   here at rest, without the hiding, so it can be seen without a keyboard. */
export function FocusedLook() {
  return (
    <div className="relative h-[calc(var(--rssb-space-64)_*_2)] w-full rounded-lg border border-solid border-default bg-page">
      <span className="absolute start-16 top-16">
        <Button asChild>
          <a href="#skip-focused-target">Skip to main content</a>
        </Button>
      </span>
      <span id="skip-focused-target" />
    </div>
  );
}
