# Error summary: differences (internal)

Internal review note, never linked from a page.

## No Figma source

The RSSB Figma file has no error summary frame (it was found missing while building Field), so there is no Figma render to overlay. `compare.png` sets the code beside the closest benchmark instead: the Amazon "There was a problem" box (Mobbin M1, see `benchmark.md`) and GOV.UK's anatomy, which the build follows. Every visual value is an existing RSSB token; no new token was added.

## Intentional differences from the benchmarks

| Area | GOV.UK / benchmark | RSSB code | Why |
|---|---|---|---|
| Edge | 5px red border (GOV.UK); thick start bar (Amazon) | 1px `border-error` all round, `radius-lg` | `border-width` (1px) is the only border width token; callouts use `radius-lg`. The 24px `status-error` icon carries the weight the thick border gives GOV.UK |
| Fill | White (GOV.UK, Amazon); tint (USWDS, Spellbook) | `bg-surface` | `border-focus` and `text-error` are checked on `bg-surface`, not on `bg-error-subtle`; the links need focus rings |
| Icon | None (GOV.UK); octagon (Amazon) | `status-error` octagon, 24, `text-error`, aria-hidden | Matches FieldError's octagon, so the summary and the field errors read as one system; never colour alone |
| Heading style | GOV.UK L, bold 24 | `feature-bold` 24/32, `text-primary` | The panel-title role in DESIGN.md |
| Links | Bold red, underlined | `content-accent` (16, medium) `text-error`, underlined, no underline on hover, focus ring | RSSB type ramp; hover changes the underline as GOV.UK does (thickness is not a token) |
| Live region | `role="alert"` on an inner element | None | Focus moves to the summary on submit; an alert inserted in the same update reads it twice in a client-side form. Same rule as Field: errors are not live regions |
| When it shows | Every validation error | Forms of more than three fields (D-F4); shorter forms focus the first field in error | DECISIONS-forms D-F4 overrides |
| Heading words | Fixed text | `errorSummaryTitle` through FieldTextProvider, `title` to override | Translations (rw, en, fr) |
| Padding | 15 / 20 | 16 below `sm`, 24 from `sm` | Spacing scale |

## Changes outside the component's own files

- `docs/app/components/field/_examples/error-summary.tsx` now uses `ErrorSummary` and `useErrorSummary`; its RSSB-GAP marker is gone. Its links now target the generated control ids (`id("nationalId")`), which they already did through `href`; the click behaviour is the component's (label scrolled into view).
- Not changed (other owners): `specs/field.md` still has the "Error summary on submit" good example with the hand-built block and the sentence "There is no ErrorSummary component yet"; the Field page's notes for that example still read correctly.
