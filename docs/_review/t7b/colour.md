# Colour

> The RSSB core palette: indigo primary, neutrals, three status colours, white and the logo navy, plus the semantic tokens components use. Select a value to copy it.

## Primary

Indigo. `primary-600` is the UI primary: buttons, links, focus. The deeper steps cover hover and pressed fills; 900 is a primary tint for dark surfaces.

Primary tokens:

| Token | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| `primary-50` | `var(--rssb-primary-50)` | `#ebe9f9` | `#ebe9f9` |
| `primary-100` | `var(--rssb-primary-100)` | `#d7d3f4` | `#d7d3f4` |
| `primary-200` | `var(--rssb-primary-200)` | `#c3beee` | `#c3beee` |
| `primary-300` | `var(--rssb-primary-300)` | `#afa8e9` | `#afa8e9` |
| `primary-400` | `var(--rssb-primary-400)` | `#877cdd` | `#877cdd` |
| `primary-500` | `var(--rssb-primary-500)` | `#4c3bcd` | `#4c3bcd` |
| `primary-600` | `var(--rssb-primary-600)` | `#3725c7` | `#3725c7` |
| `primary-700` | `var(--rssb-primary-700)` | `#2c1e9f` | `#2c1e9f` |
| `primary-800` | `var(--rssb-primary-800)` | `#1c1364` | `#1c1364` |
| `primary-900` | `var(--rssb-primary-900)` | `#110b3c` | `#110b3c` |

## Neutral

Text, borders and surfaces. `neutral-900` is the RSSB black. Readable grey text starts at `neutral-500`; steps 700 to 900 are the dark-theme surfaces.

Neutral tokens:

| Token | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| `neutral-50` | `var(--rssb-neutral-50)` | `#f9f9fb` | `#f9f9fb` |
| `neutral-100` | `var(--rssb-neutral-100)` | `#f2f4f7` | `#f2f4f7` |
| `neutral-200` | `var(--rssb-neutral-200)` | `#e4e7ec` | `#e4e7ec` |
| `neutral-300` | `var(--rssb-neutral-300)` | `#ced2da` | `#ced2da` |
| `neutral-400` | `var(--rssb-neutral-400)` | `#97a1af` | `#97a1af` |
| `neutral-500` | `var(--rssb-neutral-500)` | `#637083` | `#637083` |
| `neutral-600` | `var(--rssb-neutral-600)` | `#414e62` | `#414e62` |
| `neutral-700` | `var(--rssb-neutral-700)` | `#2a3442` | `#2a3442` |
| `neutral-800` | `var(--rssb-neutral-800)` | `#1a222c` | `#1a222c` |
| `neutral-900` | `var(--rssb-neutral-900)` | `#10161d` | `#10161d` |

## Error

Errors and destructive actions. Use `error-700` or darker for text; `error-600` is 4.34:1 on white, enough for borders and icons only.

Error tokens:

| Token | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| `error-50` | `var(--rssb-error-50)` | `#fcf1f1` | `#fcf1f1` |
| `error-100` | `var(--rssb-error-100)` | `#fccfcf` | `#fccfcf` |
| `error-200` | `var(--rssb-error-200)` | `#fa9e9e` | `#fa9e9e` |
| `error-300` | `var(--rssb-error-300)` | `#f98686` | `#f98686` |
| `error-400` | `var(--rssb-error-400)` | `#f76e6e` | `#f76e6e` |
| `error-500` | `var(--rssb-error-500)` | `#f64c4c` | `#f64c4c` |
| `error-600` | `var(--rssb-error-600)` | `#f20d0d` | `#f20d0d` |
| `error-700` | `var(--rssb-error-700)` | `#c20a0a` | `#c20a0a` |
| `error-800` | `var(--rssb-error-800)` | `#790707` | `#790707` |
| `error-900` | `var(--rssb-error-900)` | `#490404` | `#490404` |

## Warning

Warnings. Steps up to 700 are too light for text on white; use `warning-800` for warning text on light surfaces and `warning-300` on dark ones.

Warning tokens:

