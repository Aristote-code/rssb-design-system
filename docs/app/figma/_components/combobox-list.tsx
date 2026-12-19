"use client";

/**
 * A still picture of the Combobox's open list for its Figma page. The real list opens in a layer over
 * the whole page, so it cannot stand inside a frame; this draws the same panel and rows with the
 * classes the registry Select exports for exactly that purpose (selectListClasses,
 * selectOptionClasses), set out as combobox.tsx sets them: an option's second line in muted grey
 * (indigo on the highlighted row), group headings, the chosen rows ending in the tick-circle, and the
 * two rows that are not options: "Searching" with a 16 Spinner, and "No results" or the empty message,
 * in text-secondary. Nothing here is restyled. The panel takes the width of the box above it.
 */
import { Icon } from "@/registry/ui/icon";
import { selectListClasses, selectOptionClasses } from "@/registry/ui/select";
import { Spinner } from "@/registry/ui/spinner";

type ControlSize = "sm" | "md" | "lg";
export type ComboOption = { value: string; label: string; description?: string; group?: string; disabled?: boolean };

export function ComboList({
  size = "md",
  options = [],
  chosen = [],
  highlighted = chosen[0],
  loading = false,
  message,
  className = "",
  rowNames,
}: {
  size?: ControlSize;
  options?: ComboOption[];
  chosen?: string[];
  highlighted?: string;
  loading?: boolean;
  /** The row shown when there are no options: "No results for “…”", or the empty message. */
  message?: string;
  className?: string;
  /** The Figma kit only: a name per option value, so the component script puts an instance of the option set in each row's place. */
  rowNames?: Record<string, string>;
}) {
  const c = selectOptionClasses(size);
  let lastGroup: string | undefined;
  return (
    <div role="presentation" data-rssb="combobox-list" data-modality="pointer" className={`${selectListClasses.content} w-full ${className}`}>
      <div role="listbox" aria-label="Options" className={`${selectListClasses.viewport} max-h-[inherit] overflow-y-auto`}>
        {options.map((o) => {
          const heading = o.group && o.group !== lastGroup ? o.group : null;
          lastGroup = o.group;
          const selected = chosen.includes(o.value);
          return (
            <div key={o.value}>
              {heading ? (
                <div role="presentation" data-part="group" className={c.groupLabel}>
                  {heading}
                </div>
              ) : null}
              <div
                role="option"
                aria-selected={selected}
                aria-label={rowNames?.[o.value]}
                aria-disabled={o.disabled || undefined}
                data-highlighted={o.value === highlighted && !o.disabled ? "" : undefined}
                data-disabled={o.disabled ? "" : undefined}
                className={c.option}
              >
                <span className="flex min-w-0 flex-1 basis-0 flex-col">
                  <span>{o.label}</span>
                  {o.description ? <span className="text-caption-regular text-muted group-data-[highlighted]/option:text-link group-data-[disabled]/option:text-neutral-disabled">{o.description}</span> : null}
                </span>
                <span aria-hidden="true" className={`flex size-icon-16 shrink-0 ${c.iconTop}`}>
                  {selected ? <Icon name="tick-circle" size={16} /> : null}
                </span>
              </div>
            </div>
          );
        })}
        {loading ? (
          <div data-part="loading" className="flex min-h-control-md-height items-center px-8 py-8 text-secondary">
            <Spinner size={16} label="Searching" />
          </div>
        ) : options.length === 0 ? (
          <div data-part="empty" className="flex min-h-control-md-height items-center px-8 py-8 text-caption-regular text-secondary">
            {message ?? "No results"}
          </div>
        ) : null}
      </div>
    </div>
  );
}
