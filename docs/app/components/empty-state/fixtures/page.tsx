import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { EmptyState, type EmptyStateAlign, type EmptyStateSize, type EmptyStateVariant } from "@/registry/ui/empty-state";

/** Test fixture (not in the nav, not indexed): every variant x size x align, the slots and long text, one per [data-case] cell. */
export const metadata: Metadata = { title: "Empty state fixtures", robots: { index: false } };

const VARIANTS: EmptyStateVariant[] = ["empty", "no-results", "error"];
const SIZES: EmptyStateSize[] = ["md", "sm"];
const ALIGNS: EmptyStateAlign[] = ["center", "start"];

const WORDS: Record<EmptyStateVariant, { title: string; description: string; primary: string; secondary: string }> = {
  empty: { title: "No claims yet", description: "When you claim a medical or pension benefit, it appears here.", primary: "Start a claim", secondary: "Read about benefits" },
  "no-results": { title: "No members match “Uwase”", description: "Check the spelling, or search by member ID.", primary: "Add member", secondary: "Clear search" },
  error: { title: "Members could not load", description: "Check your connection and try again.", primary: "Try again", secondary: "Contact RSSB support" },
};

/* A stand-in for an RSSB illustration in the media slot: a decorative box of the slot's size. */
function MediaStandIn() {
  return <span data-testid="media" className="block size-empty-state-media rounded-lg bg-muted" />;
}

export default function EmptyStateFixtures() {
  return (
    <main id="main" className="flex flex-col gap-24 px-16 py-24">
      <h1 className="text-heading-4 text-primary">Empty state fixtures</h1>

      {VARIANTS.flatMap((variant) =>
        SIZES.flatMap((size) =>
          ALIGNS.map((align) => {
            const w = WORDS[variant];
            const id = `fx-${variant}-${size}-${align}`;
            return (
              <div key={id} data-case={id} className="rounded-lg border border-default bg-surface">
                <EmptyState
                  id={id}
                  variant={variant}
                  size={size}
                  align={align}
                  title={w.title}
                  description={w.description}
                  actions={
                    variant === "error" ? (
                      <>
                        <Button asChild variant="tertiary" size={size}>
                          <a href="#support">{w.secondary}</a>
                        </Button>
                        <Button size={size} leadingIcon="refresh">
                          {w.primary}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="secondary" size={size}>
                          {w.secondary}
                        </Button>
                        <Button size={size}>{w.primary}</Button>
                      </>
                    )
                  }
                />
              </div>
            );
          }),
        ),
      )}

      <div data-case="title-only">
        <EmptyState id="fx-title-only" size="sm" icon="notification" title="No new notifications" />
      </div>
      <div data-case="icon">
        <EmptyState id="fx-icon" icon="receipt-text" title="No claims yet" />
      </div>
      <div data-case="headings">
        <EmptyState id="fx-h3" titleAs="h3" title="Heading three" />
        <EmptyState id="fx-h4" titleAs="h4" title="Heading four" />
      </div>
      <div data-case="media-md">
        <EmptyState id="fx-media-md" media={<MediaStandIn />} title="No declarations yet" description="Declare your employees' salaries each month." />
      </div>
      <div data-case="media-sm">
        <EmptyState id="fx-media-sm" size="sm" media={<MediaStandIn />} title="No declarations yet" />
      </div>
      <div data-case="attrs">
        <EmptyState id="fx-attrs" className="mt-16" data-testid="attrs" aria-describedby="fx-attrs-note" title="No statements for 2025" />
        <p id="fx-attrs-note" className="text-caption-regular text-muted">
          Ready in January 2026.
        </p>
      </div>
      <div data-case="long" lang="fr" className="rounded-lg border border-default bg-surface">
        <EmptyState
          id="fx-long"
          variant="error"
          title="Les relevés de cotisations de vos employés n'ont pas pu être chargés aujourd'hui"
          description="Vérifiez votre connexion, puis réessayez. Si le problème persiste, contactez le service d'assistance de la RSSB pour obtenir de l'aide."
          actions={
            <>
              <Button asChild variant="tertiary">
                <a href="#support">Contacter le service d'assistance de la RSSB</a>
              </Button>
              <Button leadingIcon="refresh">Réessayer le chargement des relevés</Button>
            </>
          }
        />
      </div>
    </main>
  );
}