| Token | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| `warning-50` | `var(--rssb-warning-50)` | `#fff6e6` | `#fff6e6` |
| `warning-100` | `var(--rssb-warning-100)` | `#ffeccd` | `#ffeccd` |
| `warning-200` | `var(--rssb-warning-200)` | `#ffe3b4` | `#ffe3b4` |
| `warning-300` | `var(--rssb-warning-300)` | `#ffdd99` | `#ffdd99` |
| `warning-400` | `var(--rssb-warning-400)` | `#ffc768` | `#ffc768` |
| `warning-500` | `var(--rssb-warning-500)` | `#ffb536` | `#ffb536` |
| `warning-600` | `var(--rssb-warning-600)` | `#ffa204` | `#ffa204` |
| `warning-700` | `var(--rssb-warning-700)` | `#cc8203` | `#cc8203` |
| `warning-800` | `var(--rssb-warning-800)` | `#805102` | `#805102` |
| `warning-900` | `var(--rssb-warning-900)` | `#4d3101` | `#4d3101` |

## Success

Confirmations and completed states. Use `success-800` for success text on light surfaces; the lighter steps are too light for text on white.

Success tokens:

| Token | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| `success-50` | `var(--rssb-success-50)` | `#e8fcf2` | `#e8fcf2` |
| `success-100` | `var(--rssb-success-100)` | `#d1f9e5` | `#d1f9e5` |
| `success-200` | `var(--rssb-success-200)` | `#baf5d8` | `#baf5d8` |
| `success-300` | `var(--rssb-success-300)` | `#a3f2cb` | `#a3f2cb` |
| `success-400` | `var(--rssb-success-400)` | `#76ecb1` | `#76ecb1` |
| `success-500` | `var(--rssb-success-500)` | `#48e597` | `#48e597` |
| `success-600` | `var(--rssb-success-600)` | `#1adf7d` | `#1adf7d` |
| `success-700` | `var(--rssb-success-700)` | `#15a65e` | `#15a65e` |
| `success-800` | `var(--rssb-success-800)` | `#0d703f` | `#0d703f` |
| `success-900` | `var(--rssb-success-900)` | `#084326` | `#084326` |

## Base and brand

One white. `brand-navy` is the RSSB logo navy: for the logo and header artwork only, never for UI controls.

Base and brand tokens:

| Token | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| `white` | `var(--rssb-white)` | `#ffffff` | `#ffffff` |
| `brand-navy` | `var(--rssb-brand-navy)` | `#213672` | `#213672` |

## Semantic tokens

Components use these, never the primitives. Each one points at a primitive in the light theme and at another in the dark theme, so a component does not change between themes. Dark values are proposals pending Figma.

### Text

Text colour tokens, light and dark:

| Token | Light | Dark (proposed) | Usage |
| --- | --- | --- | --- |
| `text-primary` | `neutral-900` #10161d | `neutral-50` #f9f9fb | Headings, main body copy, table values, input values. |
| `text-secondary` | `neutral-600` #414e62 | `neutral-300` #ced2da | Supporting body copy, descriptions, field labels, nav items. |
| `text-muted` | `neutral-500` #637083 | `neutral-400` #97a1af | Captions, helper text, placeholders, meta lines; the lightest grey allowed for readable text. |
| `text-disabled` | `neutral-400` #97a1af | `neutral-500` #637083 | Labels of disabled controls. Exempt from the 4.5:1 minimum (WCAG 1.4.3, inactive components); sits on `bg-page`, `bg-surface` and `bg-muted`. |
| `text-on-primary` | `white` #ffffff | `white` #ffffff | Labels and icons on primary fills (Primary button, selected chips). |
| `text-on-primary-disabled` | `white` #ffffff | `disabled-grey` #868686 | Label of a disabled Primary button, on `bg-primary-disabled`. Exempt from the 4.5:1 minimum (WCAG 1.4.3, inactive components); kept at least 3:1 on its fill by npm run check:contrast. |
| `text-on-secondary` | `primary-600` #3725c7 | `primary-100` #d7d3f4 | Secondary and Tertiary button label. |
| `text-on-secondary-hover` | `primary-700` #2c1e9f | `primary-100` #d7d3f4 | Secondary and Tertiary button label on hover and press. |
| `text-link` | `primary-600` #3725c7 | `primary-300` #afa8e9 | Links, eyebrow labels, the selected nav item. |
| `text-link-hover` | `primary-700` #2c1e9f | `primary-200` #c3beee | Link text on hover. Separate from bg-primary-hover, which is a fill. |
| `text-link-disabled` | `primary-400` #877cdd | `disabled-indigo` #84839e | Label of a disabled Secondary or Tertiary button. Exempt from the 4.5:1 minimum (WCAG 1.4.3, inactive components); kept at least 3:1 on its fill by npm run check:contrast. |
| `text-neutral-disabled` | `neutral-500` #637083 | `disabled-grey` #868686 | Label of a disabled Outline or Ghost button. Exempt from the 4.5:1 minimum (WCAG 1.4.3, inactive components); kept at least 3:1 on its fill by npm run check:contrast. |
| `text-error` | `error-700` #c20a0a | `error-300` #f98686 | Error messages and the Destructive button label. |
| `text-error-pressed` | `error-800` #790707 | `error-300` #f98686 | Destructive button label while pressed. |
| `text-error-disabled` | `error-500` #f64c4c | `disabled-red` #ad7573 | Label of a disabled Destructive button. Exempt from the 4.5:1 minimum (WCAG 1.4.3, inactive components); kept at least 3:1 on its fill by npm run check:contrast. |
| `text-warning` | `warning-800` #805102 | `warning-300` #ffdd99 | Warning messages and Warning badge text. |
| `text-success` | `success-800` #0d703f | `success-300` #a3f2cb | Success messages and Success badge text. |

