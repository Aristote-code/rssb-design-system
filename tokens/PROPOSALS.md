# RSSB tokens: proposals to review

Every value in `tokens.json` that is **not** an exact value from the RSSB Figma file, with the reason and the audit row it comes from. Everything not listed here is copied exactly from Figma (`audit/audit.md` section 2 and 3, corrected by `audit/recheck.md` Part 1). `docs/scripts/validate-tokens.mjs` fails if a light primitive differs from Figma, or a token has its own dark value, without being named in this file.

Audit references: "8 #n" = `audit.md` section 8 row n; "8.1 #n" = the contrast table; "C", "B", "I", "F-" ids = `recheck.md`.

Decisions D1 to D4 and the T4 defaults are already locked; they are cited, not re-proposed.

This file is the only place that records where a value came from. The `usage` notes in `tokens.json` and the docs pages say only where and how a token is used.

## 1. Dark theme (all proposed; nothing dark exists in Figma)

Figma has one mode only (recheck Part 4). Every dark value below is a proposal (decision D2). Primitives keep the same value in both themes; only semantic tokens and shadows switch. Each text pair is at least 4.5:1 and each border, focus ring and icon at least 3:1 on every surface its usage note names (`npm run check:contrast`, lowest dark text pair 4.81:1, lowest dark mark 4.44:1).

| Token | Light (Figma primitive) | Dark (proposed) |
|---|---|---|
| `text-primary` | neutral-900 `#10161d` | neutral-50 `#f9f9fb` |
| `text-secondary` | neutral-600 `#414e62` | neutral-300 `#ced2da` |
| `text-muted` | neutral-500 `#637083` | neutral-400 `#97a1af` |
| `text-disabled` | neutral-500 `#637083` (was neutral-400, 2.61:1; see section 11) | disabled-grey `#868686` (was neutral-500) |
| `text-link` | primary-600 `#3725c7` | primary-300 `#afa8e9` |
| `text-link-hover` | primary-700 `#2c1e9f` | primary-200 `#c3beee` |
| `text-error` | error-700 `#c20a0a` | error-300 `#f98686` |
| `text-warning` | warning-800 `#805102` | warning-300 `#ffdd99` |
| `text-success` | success-800 `#0d703f` | success-300 `#a3f2cb` |
| `bg-page` | white `#ffffff` | neutral-900 `#10161d` |
| `bg-surface` | white `#ffffff` | neutral-800 `#1a222c` |
| `bg-raised` | white `#ffffff` | neutral-700 `#2a3442` |
| `bg-subtle` | neutral-50 `#f9f9fb` | neutral-800 `#1a222c` |
| `bg-muted` | neutral-100 `#f2f4f7` | neutral-700 `#2a3442` |
| `bg-primary-hover` | primary-700 `#2c1e9f` | primary-500 `#4c3bcd` |
| `bg-primary-pressed` | primary-800 `#1c1364` | primary-700 `#2c1e9f` |
| `bg-primary-subtle` | primary-50 `#ebe9f9` | primary-900 `#110b3c` |
| `bg-error-subtle` | error-50 `#fcf1f1` | error-900 `#490404` |
| `bg-warning-subtle` | warning-50 `#fff6e6` | warning-900 `#4d3101` |
| `bg-success-subtle` | success-50 `#e8fcf2` | success-900 `#084326` |
| `border-default` | neutral-200 `#e4e7ec` | neutral-600 `#414e62` (was neutral-700, the same as `bg-raised`; see 12.8) |
| `border-strong` | neutral-500 `#637083` | neutral-400 `#97a1af` |
| `border-focus` | primary-600 `#3725c7` | primary-300 `#afa8e9` |
| `border-error` | error-600 `#f20d0d` | error-400 `#f76e6e` |
| `icon-default` | neutral-500 `#637083` | neutral-400 `#97a1af` |
| `icon-strong` | neutral-700 `#2a3442` | neutral-200 `#e4e7ec` |
| `shadow-subtle` | `0px 4px 30px 0px #1519310d` (Figma "Drop Shadow", section 22) | `0px 4px 30px 0px #00000066` (black 40%: a near-black shadow does not read on dark surfaces) |
| `shadow-float` | `4px 4px 26px 0px #3725c71a` | `4px 4px 26px 0px #00000080` (black 50%: an indigo tint does not read on dark surfaces) |
| `shadow-focus-ring` | 2px `#ffffff` gap + 2px `#3725c7` ring | 2px `#10161d` gap + 2px `#afa8e9` ring (page colour + `border-focus`, dark) |

`bg-primary` (primary-600) and `text-on-primary` (white) are the same in both themes: white on `#3725c7` is 9.33:1.

The Button state fills and the pressed Destructive label added with the Button component are listed with their light and dark values in section 9.

## 2. The semantic layer itself (new structure, Figma values)

