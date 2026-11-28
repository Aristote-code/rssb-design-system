# Tag: measurements

Sources: `reference/alignui/ui-tag/catalogue/07-dismissable.*` (+ `source/tag.tsx.txt`), `reference/untitledui/components-tags/catalogue/02-sizes-example`, `03-close-x-example.anatomy.json`, `05-checkbox-example`, `reference/untitledui/source/components/base/tags/`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Height | 24 | sm 22, md 24, lg 28 | sm 28, md 36 (control-sm-height) |
| Radius | 6 (rounded-md) | 6 | 8 (radius-md) |
| Edge | ring 1 stroke-soft | ring 1 primary border | 1px border-strong |
| Fill | white (stroke) / weak-50 (gray) | white | bg-surface; selected bg-primary-subtle + border-selected |
| Label | 12/16 500 | 12–14 500 | 14/20 500 (caption-medium) |
| Padding x | 8 | 8–10 | sm 8, md 12 (end 4 / 8 before the ×) |
| × button | 16 icon, no own box | 12–14 icon in 16–20 box, hover fill, focus ring | sm 20 / md 24 box, close 16, hover bg-muted, own focus ring, target 28 / 40 |
| Selection | — | checkbox inside the tag | toggle button aria-pressed + tick-circle |
| Group | — | react-aria TagGroup (label, list) | TagGroup: role=group + aria-label, ul, gap 8, focus management |
