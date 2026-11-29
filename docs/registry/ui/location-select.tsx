"use client";

/**
 * RSSB LocationSelect: a Rwandan address as the five administrative levels, each chosen from the
 * one above it: Province, then District, Sector, Cell and Village.
 *
 *   Fieldset   the question ("Where do you live?"), its hint, and the group's error under the fields
 *   Province   an RSSB Select (five options, no typing needed)
 *   District, Sector, Cell, Village
 *              RSSB Comboboxes (type to filter: a district has up to 18 sectors, a sector many cells
 *              and villages), each disabled until the level above is chosen, with a hint that says
 *              which ("Choose a district first")
 *
 * Choosing a level empties every level under it (the old sector is not in the new district). The
 * fields sit two to a row from 640 (Province beside District, Sector beside Cell), one per row
 * below. `depth` stops at the level a form needs (most stop at the sector). Names come in English,
 * Kinyarwanda or French (`language`): provinces have their own names in each ("Northern Province",
 * "Intara y'Amajyaruguru", "Province du Nord"); districts and below are proper names.
 *
 * The places are data, not part of the component: pass the service's reference data as `data` (a
 * tree of provinces, their districts, and so on). The docs use a small sample.
 *
 * Needs: select.tsx, combobox.tsx, field.tsx, icon.tsx and icon-data.ts beside this file, the RSSB
 * tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and the cn helper.
 */
import * as React from "react";
import { Combobox } from "./combobox";
import { Fieldset } from "./field";
import { Select, SelectItem } from "./select";

/* The same three sizes as every RSSB control, declared here so npm run specs lists the values. */
type ControlSize = "sm" | "md" | "lg";

/** The five levels of a Rwandan address, top to bottom. */
export type LocationLevel = "province" | "district" | "sector" | "cell" | "village";
/** The language the place names are shown in. */
export type LocationLanguage = "en" | "rw" | "fr";
/** The deepest level the form asks for: district, sector (most forms), cell or village (default). */
export type LocationDepth = "district" | "sector" | "cell" | "village";

const LEVELS: LocationLevel[] = ["province", "district", "sector", "cell", "village"];

/** One place: its value (sent with the form), its name (one string, or one per language) and the places inside it. */
export type LocationNode = {
  value: string;
  name: string | Partial<Record<LocationLanguage, string>>;
  children?: LocationNode[];
};

/** The chosen value of each level: { province: "kigali", district: "gasabo", ... }. Empty or missing for none. */
export type LocationValue = Partial<Record<LocationLevel, string>>;

/** Every word the fields print, from the translation files; English by default. */
export type LocationSelectText = {
  /** Each level's label: "Province", "District", "Sector", "Cell", "Village". */
  label: Record<LocationLevel, string>;
  /** The Select's placeholder and the Comboboxes' search text: "Select a province", "Search sectors". */
  placeholder: Record<LocationLevel, string>;
  /** The hint of a level waiting for the one above: "Choose a district first". */
  chooseFirst: (parentLabel: string) => string;
  /** Shown in a list with no places: "No sectors listed for Rulindo". */
  none: (levelLabel: string, parentName: string) => string;
};

export const defaultLocationSelectText: LocationSelectText = {
  label: { province: "Province", district: "District", sector: "Sector", cell: "Cell", village: "Village" },
  placeholder: { province: "Select a province", district: "Search districts", sector: "Search sectors", cell: "Search cells", village: "Search villages" },
  chooseFirst: (parent) => `Choose a ${parent.toLowerCase()} first`,
  none: (level, parent) => `No ${level.toLowerCase()} listed for ${parent}`,
};

/** The text prop: any word, per level. */
export type LocationSelectTextInput = {
  label?: Partial<Record<LocationLevel, string>>;
  placeholder?: Partial<Record<LocationLevel, string>>;
  chooseFirst?: (parentLabel: string) => string;
  none?: (levelLabel: string, parentName: string) => string;
};

/** A place's name in the language asked for, else English, else Kinyarwanda, else the first given. */
export function locationName(node: LocationNode, language: LocationLanguage = "en"): string {
  if (typeof node.name === "string") return node.name;
  return node.name[language] ?? node.name.en ?? node.name.rw ?? Object.values(node.name)[0] ?? node.value;
}

