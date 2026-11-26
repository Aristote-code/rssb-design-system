# Spinner, Progress bar and Skeleton: component brief

Wave C2 (display). Three ways to show that something is in progress:

- `Spinner`: indeterminate, small, "working on it" (seconds). File `docs/registry/ui/spinner.tsx`.
- `ProgressBar`: determinate, known percentage (uploads, multi-file submissions). File `docs/registry/ui/progress-bar.tsx`.
- `Skeleton`: placeholder shapes while a page or card loads its content. File `docs/registry/ui/skeleton.tsx`.

Steppers (numbered steps with lines) appear in the same Figma frames; they are a different component (open question 1).

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `354:1512` spinner frame inside Button Loading (`354:1507`, `354:1531`, `354:1555`) | BUTTONS `20:16`, canonical | **Wins for Spinner**, via the shipped Button: the code Button already draws a 16/20px spinner with `motion-safe:animate-spin` (`docs/registry/ui/button.tsx`, `docs/_review/t6/DIFF.md` #8). The standalone Spinner reuses that drawing. Figma's own spinner is hidden behind a boolean, 10.5px on half pixels (recheck B7). |
| `424:466` Loading Indicators | DRAFT - DANIEL `68:324` | **Wins for Skeleton.** A card of placeholder bars: three 53px blocks, three 16px text lines, a 56px button block, a large media block; fill `Primary300` at 20%, radius 10. The canonical LOADING INDICATORS page `20:7` is empty. |
| `567:16716` Progress Indicator | DRAFT - DANIEL | **Wins for ProgressBar.** "69% Upload in Progress… 15s left" with a 7px bar, and "Upload Completed 100%" with a green bar and tick. Also holds three steppers (out of scope). PROGRESS INDICATORS pages `20:24` and `20:55` are empty. |
| `1401:2067` Frame 7299 ("Breadcrumbs drafts") options 1–3, 5, 6 | DRAFT - ERIC `1343:16048` | Steppers, not breadcrumbs. Noted for open question 1 only. |

## 2. Anatomy

```
<Spinner>        svg circle arc (role="status" wrapper optional)
<ProgressBar>
  ├─ label        what is progressing ("Uploading payslip.pdf")
  ├─ value text   "69%" (and optional time left)
  └─ track
       └─ indicator   width = value %
<Skeleton>       block | text line | circle, sized by the layout
```

## 3. Props / variants

**Spinner**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 16 / 20 / 24, matching the icon sizes and Button. |
| `label` | `string` | `"Loading"` | Accessible name; visually hidden unless `showLabel`. |
| `showLabel` | `boolean` | `false` | Shows the label to the right. |
| `tone` | `"current" \| "brand"` | `"current"` | `current` takes the text colour around it (inside Buttons, on any fill); `brand` uses the progress colour. |

**ProgressBar**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` (0–100) | required | Determinate only. Unknown progress uses Spinner. |
| `label` | `string` | required | Visible. |
| `valueText` | `string` | `"{value}%"` | e.g. "69%". |
| `hint` | `string` | none | e.g. "15 seconds left". |
| `status` | `"active" \| "success" \| "error"` | `"active"` | `success` at 100% (adds `status-success` and "Uploaded"); `error` (adds `status-error` and the reason). |
| `size` | `"sm" \| "md"` | `"md"` | Track 4 / 8. |

**Skeleton**

| Prop | Type | Default | Notes |
|---|---|---|---|
| `shape` | `"block" \| "text" \| "circle"` | `"text"` | `text` = one line at the text style's line height; `circle` for avatars. |
| `lines` | `number` | 1 | For `text`; the last line is 60% wide. |
| `className` | | | Width and height for `block` (layout only). |

## 4. Sizes and spacing

| Part | Token | Figma |
|---|---|---|
| Spinner box | `icon-16` / `icon-20` / `icon-24` | 24 frame, 10.5 glyph, padding 3.69/6.75 (B7) |
| Spinner to label | `space-8` | |
| ProgressBar track height | `MISSING: progress-sm-height` = 4, `MISSING: progress-md-height` = 8 | 7px stroke |
| Track radius | `radius-full` | round caps |
| Label row to track | `space-8` | ~8 |
| Label style | `caption-medium` | 16/24 500 "Upload in Progress…" and 10/12 700 "Upload Completed" |
| Value text style | `caption-bold` | 16/24 700 "69%", 10/12 700 "100%" |
| Hint style | `caption-regular` | 10/12 (`Mobile/Body/Footnote`) "15s left" |
| Status icon | `icon-16` | 14 circle with 0.7 stroke |
| Skeleton text line height | the line height of the style it stands for (e.g. `content-regular` 24, with the bar at 16 = 2/3, no token) | 16 bars, 53 blocks |
| Skeleton radius | `radius-sm` (text), `radius-md` (blocks), `radius-full` (circle) | 10 everywhere |
| Skeleton gaps | same as the real layout | 24, 40 |

## 5. States

| Component | States |
|---|---|
| Spinner | spinning; reduced motion: no rotation (Button precedent shows a static arc) and the label is still read |
| ProgressBar | active (0–99), success (100), error; indeterminate is not a ProgressBar state (use Spinner) |
| Skeleton | pulsing; reduced motion: static |

Figma: Spinner none standalone, ProgressBar active and complete, Skeleton static only.

## 6. Colour

| Part | Token | Light | Dark | Figma |
|---|---|---|---|---|
| Spinner arc, `tone="current"` | currentColor | as surrounding text | | `#2C1E9F` hard-coded |
| Spinner arc, `tone="brand"` | `MISSING: bg-progress` (light {primary-600}, dark {primary-300}) | 9.33:1 on white | 7.33:1 on neutral-800 | |
| Spinner track ring | none (single arc, as Button) | | | |
| ProgressBar track | `bg-muted` | | | `Primary50` gradient |
| ProgressBar indicator (active) | `MISSING: bg-progress` | 8.46:1 on the track | 5.75:1 on the track | `Primary` → transparent gradient |
| ProgressBar indicator (success) | `MISSING: bg-progress` (unchanged; success shown by icon + text) | | | `Success500` `#48E597` 1.6:1 on white |
| Success icon and text | `text-success` | 5.76:1 on `bg-success-subtle`, higher on white | | `Success500` circle |
| Error icon and text | `text-error` | 6.28:1 on white | | none |
| Label | `text-primary` | | | `Base Black` |
| Value text | `text-primary` | | | `Primary` |
| Hint | `text-muted` | 5.03:1 | | `Neutrals400` 2.61:1 **fails** |
| Skeleton fill | `bg-muted` | 1.10:1 on white (decorative, fine) | neutral-700 on neutral-800 | `Primary300` at 20% |

Why `bg-progress`: the indicator must reach 3:1 against its track and surface (WCAG 1.4.11, it carries the information). `bg-primary` passes in light (8.46:1) but is 1.35:1 on the dark track and 1.72:1 on dark surfaces. The proposed token has the same values as `border-focus`, which is reserved for focus.

## 7. Behaviour and accessibility

- **Spinner** has `role="status"` on a wrapper with the label as visually hidden text, so "Loading" is announced once; the SVG is `aria-hidden`. Inside a Button, use Button `loading` (it sets `aria-busy`) instead of a Spinner child. Delay showing a page-level spinner by about 400ms so fast responses do not flash (no motion token; document as a constant).
- **ProgressBar**: `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuetext="69%, 15 seconds left"`, `aria-labelledby` the visible label. Do not announce every percent: on success or error, put the outcome in a `role="status"` region ("payslip.pdf uploaded").
- **Skeleton**: `aria-hidden="true"` on every shape; the region being loaded carries `aria-busy="true"` and a visually hidden "Loading claims" in a status region.
- Motion: Spinner uses the same rotation as Button (`motion-safe:animate-spin`, Tailwind's 1s linear); Skeleton pulse uses Tailwind `animate-pulse` under `motion-safe`. No motion token covers these durations (README §6).
- Responsive: ProgressBar fills its container; label and hint wrap above the bar on narrow screens.

## 8. Content

- Progress label names the thing: "Uploading payslip.pdf", not "Upload in Progress…".
- Value: "69%"; time left in words: "About 15 seconds left" (not "15s").
- Success: past tense ("payslip.pdf uploaded"); error: what happened and how to fix it ("The file is larger than 5 MB. Choose a smaller file.").
- Spinner label says what is loading: "Loading contributions", "Checking eligibility".

Examples:
- Claim attachments: ProgressBar "Uploading medical report (2 of 3)", "64%".
- Payment: Button `loading` "Pay contribution", status "Payment received".
- Members list: Skeleton rows (avatar circle + two text lines) while the table loads.

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Spinner hidden behind `Loading button` boolean, 10.5px glyph on half pixels | | always visible, 16/20/24 boxes | B7, §8 #18 |
| Spinner colour `#2C1E9F` hard-coded | | currentColor or `MISSING: bg-progress` | §8 #22 |
| Progress bar 7px gradient stroke fading to transparent | | solid indicator, `MISSING: progress-*-height` 4/8 | gradient end fails 3:1; 7 off grid (§8 #11) |
| Completed bar `Success500` | 1.6:1 | `MISSING: bg-progress` + `text-success` icon and words | §8 #36, 8.1 #47 |
| Text 10/12 (`Mobile/Body/Footnote Regular`), 6/12 "STEP 1", 4px badge text | | `caption-*` styles | no mobile ramp (PROPOSALS §4); unreadable sizes |
| Hint `Neutrals400` | 2.61:1 | `text-muted` | 8.1 #21 |
| Skeleton `Primary300` 20%, radius 10 | | `bg-muted`, `radius-sm`/`radius-md` | indigo tint reads as content; 10 off scale (§8 #13) |
| Skeleton built from loose rectangles in a GROUP | | shapes in the real layout | §8 #22 |
| "Upload in Progress…" panel `Primary10` fill, radius 10/10/0/0 | | no panel; ProgressBar sits in its card | `Primary10` dropped (§8 #8) |
| Empty canonical pages `20:7`, `20:24`, `20:55` | | | §8 #37, #38 (duplicate Progress pages) |

## 10. Open questions

1. **Stepper.** Daniel's `567:16716` and Eric's `1401:2067` hold six stepper designs (numbered circles, ticks, labels "Basic details / Company details / Review / Submit", vertical and horizontal). Brief a `Stepper` component in a later wave? Default: yes, later, with Eric's Option 2 (numbers + labels) as the starting point.
2. **Skeleton tint.** Daniel's skeleton is indigo-tinted; the brief uses neutral `bg-muted`. Keep neutral (default) or add `MISSING: bg-skeleton` for a brand tint?

## 11. Renders

- `shots/424-466@2x.png` Loading Indicators (skeleton).
- `shots/567-16716@2x.png` Progress Indicator.
- `shots/1401-2067@2x.png` Eric's frame with stepper options.
- `../shots-2/354-1501@2x.png` Button (Loading row).
