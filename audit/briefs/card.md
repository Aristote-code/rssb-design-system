# Card: component brief

Wave C2 (display). A bounded surface that groups the content about one thing (a claim, a dependant, a contribution period) on the page. Code name `Card` with slots; file `docs/registry/ui/card.tsx`. Daniel asked to rename the component "Container" (audit §1, DRAFT - DANIEL note); the default here keeps `Card` (open question 1).

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `2146:314` Card | CARDS `20:43`, canonical, published | **Wins.** Padding 24, gap 8, eyebrow + title + description, `bg` white, 1px `Neutrals200` edge, `Shadow - Subtle`. Fully bound to variables. |
| `2146:10891` Card / With Action | CARDS, canonical | **Wins** for the footer action slot ("Learn more →"). |
| `2146:10898` Card / Selected | CARDS, canonical | **Wins** for the selected state (Primary50 fill, Primary edge). |
| `560:14178` Card (10 variants: Size Small/Medium/Large × Style Default/Shadow/Border/Hover) | DRAFT - DANIEL `68:324` | Draft. Adds two ideas kept here: a media slot (180px image, `Image/Default`) and a horizontal "Small" layout (icon beside title). Its values lose to canonical (20 padding, 15 gap, radius 16, `#FCFBFE` fill, remote `Indigo`/`Text/Body` styles). |
| `427:15296` Card/Small, `427:15310` Card/medium, `427:15324` Card/Large (4 variants each: Plain, Shadow, Border, Border/Shadow) | DRAFT - DANIEL | Empty container shells. Source for the style axis only: plain fill, shadow, border. |
| `429:14557` Cards, `263:6944` / `424:15248` Containers | DRAFT - DANIEL (file map) | Documentation frames around the drafts; not read further. |

Canonical wins because it is published, bound to variables and on the 4px grid (recheck: "No alignment issues found in the three cards").

## 2. Anatomy

```
<Card>                 section/article/div, vertical stack
  ├─ <CardMedia>?      image or illustration, top (or leading in horizontal layout)
  ├─ <CardHeader>
  │    ├─ <CardEyebrow>?   category line (dot + label)
  │    └─ <CardTitle>      heading element (h2–h4 by outline)
  ├─ <CardDescription>?    supporting copy
  ├─ (any content)         definition lists, figures, badges
  └─ <CardFooter>?         actions: Buttons or a link
```

