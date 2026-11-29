import { SkipLink } from "@/registry/ui/skip-link";

/* Press Tab inside the box: the link shows at its top start corner. Enter moves focus to the main
   region below. A docs preview: on a product page the target is <main id="main" tabIndex={-1}>. */
export function SkipToMain() {
  return (
    <div className="relative flex w-full flex-col gap-16 rounded-lg border border-solid border-default bg-page p-64">
      <SkipLink href="#skip-hero-main" />
      <p className="m-0 text-caption-regular text-secondary">Tab into this box to see the skip link.</p>
      <div id="skip-hero-main" tabIndex={-1} role="region" aria-label="Skip link example content" className="rounded-md bg-surface p-16 outline-none focus-visible:focus-ring">
        <p className="m-0 text-content-regular text-primary">The page&apos;s main content starts here.</p>
      </div>
    </div>
  );
}
