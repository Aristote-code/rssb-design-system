# Modal (Dialog): component brief

Wave C3 (overlay). A window above the page that asks for a decision or a short task and blocks the page until it is closed. Code name `Dialog` (DESIGN.md already lists "Dialog" as missing), Figma name "Modal". File `docs/registry/ui/dialog.tsx`, built on Radix Dialog / AlertDialog.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `2147:20` Modal | MODALS `20:38`, canonical, published | **Wins** for the container: width 440, padding 32, gap 32, radius 16 (`Radius/ml`), white, `Shadow - Float`, title / body / footer. Bound to variables. |
| `2147:19` Scrim | MODALS `20:38`, canonical | **Wins** for the overlay: `#0F171C` at 50%. |
| `448:16419`, `448:17144`, `448:15777`, `455:14191` Modals Overlay | DRAFT - SANDRA `19:16` | Drafts in context (member details "Create voucher", OTP entry). Add: a 32px round close button, wider dialogs (452–507), content cards inside. Overlay `#141C24` at 40%. |
| `443:23048`, `454:14050`, `455:14156`, `457:14243`, `457:17626`, `468:14863`, `457:17401` Clarity Popup | DRAFT - SANDRA | "Clarity popups": illustration on top, centred title and text, one full-width button. Widths 575 and 632 (one 336 mobile frame `468:14866`). Inner frames are named `.base / Modals / Default` (`443:23598`): padding 32, gap 24, radius 16, gradient fill, 3px white stroke. Adds the `media` slot and the wider size. |
| `2155:8845`, `2155:10316`, `2155:10330`, `2155:10502` Modal frames | DRAFT - IRENE `1375:13826` | Listed in audit §6.6 as possible detached copies; not read. |

Canonical wins on structure, spacing, radius, shadow and scrim. Sandra's drafts add the close-button placement idea, the wide size and the media slot.

## 2. Anatomy

```
<Dialog>
  <DialogTrigger>            a Button
  <DialogPortal>
    <DialogOverlay>          scrim, full viewport
    <DialogContent>          role="dialog" | "alertdialog", aria-modal
      ├─ <DialogClose>       icon-only ghost Button, top-right (not in alertdialog)
      ├─ <DialogMedia>?      icon or illustration, centred (Clarity popup)
      ├─ <DialogHeader>
      │    ├─ <DialogTitle>        h2
      │    └─ <DialogDescription>? body copy
      ├─ <DialogBody>?       scrolls when too tall (ScrollArea)
      └─ <DialogFooter>      Buttons, end-aligned
```

## 3. Props / variants

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `size` | `DialogContent` | `"sm" \| "md" \| "lg"` | `"sm"` | Max width 440 / 576 / 640 (`MISSING: dialog-sm-width`, `dialog-md-width`, `dialog-lg-width`). `sm` = canonical (confirmations), `md` = Sandra's 575 (forms, member details), `lg` = Sandra's 632 (tables, long text). |
| `role` | `Dialog` | `"dialog" \| "alertdialog"` | `"dialog"` | `alertdialog` for destructive or irreversible confirmations: no close icon, no click-outside dismiss, initial focus on the safe button. |
| `align` | `DialogContent` | `"start" \| "center"` | `"start"` | `center` for Clarity popups with media (title, text and footer centred; footer buttons full width). |
| `open`, `defaultOpen`, `onOpenChange` | `Dialog` | | | Controlled or not, as Radix. |
| `dismissible` | `Dialog` | `boolean` | `true` | `false` while a form inside has unsaved changes or an action is running: Escape and scrim clicks ask first or do nothing. |
| `hideClose` | `DialogContent` | `boolean` | `false` | Hidden automatically for `alertdialog`. |

## 4. Sizes and spacing