Figma has no semantic tokens (audit 8 #9 proposes adding `text/*`, `bg/*`, `border/*`). All 28 semantic tokens (`text-*`, `bg-*`, `border-*`, `icon-*`) are new names. Their **light** values are aliases of Figma primitives, chosen as follows:

- Text on light surfaces uses the 700/800 steps so it passes 4.5:1 (audit 8 #35): `text-error` = error-700 instead of Error/Error (4.34:1, 8.1 #1, #19); `text-muted` = neutral-500 as the minimum grey (Neutrals400 text is 2.61:1, 8.1 #21).
- `border-strong` = neutral-500 for borders that identify a control (audit 8 #36; Neutrals200/300 are 1.24 and 1.52:1). `border-default` = neutral-200 stays for decorative dividers (audit 8 #30).
- `border-focus` = primary-600, 9.33:1 on white (audit 8 #21).
- `bg-primary-hover` = primary-700 (Figma hover hard-codes the same value, `#2C1E9F`).
- `text-link-hover` = primary-700 (light) / primary-200 (dark): link text on hover, kept separate from `bg-primary-hover` because one value cannot be both a fill under white text and readable text on dark surfaces (review round 2). At least 7.15:1 on every surface it is read on, in both themes.
- `bg-primary-pressed` = primary-800 (Figma has no Pressed state, audit 8 #19).
- Subtle status fills use the 50 steps.
- `icon-default`, `icon-strong`: new roles so icons meet 3:1 (8.1 #52).

## 3. Primitive values that are not exact Figma values

| Token | Value | Figma | Reason | Audit row |
|---|---|---|---|---|
| `warning-300` | `#ffdd99` | `#FFE3B4` (Warning/Warning300, 257:52207) | Figma 300 is an exact duplicate of 200; the swatch label documents `#FFDD99`. | 8 #3, recheck Part 3 #23 |
| `neutral-600` | `#414e62` | none (no Neutrals600) | Fills the gap in the neutral scale. Value taken from the remote Figma paint style `Neutral Gray/600` (181:430). Used as `text-secondary` (8.43:1 on white). | 8 #8 |
| `neutral-700` | `#2a3442` | `#10161D` (Neutrals/Neutrals700, 90:3660) | Figma 700 duplicates Base Black. That value moves to `neutral-900` (below) and 700 becomes a real step between 600 and 800. | recheck C3, Part 3 #15; 8 #1, #8 |
| `neutral-800` | `#1a222c` | none | New step for dark surfaces (`bg-surface` dark). | 8 #8 (complete scales); D2 |
| `primary-800` | `#1c1364` | none | primary-600 at 50% brightness. `bg-primary-pressed` (light). | 8 #8, #19 |
| `primary-900` | `#110b3c` | none | primary-600 at 30% brightness. `bg-primary-subtle` (dark). | 8 #8; D2 |
| `error-800` | `#790707` | none | error-600 at 50% brightness; completes the scale. Not referenced by a semantic token yet. | 8 #8 |
| `error-900` | `#490404` | none | error-600 at 30% brightness. `bg-error-subtle` (dark). | D2 |
| `warning-800` | `#805102` | none | The Warning800 the audit asks for: text at least 4.5:1 on warning tints (6.32:1 on warning-50, 5.86:1 on warning-100). warning-600 at 50% brightness. | 8 #35 |
| `warning-900` | `#4d3101` | none | warning-600 at 30% brightness. `bg-warning-subtle` (dark). | D2 |
| `success-800` | `#0d703f` | none | The Success800 the audit asks for: 5.76:1 on success-50, 5.03:1 on success-200. success-600 at 50% brightness. | 8 #35 |
| `success-900` | `#084326` | none | success-600 at 30% brightness. `bg-success-subtle` (dark). | D2 |

New tokens that carry an exact Figma value under a new name (not proposals of value, listed so the renames can be reviewed):

- `neutral-900` = `#10161d`: Figma `Base/Base Black` (90:3459). Also absorbs `Neutrals/Neutrals700` (90:3660) and the stray `#0A0A0B` variable (339:6765). T4 default; recheck C3.
- `white` = `#ffffff`: Figma `Base/Base White`; the remote `White` and `white` styles merge into it. T4 default; 8 #2.
- `brand-navy` = `#213672`: hard-coded on the RSSB Logo (no Figma variable). Decision D1; 8 #40.

Left out on purpose (not tokens): `Primary/Primary00` and `Primary10` (near-white draft tints, 8 #8), the Secondary purple palette (not in the T5 list; Badge Secondary-Purple uses it, see open questions), the Orange row and remote `Gray/*`, `Neutral Gray/*`, `Indigo`, `Text/Body` styles (T4 defaults, 8 #5, #7), Kwivuza, EjoHeza, Ishema and Imisanzu palettes (D3), and `brand-gold` `#F1AE1D` (audit 8 #40 proposes it; not in the T5 list).

## 4. Type

| Token | Value | Figma | Reason | Audit row |
|---|---|---|---|---|
| `highlight-medium` | 18 / **24px** / 500 | 18 / 120% (21.6px) / 500 | The only style with a % line height; px line heights only. 24 rather than 22 keeps it on the 4px grid. | recheck C10, Part 3 #19; 8 #27 |
| `label-xs` | 10 / 16 / 700 | no style (59 layers use 10/16 Bold unstyled) | New style for button tags, small badges, counters. T4 default. | 8 #23; audit 4 |
| `button-sm-label`, `button-md-label` | 14 / 20 / 700 | canonical Button labels 14/20 700 (no style applied) | Component styles; values equal `caption-bold`. Weight 700 follows the canonical Button `354:1501`; Sandra's published draft uses 500. | 8 #15, #23; D4 |
| `button-lg-label` | 16 / 24 / 700 | 16/20 on Primary Large, 14/20 on other Large types | One label size per button size. Equals `content-bold`. | 8 #15; recheck B4; D4 |

Not carried over: the 13 `Mobile/*` styles (T4 default "one type ramp, mobile ramp later"; their 20.52 and 15.96 line heights would round to 20 and 16, 8 #26), and the badge-only weight 600 (8 #24). Figma line heights that are off the 4px grid are kept as they are, because they are exact Figma values: `display-2` 100, `heading-1` 70, `heading-4` 38.

## 5. Spacing and radius

| Token | Value | Figma | Reason | Audit row |
|---|---|---|---|---|
| `space-0` | 0px | none | Needed for fixed-height controls (button padding-y). | 8 #10 scale; T4 default |
| `space-12` | 12px | none (12px hard-coded 37 times) | The missing step. | 8 #10 |
| `radius-md` | 8px | no radius variable has 8 (102 hard-coded 8px radii; `Spacing/s` bound as radius) | Control radius. | D4; 8 #13 |
| `radius-lg` | 12px | `Radius/m` = 10 (Card, Modal buttons, Empty State) | 10 is off the 4px grid; 12 is the T4 radius scale step. | 8 #13; T4 default; open question 7 |
| `radius-full` | 9999px | `Radius/Round` 999, remote `rounded-full` 9999, hard-coded 100 | One "fully round" token. | 8 #14; recheck C5 |

Renamed only (exact Figma values): `space-2` (Spacing/xxs), `space-4` (xs), `space-8` (s), `space-16` (sm and base merged), `space-24` (m), `space-32` (ml), `space-40` (l), `space-48` (xl), `space-64` (xxl), numeric names per 8 #10; `radius-sm` 4 (Radius/s), `radius-xl` 16 (Radius/ml). Dropped: `Radius/sm` 6 (the Input default radius moves to 8, recheck I1), the unnamed `339:7101` (10) and `339:7095` (6) variables (recheck C6; off grid, 8 #11).

## 6. Shadows

| Token | Value (light) | Figma | Reason | Audit row |
|---|---|---|---|---|
| `shadow-subtle` | `0px 4px 30px 0px #1519310d` | Now the IMISANZU "Drop Shadow" exactly (section 22); was the library's Shadow - Subtle snapped to the grid | | G7 |
| `shadow-float` | `4px 4px 26px 0px #3725c71a` | Shadows/Shadow - Float: x **2** y **2**, blur 26, `#3725C7` 10% | Offsets snapped to the 4px grid (2 rounds up to keep the diagonal light direction); blur and colour unchanged. | recheck F-S3; 8 #29 |
| `shadow-focus-ring` | 2px `#ffffff` + 2px `#3725c7` | none (Selected rings are 3px `#D7D3F4`, `#EBEEF5`, `#FEE7E7`) | New focus-ring style, 2px ring in Primary with a 2px offset. | 8 #21, #29 |

Dark shadow values: section 1. The remote `Shadow/xs`, `Shadow/xl` and `Drop Shadow/xs` styles are not tokenised (the T5 list names only the two local styles plus a focus ring); audit 8 #29 proposes a 3-step elevation set if they are wanted.

## 7. Button component tokens

| Token | Value | Figma today | Audit row |
|---|---|---|---|
| `button-sm-height` / `button-md-height` / `button-lg-height` | 36 / 40 / 48px | S 36, M 40, L 44, 52 or 56 by type and state | D4; 8 #15; recheck B1 |
| `button-sm-padding-x`, `button-md-padding-x`, `button-lg-padding-x` | 16px | 16 on most variants, 14 on 8 Hover variants | recheck B2, B3. 12 for Small is not supported by the audit (Figma Small uses `Spacing/sm` 16), so all sizes use 16. |
| `button-sm-padding-y`, `button-md-padding-y`, `button-lg-padding-y` | 0px | 8 or 16 depending on construction | recheck B3 (fixed height, padding 0/16, label centred) |
| `button-sm-gap`, `button-md-gap`, `button-lg-gap` | 8px | 8, and 10 on Primary S Default and Disabled | 8 #15; recheck B5 |
| `button-radius` | 8px | 8px hard-coded | D4 |
| `button-sm-icon` / `button-md-icon` / `button-lg-icon` | 16 / 20 / 20px, written as aliases of `icon-16` / `icon-20` / `icon-20` (T7e; they were aliased to the spacing steps) | spinner frame 24, arrow icon varies | T5 spec; recheck B7 (16px spinner) |
| `button-*-label` | see section 4 | | |

## 8. Docs-only (not RSSB tokens)

`docs/scripts/chrome-map.mjs` maps the docs site's own variables onto the RSSB tokens. A few chrome-only roles point at primitives instead of semantic tokens (inverse button, code syntax colours, the callout accent border, a stronger decorative border), the chrome keeps its AlignUI-measured spacing, radius and type sizes where they are off the RSSB scale, and its shadows and dialog scrim use neutral-900 or black with alpha. None of these are proposed as RSSB tokens.

## 9. Added with the Button component (T6)

The Button needs a hover, pressed and disabled step for every variant (audit 8 #19: Figma has no Pressed state, Disabled exists on Primary only, and Hover exists only as hard-coded fills). These tokens did not exist after T5. Every pair below is checked by `npm run check:contrast` (section "BUTTON PAIRS", read from `docs/registry/ui/button.tsx`): labels at least 4.5:1 on their fill in every enabled state, disabled labels at least 3:1.

### 9.1 Hover, pressed, focus, motion (round 1)

| Token | Light | Dark (proposed) | Used for | Reason |
|---|---|---|---|---|
| `bg-muted-hover` | neutral-200 `#e4e7ec` | neutral-600 `#414e62` | Outline Pressed fill | One step stronger than `bg-muted` (the Outline Hover fill). |
| `bg-error-subtle-pressed` | error-100 `#fccfcf` | error-800 `#790707` | Destructive Pressed fill | No Figma Pressed state; the next tint after the Hover fill (`bg-error-subtle`). |
| `text-error-pressed` | error-800 `#790707` | error-300 `#f98686` | Destructive label while pressed | `text-error` (error-700) on error-100 is 4.48:1, just under 4.5:1, so the pressed label goes one step darker (8.10:1). Dark keeps `text-error`'s value (4.76:1 on error-800). |
| `border-width` | 1px | same | Outline and Destructive button border | Figma strokes are 1px (inside); this names the value. |
| `focus-ring-width` | 2px | same | Focus outline width | Audit 8 #21 (2px ring, 2px offset); the same values `shadow-focus-ring` encodes. |
| `focus-ring-offset` | 2px | same | Gap between control and focus outline | As above. |
| `duration-fast` | 150ms | same | Button colour transitions | Figma has no motion values. 150ms is the docs site's existing hover duration. Off under prefers-reduced-motion. |
| `ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | same | Button colour transitions | Figma has no motion values; the common "standard" curve, also used by the docs chrome. |

### 9.2 Secondary, Tertiary and Disabled (round 2, after the user's review)

The user asked for: Tertiary as its own variant; Disabled tinted per variant (a faded version of each variant's colours, Figma's Primary500 disabled tint as the model), label at least 3:1; and a dark Secondary that does not look disabled.

| Token | Light | Dark (proposed) | Used for | Reason |
|---|---|---|---|---|
| `bg-secondary` | neutral-100 `#f2f4f7` | neutral-600 `#414e62` | Secondary fill | Light is the Figma Secondary fill (`Neutrals/Neutrals100`). Dark was `bg-muted` (neutral-700), which read as disabled; one step lighter. Its own token so chips and other `bg-muted` users keep their value. |
| `bg-secondary-hover` | neutral-200 `#e4e7ec` | neutral-700 `#2a3442` | Secondary Hover fill | Light is the Figma Secondary Hover fill (`Neutrals/Neutrals200`). Both themes darken on hover; in dark a lighter hover (neutral-500) would leave the focus ring at 2.30:1 on the fill. |
| `text-on-secondary` | primary-600 `#3725c7` | primary-100 `#d7d3f4` | Secondary and Tertiary label | Light is the Figma Secondary label (`Primary/Primary`, 8.46:1). Dark was primary-300 on neutral-700; now brighter, 5.83:1 on neutral-600. Tertiary uses it too, so its enabled label (primary-100 in dark) stands clearly apart from the disabled one (primary-400); `text-link` (primary-300) was too close. |
| `text-on-secondary-hover` | primary-700 `#2c1e9f` | primary-100 `#d7d3f4` | Secondary and Tertiary label on hover and press | 9.45:1 / 8.70:1 on the Secondary hover fill; 9.79:1 / 12.77:1 on `bg-primary-subtle`; 8.09:1 / 10.94:1 on `bg-primary-subtle-pressed`. |
| `bg-secondary-disabled` | neutral-50 `#f9f9fb` | neutral-700 `#2a3442` | Disabled Secondary fill | A faded Secondary fill. In dark it is the old (dull) Secondary fill, clearly different from the enabled neutral-600. |
| `bg-primary-disabled` | primary-400 `#877cdd` | primary-800 `#1c1364` | Disabled Primary fill | Figma's Primary disabled is Primary500, too close to the enabled Primary600 to read as inactive; primary-400 is the next faded step. Dark: a dim indigo below the page's contrast, so it recedes. |
| `text-on-primary-disabled` | white `#ffffff` | disabled-grey `#868686` | Disabled Primary label | 3.53:1 light, 4.35:1 dark. Dark was primary-400 (round 2), more saturated than the enabled white label; see 9.3. |
| `text-link-disabled` | primary-400 `#877cdd` | disabled-indigo `#84839e` | Disabled Secondary and Tertiary label | Faded indigo: 3.35:1 on neutral-50, 3.53:1 on white; dark 3.43:1 on neutral-700, 4.37:1 on neutral-800, 4.96:1 on neutral-900. Dark was primary-400 (round 2); see 9.3. |
| `text-error-disabled` | disabled-red `#ad7573` (was error-500 until T8 round 3, see 12.6) | disabled-red `#ad7573` | Disabled Destructive label | Faded red: 3.77:1 on white; dark 3.34:1 on neutral-700, 4.25:1 on neutral-800, 4.82:1 on neutral-900. Dark was error-500 (round 2); see 9.3. |
| `border-error-disabled` | disabled-red `#ad7573` (was error-200 until T8 round 3, see 12.6) | error-800 `#790707` | Disabled Destructive border | Decorative; a disabled control is exempt from 3:1. |
| `bg-primary-subtle-pressed` | primary-100 `#d7d3f4` | primary-800 `#1c1364` | Tertiary Pressed fill | Hover uses `bg-primary-subtle`; pressed is one step stronger (label 8.09:1 light, 10.94:1 dark). |

Disabled Outline and Ghost use `text-neutral-disabled` (label) and `border-strong-disabled` (Outline border), added in 9.3. Their light values equal `text-muted` and `border-default`, which round 2 used directly. `text-disabled` stays as it was for other components; on the Button it is replaced because it is under 3:1 on white (2.61:1).

`bg-muted-hover` no longer carries the Secondary Hover fill (now `bg-secondary-hover`); it is the Outline Pressed fill only. The Secondary Pressed fill is `bg-primary-subtle` (no new token).

### 9.3 Dark disabled tones (round 3, after the user's review)

In dark, several disabled labels were more saturated than their enabled labels (primary-400 against primary-100, error-500 against error-300, primary-400 against white), so disabled read as emphasised. Rule, dark theme only, enforced by `npm run check:contrast` ("BUTTON DISABLED FADE"): every disabled label, border and fill has OKLCH chroma no higher than the enabled one and less contrast on what it sits on, while the label stays at least 3:1. No existing primitive met both for every variant, so three muted primitives are proposed. Light values are unchanged.

New primitives (same value in both themes; only dark semantic tokens point at them):

| Token | Value | OKLCH (L / C / h) | Reason |
|---|---|---|---|
| `disabled-grey` | `#868686` | 0.62 / 0 / – | A grey with no hue. The enabled labels it fades (white, neutral-50) have chroma 0 and 0.003, so any RSSB neutral (chroma 0.02–0.04) would be more saturated. |
| `disabled-indigo` | `#84839e` | 0.62 / 0.040 / 287 | Primary hue at lower chroma than primary-100 (0.045), the enabled Secondary/Tertiary label in dark. |
| `disabled-red` | `#ad7573` | 0.62 / 0.071 / 22 | Error hue at half the chroma of error-300 (0.140), the enabled Destructive label in dark. |

New semantic tokens:

| Token | Light | Dark (proposed) | Used for |
|---|---|---|---|
| `text-neutral-disabled` | neutral-500 `#637083` | disabled-grey `#868686` | Disabled Outline and Ghost label (light value as before, was `text-muted`) |
| `border-strong-disabled` | neutral-200 `#e4e7ec` | disabled-grey `#868686` | Disabled Outline border (light value as before, was `border-default`; `border-default` dark neutral-700 has more chroma than the enabled neutral-400 border) |

Dark before → after, with OKLCH chroma and contrast on the disabled fill (lowest surface for transparent buttons):

| Variant | Part | Enabled (C) | Disabled before (C, contrast) | Disabled after (C, contrast) |
|---|---|---|---|---|
| Primary | label | white (0) 9.33:1 | primary-400 (0.142) 4.49:1 | disabled-grey (0) 4.35:1 |
| Primary | fill | primary-600 (0.231) | primary-800 (0.133) | unchanged |
| Secondary | label | primary-100 (0.045) 5.83:1 | primary-400 (0.142) 3.57:1 | disabled-indigo (0.040) 3.43:1 |
| Secondary | fill | neutral-600 (0.037) | neutral-700 (0.029) | unchanged |
| Tertiary | label | primary-100 (0.045) 8.70:1 on raised | primary-400 (0.142) 3.57:1 | disabled-indigo (0.040) 3.43:1 |
| Outline | label | neutral-50 (0.003) 15.26:1 | neutral-400 (0.023) 6.14:1 | disabled-grey (0) 4.41:1 |
| Outline | border | neutral-400 (0.023) 4.81:1 on raised | neutral-700 (0.029) 1.00:1 | disabled-grey (0) 3.46:1 |
| Ghost | label | neutral-50 (0.003) 11.97:1 on raised | neutral-400 (0.023) 4.81:1 | disabled-grey (0) 3.46:1 |
| Destructive | label | error-300 (0.140) 5.26:1 on raised | error-500 (0.207) 3.63:1 | disabled-red (0.071) 3.34:1 |
| Destructive | border | error-400 (0.169) 4.44:1 on raised | error-800 (0.144) 1.11:1 | unchanged |

## 10. Icon sizes (T7f)

Figma has no icon size variable: every one of the 74 icon sets on ICONS is a 24x24 frame, and components scale instances by hand (16 Profile, 15 Tick, 14 info, 20 arrow; recheck I10, D4). The Icon component needs three fixed boxes so agents never pick a size by eye.

| Token | Value | Figma today | Reason | Audit row |
|---|---|---|---|---|
| `icon-16` | 16px | Profile 16x16 in Input, Tick 15x15 in dropdown items, Button Small spinner proposal 16 | Small box for caption-size text and dense rows; equals `button-sm-icon`. The 1.5 stroke on the 24 grid draws at 1px. | recheck I10, D4, B7 |
| `icon-20` | 20px | arrow 20 in Input; ink extent of 45 of the 151 ICONS variants is 20x20 | Default box beside body text; equals `button-md-icon` and `button-lg-icon`. Stroke draws at 1.25px. | recheck I10 ("one 20px icon size for leading/trailing slots"), F-IC1 |
| `icon-24` | 24px | every ICONS frame (24x24, 1.5px stroke) | The drawing grid, for standalone action icons. Stroke draws at 1.5px, the recheck proposal for 24px icons. | recheck F-IC1, §8 #31, #39 |

Strokes scale with the box (the geometry is drawn once on the 24 grid, as in Figma when an instance is resized). Dot marks (the dot of `info-circle`, the dots of `more`) are 2 wide on the 24 grid, as in the source icons and in Figma (the "2.0px vectors" of recheck §7 are these dots).

## 11. Status, info, scrim and disabled text (T7e)

New semantic tokens from existing primitives, so callouts, inputs and modals do not need invented colours. Every text pair is at least 4.5:1 and every border at least 3:1 on each surface its usage note names (`npm run check:contrast`).

| Token | Light | Dark (proposed) | Used for | Contrast (lowest) |
|---|---|---|---|---|
| `text-info` | primary-700 `#2c1e9f` | primary-200 `#c3beee` | Info messages, info callout and badge text | 9.79:1 on primary-50 light; 7.15:1 on neutral-700 dark |
| `bg-info-subtle` | primary-50 `#ebe9f9` | primary-900 `#110b3c` | Info callouts, banners, badges | fill |
| `border-info` | primary-600 `#3725c7` | primary-300 `#afa8e9` | Edge of an info callout | 7.80:1 on primary-50; 5.75:1 on neutral-700 |
| `border-warning` | warning-800 `#805102` | warning-400 `#ffc768` | Edge of a warning callout, warning input | 6.32:1 on warning-50; 7.76:1 on warning-900. warning-700 (2.90:1 on warning-50) is too light |
| `border-success` | success-800 `#0d703f` | success-400 `#76ecb1` | Edge of a success callout, success input | 5.76:1 on success-50; 7.82:1 on success-900. success-700 (2.95:1 on success-50) is too light |
| `bg-scrim` | `#101828b3` (the IMISANZU scrim exactly, section 22; was neutral-900 at 50%) | `#000000b3` (black at 70%; was neutral-900 at 80%, changed in section 12) | The layer behind a modal or drawer | decorative; dark needs more opacity to read over a near-black page |

Info has no hue of its own in Figma (there is no blue scale); it uses the primary indigo, so an info callout reads as RSSB-branded guidance. `border-error` (existing) now also names `bg-error-subtle` for error callouts (3.92:1 light, 5.69:1 dark).

`text-disabled` was neutral-400 (2.61:1 on white), below the 3:1 floor the Button keeps for its disabled labels. It now follows the Button's faded-disabled rule (`text-neutral-disabled`): neutral-500 in light (4.56:1 on neutral-100, 5.03:1 on white) and the hueless `disabled-grey` in dark (3.46:1 on neutral-700, 5.00:1 on neutral-900). In light it equals `text-muted`; a disabled control also shows its faded border or fill and the not-allowed pointer.

## 12. Tokens for the component waves (T8)

One batch for the form, display and overlay/navigation waves, so component workers never edit `tokens.json`. Each value comes from a benchmark decision, which overrides the Figma briefs (`audit/briefs/README-forms.md`, `audit/briefs/README-display-overlay.md` §6) where they differ. Reason files: **F** = `audit/benchmarks/DECISIONS-forms.md`, **D** = `audit/benchmarks/DECISIONS-display.md`, **O** = `audit/benchmarks/DECISIONS-overlay-nav.md`; **B** = the user decision of 2026-11-25 (solid red confirm Button) with Button flag B2 in F. None of these exists in Figma. Every colour pair below is checked by `npm run check:contrast` (from the usage notes and the Button colour table).

### 12.1 Colour

| Token | Light | Dark (proposed) | Used for | Reason | Contrast (lowest) |
|---|---|---|---|---|---|
| `border-primary` | primary-600 `#3725c7` | primary-300 `#afa8e9` | Field edge on hover and focus, open Select; unchecked control edge on hover; in dark the edge of a checked checkbox, radio and on switch | F D-F7, D-F12, D-W1 (README-forms proposal). `border-focus` has the same values but is the focus ring only | 8.87:1 on neutral-50; 5.75:1 on neutral-700 |
| `border-selected` | primary-600 `#3725c7` | primary-300 `#afa8e9` | 1px edge of a selected selectable Card | D D-CA7. Same values as `border-focus`, which stays the focus ring only | 7.80:1 on primary-50; 5.75:1 on neutral-700 |
| `bg-avatar` | primary-75 `#e6e7f7` | primary-800 `#1c1364` | Avatar fill (letter, filled icon) | User 2026-11-28: the RSSB Figma avatar (lavender circle, indigo icon) | letter `text-avatar` |
| `text-avatar` | primary-600 `#3725c7` | primary-200 `#c3beee` | Avatar letter and filled icon | User 2026-11-28: the inner colour a step darker than Figma's `#4b3ed3` | on `bg-avatar` |
| `primary-75` | `#e6e7f7` | `#e6e7f7` | Primitive for the avatar fill | User 2026-11-28: exact Figma avatar fill | — |
| `bg-warning` | warning-700 `#cc8203` | warning-700 | Inner circle of a warning Modal icon | User 2026-11-28: session warning icon amber | `text-on-warning` |
| `text-on-warning` | white `#ffffff` | white | White icon on `bg-warning` (3.11:1) | User 2026-11-28: shell icons white on every tone | on `bg-warning` |
| `bg-success` | success-700 `#15a65e` | success-700 | Inner circle of a success Modal icon | 2026-11-28: success shell must match the other tones (T23 review) | `text-on-success` |
| `text-on-success` | white `#ffffff` | white | White icon on `bg-success` (3.16:1) | User 2026-11-28: shell icons white on every tone | on `bg-success` |
| `bg-progress` | primary-600 `#3725c7` | primary-300 `#afa8e9` | ProgressBar indicator, brand Spinner arc | D D-L3: 3:1 against the `bg-muted` track; `bg-primary` is 1.35:1 on the dark track | 8.46:1 on neutral-100; 5.75:1 on neutral-700 |
| `bg-error` | error-700 `#c20a0a` | error-800 `#790707` | destructive-confirm Button fill | B. Light: error-600 (Figma Error) gives white 4.34:1, so the next step. Dark: error-700 leaves the focus ring at 2.87:1 on the fill and the page gap at 2.89:1, so one step darker (ring 5.20:1) | white 6.28:1 / 11.37:1 |
| `bg-error-hover` | error-800 `#790707` | error-900 `#490404` | its Hover fill | B. Darker on hover in both themes: no lighter red keeps white at 4.5:1 and the dark focus ring at 3:1 | white 11.37:1 / 16.12:1 |
| `bg-error-pressed` | error-900 `#490404` | error-900 `#490404` | its Pressed fill | B. In dark it equals Hover: the red scale has no darker step that still reads as red | white 16.12:1 |
| `bg-error-disabled` | disabled-red `#ad7573` (was error-500 `#f64c4c` in round 1) | disabled-red-dark `#502827` | its Disabled fill | B, the faded-disabled rule in both themes (section 9.3, extended to light in T8 round 2). Light: error-500 was as saturated as the enabled error-700 (OKLCH chroma 0.207) and read brighter than the enabled button; the existing muted `disabled-red` (chroma 0.071) keeps white at 3.77:1 (< 6.28:1 enabled). Dark: the faded-disabled rule (section 9.3) needs a fill with less chroma than error-800 and no more contrast against `bg-page`, `bg-surface` and `bg-raised` than error-800 has (1.60, 1.41, 1.11:1); no red primitive meets it (error-900 is 1.28:1 on neutral-700), so a new muted primitive | label 3.77:1 / 3.45:1 |
| `text-on-error` | white `#ffffff` | white `#ffffff` | destructive-confirm label and spinner | B | 6.28:1 light, 11.37:1 dark |
| `text-on-error-disabled` | white `#ffffff` | disabled-grey `#868686` | its disabled label | B, the faded-disabled rule (section 9.3): hueless, below the enabled contrast, at least 3:1 | 3.77:1 / 3.45:1 |

New primitive (same value in both themes; only the dark `bg-error-disabled` points at it), like the three in section 9.3:

| Token | Value | OKLCH (L / C / h) | Reason |
|---|---|---|---|
| `disabled-red-dark` | `#502827` | 0.33 / 0.060 / 22 | Error hue at well under half the chroma of error-800 (0.144); 1.45 / 1.28 / 1.00:1 on neutral-900 / 800 / 700, so it recedes like the dark disabled Primary fill, and `disabled-grey` reads 3.45:1 on it. |
| `bg-scrim` (changed) | `#10161d80` (unchanged) | `#000000b3` (was `#10161dcc`) | Dialog, sheet and drawer scrim | O D-X3 (README-display-overlay §3): black at 70% in dark | decorative |

### 12.2 Sizes (spacing family)

| Token | Value | Used for | Reason |
|---|---|---|---|
| `control-sm-height` / `control-md-height` / `control-lg-height` | 36 / 40 / 48px | Every single-line control: Button, Input, Select, SearchField, OTP cells, field action squares, selection rows and menu items (minimum) | F D-F9, D-F11, D-M1. One source: `button-sm-height`, `button-md-height` and `button-lg-height` now alias them (`"alias"` in tokens.json, `var(--rssb-control-*-height)` in tokens.css); the values did not change |
| `selection-sm-size` / `selection-md-size` | 16 / 20px | Checkbox and radio box | F D-C3 (README-forms §8) |
| `switch-sm-width`, `switch-sm-height`, `switch-md-width`, `switch-md-height` | 32 / 16 / 40 / 20px | Switch track | F D-W1, D-W2 (README-forms) |
| `menu-min-width`, `menu-max-width`, `menu-max-height` | 192 / 320 / 352px | DropdownMenu content only (a native Select draws its own list) | F D-S5, D-M6; max height 288 → 336 → 352 in 12.8 |
| `avatar-16`, `avatar-24`, `avatar-32`, `avatar-40`, `avatar-48`, `avatar-64` | 16 … 64px | Avatar sizes 2xs … xl | D D-AV1 (six sizes; 56 dropped) |
| `empty-state-media`, `empty-state-media-sm` | 64 / 48px | EmptyState icon holder and illustration slot | D D-E3 |
| `measure-narrow` | 400px | Text width in an EmptyState | D D-E3 |
| `dialog-sm-width`, `dialog-md-width`, `dialog-lg-width` | 440 / 576 / 640px | Dialog widths at `breakpoint-sm` and up | O D-D1 |
| `table-row-comfortable-height`, `table-row-compact-height` | 56 / 44px | Table row minimum heights | O D-T1 |
| `sidenav-width`, `sidenav-collapsed-width` | 272 / 80px | SideNav panel and drawer; collapsed rail | O D-S1, D-S3 |
| `progress-sm-height`, `progress-md-height` | 4 / 8px | ProgressBar track | D D-L3 |
| `progress-circle-sm-size`, `progress-circle-md-size`, `progress-circle-lg-size` | 48 / 80 / 160px | ProgressCircle gauge (ring 4 / 8 / 16) | D6: AlignUI ProgressCircle 48 and 80, Untitled circle progress 160 (xs); no size token between avatar-64 and the dialog widths |
| `logo-height` | 40px | RSSB logo in the SideNav header and top bar | O E2 |

### 12.3 Stroke, breakpoints, stacking

| Token | Value | Used for | Reason |
|---|---|---|---|
| `selection-mark-width` | 2px | Checkbox tick and indeterminate bar, switch-thumb tick (border family: class `stroke-selection-mark-width`) | F D-C1, tokens table (README-forms) |
| `breakpoint-sm` / `breakpoint-md` / `breakpoint-lg` | 640 / 768 / 1024px | The preset's only screens (`sm:`, `md:`, `lg:`); Tailwind's `xl` and `2xl` are gone from the preset | O D-X2, D D-CA3, D-E3 |
| `z-sticky` / `z-overlay` / `z-popover` / `z-toast` | 10 / 40 / 50 / 60 | Stacking order (classes `z-sticky` …); Tailwind's `z-10` … `z-50` are gone from the preset | O D-X1 (popover above overlay, so a menu opened in a Dialog shows) |

### 12.4 Usage notes widened (no new value)

`bg-primary`, `bg-primary-hover`, `bg-primary-disabled`, `text-on-primary`, `text-on-primary-disabled`: primary-filled controls (checked checkbox and radio, on switch; F D-F12, D-W4). `bg-primary-subtle`: highlighted menu item, current nav item and page, selected card; not a checked box (F). `bg-subtle`: disabled fields, verifying OTP cells, never read-only (F D-F8, D-O4). `border-default`: read-only field edge (F D-F8). `text-neutral-disabled`, `border-strong-disabled`, `border-error`: fields and selection controls (F). `icon-default`: off switch thumb (F D-W2). `text-link`, `text-error`, `text-warning`, `text-success`: also icons beside their text; `text-link` no longer names eyebrow labels (D D-C4, README-display-overlay §6.3). `bg-muted`: Skeleton and ProgressBar track (D D-L3, D-L4). `bg-muted-hover`: UserChip hover (D D-AV5), with `text-primary`, `text-secondary`, `icon-default` and `icon-strong` now checked on it. `icon-strong`: also on `bg-primary-subtle` (open Accordion row, O D-A1, D-A2). `text-secondary`: avatar initials on `bg-avatar`. `icon-24`: no longer names the dialog close (O D-X5). `label-xs` and `caption-bold`: no longer Badge labels (D D-B2). `shadow-subtle`: the Card default is an edge, not this shadow (D D-CA2).

### 12.5 Proposed by the briefs and dropped by the benchmarks

| Token | Dropped because | Reason |
|---|---|---|
| `badge-sm-height`, `badge-md-height` | Badge height comes from its line height and `space-2` / `space-4` padding | D D-B2 |
| `bg-accent-subtle`, `text-accent` | No Secondary-Purple badge | D D-B1 |
| `avatar-56` | Six avatar sizes | D D-AV1 |
| `status-dot` | No card eyebrow dot, no avatar status dot | D D-CA4, D-AV4 |
| `scrollbar-thumb` | Native, unstyled scrollbars | D D-SA1 |
| `bg-skeleton` | Skeleton uses `bg-muted` | D D-L4 |
| `accordion-indicator` | Chevron, no disc | O D-X4 |
| `button-xs-*`, a dark read-only fill | No xs Button; read-only has no fill | F tokens table, D-F8, D-F10 |

### 12.6 Disabled fade in light (T8 rounds 2 and 3)

`npm run check:contrast` applies the faded-disabled rule (section 9.3) to both themes: every disabled label, border and fill has OKLCH chroma no higher than the enabled one and less contrast. Neutral rule: when the enabled and the disabled colour both have chroma under 0.04 (greys), a chroma difference is not perceptible and only the contrast condition applies. There is no exception list.

| Token | Light before | Light after | Reason |
|---|---|---|---|
| `text-error-disabled` | error-500 `#f64c4c` (chroma 0.2067, 3.47:1 on white) | disabled-red `#ad7573` (0.0711, 3.77:1) | error-500 was as saturated as the enabled `text-error` (error-700, 0.2067, 6.28:1), so the disabled Destructive label read as emphasised. Dark keeps disabled-red |
| `border-error-disabled` | error-200 `#fa9e9e` (0.1102, 2.01:1) | disabled-red `#ad7573` (0.0711, 3.77:1) | Matches the faded label, as the enabled border matches the enabled label; lower chroma and contrast than the enabled `border-error` (error-600, 0.2448, 4.34:1). Decorative, exempt from 3:1. Dark keeps error-800 |

Outline and Ghost (light): `text-neutral-disabled` neutral-500 (chroma 0.034, 5.03:1) against `text-primary` neutral-900 (0.017, 18.19:1) pass under the neutral rule; their values are unchanged.

### 12.7 Switch edge and disabled icon (Switch round 2)

| Token | Light | Dark (proposed) | Used for | Reason | Contrast |
|---|---|---|---|---|---|
| `border-switch-on` (now `border-selection-on`, 12.9) | transparent `#00000000` | primary-300 `#afa8e9` | Edge of an on switch track, at rest, on hover and pressed | F D-F12, D-W1: the edge exists only for dark, where `bg-primary` is 1.35 to 1.95:1 against the surfaces. `border-primary` (primary-600 in light) drew a lighter 1px rim around the hover fill `bg-primary-hover`; transparent lets the fill show edge to edge | light: the `bg-primary` fill, 9.33:1 on white; dark: the edge, 8.32 / 7.33 / 5.75:1 on neutral-900 / 800 / 700 |
| `border-switch-on-disabled` (now `border-selection-on-disabled`, 12.9) | transparent `#00000000` | disabled-grey `#868686` | Edge of a disabled on switch track | `border-strong-disabled` (neutral-200 in light) drew a grey rim around the `bg-primary-disabled` fill. Dark keeps a hueless faded edge so the track stays visible (`bg-primary-disabled` is 1.01:1 on neutral-800); less chroma and contrast than the on edge | decorative; dark 5.00 / 4.41 / 3.46:1 |
| `icon-disabled` | disabled-grey `#868686` | disabled-grey `#868686` | Thumb of a disabled off switch (a non-text mark of a disabled control) | The faded-disabled rule (section 9.3): `text-neutral-disabled` is neutral-500 in light, the same grey as the enabled `icon-default` thumb, so the disabled thumb did not fade. Hueless, fainter than `icon-default`, at least 3:1. neutral-400 (2.45:1 on neutral-50) was too faint to keep the 3:1 legibility floor | 3.46:1 on neutral-50 (enabled 5.03:1); dark 4.41:1 on neutral-800 (enabled 6.14:1) |

The disabled on tick keeps `bg-primary-disabled` (3.53:1 light, 4.35:1 dark on the disabled thumb): `icon-disabled` on the dark disabled thumb (`text-on-primary-disabled`, also disabled-grey) would be 1:1.

Fade rule, fills (`npm run check:contrast`): a disabled fill passes when it has no more contrast against the surfaces than the enabled fill, or when both fills are neutral (chroma under 0.04) and the disabled fill stays under 1.1:1 against every surface. A neutral tint that faint cannot read as emphasis; it lets a disabled control sit on `bg-subtle` (1.05:1 on white) while its enabled state is `bg-surface`, as disabled fields do.

### 12.8 Divider in dark and menu height (T10)

| Token | Before | After | Reason | Contrast |
|---|---|---|---|---|
| `border-default` (dark) | neutral-700 `#2a3442` | neutral-600 `#414e62` | neutral-700 is also `bg-raised` (and `bg-muted`) in dark, so a menu separator, a divider in a dialog or the outline of a raised card drew nothing (1.00:1), and on `bg-surface` it was faint (1.27:1). neutral-600 is the next step up and stays well below `border-strong` (neutral-400), so a decorative edge still reads quieter than an edge that identifies a control, and a read-only field (`border-default`) still differs from an editable one (`border-strong`). Light is unchanged | dark, before → after: `bg-page` 1.45 → 2.16, `bg-surface` 1.27 → 1.90, `bg-raised` 1.00 → 1.49, `bg-subtle` 1.27 → 1.90, `bg-muted` 1.00 → 1.49. Light: 1.24 on white, 1.18 on `bg-subtle`. `npm run check:contrast` now requires 1.15:1 (light) and 1.3:1 (dark) on every surface the note names ("Visible on") |
| `menu-max-height` | 288px | 336px | 288 (seven 40 rows) cut the account menu (two items, a labelled group of three, a separator, Sign out: 304 tall measured in the browser), so Sign out scrolled out of view. 336 = eight 40 rows plus 16 for padding, edge and a separator. Under a coarse pointer (48 rows) the same menu is 352 tall, so the value was raised again to 352 (boss, 2026-11-26) to fit it whole on touch | n/a |

`border-default` dark now equals `bg-secondary`, `bg-muted-hover` and `bg-avatar` (neutral-600): never draw a `border-default` edge around those fills (no component does).

### 12.9 Shared form fixes (T12)

The Switch edge tokens of 12.7 become the edge of every "on" selection control. Checkbox and Radio drew their checked edge with `border-primary` and their disabled checked edge with `border-strong-disabled`; in light that showed a lighter primary-600 rim around the `bg-primary-hover` fill on hover and a neutral-200 grey rim around the `bg-primary-disabled` fill, the two faults the Switch fixed in its round 2. One pair now serves all three controls, so the checked checkbox, the chosen radio and the on switch look the same in every state. `border-switch-on` and `border-switch-on-disabled` are removed (renamed; nothing else read them).

| Token | Light | Dark (proposed) | Used for | Reason | Contrast |
|---|---|---|---|---|---|
| `border-selection-on` | transparent `#00000000` (was `border-primary` primary-600 on Checkbox and Radio) | primary-300 `#afa8e9` (unchanged) | Edge of a checked checkbox, a chosen radio and an on switch track, at rest, on hover and pressed | F D-F12, D-W1: the edge exists only for dark, where `bg-primary` is 1.35 to 1.95:1 against the surfaces. In light the fill is the boundary, so a transparent edge removes the hover rim | light: the `bg-primary` fill, 9.33:1 on white; dark: the edge, 8.32 / 7.33 / 5.75:1 on neutral-900 / 800 / 700 |
| `border-selection-on-disabled` | transparent `#00000000` (was `border-strong-disabled` neutral-200 on Checkbox and Radio) | disabled-grey `#868686` (unchanged) | Edge of a disabled checked checkbox, chosen radio or on switch track | Light: no grey rim around the faded fill. Dark: the faded-disabled rule (9.3): chroma 0, less contrast than `border-selection-on` on every surface, so the faded fill (`bg-primary-disabled`, 1.01:1 on neutral-800) keeps a visible edge | decorative; dark 5.00 / 4.41 / 3.46:1 (enabled edge 8.32 / 7.33 / 5.75:1) |

`npm run check:contrast` reads the edges from each component's colour table (Checkbox and Radio `checkedEdge`, Switch `onEdge`): the transparent light edge is reported as no edge, and the dark edge is checked at 3:1 against `bg-page`, `bg-surface` and `bg-raised`. `checkbox.test.mjs`, `radio.test.mjs` and `switch.test.mjs` check the painted edge in both themes in the browser, at rest, on hover and disabled.

| Token | Value | Used for | Reason |
|---|---|---|---|
| `search-field-min-width` | 192px | The smallest width of the SearchField box when a submit Button sits beside it | The box used to shrink without limit (`min-w-0`), so in a narrow row (a phone, a side panel) the Button squeezed the box until a query no longer showed. 192 (the `menu-min-width` value) leaves about 13 characters between the magnifier and Clear at md: a member ID or a short name. On a 360 phone (328 inside the 16 gutters) the box and a md "Search" Button still share the row; a longer translated label ("Rechercher un membre") wraps the Button under the box, at the start, `space-8` below |


## 13. Button colour rebalance (after the user's review, 2026-11-26)

The user found the Button colours too heavy, the outlined one most of all, and asked to follow AlignUI. Measured against AlignUI v1.2 and Untitled UI (`docs/_review/button-colours/analysis.md`): their neutral "stroke" button is white with a soft 1px edge (AlignUI `#ebebeb`, 1.19:1; Untitled `#d5d7da`, 1.44:1), a 1px shadow and a mid-grey label, and their hover and pressed are one small step (AlignUI primary hover 1.42:1 from rest, pressed = hover). RSSB's Outline had a `border-strong` (neutral-500, 5.03:1) edge and a near-black label, and Primary and Destructive-confirm pressed jumped to near-black fills (primary-800, error-900). WCAG 1.4.11 asks 3:1 only of the visual information needed to identify a control; a Button's label does that, so its edge may be soft. Edges that are the only cue (inputs, selects, checkboxes, radios) keep `border-strong`. Every pair is checked by `npm run check:contrast` (labels 4.5:1, disabled labels 3:1, focus rings 3:1; the soft edges at the decorative minimum, 1.15:1 light and 1.3:1 dark, on the surfaces their notes name) and the faded-disabled rule (9.3, 12.6) still holds.

New primitive:

| Token | Value | Reason |
|---|---|---|
| `error-750` | `#9d0909` (OKLCH midpoint of error-700 and error-800) | One gentle darker step for the solid red button: 1.35:1 from error-700, close to AlignUI's 1.44:1 hover step, where error-800 is a 1.81:1 jump to maroon. White on it 8.48:1. |

New semantic tokens:

| Token | Light | Dark (proposed) | Used for | Contrast |
|---|---|---|---|---|
| `border-soft` | neutral-300 `#ced2da` | neutral-600 `#414e62` | Outline button edge (the Untitled value; neutral-200 would leave no fainter step for disabled without changing `border-strong-disabled`, which fields share) | light 1.52 on white, 1.44 on `bg-subtle`; dark 2.16 / 1.90 / 1.49 on page / surface / raised |
| `border-soft-disabled` | neutral-200 `#e4e7ec` | neutral-700 `#2a3442` | Disabled Outline edge, fainter than `border-soft` | decorative; light 1.24, dark 1.45 / 1.27 / 1.00 |
| `border-error-soft` | error-200 `#fa9e9e` | error-700 `#c20a0a` | Destructive (outlined red) edge, Untitled's soft red stroke (AlignUI keeps a full red stroke; the user asked for less contrast) | light 2.01 on white; dark 2.89 / 2.55 / 2.00 |
| `border-focus-error` | error-700 `#c20a0a` | error-300 `#f98686` | Focus ring of `destructive` and `destructive-confirm` (user request: a red action has a red ring, as in AlignUI). Same width and offset as `border-focus` | light 6.28 on white, 5.70 on `bg-muted`; dark 7.61 / 6.71 / 5.26; on the confirm fill: light 1.00 (the white 2px gap separates them, 6.28:1, as on Primary), dark 4.76 |
| `shadow-control` | `0px 1px 2px 0px #1018280d` (Figma "Shadow/xs" exactly since G7, section 22) | `0px 1px 2px 0px #0000004d` | The faint lift under the white Outline and Destructive buttons (AlignUI `0 1px 2px` at 3%, Untitled at 5%), none when disabled. Not `shadow-xs`: the docs chrome already owns that class | n/a |

Changed values (light only unless stated; dark unchanged):

| Token | Before | After | Reason |
|---|---|---|---|
| `bg-primary-pressed` | primary-800 `#1c1364` | primary-700 `#2c1e9f` (now both themes) | Pressed equals hover, one step (1.26:1) from rest, as AlignUI; no near-black flash. White 11.71:1 |
| `bg-error-hover` | error-800 `#790707` | error-750 `#9d0909` | One gentle step instead of a jump to maroon. White 8.48:1 |
| `bg-error-pressed` | error-900 `#490404` | error-750 `#9d0909` | Pressed equals hover. Dark keeps error-900 (the dark red scale has no lighter step that keeps white at 4.5:1 and the ring at 3:1) |
| `border-error-disabled` | disabled-red `#ad7573` (3.77:1) | error-100 `#fccfcf` (1.40:1) | The enabled edge is now the soft error-200 (2.01:1, chroma 0.110); the disabled edge must be fainter and less saturated (chroma 0.051). Dark stays error-800 (1.60 / 1.41 / 1.11, under the new error-700 edge) |

Button table changes that use existing tokens: Outline label `text-secondary` (8.43:1 light, 10.58:1 dark) instead of `text-primary`, `text-primary` on hover (16.51 / 11.97:1) and press (14.67 / 8.02:1); Outline hover `bg-muted` and pressed `bg-muted-hover` as before. Ghost: label `text-secondary`, hover `bg-muted` + `text-primary`, pressed `bg-muted-hover` + `text-primary` (was a black label turning indigo, no hover fill: AlignUI's ghost). Destructive: `bg-surface` fill (was transparent) with `shadow-control`, as AlignUI and Untitled. Secondary and Tertiary are unchanged: their tints already sit in AlignUI's range. `border-strong` no longer names the Outline button; `bg-muted` and `bg-muted-hover` now name Ghost too.

## 14. Brand icon colour (T13b)

The RSSB file draws its standalone icons in the primary indigo in the Iconsax bulk style (filled, the back shape faded), and the user asked for that look in the system. The Icon component gains a `bulk` variant (the Iconsax bulk twin of each linear icon, its faded shapes at 0.4 opacity); controls keep the linear style. No icon token was indigo (`icon-default` and `icon-strong` are neutral), so standalone bulk icons need one.

| Token | Light | Dark (proposed) | Used for | Contrast (3:1) |
|---|---|---|---|---|
| `icon-brand` | primary-600 `#3725c7` | primary-300 `#afa8e9` | A standalone bulk icon: feature, category and card icons, empty states, onboarding. Never inside a control, never text | The colour on the surface: light 9.33 on white, 8.87 on `bg-subtle`, 7.80 on `bg-primary-subtle`; dark 8.32 / 7.33 on page / surface, 8.44 on `bg-primary-subtle`. The full-strength mark on its own 0.4 fill: light 4.26 / 4.08 / 3.72, dark 3.53 / 3.13 / 3.64 |

The faded back shape is decorative (light 2.19:1 on white, dark 2.33:1 on `bg-surface`); the mark drawn on it at full strength carries the meaning and keeps 3:1 against that fill (`npm run check:contrast`, section 1a). On `bg-raised` and `bg-muted` that mark drops to 2.68:1 in dark, so the note leaves them out: a bulk icon does not go on a menu, dialog or chip surface. Dark uses the same primary-300 as `border-focus` and `text-link` in dark, since primary-600 is under 3:1 on the dark surfaces.

## 15. Announcement stage gradient (T22)

The Announcement ("What's new") window shows the new screen on a soft brand gradient, as the user asked ("a gradient close to our branding"). No gradient token exists, so the component composes it from existing semantic tokens in an arbitrary `background-image` (marked `RSSB-GAP` in `docs/registry/ui/announcement.tsx`). Proposed: one token so the gradient becomes a preset class (`bg-stage`) and a product can reuse it for other brand stages (onboarding, empty marketing panels).

| Token | Light | Dark (proposed) | Used for | Contrast |
|---|---|---|---|---|
| `gradient-stage` | `radial-gradient(120% 90% at 100% 100%, bg-primary 0%, transparent 70%), linear-gradient(160deg, bg-primary-subtle 0%, bg-primary-subtle-pressed 100%)`: primary-50 into primary-100, deepening into primary-600 off the bottom-right corner | The same recipe on the dark semantic values: primary-900 into primary-800, into primary-600 | The Announcement stage behind the browser frame; never behind text | Decorative. What sits on it keeps its own surface: the frame is `bg-surface` with `border-default`, the pause button an outline Button (`bg-surface`), the progress track `bg-surface` with a `bg-progress` fill (primary-600 on white light, primary-300 on neutral-800 dark); the segments are decorative and the footer's step count ("2 of 3") carries the progress as text |

## 16. Drawer widths (T24)

The Drawer was redrawn as a floating panel inset space-12 from the screen edges, with three widths (the user's Health Connect reference and the Untitled UI and AlignUI drawers, which are 400 wide). The dialog widths (440 / 576 / 640) are tuned for centred dialogs and are too wide for a side panel that keeps the page in view, so the drawer gets its own three sizes.

| Token | Value | Used for | Reason |
|---|---|---|---|
| `drawer-sm-width` | 400px | Drawer `size="sm"`: a short list, notifications, a one-column form | AlignUI and Untitled UI drawer width |
| `drawer-md-width` | 480px | Drawer `size="md"` (default): record details in label and value rows, filters, a short form | Room for the label and value columns and for Kinyarwanda and French labels (the previous single width was 440) |
| `drawer-lg-width` | 560px | Drawer `size="lg"`: long values, an Avatar list, a two-column form row | The user's Health Connect reference panel (about 540) |

Below `breakpoint-sm` (640) every size is a bottom sheet the width of the screen, so none of the three applies there.

## 17. Navigation (D5)

| Token | Value | Used for | Reason |
|---|---|---|---|
| `label-sm` | 12 / 16 / 500 | Bottom navigation tab labels in the member and pensioner apps | Five tabs share 375 wide, so 14/20 labels wrap mid-word; 10/16 (`label-xs`) is too small for pensioners. 12/16 medium is the Material 3 navigation-bar label (label-medium) and sits between Untitled UI's 12 and iOS's 10 tab labels. |

## 18. QR code plate (D9)

A QR code has to be dark modules on a light ground in both themes: many phone scanners do not read a reversed (light on dark) code, and payment and member-card codes are scanned at counters with whatever phone is at hand. No semantic token stays white and near-black in dark, so the QrCode block gets its own pair.

| Token | Light | Dark (proposed) | Used for | Contrast |
|---|---|---|---|---|
| `bg-qr` | white `#ffffff` | white `#ffffff` | The plate behind a QR code, quiet zone included; the paper of a SignaturePad PNG | fill |
| `text-qr` | neutral-900 `#10161d` | neutral-900 `#10161d` | The dark modules of a QR code; the ink of a SignaturePad PNG | 18.19:1 on `bg-qr` in both themes |

In dark the white plate sits on `bg-surface` with its own `border-default` edge, as payment apps show a code in dark mode.

## 19. Data visualisation (D10)

The RSSB Figma and the earlier token waves have no chart colours: the "for illustrations and charts" tints (primary-100, error-100 ...) are too pale to carry a series (1.2 to 1.5:1 on white). Charts need three jobs, each with its own rule: categorical (which series), sequential (how much, in order) and status (good, attention, bad). Validated with the data-visualisation palette checker (OKLab ΔE ×100 under Machado 2009 protan and deutan simulation, OKLCH lightness band, chroma floor, contrast) against `bg-surface` in both themes (white, and neutral-800 `#1a222c`).

**Categorical**, in this fixed order. Slot 1 is the RSSB indigo, so a one-series chart is on brand; the other seven hues are new primitives with one value for both themes (each clears 3:1 on white and on the dark surface). The order was chosen by trying every order of slots 2 to 8 and keeping the one with the largest smallest neighbour difference in both themes whose first three also pass when every pair is compared.

| Token | Light | Dark (proposed) | Contrast light / dark (`bg-surface`) |
|---|---|---|---|
| `bg-chart-1` | primary-500 `#4c3bcd` | primary-400 `#877cdd` | 7.46 / 4.55 |
| `bg-chart-2` | `chart-amber` `#bd7f00` | same | 3.39 / 4.74 |
| `bg-chart-3` | `chart-magenta` `#d64c88` | same | 4.00 / 4.01 |
| `bg-chart-4` | `chart-green` `#5f8a00` | same | 4.10 / 3.91 |
| `bg-chart-5` | `chart-violet` `#b25fb7` | same | 4.03 / 3.98 |
| `bg-chart-6` | `chart-orange` `#e0601e` | same | 3.58 / 4.48 |
| `bg-chart-7` | `chart-blue` `#2a78d6` | same | 4.42 / 3.63 |
| `bg-chart-8` | `chart-teal` `#0e9467` | same | 3.85 / 4.16 |

Checker results: neighbours (bars, stacks, lines, donut, including the 8 to 1 wrap) worst colour-blind ΔE 11.6 (green beside magenta, deutan; target 8) and worst normal-vision ΔE 20.4 (floor 15) in both themes; every pair of the first three: worst colour-blind ΔE 13.1, normal 18.9. All eight sit inside the lightness band (light 0.43 to 0.77, dark 0.48 to 0.67) with chroma above 0.1. Past three series in a chart where every pair can touch (scatter, map), fold into Other; the Chart component adds patterns past four series in stacked bars and donuts and dashes past four lines, so identity never rests on colour alone.

**Sequential**, one indigo hue in five steps, all existing primitives. Light runs light to dark and dark runs dark to light, so "more" always stands further from the surface. Checked as an ordinal ramp: steps rise monotonically, each lightness step at least 0.06, the step nearest the surface at least 2:1 (light primary-300 2.19:1 on white; dark primary-500 2.15:1 on neutral-800).

| Token | Light | Dark (proposed) |
|---|---|---|
| `bg-chart-sequential-1` | primary-300 `#afa8e9` | primary-500 `#4c3bcd` |
| `bg-chart-sequential-2` | primary-400 `#877cdd` | primary-400 `#877cdd` |
| `bg-chart-sequential-3` | primary-500 `#4c3bcd` | primary-300 `#afa8e9` |
| `bg-chart-sequential-4` | primary-700 `#2c1e9f` | primary-200 `#c3beee` |
| `bg-chart-sequential-5` | primary-800 `#1c1364` | primary-50 `#ebe9f9` |

**Status**, the RSSB status hues at the step that clears 3:1 as a mark (the badge and banner steps are text or tint steps). Red beside amber is only ΔE 5.2 apart for deutan readers, so status series always carry their label, and the legend a status icon.

| Token | Light | Dark (proposed) | Contrast light / dark |
|---|---|---|---|
| `bg-chart-success` | success-700 `#15a65e` | success-600 `#1adf7d` | 3.16 / 9.09 |
| `bg-chart-warning` | warning-700 `#cc8203` | warning-600 `#ffa204` | 3.11 / 7.96 |
| `bg-chart-error` | error-600 `#f20d0d` | error-400 `#f76e6e` | 4.34 / 5.66 |
| `bg-chart-neutral` | neutral-500 `#637083` | neutral-500 `#637083` | 5.03 / 3.19 |

**Plot heights** (component tokens, no Figma source): `chart-sm-height` 160px (under a StatCard figure), `chart-md-height` 240px (the default; Untitled UI's line, bar and pie charts are 240 tall), `chart-lg-height` 320px (the one chart of a report page).

Gridlines and axes reuse `border-default` (gridlines) and `border-soft` (the baseline); tick labels `text-muted`; values and legend labels `text-secondary` and `text-primary`. Text never takes a series colour.

## 20. App shell canvas (G3)

The window behind the side menu, the top strip and the white content panel (App shell, from breakpoint-lg). Decided by the design lead in the G3 review: in dark, `bg-subtle` (neutral-800) made the panel (`bg-page`, neutral-900) darker than the canvas, so the panel read as a hole and the bg-surface User chip vanished into the strip.

| Token | Light | Dark (proposed) | Used for | Reason | Contrast (lowest) |
|---|---|---|---|---|---|
| `bg-canvas` | neutral-50 `#f9f9fb` | neutral-950 `#0b1015` | The App shell's canvas: the window, the side menu and the top strip | The panel (`bg-page`) sits on it in both themes: 1.05:1 light, 1.05:1 dark, with the bg-surface search and chip a step further off it (1.19:1 dark) | text on it from the usage notes of `text-primary`, `text-secondary`, `icon-default`, `icon-strong` and `border-focus` (`npm run check:contrast`) |

New primitive (same value in both themes; only the dark `bg-canvas` points at it):

| Token | Value | OKLCH (L / C / h) | Reason |
|---|---|---|---|
| `neutral-950` | `#0b1015` | about 0.16 / 0.013 / 250 | One step below the RSSB black (neutral-900 `#10161d`) on the same cool hue, so a neutral-900 page can sit on it as a panel. |

## 21. Solid Badge fills (G6)

The strong fills of a solid Badge (`appearance="solid"`, the rare badge that must be seen first) for the three tones whose existing solid fill cannot carry white text: `bg-success` and `bg-warning` give white about 3.1:1 (icons only), and there was no strong neutral fill. Decided by the design lead in the G5 review. None exists in Figma.

| Token | Light | Dark (proposed) | Used for | Reason | Contrast (lowest) |
|---|---|---|---|---|---|
| `bg-success-strong` | success-800 `#0d703f` | success-800 | Fill of a solid success Badge, with `text-on-success` | The first green step that carries white text at 4.5:1; the same in dark, where it still stands apart from the surfaces (2.60:1 on neutral-800) | white 6.16:1 |
| `bg-warning-strong` | warning-800 `#805102` | warning-800 | Fill of a solid warning Badge, with `text-on-warning` | The first amber step that carries white text at 4.5:1; the same in dark (2.36:1 on neutral-800) | white 6.78:1 |
| `bg-neutral-strong` | neutral-700 `#2a3442` | neutral-600 `#414e62` | Fill of a solid neutral Badge, with `text-on-primary` | Light: the dark slate the brief names. Dark: neutral-700 is the soft neutral Badge fill (`bg-muted`) and `bg-raised` there (1.00:1), so the solid badge would look like the soft one; neutral-600 is one step lighter and still carries white | white 12.59:1 light, 8.43:1 dark |

## 22. Foundations aligned with the IMISANZU FRONT OFFICE page (G7)

Source: `audit/imisanzu-front-office-foundations.md` (109,845 nodes of the page read on 2026-12-01). The Figma values themselves are in `tokens/figma.json`, which `validate:tokens` and the docs' "Same as Figma" tables read. Listed here: what changed, and every value that is ours (all dark values).

**Exact Figma values (light), now tokens**

| Token | Old | New | Figma node |
|---|---|---|---|
| `neutral-75` (new primitive) | none | `#f4f5f8` | `5669:90277`, the page background of 431 of 678 screens |
| `bg-canvas` (light) | neutral-50 `#f9f9fb` | neutral-75 `#f4f5f8` | as above. Dark unchanged (neutral-950). Every pair on it rechecked by `check:contrast` (lowest light: `text-muted` 4.61:1) |
| `brand-blue` (new primitive) | none | `#4933ff` | `11417:180664`, 1,083 layers |
| `bg-brand-accent` (new semantic) | none | brand-blue, both themes | the one action on a brand gradient. White on it 6.56:1 |
| `border-focus-inverse` (new semantic, ours) | none | white, both themes | the focus ring of a control on a brand gradient, where the indigo ring would vanish (1.95:1 on `#4023ff`); white is 5.21:1 or more on every stop of the four brand gradients. Class `focus-ring-inverse` |
| `shadow-control` (light) | `0px 1px 2px 0px #10161d0d` | `0px 1px 2px 0px #1018280d` | "Shadow/xs", 1,815 layers |
| `shadow-subtle` (light) | `4px 4px 30px -10px #10161d0d` | `0px 4px 30px 0px #1519310d` | "Drop Shadow", 1,414 layers |
| `bg-scrim` (light) | `#10161d80` | `#101828b3` | `3844:45861`, 96 of 102 overlays |
| `scrim-blur` (new, family `blur`) | none | `8px` | "Background blur/md" on the same overlays. Preset class `backdrop-blur-scrim` |
| `gradient-brand` | none | `linear-gradient(0deg, #4023ff 0%, #2c1e9f 100%)` | `11417:180658`, 880 layers |
| `gradient-brand-deep` | none | `linear-gradient(180deg, #191970 0%, #2c1e9f 100%)` | `5669:90311`, 502 layers |
| `gradient-hero` | none | `radial-gradient(circle at 50% 50%, #0073aa 0%, #056ca8 22%, #1259a1 53%, #273b96 90%, #2e3192 100%)` | `3751:76064`, 34 layers |
| `gradient-promo` | none | `linear-gradient(90deg, #2c1e9f 0%, #b72c8f 100%)` | `3539:56028`, 29 layers |
| `gradient-wash` | none | `linear-gradient(180deg, #afa8e9 0%, #ffffff 24%)` | `5669:90278`, 391 layers |
| `gradient-modal-wash` | none | `linear-gradient(180deg, #afa8e9 0%, #ffffff 17%)` | `3859:88740`, 90 modal panels |
| `gradient-modal-wash-error` | none | `linear-gradient(180deg, #ff8f8f 0%, #ffffff 22%)` | `11417:157399`, 4 panels |

**Dark values (proposed; Figma has no dark mode)**

| Token | Dark | Reason |
|---|---|---|
| `gradient-brand`, `gradient-brand-deep` | the light stops | brand surfaces under white text: they read on a dark page as they do on a light one (white on every stop: 5.21:1 or more) |
| `gradient-wash` | `linear-gradient(180deg, #1c1364 0%, #1a222c 24%)` | primary-800 fading into the dark surface (neutral-800) |
| `gradient-modal-wash` | `linear-gradient(180deg, #1c1364 0%, #2a3442 17%)` | primary-800 fading into the dark dialog (`bg-raised`, neutral-700) |
| `gradient-modal-wash-error` | `linear-gradient(180deg, #490404 0%, #2a3442 22%)` | error-900 fading into the dark dialog |

**Kept ours, with the reason** (also stated on the docs pages)

| Item | Figma | Ours | Why |
|---|---|---|---|
| Field resting edge | `#E4E7EC` (1.24:1) | `border-soft` `#ced2da` | `#E4E7EC` is the card and divider edge; a control's edge is a step darker, the edge Figma gives checkboxes; hover and focus carry 3:1 |
| `radius-lg` | 10 (cards, modals, menus) | 12 | 10 is off the 4px grid |
| `shadow-float` | `0 0 26 0 rgba(0,0,0,0.11)` on modals | `4px 4px 26px 0px #3725c71a` | same blur; the RSSB indigo tint, shared by menus, popovers and modals |
| Text greys `#838AA2`, `#707F8A`, `#97A1AF` | 3.43, 4.12, 2.61:1 on white | `text-secondary`, `text-muted` | fail 4.5:1 |
| Status text `#15A65E`, `#CC8801`, `#F20D0D` | 3.16, 2.96, 4.34:1 | `text-success`, `text-warning`, `text-error` | fail 4.5:1 |
| Body text at 8 and 10 px, fractional sizes (19.08, 22.5, 29.64) | 489 layers | the type ramp | too small to read; no in-between sizes |
| Sofia Pro for the language selector's one word | 97 layers | DM Sans | one family |

Component changes that use these tokens: Modal radius `radius-xl` 16 to `radius-lg` 12 (Figma's 10 on 93 panels, nearest token) with the wash and the blurred scrim; Badge radius `radius-full` to `radius-sm` 4 (Figma 4 on 845 of 879 badges); MemberSummary on `bg-gradient-brand` with `text-on-primary`.

## 23. The promo card and controls on a brand gradient (G8)

Source: `audit/imisanzu-front-office-foundations.md` sections 1.5 and 2.3 (the side menu's promo card, 426 layers). New tokens for the promo card and for the two Button variants made for a brand gradient (on-brand, the one action, and on-brand-ghost, the quiet controls). Figma has no dark mode: every dark value is the light one, since these sit on the brand gradients, which keep their light stops in dark.

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `shadow-brand-underline` (new) | `0px 4px 0px 0px #3219d5a6` | the same | the promo card's hard indigo underline | Figma's `0px 4px 0px 0px rgba(50, 25, 213, 0.65)` exactly (474 layers: the promo card 425, the member summary 27, banners 22); only the promo card takes it here |
| `bg-on-brand-hover` (new, ours) | `#ffffff1f` | the same | hover fill of a quiet control on a brand gradient | Figma draws no hover; white at 12% lets the gradient show through. White label on it, composited on every stop: 4.5:1 or more (check:contrast) |
| `bg-on-brand-pressed` (new, ours) | `#ffffff33` | the same | pressed fill of the same | one step above hover |
| `text-on-brand-disabled` (new, ours) | `#ffffff99` | the same | label of a disabled quiet control on a brand gradient | white at 60%: faded, still 3:1 on every stop |

The on-brand Button's hover, pressed and disabled fills reuse `bg-primary-hover`, `bg-primary-pressed` and `bg-primary-disabled` (their usage notes now name it): no new fill.

**Gradients eased, the action gradient and the rim (G8, owner's addendum 2)**

Every gradient token keeps Figma's stops as its source value; `npm run tokens` writes it eased (`ease` in tokens.json; `docs/scripts/lib/ease-gradient.mjs`): 14 stops along an ease curve, mixed in OKLab, so the fade has no visible end. Ramps (brand, brand-deep, promo, action, and the hero between its five anchors) ease in and out over the same extent as Figma. Washes ease out, end in the surface token of the theme, and run longer so the tint is half gone where Figma's is:

| Token | Figma | Ours | Half gone at |
|---|---|---|---|
| `gradient-wash` | lavender to white by 24% | eased out to 41%, ending in `bg-surface` | 12% (both) |
| `gradient-modal-wash` | lavender to white by 17% | eased out to 29%, ending in `bg-raised` | 8.5% (both) |
| `gradient-modal-wash-error` | red to white by 22% | eased out to 38%, ending in `bg-raised` | 11% (both) |

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `gradient-action` (new) | `linear-gradient(0deg, #1c099a 0%, #4023ff 100%)`, eased | the same (proposed: the hue holds on a dark page and white keeps 7.24:1 or more on both ends) | the fill of every primary Button, over `bg-primary` | Figma's "Report issue" button on `1669:20996`; owner, 2026-12-01: "every main button" |
| `bg-action-hover` (new, ours) | `#ffffff1f` | the same | the light veil over the primary Button's gradient on hover | Figma draws no hover; white at 12% |
| `bg-action-pressed` (new, ours) | `#00000033` | the same | the dark veil when pressed | black at 20% |
| `shadow-action` (new) | `0px 4px 24px 0px #1519313d` | `0px 4px 24px 0px #00000080` | the glow under the one full-width main action in a washed panel's footer | Figma `0 4 39 0 rgba(21,25,49,0.36)`, softened: blur 39 to 24, alpha 36% to 24% (at 40 to 48 high the full glow spread wider than the button and read as a smudge) |
| `rim-width` (new, border) | `2px` | the same | the width of that rim | Figma's 2px stroke |
| `border-rim` (new) | white | neutral-600 `#414e62` | the 2 pixel rim round a washed panel (Modal, detail Popover), the wash clipped inside it | Figma draws a 2px white stroke over the wash (`1669:20996`, `11417:157399`). In dark, white would glare; neutral-600 is visible on the dark dialog (`bg-raised`, neutral-700) and on the wash's indigo top, and stays quiet |

**Removed (owner, 2026-12-01):** `gradient-promo` (indigo to magenta) and `gradient-hero` (the radial blue) are no longer tokens; `tokens/figma.json` keeps them as "not adopted" rows. No replacement. The rows for them above are history.

**The primary Button's finish (owner, 2026-12-01, after AlignUI's fancy button; ours)**

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `border-action-edge` (new) | `#ffffff29` | `#ffffff1a` | the 1 pixel lit inner edge of the primary Button, faded top to bottom by a mask | AlignUI's fancy button: a top-lit 1px ring (white 12%, ours 16%); a little weaker in dark |
| `shadow-action-rest` (new) | `0px 1px 2px 0px #1519313d, inset 0px 0px 0px 1px #1c099a` | `0px 1px 2px 0px #0000003d, inset 0px 0px 0px 1px #1c099a` | the primary Button at rest and on hover | AlignUI `0 1px 2px rgba(14,18,27,0.24), 0 0 0 1px <base>`; our shadow colour and the gradient's deep end (`#1c099a`); the ring drawn inside the edge, so the focus ring's 2 pixel gap stays clear |
| `border-action` (new) | `#1c099a` | `#1c099a` | the primary Button's own 1 pixel border, the gradient's deep end | replaces the inset ring of `shadow-action-rest`: drawn at the outer edge with the Button's radius, so the edge and every layer inside it share one corner (owner, 2026-12-01: "still there are issues with the corner radiuses") |

| `border-on-brand-edge` (new) | `#ffffff99` | `#ffffff99` | the lit 1 pixel edge all round the on-brand Button, the button's own border | the on-brand fill (`#4933ff`) is 1.10:1 against the brand gradient's bright end, so the button vanished; white at 60% over the fill measures 3.14:1 or more against every stop at rest, hover and pressed |
| `shadow-on-brand-rest` (new) | `0px 1px 2px 0px #0b073a66` | `0px 1px 2px 0px #00000066` | the small drop under the on-brand Button at rest and on hover | the primary's 24% drop does not read on indigo; 40%, deep indigo (black in dark) |

`shadow-action-pressed` was removed (2026-12-01): with the ring now the border, pressed has no shadow at all. `shadow-action-rest` is now the drop only: `0px 1px 2px 0px #1519313d` (light), `0px 1px 2px 0px #0000003d` (dark).

**Country flags (run 2, 2026-12-01)**

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `border-flag-ring` (new) | `#1018281f` | `#ffffff29` | the hairline ring inside a Flag's edge | pale flags (white bands) vanish on white without it; AlignUI's round flags carry the same faint ring |

**Text message preview (run 2, 2026-12-01; sources set in run 3): the two platforms' own colours, component tokens of SmsPreview only**

These are not RSSB colours: they draw the stock messages apps of Android and iOS so a writer sees the message as a member will. iOS from Apple's published system colours; Android from Material 3's published baseline colour roles. A published value is kept as it is unless it fails 4.5:1 on its bubble or screen; then it is moved in OKLab lightness only as far as 4.5:1 needs, hue kept.

| Token | Light | Dark | Use | Source |
|---|---|---|---|---|
| `bg-sms-android-screen` (new) | `#fef7ff` | `#141218` | The screen of the Android drawing | M3 surface, as published |
| `bg-sms-android-bubble` (new) | `#ece6f0` | `#2b2930` | A received bubble in the Android drawing | M3 surface container high, as published |
| `text-sms-android-bubble` (new) | `#1d1b20` | `#e6e0e9` | The text in the Android bubble; the name and back arrow at its top | M3 on-surface, as published |
| `text-sms-android-link` (new) | `#6750a4` | `#d0bcff` | A short code or the official address in the Android bubble (underlined; never tappable) | M3 primary, as published (5.3:1, 8.4:1) |
| `bg-sms-android-field` (new) | `#e6e0e9` | `#36343b` | The inert "Text message" field of the Android drawing | M3 surface container highest, as published |
| `text-sms-meta` (new) | `#49454f` | `#cac4d0` | The quiet words of the Android drawing (time, status line, placeholder) | M3 on-surface variant, as published |
| `bg-sms-ios-screen` (new) | `#ffffff` | `#000000` | The screen of the iOS drawing | systemBackground, as published |
| `bg-sms-ios-bubble` (new) | `#e5e5ea` | `#2c2c2e` | A received bubble (with its tail) in the iOS drawing | systemGray5, as published |
| `text-sms-ios-bubble` (new) | `#000000` | `#ffffff` | The text in the iOS bubble | label, as published |
| `text-sms-ios-link` (new) | `#005ee1` | `#2895ff` | A short code or the official address in the iOS bubble (underlined; never tappable) | systemBlue `#007aff` / `#0a84ff` measures 3.2:1 / 3.8:1 on the bubble: moved to 4.5:1 |
| `border-sms-ios-field` (new) | `#c6c6c8` | `#38383a` | The inert field's outline and the line under the iOS header | opaqueSeparator, as published |
| `text-sms-name` (new) | `#000000` | `#ffffff` | The sender's name at the top of the iOS drawing | label, as published |
| `text-sms-ios-meta` (new) | `#76767a` | `#8d8d93` | The quiet words of the iOS drawing (kind and time, status line, placeholder) | secondaryLabel on the screen: `#8a8a8e` (3.4:1) moved to 4.5:1 in light; dark as published |

**The warning wash (owner, 2026-12-01, Addendum 7)**

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `gradient-modal-wash-warning` (new) | `linear-gradient(180deg, #ffa204 0%, #ffffff 22%)`, eased to 38% | `linear-gradient(180deg, #4d3101 0%, #2a3442 22%)`, eased to 38% | the wash of a warning result pop-up | warning-600 is the warning step nearest the error wash's start in OKLab (L 0.79 / C 0.17 against 0.77 / 0.14); dark warning-900 as the error wash's dark start is error-900; same length as the error wash. Success keeps the brand wash |

## 24. The Guide's bubble and beam (G9, owner's addendum 2)

The Guide (the helper that shows where to click) speaks in a small dark bubble of its own, and points with a beam: a 1 pixel soft edge round the target with one short streak of light travelling round it. Owner, 2026-12-02: the thick ring "feels AI-ish"; the cloud was "big and a lot". New tokens, ours, single hue (the system indigo), used by the Guide only.

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `bg-guide` (new, ours) | primary-900 `#110b3c` | the same | the bubble and the ask box | a near-black indigo chip reads as "the helper speaking", not as part of the page |
| `bg-guide-pill` (new, ours) | primary-800 `#1c1364` | the same | its reply pills and one-line field | one shade lighter, as the reference tooltips draw their pills |
| `text-on-guide` (new, ours) | white | the same | its words | 18:1 or more on both fills |
| `text-on-guide-muted` (new, ours) | primary-200 `#c3beee` | the same | its placeholder, close and send glyphs | quiet, still 4.5:1 or more on both fills |
| `border-guide` (new, ours) | primary-900 | primary-700 `#2c1e9f` | the bubble's 1 pixel edge | in dark the bubble needs a lit edge to hold on `bg-page` |
| `border-guide-beam` (new, ours) | primary-400 `#877cdd` | the same | the beam's 1 pixel edge | soft, yet 3:1 on every surface in both themes: under reduced motion the edge is all of the beam |
| `border-guide-light` (new, ours) | `#4023ff` (the bright end of `gradient-action`) | primary-200 `#c3beee` | the travelling light (about a sixth of the way round) and its aura | G10 review: the first light (primary-600 in light, primary-300 in dark) read as a short dark dash; the bright end of the action colours is clearly brighter than the primary-400 line in both themes, and 3:1 or more on the page |
| `shadow-guide-beam-glow` (new, ours) | 4 blur `#4023ff` 62%, 12 blur `#877cdd` 46%, 24 blur `#877cdd` 26% | 4 blur `#c3beee` 62%, 12 blur `#877cdd` 60%, 24 blur `#877cdd` 36% | the glow that travels with the beam's light, outside the target's edge | owner 2026-12-02: "glow but outside". The beam's light is the border-beam library's (npm, MIT); its glow is turned outward and takes the helper's two light colours |
| `shadow-guide-beam-aura` (new, ours) | 12 blur `#877cdd` 16% | 12 blur `#877cdd` 24% | the faint still aura round the whole edge | the far side of the target is never bare while the light is on the other side |
| `shadow-guide-beam-halo` (new, ours) | 2px band `#4023ff` 10% + 12 blur `#4023ff` 26% | the same in `#c3beee` | the still halo under reduced motion | replaces the travelling glow when nothing may move |

## 25. The Guide's panel and its leap (G11, owner 2026-12-02)

The helper gets a home: a round launcher at the bottom corner opens a panel (the orb and a greeting at the top, an ask field, suggestions, search, and the tabs Home, Messages, Help, Updates). When the person asks, the orb gathers itself, hops out over the panel's edge while the panel folds back into the launcher, and flies to what they need. Owner: "it has to look authentic and really amazing". New tokens, ours, used by the Guide only; the panel's dark surface is `bg-guide` (section 24), its light form `bg-raised`.

| Token | Light | Dark | Use | Why |
|---|---|---|---|---|
| `bg-guide-row-hover` (new, ours) | `#241981` | the same | hover and press fill of a row or field in the dark panel | halfway (OKLab) from primary-800, the rows' rest, to primary-700: a clear but quiet step; white and primary-200 words stay 4.5:1 or more |
| `bg-guide-raised-hover` (new, ours) | neutral-100 | neutral-600 | hover and press fill of a row in the light panel (rows rest on `bg-subtle`) | `bg-muted` is the raised surface itself in dark, so the hover would vanish |
| `bg-guide-dot` (new, ours) | primary-300 | the same | the dot on the Updates tab (with the hidden word "New"), and the bottom sheet's grab handle | single hue, visible on `bg-guide` and `bg-raised`; red is for errors only |
| `border-guide-divider` (new, ours) | primary-700 | the same | the hairline over the dark panel's tab bar | primary-800 measures 1.17:1 on `bg-guide`, under the decorative minimum; primary-700 is 1.6:1 |
| `gradient-guide` (new, ours) | `#2a1d8f` (between primary-700 and primary-800) into `bg-guide` by 70%, eased out over the whole header | the same | behind the orb in the dark panel's header | the one gradient the brief allows: the indigo family, no glow, no image; lead review: as much depth as the light wash, yet the primary-600 orb still stands out on it (primary-700 itself is too close to the orb) |
| `gradient-guide-raised` (new, ours) | primary-50 `#ebe9f9` into `bg-raised`, eased | primary-800 `#1c1364` into `bg-raised` (`#2a3442`) | behind the orb in the light panel's header | the modal wash's idea, quieter, so the greeting reads on it in both themes |
| `duration-guide-gather` | 120ms | the same | the orb gathering itself before a leap | brief: "about 120 ms" |
| `duration-guide-open` | 300ms | the same | the panel growing out of the launcher; the orb rising into its header | brief: "about 300 ms" |
| `duration-guide-fold` | 250ms | the same | the panel folding back into the launcher | brief: "about 250 ms" |
| `duration-guide-leap` | 560ms | the same | the orb's flight for about a thousand pixels (shorter flights less, never under 360ms) | long enough to follow with the eye across a desktop window, short enough to feel like a hop |
| `duration-guide-settle` | 220ms | the same | the orb's small squash and settle on landing | |
| `ease-guide-leap` | `cubic-bezier(0.5, 0, 0.2, 1)` | the same | the orb in flight | pushes off from the gather, slows into the landing |
| `ease-guide-open` | `cubic-bezier(0.2, 0.9, 0.3, 1)` | the same | the panel opening and folding | quick out of the launcher, soft at the end |
| `ease-guide-settle` | `cubic-bezier(0.34, 1.4, 0.64, 1)` | the same | the orb settling after a landing | a few percent past rest and back |