### Backgrounds

Background colour tokens, light and dark:

| Token | Light | Dark (proposed) | Usage |
| --- | --- | --- | --- |
| `bg-page` | `white` #ffffff | `neutral-900` #10161d | The page background behind everything. |
| `bg-surface` | `white` #ffffff | `neutral-800` #1a222c | Cards, panels, code and preview blocks that sit on the page. |
| `bg-raised` | `white` #ffffff | `neutral-700` #2a3442 | Dialogs, menus, popovers and dropdowns above the page (pair with a shadow token in light). |
| `bg-subtle` | `neutral-50` #f9f9fb | `neutral-800` #1a222c | Quiet fills: hover rows, table headers, disabled text areas, code frames. |
| `bg-muted` | `neutral-100` #f2f4f7 | `neutral-700` #2a3442 | Stronger neutral fills: chips, keycaps, tags, Outline button Hover, Ghost button Pressed. |
| `bg-muted-hover` | `neutral-200` #e4e7ec | `neutral-600` #414e62 | Outline button Pressed fill. Fill only: never a text colour. |
| `bg-secondary` | `neutral-100` #f2f4f7 | `neutral-600` #414e62 | Secondary button fill. Fill only: never a text colour. |
| `bg-secondary-hover` | `neutral-200` #e4e7ec | `neutral-700` #2a3442 | Secondary button Hover fill. Fill only: never a text colour. |
| `bg-secondary-disabled` | `neutral-50` #f9f9fb | `neutral-700` #2a3442 | Disabled Secondary button fill: a faded Secondary fill. Fill only: never a text colour. |
| `bg-primary` | `primary-600` #3725c7 | `primary-600` #3725c7 | Primary button fill and other primary-filled controls. |
| `bg-primary-hover` | `primary-700` #2c1e9f | `primary-500` #4c3bcd | Primary button Hover fill. Fill only: never a text colour. |
| `bg-primary-pressed` | `primary-800` #1c1364 | `primary-700` #2c1e9f | Primary button Pressed fill. |
| `bg-primary-disabled` | `primary-400` #877cdd | `primary-800` #1c1364 | Disabled Primary button fill: a faded primary. Fill only: never a text colour. |
| `bg-primary-subtle` | `primary-50` #ebe9f9 | `primary-900` #110b3c | Light primary tints: Primary badge, selected rows, info callouts, text selection, the Secondary button Pressed fill and the Tertiary button Hover fill. |
| `bg-primary-subtle-pressed` | `primary-100` #d7d3f4 | `primary-800` #1c1364 | Tertiary button Pressed fill, one step stronger than `bg-primary-subtle`. Fill only: never a text colour. |
| `bg-error-subtle` | `error-50` #fcf1f1 | `error-900` #490404 | Error tint: Destructive badge, Destructive button Hover, error banners. |
| `bg-error-subtle-pressed` | `error-100` #fccfcf | `error-800` #790707 | Destructive button Pressed fill. Fill only: never a text colour. |
| `bg-warning-subtle` | `warning-50` #fff6e6 | `warning-900` #4d3101 | Warning tint: Warning badge and banners. |
| `bg-success-subtle` | `success-50` #e8fcf2 | `success-900` #084326 | Success tint: Success badge and banners. |