| Part | Token | Figma canonical | Figma Sandra |
|---|---|---|---|
| Max width | `MISSING: dialog-sm-width` 440 / `dialog-md-width` 576 / `dialog-lg-width` 640 | 440 | 452–507, 575, 632 |
| Width on small screens | 100% minus `space-16` each side | | 336 frame |
| Max height | viewport minus `space-32` top and bottom; body scrolls | | |
| Padding | `space-32` (≥ `MISSING: breakpoint-sm`), `space-24` below | 32 (`Spacing/ml`) | 32 |
| Gap header → body → footer | `space-24` | 32 | 24 |
| Title to description | `space-8` | (32, one stack) | 8 |
| Footer button gap | `space-8` | 16 | |
| Footer buttons | Button `md` | 80x34 / 87x34 hand-built, radius 10 | Button Large-ish 52, full width |
| Close button | Button `ghost` `iconOnly` `size="sm"` (36 box, 16 icon) | `✕` glyph 14x21 | 32 white circle, 16 `close` icon, outside the corner |
| Close position | top-right, inside the padding (`space-16` from the edges), title row reserves its width | inline with title | overlaps the corner |
| Media | `MISSING: empty-state-media` 64 (icon), illustration up to 140 | | 140 circle |
| Radius | `radius-xl` | 16 (`Radius/ml`) | 16 |
| Elevation | `bg-raised` + `shadow-float` | white + `Shadow - Float` | gradient + 3px white stroke |
| Title style | `highlight-medium` | 18/26 700 (no style) | 24 / 32 |
| Description style | `content-regular` | 14/20 400 | 16 / 18 |

## 5. States

| State | Figma | Brief |
|---|---|---|
| Closed / open | open only | both; opening animates opacity (`duration-fast`, `ease-standard`), off under reduced motion |
| Busy (primary action running) | no | footer primary `loading`; `dismissible={false}` until it settles |
| Error (action failed) | no | inline message above the footer in a `role="alert"` region (`text-error`), dialog stays open |
| Long content | no | `DialogBody` scrolls; header and footer stay |
| Focus-visible on close and buttons | no | from Button |

## 6. Colour

| Part | Token | Light | Dark | Figma |
|---|---|---|---|---|
| Scrim | `MISSING: bg-scrim` (light `#10161d80` = neutral-900 at 50%, dark `#000000b3`) | | | `#0F171C` 50% (canonical), `#141C24` 40% (Sandra) |
| Container | `bg-raised` | white | neutral-700 | `Base White`; Sandra gradient |
| Shadow | `shadow-float` | | | `Shadow - Float` |
| Title | `text-primary` | | | `Base Black` |
| Description / body | `text-secondary` | 8.43:1 | 8.31:1 on neutral-700 | `Neutrals500` |
| Close icon | `icon-strong` (Button ghost sets it) | | | `Neutrals400` glyph **2.61:1, fails** |
| Media holder | `bg-primary-subtle`; icon `text-link` colour (README §6.3) | | | Primary illustration |
| Error message | `text-error` | 6.28:1 on white | | none |
| Container edge (dark only) | none; `bg-raised` already lifts it (DESIGN Elevation) | | | Sandra 3px white stroke |

## 7. Behaviour and accessibility

WAI-ARIA APG **Dialog (Modal)** pattern; `alertdialog` variant per APG **Alert Dialog**.

- Markup: `role="dialog"` (or `alertdialog`), `aria-modal="true"`, `aria-labelledby` → `DialogTitle`, `aria-describedby` → `DialogDescription` (omit when the body is long or interactive).
- Opening: focus moves into the dialog. Default target: the first focusable element; for `alertdialog`, the least destructive button ("Keep dependant"); for a form, the first field; if the first focusable is far down a long body, the title (with `tabIndex={-1}`).
- Focus trap: Tab and Shift+Tab cycle inside. Everything behind is `inert` (Radix does this) and the page does not scroll.
- Closing: Escape, the close button, the cancel action, or (non-alert, `dismissible`) a click on the scrim. Focus returns to the element that opened it; if it no longer exists, to the next logical place (the list it was in).
- One dialog at a time. A second step replaces the content; do not stack dialogs.
- Keyboard map: Tab / Shift+Tab move, Escape closes, Enter activates the focused button (Enter never submits a destructive action by default focus).
- Responsive: below `MISSING: breakpoint-sm` the dialog is full-width minus `space-16` gutters, anchored to the bottom (sheet-like) with the footer buttons stacked, primary on top; content scrolls.
- Motion: overlay and content fade in `duration-fast`; no slide under reduced motion.

