# ProgressBar: measurements (AlignUI | Untitled | RSSB)

Internal review file; never linked from the docs. Measured from the local extracts only.

Sources:
- AlignUI v1.2 Progress Bar: `reference/alignui/ui-progress-bar/catalogue/` (`03-with-label`, `04-advanced.anatomy.json`, `source/progress-bar.tsx.txt`).
- Untitled UI Progress indicators: `reference/untitledui/components-progress-indicators/catalogue/` (`02-default`, `03-text-right.anatomy.json`, `04-text-bottom`, source `install/components/base/progress-indicators/progress-indicators.tsx.txt`); file uploader states `reference/untitledui/components-file-uploaders/catalogue/02-progress-bar.light-1440.png`.

| Property | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Track height | 6 (`h-1.5`) | 8 (`h-2`) | sm 4 / md 8 (`progress-sm-height`, `progress-md-height`) |
| Track radius | full (9999px) | 6 (`rounded-md`, measured 6px) | full (`radius-full`) |
| Track colour | `bg-soft-200` rgb(235,235,235) | `bg-quaternary` | `bg-muted` |
| Indicator | `bg-information-base` (or red/orange/green by `color`) | `bg-fg-brand-primary`, `translateX` | `bg-progress` in every status; width = value % |
| Motion | `transition-all duration-300 ease-out` | `duration-75 ease-linear` | `transition-[width] duration-fast ease-standard`, none under reduced motion |
| Label | above, 14/20 500 `text-strong-950` (`04-advanced`: span 14px/20px/500) | none in the component (value only) | above, `caption-medium` 14/20 500 `text-primary` |
| Value | end of the label row, 12/16 400 `text-sub-600` | right of the bar, gap 12, 14/20 500 `text-secondary` (`03-text-right`: dx 12) | end of the label row, `caption-bold` 14/20 700 `text-primary` (D-L3) |
| Label row to bar | 6 (`space-y-1.5`, gap dy 6) | 8 (bottom layout `gap-2`) | 8 (`space-8`) |
| Hint | under the bar, 12/16 `text-sub-600`, 6 below | n/a (uploader: status line with icon above the bar) | under the bar, 8 below, `caption-regular` `text-muted` |
| Success | colour prop only | uploader: bar stays brand, green check + "Complete" | bar stays `bg-progress`; `status-success` + words in `text-success` |
| Error | `color="red"` bar | uploader: red edge, "Failed", "Try again" | bar stays; `status-error` + reason in `text-error` |
| Role | `progressbar` on the indicator, valuenow/valuemax, no name | `progressbar` on the track, valuenow/min/max, no name | `progressbar` on the track, min 0, max 100, now, valuetext, named by the label, described by the hint; outcome in a `role="status"` |
| Width | `max-w-96` (384) in examples | 320 in examples | fills its container; examples at `form` (400) |

Departures: sizes 4/8 (D-L3, Carbon) between the references' 6 and 8; value in caption-bold `text-primary` (D-L3) rather than AlignUI's lighter 12px, which RSSB has no style for; RSSB names the bar (both references leave it unnamed).
