# Badge: component brief

Wave C2 (display). A short, non-interactive label that states the status or category of one thing: a claim, a contribution, a member. Code name `Badge`, file `docs/registry/ui/badge.tsx` (not built yet).

Token names below are from `tokens/tokens.json`. `MISSING: name` marks a value no token covers; every one is listed in `README-display-overlay.md` §6.

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `354:1850` Badge (24 variants) | BADGES `20:17`, canonical | **Wins.** The only canonical badge and the published one (recheck C1). Gives the type list, the two sizes, the radius and the subtle-fill-plus-coloured-label look. |
| `945:2102` Frame 7246 | BADGES `20:17` | Documentation frame for the set; no extra values. |
| `342:1701`, `353:3439`, `353:3578` Badge (24 variants each) | DRAFT - SANDRA `19:16` | Drafts. Used for one decision only: Small is **24** tall and hugs its label (recheck Part 1, "Sandra's duplicate sets"). Everything else is ignored: `Property 3` naming, `Succes` typo, weight 500, the 16px-tall outlier in `353:3439`. |
| `567:17775` (Badge instance) | Progress Indicator `567:16716`, DRAFT - DANIEL | Shows badges being squeezed to 12px tall with 4px text ("Completed"). Not a source of values; evidence that the badge must hug its content and keep a fixed minimum. |

