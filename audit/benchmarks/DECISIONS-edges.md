# Decision: one light edge for every control (T20, 2026-11-28)

The user saw three edge greys side by side (Top bar search field in `border-strong` beside the User chip in `border-soft`) and asked for one stroke everywhere. Offered one medium edge, a light edge like Untitled, or a dark edge for all, they chose **the light edge like Untitled**, accepting that the resting edge is below 3:1.

## What it means

- **E1 Resting edge = `border-soft`** (neutral-300 light, neutral-600 dark) on every control: Button Outline (unchanged), User chip (unchanged), field boxes (Input, Textarea, Select, Search field, Date picker trigger, OTP cells), File upload zone (dashed), unchecked Checkbox and Radio, off Switch track, Tag, Segmented control track and chosen tile, Date picker time slots, Top bar search. Replaces the `border-strong` edge of D-F7 and the unchecked edge of D-F12 in `DECISIONS-forms.md`.
- **E2 States carry the strong signal, unchanged:** hover and focus `border-primary`, the 2px `border-focus` ring, error `border-error`, checked / on fills (`bg-primary`, `border-selection-on`). These stay 3:1 and `check:contrast` now fails if any of them loses its "Shown on" note.
- **E3 `shadow-control` under field boxes and OTP cells** (rest and error; none when disabled or read-only), so fields read as one family with the Outline Button. Measured in the local references: AlignUI input and digit-input boxes carry a 0 1px 2px shadow at 3% black; Untitled's input carries 0 1px 2px at 5% black (`reference/alignui/ui-input`, `ui-digit-input`, `reference/untitledui/components-inputs` anatomy). Top bar search already had it.
- **E4 Disabled edge = `border-soft-disabled`** (the Button's). `border-strong-disabled` resolves to disabled-grey in dark, brighter than the new neutral-600 resting edge, so a disabled control would have read stronger than an enabled one (the fade check in `check:contrast` caught it). Light is unchanged (both neutral-200). `border-strong-disabled` is now unused by the components; its usage note says so. Candidate for removal by the design owner.
- **E5 Cards and panels keep `border-default`.** The link and selectable Card keep `border-strong` as their hover edge only (a visible step above `border-default`). Read-only fields keep `border-default`.
- **E6 Segmented control:** the chosen tile is told by its raised `bg-raised` fill, its `border-soft` edge and its `text-primary` label (against `text-secondary`), no longer by a 3:1 edge. Flagged in the T20 report for review.

## Where it is enforced

`DESIGN.md` Colour role table and the Button-state bullet, Focus and accessibility; `tokens/tokens.json` usage notes of `border-strong`, `border-soft`, `border-soft-disabled`, `border-strong-disabled`, `shadow-control`, `neutral-300`; `docs/scripts/check-contrast.mjs` (soft edges at the decorative minimum, section 1d guards the state edges).
