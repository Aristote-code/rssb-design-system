import { Button } from "@/registry/ui/button";
import { PromoCard } from "@/registry/ui/promo-card";

/* A banner in the content: one band, one sentence, one action. Not dismissible unless asked. */
export function VoluntaryScheme() {
  return (
    <PromoCard
      variant="banner"
      title="Save for your retirement"
      description="Join the voluntary scheme from 500 RWF a month, on top of what your employer pays."
      action={
        <Button variant="on-brand" asChild>
          <a href="#voluntary">Join the scheme</a>
        </Button>
      }
    />
  );
}
