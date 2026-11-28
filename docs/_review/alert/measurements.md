# Alert measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/ui-alert/catalogue/08-large.{tsx.txt,light-1440.png}`, `reference/alignui/source/.../components/ui/alert.tsx`, `reference/alignui/ui-banner/catalogue/02-variant-error.light-1440.png`, `reference/untitledui/components-alerts/catalogue/05-floating-error.light-1440.png`, `08-full-width-default.light-1440.png`.

| Part | AlignUI (large) | Untitled (floating / full width) | RSSB |
|---|---|---|---|
| Fill | tinted (light / lighter) or filled or white stroke | white + border (floating); grey bg-secondary (full width) | tinted `bg-<status>-subtle` (DESIGN.md: banners use the subtle tints) |
| Padding | 14 / 16 bottom (`p-3.5 pb-4`) | 16 | 16 (`space-16`) inline; 12 x 16 (24 from sm) banner |
| Radius | 12 (`rounded-xl`) | 12 | `radius-lg` inline; 0 banner |
| Icon | 20, status colour | 20 in a featured ring | 20, status text colour, D-C1 icons |
| Icon to text | 12 (`gap-3`) | 12 | 12 |
| Title | 14 medium (label-sm) | 14 semibold | 14 bold (`caption-bold`) |
| Message | 14 regular | 14 regular | 14 regular (`caption-regular`) |
| Title to message | 4 | 4 | 4 |
| Actions | link buttons, 10 below | link buttons, 12 below | link Buttons sm, 12 below |
| Close | 20 icon, top right | 20 icon, top right | ghost icon Button sm, pulled into the padding |
| Banner | full width row, actions at end | full width, title inline with text, outline + primary sm buttons at end | same as Untitled; actions wrap under the text below 640 |
