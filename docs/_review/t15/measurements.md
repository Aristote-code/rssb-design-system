# How the references place an example in its preview

Measured from the local extracts only (`reference/alignui/*/catalogue/*.anatomy.json` and `reference/untitledui/components-*/catalogue/*.anatomy.json`, read against their `.light-1440.png`). For each example: the preview pane (node 0), the example root (its child) and the room left and right of the painted content. Script: `docs/_review/t15/measure-references.mjs <alignui|untitledui> <page folder>...` (prints `pane`, `content`, `gapL`, `gapR`, `max-width`, root classes).

## The preview pane

| | AlignUI v1.2 | Untitled UI |
|---|---|---|
| Pane at 1440 | 744 wide, `p-10` (40 each side), `min-h-64` (256) | 1128 wide, `py-32 px-8` (128 / 32), `min-h-[320px]` |
| Pane at 390 | 40 padding kept (358 wide, `docs-patterns.md` 4) | `px-4` (16) below md |
| Placement | `flex items-center justify-center` | `flex items-center justify-center` |
| Vertical | centred in the min height | centred in the min height (128 above and below) |

Every example on every page measured below has **equal room left and right** (`|gapL - gapR| <= 1`): 120 AlignUI examples on 22 pages and 175 Untitled examples on 18 pages, no exception. Full-width examples have 0 / 0 (AlignUI banner) or padding / padding (Untitled pagination 32 / 32).

## Content width by kind of example

| Kind | AlignUI (root class → width) | Untitled (root class → width) | RSSB docs width |
|---|---|---|---|
| One control (button, badge, switch, checkbox box, radio) | none, shrinks to the control: button 71, badge 55, switch 32, checkbox 20 (`ui-button/01`, `ui-badge/01`, `ui-switch/01`, `ui-checkbox/01`) | `w-max max-w-full` / none: toggle 36, checkbox 16, button row 436-747 (`components-toggles/02`, `components-checkboxes/02`, `components-buttons/01-11`) | **`fit`**: the content's width |
| A row or column of controls (sizes, variants, states) | `flex flex-col items-center`: 86-322 (`ui-button/02-09`, `ui-badge/02-11`) | `flex flex-col items-start` block, centred: badges 106-243, buttons 328-747 | **`fit`** |
| Checkbox / radio / switch with label, hint; a group | `flex flex-col gap-3` / `space-y-5`: 143-231 (`ui-checkbox/03`, `ui-radio/03`, `ui-switch/03`); advanced label row 517-527 | `relative flex items-start` / `flex flex-col gap-4`: 121-275 (`components-checkboxes/01-06`, `components-radio-buttons/01-05`, `components-toggles/01-08`) | **`fit`** |
| Code input (OTP / digit input) | `w-full max-w-96` → 384 (`ui-digit-input/01-04`) | `flex flex-col` fit: 200-579 (`components-verification-code-inputs/01-06`) | **`fit`** (the boxes have a fixed size) |
| Menu, popover, modal trigger | trigger only, fit: 62-177 (`ui-dropdown/01-02`, `ui-popover/01-02`, `ui-modal/01-02`, `ui-command-menu/01`) | trigger only, fit: 20-240 (`components-dropdowns/01-15`) | **`fit`** |
| One text field, select (label, hint, error) | `w-full max-w-[300px]` → **300** (`ui-input/01-19`, `ui-select/01-08, 13-15`) | `w-full max-w-xs` → **320** (`components-inputs/01-16`, `components-select/01-08, 10`, `components-multi-select/01-06`); tag input `max-w-100` 400 | **`field` = 320** |
| Textarea | `mx-auto w-full max-w-96` → **384** (`ui-textarea/01-09`) | `w-full max-w-[448px]` → **448** (`components-textareas/01-04`) | **`form` = 400** |
| Whole form / form-sized block | alert `max-w-96` 384, accordion 384, file upload `max-w-[400px]` **400**, full-width button `max-w-96` 384 (`ui-alert/02-08`, `ui-accordion/01-02`, `ui-file-upload/01-02`, `ui-button/08`) | login form **360**, login card 440 (`components-log-in-pages-login-simple`, `-login-card-separated`), file uploader `max-w-lg` 512 | **`form` = 400** (also RSSB `measure-narrow`, a phone's column) |
| Wide group, cards in a row, two fields side by side | horizontal stepper 612 (`ui-horizontal-stepper/02`) | radio-group cards `w-full max-w-3xl` → **768** (`components-radio-groups/01-06`) | **`wide` = 768** |
| Table, pagination, full-width layout | data table `w-full max-w-[1104px]` → fills the pane (`ui-data-table/01`); banner fills (`ui-banner/01-06`); pagination fit 432 (`ui-pagination/01-04`) | table fills the pane (`components-tables/01-16`); pagination `w-full` fills the padded pane, 1064 of 1128 (`components-pagination/01-12`); full-width alerts fill (`components-alerts/08-13`) | **`full`**: the whole frame |

## What the RSSB docs take

- One shared wrapper, `components/docs/ExampleWidth.tsx`, with five named widths: `fit`, `field` 320, `form` 400, `wide` 768, `full`. The values live in `app/globals.css` (`--size-docs-example-field`, `-form`, `-wide`).
- The block is always centred (`margin-inline: auto` inside the frame's `flex justify-center`); text inside it stays left-aligned, as both references do (Untitled field labels, AlignUI hint text are left-aligned inside the centred block).
- `field` takes Untitled's 320 (AlignUI 300), the larger of the two, so a label, hint and error in Kinyarwanda or French wrap less.
- `form` takes 400, between AlignUI's 384-400 and Untitled's 360-448, and equal to RSSB's own `measure-narrow` (a phone's column), so the phone-width examples and the form examples share one width.
- Below each cap the block is `width: 100%`, so at 390 it fills the frame minus its padding and nothing overflows. Tables and matrices that are wider than a phone scroll sideways inside the frame.
- Side padding below md (768) is Untitled's 16 (`px-4`) instead of AlignUI's 40: with 40, a 6-cell code input (288) and the 8-cell recovery code (320) were wider than the 276 left inside a 390 frame and were cut off or ran into the padding. Above md the padding stays 40 on every side; top and bottom stay 40 at every width.
- A `fit` block keeps the width it is first drawn at (measured after the fonts load, and again when the frame changes width). Without that, a status line or a follow-up question that appears after a click widened the block and shifted the whole example sideways (up to 158 on Checkbox › Controlled group).
- Vertical placement is unchanged: the frame is at least 320 tall (Untitled's minimum) and centres its content (`items-center`).