export type LocationSelectProps = Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "defaultValue" | "onChange" | "disabled" | "name"> & {
  /** The question: "Where do you live?", "Address of the workplace". */
  legend: React.ReactNode;
  /** One sentence under the legend: "As on your National ID". */
  hint?: React.ReactNode;
  /** The group's error, under the fields: "Choose the sector where you live". The levels named in errors draw border-error. */
  error?: React.ReactNode;
  /** The levels in error (each draws border-error): { sector: true }; the others stay plain. Without it, every level draws the group's error. The message is the group's error. */
  invalidLevels?: Partial<Record<LocationLevel, boolean>>;
  /** The places: the provinces, each with its districts, and so on down to villages. The service's reference data. */
  data: LocationNode[];
  /** The deepest level asked for: district, sector, cell or village (default). */
  depth?: LocationDepth;
  /** The language of the place names: en (default), rw or fr. */
  language?: LocationLanguage;
  /** The chosen values (controlled). Pair with onValueChange. */
  value?: LocationValue;
  /** The values at first (uncontrolled). */
  defaultValue?: LocationValue;
  /** Called with every level's value after a change; the levels under the changed one are emptied. */
  onValueChange?: (value: LocationValue, changed: LocationLevel) => void;
  /** Field names prefix: each level is sent as `${name}-province`, `${name}-district` ... */
  name?: string;
  /** Every level must be answered: no marks. Without it the legend ends with "(Optional)". */
  required?: boolean;
  /** Disables every level. */
  disabled?: boolean;
  /** sm 36, md 40 (default), lg 48, for every level. */
  size?: ControlSize;
  /** The words, from the translation files. */
  text?: LocationSelectTextInput;
};

/** A Rwandan address as Province, District, Sector, Cell and Village, each chosen from the level above. */
export const LocationSelect = React.forwardRef<HTMLFieldSetElement, LocationSelectProps>(function LocationSelect(
  { legend, hint, error, invalidLevels, data, depth = "village", language = "en", value: valueProp, defaultValue, onValueChange, name, required = false, disabled = false, size = "md", text: textProp, className, id, ...props },
  ref,
) {
  const text: LocationSelectText = {
    label: { ...defaultLocationSelectText.label, ...textProp?.label },
    placeholder: { ...defaultLocationSelectText.placeholder, ...textProp?.placeholder },
    chooseFirst: textProp?.chooseFirst ?? defaultLocationSelectText.chooseFirst,
    none: textProp?.none ?? defaultLocationSelectText.none,
  };
  const auto = React.useId().replace(/:/g, "");
  const base = id ?? `${auto}-location`;
  const [inner, setInner] = React.useState<LocationValue>(defaultValue ?? {});
  const value = valueProp ?? inner;
  const levels = LEVELS.slice(0, LEVELS.indexOf(depth) + 1);

  // The chosen node at each level, and the options of each level from its parent's children.
  const chosen: Partial<Record<LocationLevel, LocationNode>> = {};
  const options: Partial<Record<LocationLevel, LocationNode[]>> = {};
  let list: LocationNode[] | undefined = data;
  for (const level of levels) {
    options[level] = list ?? [];
    const node: LocationNode | undefined = list?.find((n) => n.value === value[level]);
    chosen[level] = node;
    list = node?.children;
  }

  const change = (level: LocationLevel, next: string) => {
    const at = LEVELS.indexOf(level);
    const updated: LocationValue = {};
    for (const l of LEVELS.slice(0, at)) if (value[l]) updated[l] = value[l];
    if (next) updated[level] = next;
    // Every level under the changed one is emptied: its old place is not inside the new one.
    if (valueProp === undefined) setInner(updated);
    onValueChange?.(updated, level);
  };

  return (
    <Fieldset ref={ref} id={id} {...props} legend={legend} hint={hint} error={error} required={required} disabled={disabled} data-component="location-select" className={className}>
      <div className="grid grid-cols-1 gap-16 sm:grid-cols-2">
        {levels.map((level, i) => {
          const parent = i > 0 ? levels[i - 1] : null;
          const waiting = parent !== null && !chosen[parent];
          const label = text.label[level];
          const fieldName = name ? `${name}-${level}` : undefined;
          // With invalidLevels only the levels named draw the error; without it every level follows the group.
          const invalid = invalidLevels ? Boolean(invalidLevels[level]) : undefined;
          const parentName = parent && chosen[parent] ? locationName(chosen[parent]!, language) : "";
          const levelHint = waiting && parent ? text.chooseFirst(text.label[parent]) : undefined;
          if (level === "province") {
            return (
              <Select
                key={level}
                id={`${base}-${level}`}
                data-level={level}
                label={label}
                size={size}
                placeholder={text.placeholder.province}
                name={fieldName}
                autoComplete="address-level1"
                required={required}
                invalid={invalid}
                value={value.province ?? ""}
                onValueChange={(v) => change("province", v)}
              >
                {(options.province ?? []).map((n) => (
                  <SelectItem key={n.value} value={n.value}>
                    {locationName(n, language)}
                  </SelectItem>
                ))}
              </Select>
            );
          }
          return (
            <Combobox
              key={level}
              id={`${base}-${level}`}
              data-level={level}
              label={label}
              hint={levelHint}
              size={size}
              disabled={waiting}
              required={required}
              placeholder={text.placeholder[level]}
              name={fieldName}
              invalid={invalid}
              options={(options[level] ?? []).map((n) => ({ value: n.value, label: locationName(n, language) }))}
              emptyMessage={!waiting && !(options[level] ?? []).length ? text.none(label, parentName) : undefined}
              value={value[level] ?? ""}
              onValueChange={(v) => change(level, v)}
            />
          );
        })}
      </div>
    </Fieldset>
  );
});
