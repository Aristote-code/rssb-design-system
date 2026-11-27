# User chip: AlignUI | Untitled | RSSB (internal review, not linked from the docs)

Measured from the local extracts only (`reference/README.md`). Values in px. AlignUI v1.2 has no account-chip component; its account menu (Dropdown overview) gives the menu's identity block. Untitled's "Account card" dropdown examples give both the trigger and the identity block.

Sources:
- AlignUI: `reference/alignui/ui-dropdown/catalogue/01-overview.anatomy.json` (open overlay nodes 2–10), `01-overview.open-1440.png`, `01-overview.tsx.txt`.
- Untitled: `reference/untitledui/components-dropdowns/catalogue/13-account-card-sm.anatomy.json`, `14-account-card-md.anatomy.json` (+ `.open-1440.png`), `11-avatar.anatomy.json` (open overlay nodes 3–12), source `reference/untitledui/source/components/base/dropdown/dropdown-avatar.tsx`, `base/avatar/avatar-label-group.tsx`.
- RSSB: `docs/registry/ui/user-chip.tsx`, measured by `docs/scripts/tests/user-chip.test.mjs` on `/components/user-chip/fixtures`.

## Trigger

| | AlignUI | Untitled account card sm / md | RSSB | Why RSSB differs |
|---|---|---|---|---|
| Height | n/a (Button trigger) | 44 / 56 | 48 (control-lg-height) | D-AV5: one size at a control height |
| Shape | outlined button trigger | rounded rect, radius 8 at xs, sm and md (36 / 44 / 56 tall), white, 1px inset edge (lab 90.95 ≈ #e3e3e3), no shadow | radius-md 8, bg-surface, 1px border-soft, shadow-control (the Outline Button) | round 2: canonical; radius measured 8, not 12 (`12-account-card-xs`, `13-…-sm`, `14-…-md` anatomy: button borderTopLeftRadius 8px) |
| Padding (from the outer edge) | — | 6 / 8 all round (the edge is an inset shadow, no layout) | 4 top, bottom, start; 12 end (padding is space-4 / space-12 minus border-width) | D-AV5 |
| Avatar | — | 32 / 40 | 40 (Avatar md) | |
| Avatar → text | — | 8 | 8 | |
| Name | — | 14/20/600 | 14/20/700 caption-bold, text-primary | nearest RSSB style |
| Second line | — | md: email 14/20/400 | role 14/20/400 caption-regular, text-secondary | D-AV5: role, not email |
| Chevron | — | 16 in a 28 box (sm, md: selector arrows) | chevron-down 20, icon-default, 8 after the text | D-AV5 |
| Truncation | — | figcaption truncates | name and role end in an ellipsis | |
| Hover / open | — | no fill change; focus outline 2 | bg-muted on hover and open (Outline Button hover), edge and shadow kept; RSSB focus ring | round 2 |
| Phone | — | same chip | avatar + chevron below 640, 84 x 48 | D-AV6 |

## Identity block at the top of the menu

| | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Inset from menu edge | 16 (8 content + 8 block) | 12 | 16 across (4 content + 12), 12 down (4 + 8): lines up with the item labels |
| Avatar | 40 | 40 | 40 (Avatar md, decorative) |
| Avatar → text | 12 | 8 | 8 |
| Name | 14/20/500 | 14/20/600 | 14/20/700 caption-bold text-primary |
| Second line | email 12/16/400 | email 14/20/400 | role, then organisation, 14/20/400 caption-regular text-secondary |
| Truncation | — | none | none: wraps (menu-max-width 320) |
| Divider under it | none (items follow) | 1px border-b | DropdownMenuSeparator (1px border-default, 4 above and below) |
| Item? | no | outside the menu list | not an item: the arrows skip it; the menu is named by the chip |

## Avatar on the chip (round 2)

The avatar fill must stay apart from the chip's fill in every state (round 1 used bg-muted / bg-muted-hover, and bg-muted-hover equals bg-avatar in both themes, so the circle lost its edge on hover and open).

| Pair | Light | Dark |
|---|---|---|
| bg-avatar on bg-surface (rest) | #e4e7ec on #ffffff, 1.24:1 | #414e62 on #1a222c, 1.90:1 |
| bg-avatar on bg-muted (hover, open) | #e4e7ec on #f2f4f7, 1.13:1 | #414e62 on #2a3442, 1.49:1 |
| bg-avatar on bg-raised (menu identity block) | 1.24:1 | 1.49:1 (bg-raised = bg-muted in dark) |

Different values in every state, so the circle always shows. The avatar is decorative inside the chip (the name labels it), so WCAG 1.4.11 asks no ratio of it; the initials keep 6.80:1 / 5.56:1 on bg-avatar. The weakest pair is light hover (1.13:1), the same step a bg-muted-hover row has against bg-muted. If a stronger separation is wanted later, the token needed is an avatar edge (for example `border-avatar`, a hairline as Untitled's 0.5 black/16 outline), not a change of fill.