Canonical wins on every value except Small height (24, from Sandra and recheck G6) and the label weight (700, because no text style has 600, audit §8 #24).

Render: `../shots-2/354-1850@2x.png` (canonical).

## 2. Anatomy

```
<Badge>  ── span, inline-flex, hug width
  ├─ icon?   leading Icon (decorative, aria-hidden)
  └─ label   the status word(s)
```

- `Badge` root: one line, never wraps inside; the label can be long in Kinyarwanda and French, so the width always hugs.
- `icon` (optional): a leading `<Icon>` that repeats the meaning of the label (for example `tick-circle` beside "Paid"). Never instead of the label.
- No close button. Figma's hidden `Close Icon` chip (`354:1853`) makes the badge interactive; that is a Tag/Chip, a different component (open question 2).

## 3. Props / variants

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"neutral" \| "primary" \| "success" \| "warning" \| "error"` | `"neutral"` | Meaning, not colour. Figma Type → code: Neutral → `neutral`, Primary → `primary`, Success → `success`, Warning → `warning`, Destructive → `error` (Button keeps `destructive` for actions; a status is an error, not an action). Secondary-Purple: not carried over (open question 1). |
| `size` | `"sm" \| "md"` | `"md"` | Figma Size Small → `sm`, Medium → `md`. `sm` for table cells and dense lists, `md` for headers and cards. |
| `icon` | `IconName` | none | Leading icon, drawn at `icon-16`. Decorative. |
| `children` | `ReactNode` | required | The label text. |
| `className` | `string` | | Layout only, as for Button. |

Not carried over: `Filled` (True/False). Filled badges ship later or not at all (open question 3): white on the Figma warning and success fills fails 4.5:1, and there are no strong status fill tokens.

## 4. Sizes and spacing

| Part | `sm` | `md` | Figma (canonical) |
|---|---|---|---|
| Height | `MISSING: badge-sm-height` = 24 | `MISSING: badge-md-height` = 32 | Small 28, Medium 32 (max height bound to remote `h-8`) |
| Padding x | `space-8` | `space-12` | 16 / 8 / 16 asymmetric (G1) |
| Padding y | `space-0` (height centres the label) | `space-0` | 4 or 8 (G5: 8 overflows the 32 box) |
| Icon box | `icon-16` | `icon-16` | `MDS-Public-TW-Chip` 12 / 10 (hidden) |
| Icon to label | `space-4` | `space-4` | 6 or 8 (variant gap), 10 (`Frame 7253`) |
| Label style | `label-xs` (10/16/700) | `caption-bold` (14/20/700) | 10/20/600 and 14/24/600, no style |
| Radius | `radius-sm` | `radius-sm` | 4 (bound to `Spacing/xs`, §8 #12) |
| Width | hug | hug | fixed 89 / 120 on 23 of 24 (G2) |

`sm` is 24 with `space-4` above and below a 16px line, so `MISSING: badge-sm-height` could be dropped in favour of padding `space-4` if the design owner prefers no new token; `md` 32 cannot be reached from a 20px line and the spacing scale (it needs 6), hence the height token, in the same way Button uses `button-*-height`.

## 5. States

Static display: no hover, focus, pressed, disabled or loading. Figma has none (no `State` property) and none are added. A badge that needs any of these is a Button or a Tag.

## 6. Colour per variant

Fill and label are pairs the token notes already allow. Contrast measured with the light and (proposed) dark values.

| Variant | Fill | Label and icon | Light | Dark | Figma (canonical) |
|---|---|---|---|---|---|
| `neutral` | `bg-muted` | `text-primary` | 16.51:1 | 11.97:1 | fill `#E4E7EC` (Neutrals200), label `#10161D` (14.67:1) |
| `primary` | `bg-primary-subtle` | `text-link` | 7.80:1 | 8.44:1 | `#EBE9F9` / `#3725C7` (7.80:1), same values |
| `success` | `bg-success-subtle` | `text-success` | 5.76:1 | 8.76:1 | `Success200` / `Success700` **2.58:1, fails** |
| `warning` | `bg-warning-subtle` | `text-warning` | 6.32:1 | 9.15:1 | `Warning100` / `#CC8801` **2.56:1, fails** |
| `error` | `bg-error-subtle` | `text-error` | 5.68:1 | 6.74:1 | `#FEE7E7` / `#C20A0A` (5.33:1); fill snaps to error-50 |

- No border on any variant (Figma has none). On a `bg-subtle` or `bg-muted` surface the `neutral` badge blends; put it on `bg-surface` or use `primary`.
- The icon takes the label colour (currentColor). `text-link`, `text-success`, `text-warning` and `text-error` are text tokens; using them on an icon beside their own text is a usage-note extension, proposed in the README (§6.3).
- **Status is never colour alone.** The label word is required; the icon is optional and repeats it.

## 7. Behaviour and accessibility

- Element: `<span>`. Not focusable, no role. Screen readers read the label in reading order.
- If the badge sits away from what it describes (for example at the end of a table row), the row or cell text gives the context; do not add `aria-label` to the badge.
- A number-only badge (a count) needs its noun: render `2` with a visually hidden " new" or put the count inside the parent's accessible name (side navigation does this, see `side-navigation.md`).
- Icon: `aria-hidden`.
- Responsive: no change; it hugs its label at every width. Long labels never truncate; the parent wraps.

## 8. Content

- One to three words, sentence case, no full stop: "Paid", "Overdue", "In review".
- A state or a category, never an action ("Pay now" is a Button) and never a date (Figma's "Friday, 18 July" sample is text, not a badge).
- Same word for the same state everywhere: the claims list, the claim page and the notification all say "In review".
- Room for translation: "In review" is "En cours d'examen" in French, more than twice as long; Kinyarwanda strings come from the translation files and are often longer too. The badge must hug.

Examples:
- Claim status: `<Badge variant="success" icon="tick-circle">Approved</Badge>`, `<Badge variant="primary">In review</Badge>`, `<Badge variant="error">Rejected</Badge>`.
- Contribution month: `<Badge variant="success">Paid</Badge>`, `<Badge variant="warning">Due 15 Dec</Badge>`, `<Badge variant="error">Overdue</Badge>`.
- Member: `<Badge variant="neutral">Dependant</Badge>`, `<Badge variant="success">Active</Badge>`, `<Badge variant="warning">Suspended</Badge>`.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Label weight | 600 (no style has it) | 700 via `label-xs` / `caption-bold` | audit §8 #24; recheck X4 |
| Label line height | 20 (Small), 24 (Medium) | 16 / 20 | Text styles; G6 |
| Small height | 28 | 24 | Sandra's drafts; recheck G6, Part 3 #4 |
| Padding | 16/8 asymmetric; Warning 8/8 | `space-8` / `space-12` symmetric | G1 (labels 4px off centre) |
| Width | fixed 89 / 120 | hug | G2, G3 (labels overrun), G4 (half-pixel labels follow) |
| Medium Filled padding y 8 in a 32 box | | height token, padding 0 | G5 |
| Text wrapper `Frame 7253` gap 10 | | removed (icon gap `space-4`) | G8 |
| Close chip 12x12, padding 2.25, icon 7.5 | | removed from Badge | G7; becomes a Tag (open question 2) |
| Radius bound to `Spacing/xs` | | `radius-sm` | §8 #12 |
| Fills hard-coded on 20 of 24 | | semantic tokens | §8 #22 |
| Warning label `#CC8801`, Success label `#15A65E` | 2.56:1, 2.58:1 | `text-warning`, `text-success` | §8 #35, 8.1 #10, #12 |
| Filled Warning/Success white label | 2.96:1, 3.16:1 | Filled not shipped | 8.1 #11, #13 |
| Neutral fill Neutrals200 | | `bg-muted` (neutral-100) | `bg-muted` is the chip/tag token; neutral-200 is a border value |
| Destructive fill `#FEE7E7` (98% opacity) | | `bg-error-subtle` (`#FCF1F1`) | §8 #6 near-duplicate |
| Remote `x` icon in all 24 (C8) and remote `h-8` max height (C5) | | not used | X1 |
| Set layout ragged | | n/a in code | G9 |

## 10. Open questions

1. **Secondary-Purple.** No token family covers `#5521B5` / `#F6F5FF` (PROPOSALS §3 left the Secondary palette out). Drop it (default here), or add two new tokens for a non-status category colour (for example `MISSING: bg-accent-subtle` / `MISSING: text-accent`, light from Secondary50 / Secondary `#5521B5`, 8.55:1)?
2. **Removable tags.** Figma's hidden close icon implies a removable filter tag. Build a separate `Tag` component (interactive, with a remove Button) when filters arrive? Default: yes, separate, not part of Badge.
3. **Filled badges.** Ship `emphasis="strong"` for `primary` only (`bg-primary` + `text-on-primary`, 9.33:1), or not at all (default)? Strong success and warning need dark labels or new 800-step fills.

## 11. Renders

- `../shots-2/354-1850@2x.png` canonical set.
- `shots/567-16716@2x.png` misuse of squeezed badges inside the progress drafts.
