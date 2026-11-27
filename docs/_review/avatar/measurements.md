# Avatar: AlignUI | Untitled | RSSB (internal review, not linked from the docs)

Measured from the local extracts only (`reference/README.md`). Values in px.

Sources:
- AlignUI v1.2: `reference/alignui/ui-avatar/catalogue/03-size.anatomy.json`, `04-text-content.anatomy.json`, `05-placeholder.anatomy.json`, `catalogue/source/avatar.tsx.txt` (size → text class table), `12-composition.light-1440.png`.
- Untitled UI: `reference/untitledui/components-avatars/catalogue/07-placeholder-example.anatomy.json`, `08-initials-example.anatomy.json`, `05-company-logo-example.*`, source `reference/untitledui/source/components/base/avatar/avatar.tsx` (styles table, `rounded` prop, outline).
- RSSB: `docs/registry/ui/avatar.tsx`, measured by `docs/scripts/tests/avatar.test.mjs` on `/components/avatar/fixtures`.

| | AlignUI | Untitled | RSSB | Why RSSB differs |
|---|---|---|---|---|
| Sizes | 20, 24, 32, 40, 48, 56, 64, 72, 80 | 24, 32, 40, 48, 56, 64 (xs–2xl) | 16, 24, 32, 40, 48, 64 (2xs–xl), default 40 | D-AV1: six sizes, no 56; 16 for dense table cells (Primer) |
| Default | 80 in docs | md 40 | md 40 | as Untitled |
| Shape, person | circle | circle | circle (radius-full) | |
| Shape, organisation | circle (company placeholder art) | `rounded={false}`: rounded-md square | radius-sm at 16/24, radius-md from 32 | D-AV2 |
| Initials count | 2 at every size | 2 at every size (OR) | 0 at 16, 1 at 24, 2 from 32 | D-AV3: two 14px letters do not fit 24; Untitled's 12px at 24 is under RSSB's smallest readable style |
| Initials 24 | label-xs | 12/18/600 | 14/20/700 (caption-bold), one letter | RSSB type ramp has no 12/600 |
| Initials 32 | label-sm | 14/20/600 | 14/20/700 caption-bold | nearest RSSB style |
| Initials 40 | label-md | 16/24/600 | 16/24/700 content-bold | |
| Initials 48 | label-lg | 18/28/600 | 16/24/700 content-bold | no 18 bold style |
| Initials 64 | title-h5 (24/32/500) | 24/32/600 | 24/32/700 feature-bold | |
| Fill | bg-soft-200 rgb(235,235,235) | bg-tertiary ≈ #f5f5f5 | bg-avatar (#e4e7ec light, #414e62 dark) | one step darker than the bg-muted UserChip it sits in |
| Initials colour | static-black / tint per colour | text-quaternary | text-secondary (6.80:1 / 5.56:1) | 4.5:1 at 14px |
| Edge | none | 0.5 outline black/16 inset | none | no RSSB hairline token; fill alone separates it on surfaces |
| Fallback icon | full-bleed illustration | user icon 16/20/24/28/32/32 | user / building 16 (16–32), 20 (40), 24 (48, 64) | D-AV3; RSSB icon sizes are 16/20/24 |
| Icon colour | currentColor of the tint | fg-quaternary | text-secondary (inherits) | one checked pair (text-secondary on bg-avatar) |
| Colour per person | yes (gray, yellow, blue, sky, purple, red) | no | no, one neutral fill | D-AV3 |
| Status dot / badge | status, notification, brand logo | online dot, verified tick, company badge | none | D-AV4 |
| Image | `<img>` covers | `<img>` then initials, icon on error | same: image covers fill + initials, falls back on error | |
| Accessible name | alt on image | alt on image | role="img" + aria-label=name; `decorative` → aria-hidden | one name whichever content shows |