## 3. Props / variants

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"default" \| "outline" \| "subtle"` | `"default"` | `default` = canonical (edge + subtle shadow). `outline` = edge only, for cards in dense grids or inside panels. `subtle` = quiet fill, no edge or shadow, for a group inside another card (Daniel's Plain). Daniel's Shadow-only style is dropped: in dark the shadow does not read, so every raised card keeps an edge (DESIGN Elevation). |
| `padding` | `"md" \| "lg"` | `"lg"` | `lg` `space-24` (canonical), `md` `space-16` (compact lists, mobile). |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | `horizontal` puts `CardMedia` beside the content (Daniel Size=Small). Stacks to vertical below `MISSING: breakpoint-sm`. |
| `selected` | `boolean` | `false` | Only for a selectable card (see §7). Canonical `Card / Selected`. |
| `asChild` | `boolean` | `false` | Make the whole card a link (one destination only). |
| `CardTitle` `as` | `"h2" \| "h3" \| "h4"` | `"h3"` | Element by document outline; style by `CardTitle size`. |
| `CardTitle` `size` | `"md" \| "lg"` | `"md"` | `md` `content-bold` (canonical), `lg` `feature-bold` (Daniel, panel titles). |

Figma's separate components `Card`, `Card / With Action` and `Card / Selected` become one `Card` with optional `CardFooter` and `selected` (recheck C-3).

## 4. Sizes and spacing

| Part | Token | Figma canonical | Figma Daniel |
|---|---|---|---|
| Padding | `space-24` (`padding="lg"`), `space-16` (`md`) | 24 (`Spacing/m`) | 20, 8 |
| Gap between parts | `space-8` | 8 (`Spacing/s`) | 15, 16, 20 |
| Header to footer extra gap | `space-8` (footer has `space-8` top margin via gap stack: total 16) | 8 | 15 |
| Eyebrow dot | `MISSING: status-dot` = 8, `radius-full` | 8x8 ellipse | none |
| Eyebrow dot to label | `space-4` | 4 (`Spacing/xs`) | |
| Media radius | `radius-md` | | 8 |
| Media height | content-driven (aspect ratio), no token | | 180 fixed |
| Horizontal media box | `MISSING: avatar-40` reused, or icon `icon-24` in a 40 box | | 40x40 image |
| Radius | `radius-lg` | 10 (`Radius/m`) | 16 |
| Edge width | `border-width` | 1 | 1 |
| Selected edge width | `border-width` (no change on select) | 1.5 (C-1) | 1.5 |
| Footer button size | Button `size="sm"` | 14/20 text link | Button Medium |

Width: fills its grid column; no fixed width (Figma 360 / 400 / 610 / 1260 are documentation widths).

## 5. States

| State | Figma | Brief |
|---|---|---|
| Default | yes | yes |
| Hover | Daniel `Style=Hover` `1849:29208` only | only when the whole card is a link (`asChild`) or selectable |
| Focus-visible | no | added: ring on the card (link card) or on the control inside (selectable card) |
| Selected | `2146:10898` | yes, `selected` |
| Disabled | no | not supported (a card is not a control) |
| Loading | no | use `Skeleton` inside the card (`spinner-progress.md`) |
| Empty | no | use `EmptyState size="sm"` inside the card |

## 6. Colour per state

| Part | Default | Hover (link/selectable) | Selected | Dark notes |
|---|---|---|---|---|
| Fill | `bg-surface` (`subtle`: `bg-subtle`) | unchanged | `bg-primary-subtle` | `bg-surface` neutral-800 on `bg-page` neutral-900 |
| Edge | `border-default` (`subtle`: none) | `border-strong` | `MISSING: border-selected` (light {primary-600}, dark {primary-300}) | `bg-primary` edge would be 1.72:1 on dark surfaces, so a new token |
| Shadow | `shadow-subtle` (`default` only) | unchanged | unchanged | |
| Eyebrow label | `text-link` | | `text-link` (7.80:1 / 8.44:1 on `bg-primary-subtle`) | |
| Eyebrow dot | `bg-primary` (decorative) | | | |
| Title | `text-primary` | | `text-primary` | |
| Description | `text-secondary` | | `text-primary` (DESIGN: `text-muted` and `text-secondary` are not checked on `bg-primary-subtle`; Daniel's Hover style also turns body text black) | |
| Selected mark | | | `tick-circle` `icon-20` in `text-link` colour, top-right | non-colour cue |
| Focus ring | | `border-focus` 2px, 2px offset | | |

Contrast: `text-secondary` on `bg-surface` 8.43:1 (light); `border-strong` 5.03:1 light, 4.81:1 dark on the raised edge, so hover is visible without colour alone.

## 7. Behaviour and accessibility

Three uses, three element patterns:

1. **Static card**: `<section aria-labelledby={titleId}>` or `<article>` when it is a self-contained item in a list. Actions inside are ordinary Buttons/links.
2. **Link card** (`asChild` with one `<a>`): the whole card is one link, its accessible name is the title (other text via `aria-describedby`). No other interactive element inside (no nested Buttons). Hover and focus apply to the card.
3. **Selectable card** (`selected`): the card is a styled label of a real radio or checkbox (Radio/Checkbox from the form-controls briefs): one choice of plan, one employer. Space toggles, arrows move between radio cards (native radio group). `aria-checked` comes from the input, never from the card. The tick icon and the edge are the visible cues; colour alone is not enough.

Responsive: cards fill grid columns; `orientation="horizontal"` stacks below `MISSING: breakpoint-sm`; `padding="lg"` may drop to `md` on mobile (layout choice, documented, not automatic).

## 8. Content

- Title names the thing, not the type: "Medical claim CLM-2026-0142", not "Claim card".
- Eyebrow: a category in sentence case ("Medical insurance"), not upper case.
- Description: one or two sentences of plain language; numbers and dates in the body, not in the title.
- Footer action: verb + noun ("View claim", "Pay contribution"), one primary at most per view, so card actions are usually `tertiary` or `ghost`.

Examples:
- Contribution summary: eyebrow "Pension", title "November 2026 contribution", body "RWF 45,000 due by 15 December", footer `<Button variant="tertiary" size="sm" trailingIcon="arrow-right" asChild><a>Pay contribution</a></Button>`.
- Dependant: title "Uwase Diane", description "Daughter · Born 12 March 2015", `Badge` "Active".
- Selectable: "Pay with mobile money" / "Pay by bank transfer" radio cards.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Name | "Card" (canonical); "Container" requested by Daniel | `Card` | open question 1 |
| Radius | 10 (`Radius/m`), Daniel 16 | `radius-lg` (12) | PROPOSALS §5, open Q7 of audit; T4 radius scale |
| Three separate components | | one `Card` + slots + `selected` | C-3 |
| Selected edge 1.5px | | `border-width` (1px), plus tick icon | C-1: weight jump on select |
| Selected edge `Primary` | | `MISSING: border-selected` | dark 3:1 |
| "Learn more →" text arrow | glyph | Button `tertiary` `sm` with `trailingIcon="arrow-right"` | C-2, §8 #39 |
| Eyebrow 12/16 700 upper case "CATEGORY" | no 12px style | `caption-bold` sentence case | no 12px token (§8 #23); DESIGN Writing |
| Description `Neutrals500` | `text-muted` value | `text-secondary` | DESIGN role table: descriptions |
| Daniel: fill `#FCFBFE` / `#F9F8FD` (Primary00/10) | | `bg-surface` / `bg-subtle` | §8 #8 drops these tints |
| Daniel: border `Primary100` | 1.45:1 | `border-default` (decorative) or `border-strong` (hover) | §8 #30 |
| Daniel: unstyled shadow X5 Y5 blur 14 spread 7 black 5% | | `shadow-subtle` | §8 #29 |
| Daniel: gaps 15/20, padding 20 | | `space-16`/`space-24` | §8 #11 |
| Daniel: title `Indigo` `#0E0E2C`, body `Text/Body` `#4A4A68` (remote styles) | | `text-primary`, `text-secondary` | recheck C4 |
| Daniel: icon-only Secondary button with arrow | | footer Button with a label | DESIGN: every action is named |

## 10. Open questions

1. **Card or Container?** Daniel asked to rename the component "Container". Default `Card` (the canonical Figma name, the published name, and what web developers expect); "Container" would clash with layout containers. Confirm, or rename in Figma and code together.
2. **Edge plus shadow by default?** Canonical draws both. Default keeps both for `variant="default"`; drop the shadow if the team wants flatter screens.

## 11. Renders

- `../shots-2/2146-314@2x.png`, `../shots-2/2146-10891@2x.png`, `../shots-2/2146-10898@2x.png` canonical.
- `shots/560-14178@2x.png` Daniel's Card set (transparent background renders black).
- `shots/427-15296@2x.png`, `shots/427-15310@2x.png`, `shots/427-15324@2x.png` Daniel's style shells.
