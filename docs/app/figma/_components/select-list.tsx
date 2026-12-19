"use client";

/**
 * A still picture of Select's open list for its Figma page. The real list opens in a layer over the
 * whole page (and makes the rest of the page inert while it is open), so it cannot stand inside a
 * frame; this draws the same panel, rows, headings and tick with the classes the registry Select
 * exports for exactly that purpose (selectListClasses, selectOptionClasses: the ones Combobox and
 * PhoneInput use). Nothing here is restyled. The highlighted row carries data-highlighted, as Radix
 * sets it on the row under the pointer; the chosen row ends in the tick-circle.
 */
import { Icon, type IconName } from "@/registry/ui/icon";
import { selectListClasses, selectOptionClasses } from "@/registry/ui/select";

type ControlSize = "sm" | "md" | "lg";
export type ListOption = { value: string; label: string; disabled?: boolean; leadingIcon?: IconName };
export type ListGroup = { label?: string; options: ListOption[] };

/* rowNames (the Figma kit only): a name per option value, so the component script can put an instance of the option set in each row's place. */
export function OpenList({ size = "md", groups, chosen, highlighted = chosen, className = "", rowNames }: { size?: ControlSize; groups: ListGroup[]; chosen?: string; highlighted?: string; className?: string; rowNames?: Record<string, string> }) {
  const c = selectOptionClasses(size);
  return (
    <div role="presentation" data-rssb="select-list" data-modality="pointer" className={`${selectListClasses.content} ${className}`}>
      <div role="listbox" aria-label="Options" className={selectListClasses.viewport}>
        {groups.map((g, i) => (
          <div key={g.label ?? i} role="group" aria-label={g.label}>
            {i > 0 && g.label ? <div role="separator" className="-mx-4 my-4 border-t border-default" /> : null}
            {g.label ? <div className={c.groupLabel}>{g.label}</div> : null}
            {g.options.map((o) => (
              <div
                key={o.value}
                role="option"
                aria-selected={o.value === chosen}
                aria-label={rowNames?.[o.value]}
                aria-disabled={o.disabled || undefined}
                data-highlighted={o.value === highlighted && !o.disabled ? "" : undefined}
                data-disabled={o.disabled ? "" : undefined}
                className={c.option}
              >
                {o.leadingIcon ? (
                  <span aria-hidden="true" className={`flex size-icon-16 shrink-0 text-icon-default group-data-[highlighted]/option:text-link group-data-[disabled]/option:text-neutral-disabled ${c.iconTop}`}>
                    <Icon name={o.leadingIcon} size={16} />
                  </span>
                ) : null}
                <span className="min-w-0 flex-1 basis-0">{o.label}</span>
                <span aria-hidden="true" className={`flex size-icon-16 shrink-0 ${c.iconTop}`}>
                  {o.value === chosen ? <Icon name="tick-circle" size={16} /> : null}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* One option row on its own, for the Figma kit's option set: the same classes as a row of the list, with a
   leading icon and the tick drawn so each variant has every part (the set's properties hide them). */
export function OptionRow({ size = "md", name, label, highlighted = false, disabled = false }: { size?: ControlSize; name: string; label: string; highlighted?: boolean; disabled?: boolean }) {
  const c = selectOptionClasses(size);
  return (
    <div
      role="option"
      aria-selected="true"
      aria-disabled={disabled || undefined}
      aria-label={name}
      data-highlighted={highlighted ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={c.option}
    >
      <span aria-hidden="true" className={`flex size-icon-16 shrink-0 text-icon-default group-data-[highlighted]/option:text-link group-data-[disabled]/option:text-neutral-disabled ${c.iconTop}`}>
        <Icon name="location" size={16} />
      </span>
      <span className="min-w-0 flex-1 basis-0">{label}</span>
      <span aria-hidden="true" className={`flex size-icon-16 shrink-0 ${c.iconTop}`}>
        <Icon name="tick-circle" size={16} />
      </span>
    </div>
  );
}
