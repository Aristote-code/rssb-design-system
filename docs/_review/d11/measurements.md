# D11 Extras: measurements

Measured from the local extracts only (`reference/alignui/…`, `reference/untitledui/…`). RSSB column = what the registry ships.

## Slider (`ui-slider/catalogue/source/slider.tsx.txt`, `components-sliders/catalogue/04-top-floating.anatomy.json`)

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Row | h-4 (16) | 24 | control-md-height 40 (touch target) |
| Track | h-1.5 (6), bg-soft-200, radius full | 8, radius full | 8 (`h-8`), `bg-muted` (ProgressBar track), radius full |
| Range | primary-base | brand fill | `bg-primary` |
| Thumb | 6 dot + 5 white border = 16, shadow-toggle-switch | 24, 2px brand border, white | 24 (`size-avatar-24`), `border-selection-mark-width` (2) `border-primary`, `bg-surface`, `shadow-subtle` |
| Value label | dark tooltip over the thumb | bordered label over the thumb, padding 6/8 | `valueLabel="tooltip"`: `bg-raised` + `border-default` + `shadow-float`, padding 4/8, caption-medium; default `inline` at the end of the label line |
| Number field | none | none | `input`: the RSSB field box md beside the track (best-practice addition) |

## Rating (`ui-rating/catalogue/04-rating-bar-star…`, `components-rating-badge-and-stars/catalogue/02-rating-stars-example.anatomy.json`)

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Star | 20, filled yellow | 20, 0 gap, warning yellow | 16 / 20 / 24 by size; bold star `text-icon-brand` filled, linear `text-icon-default` empty (no yellow token; bold = selected per DESIGN.md) |
| Input target | the star | n/a (display) | control height of the size: 36 / 40 / 48 |
| Value | figure beside | figure beside | figure + "(128 reviews)" read-only; a word per value (`labels`) for the input |

## Tree view (`components-tree-views/catalogue/04-advanced-sm.anatomy.json`)

| Part | Untitled | RSSB |
|---|---|---|
| Row | 32 tall, 2 apart, radius 6, hover fill | 36 (sm) / 40 (md), radius-md, `hover:bg-subtle`; selected `bg-primary-subtle` |
| Chevron | 16 in a 24 box | 16 in a 24 box (`size-avatar-24`), turns 90° |
| Checkbox | 16 tri-state | the RSSB Checkbox box (`CheckboxIndicator`), sm 16 / md 20 |
| Icon | 16 folder, linear | optional linear 16 / 20 |
| Indent and guide | 24 per level, 1px line | `ms-16` + `border-s border-default` + `ps-8` (25 per level) |

## Signature pad

No AlignUI or Untitled signature component. Built from the field box (border-soft, hover border-primary, error border-error), radius-lg as a large field, the 5:2 proportion of a signature line, and Untitled's text editor footer (message start, actions end).

## Photo capture

Built on RSSB FileUpload (itself measured in `docs/_review/file-upload/measurements.md`): AlignUI `ui-file-upload` and Untitled `components-file-uploaders`. The viewfinder is the RSSB Modal md.

## Rich text editor (`components-text-editors/catalogue/03-default-md.anatomy.json`)

| Part | Untitled | RSSB |
|---|---|---|
| Toolbar | above the box, 12 apart from it, 32 icon buttons, dividers | above the box, 4 apart, Button ghost sm (36), border-default dividers |
| Box | textarea, radius 8, 1px border, padding 12/14 | field box: radius-md, border-soft, shadow-control, padding 12 |
| Footer | "964 characters left" | Textarea's count "880/1,000" at the end, hint at the start |

## Carousel (`components-carousels/catalogue/02-carousel-md.anatomy.json`)

| Part | Untitled | RSSB |
|---|---|---|
| Frame | 640 x 400, radius 12, clipped | radius-lg, `aspect` video / photo / square / auto |
| Arrows | 36 white circles, 16 from the edge, 20 icons | Button outline sm iconOnly (36), `inset-x-12` |
| Dots | 8 dots, 12 apart, in a white pill 24 tall at bottom 16 | 24 targets with 8 dots (WCAG 2.5.8) in a `bg-surface` pill, `bottom-12`; current 16 wide `bg-primary` |

## Video player (`components-video-players/catalogue/03-video-player-md.anatomy.json`)

| Part | Untitled | RSSB |
|---|---|---|
| Frame | 560 x 315 (16:9), radius 8 | radius-lg, border-default, 16:9 / 16:10 / square |
| Big play | 64 translucent circle, 20 white icon | 64 `bg-raised` + `shadow-float`, 24 icon in `text-icon-strong` (readable over any frame, both themes) |
| Controls | overlaid on a gradient, 32 buttons, white icons | a bar under the picture on `bg-surface`, Button ghost sm: no colour depends on the video (both themes pass contrast) |
