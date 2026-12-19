# Rolling the Button pilot out to the other components

## Steps per component

| # | Step | Tool | Figma calls | Time |
|---|---|---|---|---|
| 0 | Token sync (once for the whole file, not per component): `node scripts/figma-sync-tokens.mjs`, then paste the seven `figma/sync/*.js` | use_figma | 7 (14 to prove a second run is "unchanged") | a few minutes in all |
| 1 | Bring the docs page up to date in code (`app/figma/_components/<id>.tsx`), export with `scripts/figma-export.mjs <id> --shots`, look at every frame | none | 0 | the real work: 1 to 3 hours for a component with variants |
| 2 | Read the page, log the old frames' names, delete them | use_figma | 2 | under a minute |
| 3 | Send the nine docs frames (`figma/<id>/single.html`, selector `[data-frame]`) | html_to_figma + curl | 2 | 106 to 110 s for Button (3.2 MB) |
| 4 | `figma-fix-button-icons.js` (only for components that draw a button with a veil or lit edge) | use_figma | 1 | seconds |
| 5 | `figma-bind-variables.js`, then `figma-dark-check.js` (must be 0 mismatch) | use_figma | 2 | under a minute each |
| 6 | Kit route (`/figma/<id>/kit`), export, check the sheet | none | 0 | 30 to 60 min |
| 7 | Send the kit, fill and run `figma-make-components.js` | html_to_figma + curl, use_figma | 3 | 33 s send for 342 variants, one script run |
| 8 | Check as a designer: instance, properties, axes, long label, Dark; screenshots; remove the check frame | use_figma, get_screenshot | 5 to 6 | 10 min |

The send times are measured; the other times are estimates (use_figma calls were not timed one by one). Button used about 30 Figma calls in Parts B and C, including 3 small test sends of the kit and 4 runs of the component script (one rolled back on an error, three to prove an update in place).

## Generic and Button-specific

Generic, reusable as they are: the token sync, the export, `figma-bind-variables.js`, `figma-dark-check.js`, the kit route (`KITS` map), and `figma-make-components.js` with its data filler (the axes, tokens, sizes and text styles all come from `specs/<id>.spec.json`).

Generic but proven on Button only: the in-place update (variant by name), the focus-ring rebuild, the veil and lit-edge layers, the backdrop for on-brand rows, the hover and press prototype.

Button-specific: `figma-fix-button-icons.js`; the properties (Label, Leading icon, Trailing icon) and the "Link has no box" rule in the filler; the icon-only second set; the lit edge, which only the primary has.

## Hard for components without variants

- Nothing to grid: the script expects Hierarchy, Size and State. A one-look component (divider, skeleton) needs a plain component, no set.
- Composite components (field, table, dialog, card) are nests of other components. They should be built from instances of Button, Input and the rest, which the conversion cannot do: it sends plain layers. That needs a new "swap in instances" step.
- Slots and long content (dialog body, table rows) need instance-swap or slot properties, not text and boolean properties.
- No icon components exist in DS TEST yet, so every icon is a plain layer. Instance-swap needs an icon library first.
- States that are behaviour (open, expanded, sorted) have no tokens table in some specs; the filler would have nothing to bind.

## Proposed batch size

Three components per batch, one builder, in this order: those with variants and a spec token table (badge, tag, input family), then composites once a swap-in-instances step exists. Three keeps the html_to_figma sends to nine and the review to one sitting.

## Known limits (kept, not fixed)

- The CSS lit-edge fade has no Figma equivalent: a flat 1px line.
- The spinner is static in Figma.
- 10 shadows keep their light colour in Dark (no Colour variable holds both values).
- `documentationLinks` is not set: no docs site address was found, so the description carries the path.
