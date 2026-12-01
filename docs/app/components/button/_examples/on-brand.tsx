import { Button } from "@/registry/ui/button";
import { Icon } from "@/registry/ui/icon";

/* On a brand gradient surface: the one action is on-brand (flat bright accent), a quiet control is
   on-brand-ghost. Both carry the white focus ring; neither is ever used off a gradient. */
export default function OnBrand() {
  return (
    <div className="flex flex-col items-start gap-16 rounded-xl bg-gradient-brand p-24 text-on-primary">
      <p className="m-0 text-content-bold">Want to go further?</p>
      <div className="flex flex-wrap items-center gap-8">
        <Button variant="on-brand">Start contributing</Button>
        <Button variant="on-brand-ghost">Show</Button>
        <Button variant="on-brand-ghost" iconOnly aria-label="Copy RSSB number">
          <Icon name="copy" />
        </Button>
        <Button variant="on-brand" disabled>
          Start contributing
        </Button>
      </div>
    </div>
  );
}
