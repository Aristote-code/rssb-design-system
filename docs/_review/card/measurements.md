# Card: measurements (AlignUI | Untitled | RSSB)

Internal review file. Reference values measured from the local extracts only (`reference/`, never the live sites), with `jq` over the anatomy files; RSSB values measured in the browser on `/components/card/fixtures` (port 3353, asserted by `scripts/tests/card.test.mjs`). Comparison image: `reference-compare.png` (source `compare.html`).

AlignUI v1.2 has **no card component** (`reference/alignui/INDEX.md`, "Card: none in AlignUI v1.2 base components"). Its card-like surfaces are measured instead: the styled container of the vertical tab menu and the notification surface; for selectable options it only has radio and checkbox rows with a description (no card).

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Sources | `ui-tab-menu-vertical/catalogue/03-styled-container.anatomy.json` (node 2), `ui-notification/catalogue/03-with-action.anatomy.json` (open overlay), `ui-radio/catalogue/04-with-advanced-label.tsx.txt` | `components-metrics/catalogue/02-simple`, `05-metrics-icon-actions-01.anatomy.json`; `components-card-headers/catalogue/01-card-header-example.anatomy.json`; `components-section-footers/catalogue/05-section-footer-card.anatomy.json`; `components-radio-groups/catalogue/05-radio-button.anatomy.json`, `02-icon-card`, `06-checkbox` | `registry/ui/card.tsx` |
| Fill | white | white | `bg-surface` (outline), `bg-subtle` (subtle) |
| Edge | 1px inset ring, neutral 235 | 1px inset ring (`lab(90.95)` ≈ #e4e7ec) | 1px `border-default` (#e4e7ec light), real border; subtle: transparent |
| Shadow | `0 1px 2px rgba(10,13,20,.03)` | `0 1px 2px rgba(0,0,0,.05)` (metric card); none on radio cards | none (D-CA2) |
| Radius | 16 | 12 (metric card, radio card) | `radius-lg` 12 |
| Padding | 10 (container), 14 (notification) | 20 (metric card, 1440); radio card 16; footer 16 / 20 | `space-24` from 640 up, `space-16` below (`responsive`); `space-16` (`md`). Measured from the outer edge, edge included |
| Gap between parts | 8 (heading to list) | 8 (simple metric), 20 (icon to content) | `space-8` (D-CA3) |
| Title | 12/16/500 upper case (container label); notification 14/20/500 | card header 16/24/600; metric label 14/20/500 | `CardTitle md` `content-bold` 16/24/700; `lg` `feature-bold` 24/32 |
| Description | notification 14/20/400, 4 under the title | 14/20/400, 2 under the title | `caption-regular` 14/20 `text-secondary`, 4 under the title |
| Eyebrow | 12/16/500 upper case, muted (the container's "SETTINGS") | none | `caption-medium` 14/20/500 `text-secondary`, sentence case, 4 above the title (D-CA4) |
| Header action | notification close 20 at the end | buttons 36 tall at the end, top-aligned, gap 12; kebab | one action at the end, top-aligned; a Button `sm` is 36 (size parity) |
| Footer | notification link buttons 20 tall, 10 under | link "View report" right-aligned under a divider (padding 16 / 20); section footer link left, buttons right | `CardFooter`, 16 under the content (gap 8 + 8), start-aligned, wraps; Button `tertiary` `sm` (D-CA5) |
| Big figure | none | 30/38/600 | `hero-bold` 28/36 (DESIGN role "dashboard total") |
| Radio card padding | (no card) | 16 | 16 from the outer edge (`space-16` minus the edge at the sides, `space-8` minus the edge top and bottom, plus the option row's own 8) |
| Radio card gap | (rows 12 apart) | 12 | 12, automatic inside a RadioGroup / CheckboxGroup; your grid's gap otherwise |
| Control in the card | radio 16 + label 14/20 + description 12/16, 4 apart | radio 16 at the start, 8 to the text; label 14/20/500, description 14/20/400 | the RSSB Radio or Checkbox as it is: md 20, 12 to the text, label `content-accent` 16/24, description `caption-regular` 2 under; sm 16, 8 to the text |
| Chosen card | n/a | 2px brand ring, white fill, filled radio | checked control + `bg-primary-subtle` + 1px `border-selected` (no width change) + description `text-primary` (D-CA7) |
| Hover | n/a | not measured (no states recorded on Pro examples) | link and selectable cards: edge `border-strong`; static cards: none |
| Focus | n/a | (Pro iframe, not measured) | link card: 2px `border-focus` ring 2px round the card; selectable: the control's own ring |
| Dark | none (light-only docs) | per example | both themes, colours from tokens; checked by `card.test.mjs` and `check:contrast` |

## Where RSSB departs, and why

- **No shadow** (both references add an xs shadow): D-CA2 and the benchmark (white page, shadows do not read in dark, `shadow-float` means floating).
- **Padding 24 on wide screens** (Untitled metric 20, radio cards 16): RSSB canonical card padding 24 and D-CA3; 16 below 640 matches Untitled's phone padding. Selectable cards keep Untitled's 16 everywhere (a list of options, Carbon and Untitled agree).
- **Title 700 instead of 600**: DM Sans in RSSB has no 600; `content-bold` is the card title role in DESIGN.md.
- **Description 4 under the title** (Untitled 2, AlignUI 4): 2 is not a spacing step outside dense components; 4 is AlignUI's value.
- **Footer without a divider** (Untitled metric card): RSSB canonical has none and D-CA5 does not ask for one; the 16 gap separates it.
- **Footer action is a tertiary Button**, so its label sits 12 in from the content edge (the Button's own padding); Untitled uses a padding-less link button. RSSB has no link-button component (see report).
- **Chosen card is tinted with a 1px edge** (Untitled: 2px ring, no tint): D-CA7, so the edge never changes width and the tint gives a second cue next to the checked control.
- **Control 20 / 16px text** (Untitled 16 / 14px): the RSSB Radio and Checkbox at md, reused unchanged, so a card option reads like every other RSSB option.