### Borders and icons

Border and icon colour tokens, light and dark:

| Token | Light | Dark (proposed) | Usage |
| --- | --- | --- | --- |
| `border-default` | `neutral-200` #e4e7ec | `neutral-700` #2a3442 | Decorative edges: dividers, card and table outlines, where the edge is not what identifies a control. Not held to 3:1 by design. |
| `border-strong` | `neutral-500` #637083 | `neutral-400` #97a1af | Borders that identify a control: inputs, text areas, checkboxes, radios, the Outlined button. |
| `border-focus` | `primary-600` #3725c7 | `primary-300` #afa8e9 | Focus ring, 2px with a 2px offset. |
| `border-error` | `error-600` #f20d0d | `error-400` #f76e6e | Input and text area border in the error state. |
| `border-error-disabled` | `error-200` #fa9e9e | `error-800` #790707 | Border of a disabled Destructive button. Decorative: a disabled control is exempt from 3:1. |
| `border-strong-disabled` | `neutral-200` #e4e7ec | `disabled-grey` #868686 | Border of a disabled Outline button. Decorative: a disabled control is exempt from 3:1. |
| `icon-default` | `neutral-500` #637083 | `neutral-400` #97a1af | Icons that support text: chevrons, field icons, sidebar icons. |
| `icon-strong` | `neutral-700` #2a3442 | `neutral-200` #e4e7ec | Icons that carry an action on their own: icon-only buttons, close and clear controls. |

## Contrast

Every text token is at least 4.5:1, and every border, focus ring and icon at least 3:1, on each surface its usage names, in both themes. The table shows the lowest pair; `npm run check:contrast` lists them all.

Lowest contrast per token, light and dark:

| Token | Minimum | Light: lowest | Dark: lowest | Surfaces |
| --- | --- | --- | --- | --- |
| `text-primary` | 4.5:1 text | 15.21:1 on bg-primary-subtle; all 9 pass | 10.85:1 on bg-success-subtle; all 9 pass | 9 |
| `text-secondary` | 4.5:1 text | 7.65:1 on bg-muted; all 5 pass | 8.31:1 on bg-raised; all 5 pass | 5 |
| `text-muted` | 4.5:1 text | 4.56:1 on bg-muted; all 5 pass | 4.81:1 on bg-raised; all 5 pass | 5 |
| `text-on-primary` | 4.5:1 text | 9.33:1 on bg-primary; all 3 pass | 7.46:1 on bg-primary-hover; all 3 pass | 3 |
| `text-on-secondary` | 4.5:1 text | 8.46:1 on bg-secondary; all 4 pass | 5.83:1 on bg-secondary; all 4 pass | 4 |
| `text-on-secondary-hover` | 4.5:1 text | 8.09:1 on bg-primary-subtle-pressed; all 3 pass | 8.70:1 on bg-secondary-hover; all 3 pass | 3 |
| `text-link` | 4.5:1 text | 7.80:1 on bg-primary-subtle; all 6 pass | 5.75:1 on bg-raised; all 6 pass | 6 |
| `text-link-hover` | 4.5:1 text | 9.79:1 on bg-primary-subtle; all 6 pass | 7.15:1 on bg-raised; all 6 pass | 6 |
| `text-error` | 4.5:1 text | 5.68:1 on bg-error-subtle; all 4 pass | 5.26:1 on bg-raised; all 4 pass | 4 |
| `text-error-pressed` | 4.5:1 text | 8.10:1 on bg-error-subtle-pressed; all 1 pass | 4.76:1 on bg-error-subtle-pressed; all 1 pass | 1 |
| `text-warning` | 4.5:1 text | 6.32:1 on bg-warning-subtle; all 4 pass | 9.15:1 on bg-warning-subtle; all 4 pass | 4 |
| `text-success` | 4.5:1 text | 5.76:1 on bg-success-subtle; all 4 pass | 8.76:1 on bg-success-subtle; all 4 pass | 4 |
| `border-strong` | 3:1 mark | 4.78:1 on bg-subtle; all 4 pass | 4.81:1 on bg-raised; all 4 pass | 4 |
| `border-focus` | 3:1 mark | 7.80:1 on bg-primary-subtle; all 6 pass | 5.75:1 on bg-raised; all 6 pass | 6 |
| `border-error` | 3:1 mark | 4.34:1 on bg-page; all 3 pass | 4.44:1 on bg-raised; all 3 pass | 3 |
| `icon-default` | 3:1 mark | 4.56:1 on bg-muted; all 5 pass | 4.81:1 on bg-raised; all 5 pass | 5 |
| `icon-strong` | 3:1 mark | 11.42:1 on bg-muted; all 5 pass | 10.15:1 on bg-raised; all 5 pass | 5 |

