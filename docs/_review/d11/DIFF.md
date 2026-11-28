# D11 Extras: intentional differences from the references

| Component | Reference | RSSB | Why |
|---|---|---|---|
| Slider | Untitled/AlignUI rows 16–24 tall | 40 tall row | touch target; the whole track takes a press |
| Slider | thumbs overhang the track ends | thumbs travel 12 in from each end | nothing paints outside the field (preview-centre, 390) |
| Slider | no number field | `input` number field beside the track | exact figures and keyboard/low-dexterity users |
| Rating | yellow stars | bold star in `icon-brand`, linear in `icon-default` | no yellow token; DESIGN.md: bold marks the selected state |
| Rating | stars only | a word per value beside the stars | meaning is not stars or colour alone |
| Tree view | 32 rows | 36 (sm) / 40 (md) | size parity with controls |
| Tree view | Untitled checkbox | the RSSB Checkbox box (`CheckboxIndicator`) | one checkbox look in the system |
| Rich text editor | icons for every tool | List and Numbered as words | the free Iconsax set has no list icons (gap) |
| Rich text editor | font, size, colour, align, image, AI tools | bold, italic, lists, link only | scope: claim notes and officer comments |
| Carousel | 8 px dots | 24 targets with 8 dots | WCAG 2.5.8 target size |
| Carousel | light grey inactive dots | `icon-default` dots | the inactive dots stay visible (3:1) |
| Video player | controls on a gradient over the picture, white icons | a `bg-surface` bar under the picture | contrast never depends on the video; both themes |
| Video player | translucent play circle | `bg-raised` + `shadow-float` circle | readable over any frame |
