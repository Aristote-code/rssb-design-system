# Badge: intentional differences

Internal review file. Figma canonical `354:1850` against the code (`figma-vs-code.png`); reference comparison in `reference-compare.png` and `measurements.md`.

| What | Figma `354:1850` | Code | Why |
|---|---|---|---|
| Variants | Neutral, Primary, Success, Warning, Destructive, Secondary-Purple | `neutral`, `primary`, `success`, `warning`, `error` | D-B1: Secondary-Purple dropped; Destructive is a status, so `error` |
| Filled (white on colour) | Filled=True on every type | none | D-B1: filled badges read as buttons; white on success/warning fails 4.5:1 |
| Heights | Small 28, Medium 32 (fixed) | sm 24 (default), md 28, from line height + padding | Untitled UI md and lg (canonical sizes); no badge height tokens. Departs from D-B2 (24 / 32): 32 with a 16px label was too big next to both references |
| Label | 10/20/600 (Small), 14/24/600 (Medium) | `caption-medium` 14/20/500 at both sizes | the references use 12–14px; RSSB has no 12px style (`label-xs` 10/16 is too small to read), so 14/20; no 600 style. Departs from D-B2's `content-accent` 16/24 at md |
| Padding | 16 / 8 asymmetric; Warning 8/8 | sm `space-8` × `space-2`, md `space-12` × `space-4`, symmetric | Untitled md / lg; brief G1 (labels off centre) |
| Width | fixed 89 / 120 | hug, one line, never truncated | brief G2, G3; translations |
| Radius | 4 bound to `Spacing/xs` | `radius-sm` | token by role |
| Neutral fill | Neutrals200 `#E4E7EC` | `bg-muted` | the chip/tag fill token |
| Primary label | `#3725C7` (primary-600 = `text-link`) | `text-info` (primary-700) on `bg-info-subtle` | D-C4: indigo `text-link` means a link; `text-info` is the badge text token |
| Success / Warning labels | `#15A65E` 2.58:1, `#CC8801` 2.56:1 | `text-success` 5.76:1, `text-warning` 6.32:1 | contrast |
| Destructive fill | `#FEE7E7` | `bg-error-subtle` | token |
| Icon | hidden `MDS-Public-TW-Chip` 12/10 | `showIcon`: fixed status icon per variant, 16 at both sizes, gap 4 | D-B3, D-C1; 16 beside a 14px label |
| Close chip | hidden `Close Icon` 12×12 | none | D-B5: removable chips are a future Tag |
| Date sample ("Friday, 18 July") | shown as a badge | not a badge | D-B5: never a date |
| Element | n/a | `span`, no role, not focusable | read-only |
| Default size | Medium | `sm` | Untitled defaults to its md (= RSSB sm); most badges sit in tables, lists and after a name |
