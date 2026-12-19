"use client";

/**
 * A still picture of the PhoneInput's open list for its Figma page. The real list opens in a layer
 * over the whole page, so it cannot stand inside a frame; this draws the same panel and rows in the
 * registry's markup, with the classes the registry Select exports for exactly that purpose
 * (selectListClasses, selectOptionClasses) and the registry Flag and Icon. Nothing here is restyled.
 * A client module, as select-list.tsx: the Select's class helpers live in a client file.
 */
import { Flag } from "@/registry/ui/flag";
import { Icon } from "@/registry/ui/icon";
import type { PhoneCountry } from "@/registry/ui/phone-input";
import { selectListClasses, selectOptionClasses } from "@/registry/ui/select";

type ControlSize = "sm" | "md" | "lg";

/* The registry's SEARCH_FROM: a list of more than 10 countries opens with a search box at its top. */
const SEARCH_FROM = 10;
/* The panel as Radix sizes it for the PhoneInput (its panelVars): menu-max-width wide, at most
   menu-max-height tall, then the rows scroll. */
const PANEL_VARS = "[--radix-select-trigger-width:var(--rssb-menu-max-width)] [--radix-select-content-available-width:var(--rssb-menu-max-width)] [--radix-select-content-available-height:var(--rssb-menu-max-height)]";

/** A still picture of the PhoneInput's open list, in the registry's markup and classes: the search box
    (more than 10 countries), then a row per country: flag, name, the code in text-muted, the tick on
    the chosen one, which is also the highlighted row (as when the list opens). */
export function PhoneList({ size = "md", countries, chosen = "RW" }: { size?: ControlSize; countries: PhoneCountry[]; chosen?: string }) {
  const c = selectOptionClasses(size);
  const searchable = countries.length > SEARCH_FROM;
  /* More rows than fit in menu-max-height (7 under the search box, 8 without): the panel stands at that
     height and the last row is cut, as the scrolling list is. A plain height, because the panel's own
     max-h-[min(...)] does not reach the Figma export's stylesheet. */
  const full = countries.length > (searchable ? 7 : 8);
  return (
    <div role="presentation" data-rssb="phone-input-countries" data-modality="pointer" className={`${selectListClasses.content} flex flex-col ${PANEL_VARS} ${full ? "h-[var(--rssb-menu-max-height)]" : ""}`}>
      {searchable ? (
        <div data-part="search" className="shrink-0 border-b border-default p-4">
          <div className="flex min-h-control-md-height items-center gap-8 rounded-sm px-8">
            <span aria-hidden="true" className="inline-flex text-icon-default">
              <Icon name="search-normal" variant="twotone" size={16} />
            </span>
            <span className="min-w-0 flex-1 font-sans text-caption-regular text-muted">Search countries</span>
          </div>
        </div>
      ) : null}
      <div role="listbox" aria-label="Country codes" className={`${selectListClasses.viewport} min-h-0 flex-1 overflow-y-hidden`}>
        {countries.map((country) => (
          <div
            key={country.code}
            role="option"
            aria-selected={country.code === chosen}
            data-highlighted={country.code === chosen ? "" : undefined}
            data-state={country.code === chosen ? "checked" : "unchecked"}
            className={`${c.option} flex-nowrap items-center`}
          >
            <Flag code={country.code} size={20} />
            <span className="min-w-0 flex-1 basis-0">{country.name}</span>
            <span data-part="dial" className="shrink-0 tabular-nums text-muted group-data-[highlighted]/option:text-link">
              +{country.dial}
            </span>
            <span aria-hidden="true" className="flex size-icon-16 shrink-0">
              {country.code === chosen ? <Icon name="tick-circle" size={16} /> : null}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
