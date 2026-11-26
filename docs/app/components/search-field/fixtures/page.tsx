import type { Metadata } from "next";
import { Button } from "@/registry/ui/button";
import { FieldTextProvider } from "@/registry/ui/field";
import { SearchField, type SearchFieldProps } from "@/registry/ui/search-field";
import { Cell, SearchFixtureProbes } from "./probes";
import "../states.css";

/**
 * Test fixture (not in the nav, not indexed): every SearchField size x state x slot, one per
 * [data-case] cell, for tests/search-field.test.mjs and review screenshots. Hover and focus are
 * driven by the test with a real pointer and keyboard; the "forced" row draws them statically for
 * screenshots. The interactive probes (onSearch, Escape, controlled, form data) are in probes.tsx.
 */
export const metadata: Metadata = { title: "Search field fixtures", robots: { index: false } };

const SIZES = ["sm", "md", "lg"] as const;
const STATES = ["empty", "filled", "hint", "error", "disabled"] as const;
const SLOTS = ["plain", "submit", "visible-label"] as const;

function stateProps(state: (typeof STATES)[number]): Partial<SearchFieldProps> {
  switch (state) {
    case "filled":
      return { defaultValue: "40021734" };
    case "hint":
      return { hint: "Searches names, member IDs and national ID numbers" };
    case "error":
      return { defaultValue: "Mu", error: "Enter at least 3 letters of the name" };
    case "disabled":
      return { defaultValue: "40021734", disabled: true };
    default:
      return {};
  }
}

function slotProps(slot: (typeof SLOTS)[number]): Partial<SearchFieldProps> {
  switch (slot) {
    case "submit":
      return { submitLabel: "Find member" };
    case "visible-label":
      return { hideLabel: false };
    default:
      return {};
  }
}

export default function SearchFieldFixtures() {
  return (
    <main id="main" className="flex flex-col gap-40 py-24">
      <h1 className="text-heading-4 text-primary">Search field fixtures</h1>

      <section aria-label="Size parity" className="grid gap-16">
        {SIZES.map((s) => (
          <div key={s} data-case={`parity-${s}`} className="flex items-center gap-8">
            <SearchField size={s} landmark={false} label={`Search members ${s}`} placeholder="Member ID or name" defaultValue="40021734" className="min-w-0 flex-1" />
            <Button size={s} variant="outline" leadingIcon="filter">
              Filter
            </Button>
          </div>
        ))}
      </section>

      <SearchFixtureProbes />

      <section aria-label="Long translated label" data-case="long-label" className="grid gap-16">
        {/* Clear's name comes from FieldTextProvider (clearSearch), like every form control's words. */}
        <FieldTextProvider text={{ clearSearch: "Effacer la recherche" }}>
          <div lang="fr">
            <Cell
              id="fx-long"
              size="lg"
              label="Rechercher un membre affilié par numéro de membre, par nom ou par numéro de carte d'identité nationale"
              hideLabel={false}
              hint="La recherche porte sur les noms, les numéros de membre et les numéros de carte d'identité nationale"
              error="Saisissez au moins trois lettres du nom du membre recherché"
              placeholder="Numéro ou nom"
              submitLabel="Rechercher un membre"
              defaultValue="Mu"
            />
          </div>
        </FieldTextProvider>
      </section>

      {/* A row as wide as a 360 phone's content (the test sets the width): a short submit label fits
          beside the box; a long one wraps under it, the box keeping search-field-min-width. */}
      <section aria-label="Narrow rows" className="grid gap-16">
        <div data-case="narrow-fits">
          <Cell landmark={false} label="Search members, narrow" placeholder="Member ID or name" submitLabel="Search" defaultValue="40021734" />
        </div>
        <div data-case="narrow-wraps" lang="fr">
          <Cell landmark={false} label="Rechercher des membres, étroit" placeholder="Numéro ou nom" submitLabel="Rechercher un membre" defaultValue="Mukamana" />
        </div>
      </section>

      <section aria-label="Forced hover and focus" className="grid gap-16 sm:grid-cols-2">
        {(["hover", "focus", "clear-hover", "clear-focus"] as const).map((f) => (
          <div key={f} data-force-field={f} data-case={`forced-${f}`}>
            <SearchField landmark={false} label={`Search members, ${f}`} placeholder="Member ID or name" defaultValue="40021734" />
          </div>
        ))}
        <div data-force-field="focus" data-case="forced-focus-error">
          <SearchField landmark={false} label="Search dependants, focus with an error" placeholder="Dependant name" defaultValue="Mu" error="Enter at least 3 letters of the name" />
        </div>
      </section>

      {SIZES.map((s) => (
        <section key={s} aria-label={`Size ${s}`} className="grid gap-24">
          <h2 className="text-feature-bold text-primary">Size {s}</h2>
          {STATES.map((state) => (
            <div key={state} className="grid gap-16 sm:grid-cols-3">
              {SLOTS.map((slot) => (
                <div key={slot} data-case={`${s}-${state}-${slot}`} data-size={s} data-state={state} data-slot={slot} className="min-w-0">
                  <Cell
                    size={s}
                    landmark={false}
                    label={`Search members ${s} ${state} ${slot}`}
                    placeholder="Member ID or name"
                    {...slotProps(slot)}
                    {...stateProps(state)}
                  />
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
