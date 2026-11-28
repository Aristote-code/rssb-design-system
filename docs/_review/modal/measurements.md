# Modal measurements (internal)

Sources: `reference/alignui/ui-modal/catalogue/02-with-header.{open-1440.png,tsx.txt}`, `reference/alignui/source/alignui-nextjs-typescript-starter/components/ui/modal.tsx`; `reference/untitledui/components-modals/catalogue/{04-destructive-stacked-left-aligned,05-horizontal,15-input-field}.light-{1440,390}.png`, `reference/untitledui/source/components/application/modals/modal.tsx`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Width | 400 (max-w-[400px]) | 400 stacked, 544 horizontal | sm 440 / md 576 / lg 640 (dialog-*-width tokens) |
| Radius | 20 | 16 (sm:rounded-2xl), 12 on phones | 16 radius-xl |
| Padding | sections p-20, header py-16 px-20 | 24 (16 on phones) | 24, 16 below 640 |
| Title | 14/20 500 | 16/24 600 | highlight-medium 18/24 500 |
| Description | 12/16 | 14/20 | caption-regular 14/20 text-secondary |
| Title to description | 4 | 4 | 4 |
| Icon | 40 round, ring, 20 icon, left of title | 48 featured icon above title | 48 round holder above title, 24 icon (EmptyState holder) |
| Header to body | divider + 20 | about 20 | 24 |
| Text to footer | divider + 16 | 32 | 32 (24 under a scrolling body) |
| Footer buttons | 2 full width, gap 12 | stacked: 2 equal, gap 12; horizontal: end, gap 12 | sm and centred: equal; md/lg: end; gap 12; Button md 40 |
| Close | compact ghost, top-16 right-16, 20 icon | close button sm 36, top-12 right-12, 20 icon | Button ghost iconOnly md 40, top-12 end-12, 20 icon |
| Scrim | bg-overlay + blur 10 | bg-overlay/70 + blur 6 | bg-scrim (no blur) |
| Phones | centred, p-16 | docked to the bottom, 16 a side, buttons stacked primary on top | docked to the bottom, 16 a side, buttons stacked primary on top |
| Max height | overlay scrolls | viewport minus padding, whole dialog scrolls | viewport minus 32 a side (16 on phones); body scrolls, header and footer stay |
| Motion | fade + zoom 95 | fade 300 + zoom 95 | fade duration-fast (+ slide up 16 on phones); opacity only under reduced motion |
