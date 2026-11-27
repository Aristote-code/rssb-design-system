# Badge: measurements (AlignUI | Untitled | RSSB)

Internal review file. Reference values measured from the local extracts only (`reference/`, never the live sites), with `jq` over the anatomy files; RSSB values measured in the browser on `/components/badge/fixtures` (port 3351). Comparison image: `reference-compare.png`.

| Part | AlignUI v1.2 | Untitled UI | RSSB |
|---|---|---|---|
| Component | Status Badge (`ui-status-badge/catalogue/01-overview.anatomy.json`, `03-completed`) and Badge (`ui-badge/catalogue/07-size`, `03-light`) | Badge, type `color` (`components-badges/catalogue/03-color.anatomy.json`, `17-with-icon-leading`; source `source/components/base/badges/badges.tsx`) | `Badge` (`registry/ui/badge.tsx`) |
| Element | `div` (asChild possible) | `span` | `span`, no role, not focusable |
| Sizes | Status Badge one size, 24; Badge md 20 / sm 16 | sm 22, md 24 (default), lg 28 | sm 24 (default), md 28: Untitled md and lg |
| Label | Status 12/16/500; Badge 12/16/500, sm 11/12/500 UPPERCASE +0.22 | sm 12/18/500, md 14/20/500, lg 14/20/500 | `caption-medium` 14/20/500 at both sizes |
| Padding x | 8 | sm 6, md 8, lg 10 (`color`); pill +2 | sm `space-8`, md `space-12` |
| Padding y | 0 (height set) | sm 2, md 2, lg 4 | sm `space-2`, md `space-4` |
| Radius | Status 6; Badge pill (9999) | `color` 6 (lg 8); `pill-color` 9999 | `radius-sm` 4 |
| Edge | Status `stroke` 1px; `light` none | 1px inset ring of a darker tint | none |
| Fill / label | light tint + same-hue label (`light`) | tint + same-hue label (`color`) | status `*-subtle` fill + status text token (`primary`: `bg-info-subtle` + `text-info`) |
| Icon | 16, gap 8 (Status); 12, gap 6 (Badge) | 12, gap 4 (sm gap 2); leading side padding 2 tighter | 16 at both sizes, gap `space-4`; padding unchanged |
| Icon choice | status icon per status (completed, failed, pending) | any icon (arrow in the sample) | fixed per variant: `status-success`, `status-warning`, `status-error`, `clock`; none for neutral (D-B3, D-C1) |
| Width | hug | hug | hug, `whitespace-nowrap`, never truncated |
| Variants | status completed / pending / failed / disabled | 12 colours (brand, gray, error, warning, success, …) | neutral, primary, success, warning, error (D-B1) |
| States | none | none | none |
| Dark | n/a (light-only docs) | per-example dark | every pair checked by `check:contrast` |

## Where RSSB departs, and why

- **Sizes are Untitled's md and lg** (round 2, departing from D-B2's 24 / 32 and 16px md label, which read chunky next to both references). `sm` = Untitled md exactly (24, 14/20/500, padding 8 × 2) and is the default, as Untitled's md is; `md` = Untitled lg (28, 14/20/500, padding 12 × 4; Untitled 10 × 4, RSSB has no 10 on the scale). RSSB has no 12px type style (`label-xs` is 10/16, too small to read), so the AlignUI and Untitled 12px sizes have no RSSB match and 14/20 is used at both sizes. `content-accent` (16/24) is no longer used by Badge.
- **Radius 4** (against 6 or pill): `radius-sm`, the RSSB token for badges; keeps a badge apart from 8-radius buttons and pill toggles.
- **No edge**: the Figma canonical has none, AlignUI `light` has none; Untitled's 1px ring is decorative. The fills alone are distinct from the surface in both themes.
- **Symmetric padding with an icon**: Untitled trims the leading side by 2px; RSSB keeps `space-8` / `space-12` (a 2px step would need `space-2` arithmetic the scale does not offer at md).
- **Icon 16 at both sizes** (Untitled 12, AlignUI 12–16): the smallest RSSB icon box, beside a 14px label.
- **Fixed icon per variant** instead of a free icon: D-B3, so one status never gets two icons.
- **`primary` label `text-info`**, not `text-link` as in the brief: D-C4 and the `text-link` usage note ("Indigo text means a link: never for non-link text"); `text-info` and `bg-info-subtle` are the tokens whose notes name badges (9.79:1 light).
