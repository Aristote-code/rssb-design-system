# Stepper measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/ui-vertical-stepper/catalogue/01-overview.*`, `reference/alignui/source/.../vertical-stepper.tsx`, `horizontal-stepper.tsx`, `dot-stepper.tsx`; `reference/untitledui/components-progress-steps/catalogue/06-icon-with-number.*`, `05-icon-with-text.*`, `10-text-with-line.*`. IMISANZU Step set `9361:109949` (220×44) as taste.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Indicator | 20 round, label-xs number | 24 round, 14 semibold number | 24 round (size-icon-24), caption-bold 14 |
| Complete | success-base fill, white check | brand fill, white check | status-success bulk icon in text-success (no solid success fill token) |
| Current | primary fill, row white + shadow | ring + brand number | bg-primary + text-on-primary; vertical row bg-primary-subtle (IMISANZU lavender) |
| Upcoming | white + shadow, text-sub | grey ring, faded text | bg-muted + text-secondary; label text-muted |
| Vertical row | p-8, radius-10, 36 tall, gap 8 between rows | no row; dotted connector | px-12 py-8, radius-md, 40 tall (control-md parity), 4 between rows, no connector |
| Label / description | paragraph-sm 14 | 14 semibold / 14 regular | caption-medium (current caption-bold) / caption-regular |
| Horizontal | indicator + label inline, chevron separators | icons over text, line connectors | indicator + label inline (AlignUI) with line connectors (Untitled), 8 apart |
| Mobile | — (wraps) | stacks | "Step 2 of 5" + label + segmented bar (AlignUI dot stepper idea, progress-sm-height 4) |