## 8. Content

- Title: a question or a task with the action's verb: "Remove dependant?", "Pay contribution", "Enter the code we sent".
- Body: what will happen, especially what is lost; name the thing ("Uwase Diane will no longer be covered from 1 January 2027.").
- Buttons repeat the title's verb ("Remove dependant" / "Keep dependant"), never "OK", "Yes", "Got it" or "Confirm" alone (DESIGN Writing; Button rule 3).
- Close icon label: "Close" (translated).

Examples:
- Destructive (`alertdialog`, `sm`): "Remove dependant?" / "Uwase Diane will lose medical cover at the end of this month." / `outline` "Keep dependant", `destructive` "Remove dependant".
- Task (`md`): "Create voucher" with member details (National ID, eligibility `Badge`) and one primary "Create voucher".
- Notice (`align="center"`, media): "Turn on payment reminders?" / "We send an SMS 3 days before each contribution is due." / `outline` "Not now", primary "Turn on reminders" (replaces Sandra's "Don't miss out! … Got it").

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| Footer buttons hand-built 34px, radius 10, label 14/18.23 Auto | | Button `md` | M1, recheck Part 3 #7 |
| Close is a `✕` text glyph, `Neutrals400`, half pixel | 2.61:1 | Button ghost iconOnly `close` | M2, §8 #39, 8.1 #21 |
| Header 26 tall, title 18/26 700 | | `highlight-medium` 18/24 500 | M3; DESIGN: dialog title style |
| Footer cross-axis MIN | | centred | M4 |
| Footer gap 16 | | `space-8` | DESIGN: between buttons |
| Header/body/footer gap 32 | | `space-24` | Sandra uses 24; 32 leaves the body detached from the title. Padding stays `space-32` |
| Body 14/20 `Neutrals500` | | `content-regular`, `text-secondary` | DESIGN type roles |
| Scrim `#0F171C` 50% / `#141C24` 40% (no variable) | | `MISSING: bg-scrim` | DESIGN: "no scrim token yet" |
| Sandra: gradient fill, 3px white stroke | | `bg-raised` | no gradient tokens; §8 #22 |
| Sandra: close circle outside the corner, 32px | | inside the padding, 36 (`sm` Button) | a control outside the box is easy to miss and clips on small screens; size parity with Button |
| Sandra: "Got it" single button | | verb + noun | DESIGN Writing |
| Sandra: "Affilate NO:" label | | content issue (typo) | — |
| No sizes in canonical | | `sm` / `md` / `lg` | Sandra's widths |
| Hidden ancestors `Modals / Security / OTP` naming on every popup | | n/a | naming (§8 #34) |

## 10. Open questions

1. **Close icon size.** `icon-24`'s usage note names "dialog close", but Button `iconOnly` draws 16 at `sm` and 20 at `md`. Default: Button `sm` (16 icon, 36 box) for size parity with the header; change the `icon-24` note, or use Button `md` (20)?
2. **Mobile bottom sheet.** Default: below the small breakpoint the dialog docks to the bottom. Keep a centred dialog on mobile instead?

## 11. Renders

- `../shots-2/2147-20@2x.png` canonical Modal; `shots/2147-19@2x.png` Scrim with Modal.
- `shots/448-16419@2x.png`, `shots/448-17144@2x.png`, `shots/448-15777@2x.png`, `shots/455-14191@2x.png` Modals Overlay.
- `shots/443-23048@2x.png`, `shots/454-14050@2x.png`, `shots/455-14156@2x.png`, `shots/457-14243@2x.png`, `shots/457-17626@2x.png`, `shots/468-14863@2x.png`, `shots/457-17401@2x.png` Clarity Popup.