### Pairs that fail in the current Figma file

These colour pairs are used in the current Figma file and fall below the WCAG minimum. The semantic tokens avoid them by pointing text and control borders at darker steps.

Pairs that fail in the current Figma file, and what to use instead:

| Where it is used | Colours | Ratio | Use instead |
| --- | --- | --- | --- |
| Error text and Destructive label | error-600 on white | 4.34:1; needs 4.5:1 | text-error (error-700) |
| Destructive Hover label | error-600 on error-50 | 3.92:1; needs 4.5:1 | text-error on bg-error-subtle |
| Primary Loading label | primary-300 on primary-600 | 4.26:1; needs 4.5:1 | text-on-primary in every state |
| Warning badge text | warning-700 on warning-100 | 2.68:1; needs 4.5:1 | text-warning (warning-800) |
| Success badge text | success-700 on success-200 | 2.58:1; needs 4.5:1 | text-success (success-800) |
| White on Success badge fill | white on success-700 | 3.16:1; needs 4.5:1 | tint fill with text-success |
| Light grey helper and caption text | neutral-400 on white | 2.61:1; needs 4.5:1 | text-muted (neutral-500) |
| Checkbox border | neutral-300 on white | 1.52:1; needs 3:1 | border-strong (neutral-500) |
| Checkbox focused border | primary-200 on white | 1.76:1; needs 3:1 | border-focus (primary-600) |
| Input and Outlined button border | neutral-200 on white | 1.24:1; needs 3:1 | border-strong; neutral-200 is decorative only |
| Input error border | error-200 on white | 2.01:1; needs 3:1 | border-error (error-600) |
| Selected ring | primary-100 on white | 1.45:1; needs 3:1 | border-focus, shadow-focus-ring |
| Success as a mark | success-600 on white | 1.77:1; needs 3:1 | text-success for status marks |
| Warning as a mark | warning-600 on white | 2.01:1; needs 3:1 | text-warning for status marks |
| Avatar arrow icon | neutral-400 on neutral-100 | 2.37:1; needs 3:1 | icon-default (neutral-500) |

## Usage

Use the semantic tokens, never the primitives. A semantic token says what a colour is for (`--rssb-text-secondary`, `--rssb-border-strong`) and picks the right primitive for each theme.

Every token lives in `tokens/tokens.json`. `npm run tokens` writes them to `app/tokens.css` as `--rssb-` custom properties; never edit that file by hand.

The semantic tokens most components need, as written for each theme:

File `/app/tokens.css`:

```css
:root {
  --rssb-text-primary:   var(--rssb-neutral-900);
  --rssb-text-secondary: var(--rssb-neutral-600);
  --rssb-text-muted:     var(--rssb-neutral-500);
  --rssb-bg-page:        var(--rssb-white);
  --rssb-bg-surface:     var(--rssb-white);
  --rssb-border-strong:  var(--rssb-neutral-500);
  --rssb-bg-primary:     var(--rssb-primary-600);
  --rssb-border-focus:   var(--rssb-primary-600);
}

[data-theme="dark"] {
  --rssb-text-primary:   var(--rssb-neutral-50);
  --rssb-text-secondary: var(--rssb-neutral-300);
  --rssb-text-muted:     var(--rssb-neutral-400);
  --rssb-bg-page:        var(--rssb-neutral-900);
  --rssb-bg-surface:     var(--rssb-neutral-800);
  --rssb-border-strong:  var(--rssb-neutral-400);
  --rssb-border-focus:   var(--rssb-primary-300);
}
```

In a component, read the custom properties:

File `/components/contribution-notice.css`:

```css
.contribution-notice {
  background: var(--rssb-bg-surface);
  border: 1px solid var(--rssb-border-default);
  color: var(--rssb-text-secondary);
}
.contribution-notice h2 {
  color: var(--rssb-text-primary);
}
.contribution-notice .error {
  color: var(--rssb-text-error);
}
```
