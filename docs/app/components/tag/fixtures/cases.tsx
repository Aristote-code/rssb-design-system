"use client";

import * as React from "react";
import { Tag, TagGroup, type TagSize } from "@/registry/ui/tag";

/** Test fixture (not in the nav, not indexed): every Tag kind x size x state, one per [data-case] cell. */
const SIZES: TagSize[] = ["sm", "md"];

function RemoveList() {
  const [items, setItems] = React.useState(["Gasabo", "Kicukiro", "Nyarugenge"]);
  const [removed, setRemoved] = React.useState<string[]>([]);
  return (
    <div data-case="remove-list" data-removed={removed.join(",")}>
      <TagGroup label="Chosen districts">
        {items.map((d) => (
          <Tag
            key={d}
            onRemove={() => {
              setItems((all) => all.filter((x) => x !== d));
              setRemoved((r) => [...r, d]);
            }}
          >
            {d}
          </Tag>
        ))}
      </TagGroup>
    </div>
  );
}

export function TagCases() {
  const [log, setLog] = React.useState("");
  return (
    <main id="main" className="flex flex-col gap-24 bg-page px-16 py-24 text-primary">
      <h1 className="text-heading-4">Tag fixtures</h1>
      {SIZES.map((size) => (
        <section key={size} aria-label={`Size ${size}`} className="grid gap-12">
          <h2 className="text-content-bold">Size {size}</h2>
          <div className="flex flex-wrap items-center gap-8">
            <div data-case={`removable-${size}`}>
              <Tag size={size} onRemove={() => setLog((l) => `removed ${size} #${Number(l.split("#")[1] ?? 0) + 1}`)}>
                Gasabo
              </Tag>
            </div>
            <div data-case={`off-${size}`}>
              <Tag size={size} onSelectedChange={(v) => setLog(`toggled ${size} ${v}`)}>
                Overdue
              </Tag>
            </div>
            <div data-case={`on-${size}`}>
              <Tag size={size} defaultSelected onSelectedChange={() => {}}>
                Paid
              </Tag>
            </div>
            <div data-case={`icon-${size}`}>
              <Tag size={size} leadingIcon="location" onRemove={() => {}}>
                Gasabo
              </Tag>
            </div>
            <div data-case={`disabled-removable-${size}`}>
              <Tag size={size} disabled onRemove={() => setLog("removed disabled")}>
                Year: 2026
              </Tag>
            </div>
            <div data-case={`disabled-on-${size}`}>
              <Tag size={size} disabled defaultSelected onSelectedChange={() => setLog("toggled disabled")}>
                Paid
              </Tag>
            </div>
          </div>
        </section>
      ))}
      <p data-case="log" role="status">
        {log}
      </p>
      <section aria-label="Groups" className="grid gap-12">
        <h2 className="text-content-bold">Groups</h2>
        <RemoveList />
        <div data-case="long" lang="fr" className="w-sidenav-width">
          <TagGroup label="Filtres actifs">
            <Tag text={{ remove: () => "Retirer Secteur" }} onRemove={() => {}}>
              Secteur : organisations non gouvernementales
            </Tag>
          </TagGroup>
        </div>
        <div data-case="attrs">
          <Tag id="tag-attrs" title="District" className="ms-8" onRemove={() => {}} text={{ remove: () => "Remove the Gasabo district" }}>
            Gasabo
          </Tag>
        </div>
      </section>
    </main>
  );
}
