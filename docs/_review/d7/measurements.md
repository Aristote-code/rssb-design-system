# D7 Wave C rest: measurements (AlignUI | Untitled | RSSB)

Measured from the local extracts only. Internal review file; never linked from the docs.

## Button group

Sources: `reference/untitledui/source/components/base/button-group/button-group.tsx`, `reference/untitledui/components-button-groups/catalogue/01..06`, `reference/alignui/source/alignui-nextjs-typescript-starter/components/ui/button-group.tsx`, `reference/alignui/ui-button-group/`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Heights | xxsmall 24, xsmall 32, small 36 | sm 36, md 40, lg 44 | sm 36, md 40, lg 48 (button-*-height, the Button's) |
| Padding across | 12 / 14 / 16 | 14 / 16 / 18 | 16 less the 1px edge (button-*-padding-x) |
| Icon to label | gap 12-16 with -mx-2 on the icon (net 8) | 6 / 6 / 8 | 8 (button-*-gap) |
| Icon | 16 / 20 / 20 | 20 | 16 / 20 / 20 (button-*-icon) |
| Edge | 1px stroke-soft-200, items overlap -1.5px | ring-1 ring-primary, -space-x-px | 1px border-soft, items overlap by border-width |
| Corners | first/last rounded-lg (8) | first/last rounded-lg (8) | first/last radius-button-radius (8) |
| Shadow | none | shadow-xs on the group | shadow-control on the group |
| Rest | bg-white-0, text-sub-600 | bg-primary, text-secondary | bg-surface, text-secondary (the Outline Button) |
| Hover | bg-weak-50 | bg-primary_hover, text-secondary_hover | bg-muted, text-primary |
| Selected / on | data-state=on: bg-weak-50, text-strong-950 | selected: bg-primary_hover | aria-pressed: bg-muted, text-primary, bold icon |
| Disabled | bg-weak-50, text-disabled-300 | text 50%, icon 50% | text-neutral-disabled, border-soft-disabled |
| Semantics | plain buttons | react-aria ToggleButtonGroup (single selection) | role="group" + native buttons; `pressed` makes one a toggle; single choice of a view stays SegmentedControl |

## Action footer

No dedicated component in either reference. Measured from Untitled's form and modal footers (`reference/untitledui/components-modals/catalogue/*` footers: border-t, pt 20/24, gap 12, buttons fill the width below sm and stack primary first) and AlignUI's modal/drawer footers (`reference/alignui/ui-modal`, `ui-drawer`: border-t stroke-soft-200, px 20 py 16, gap 12).

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Line above | 1px stroke-soft-200 | 1px border-secondary | 1px border-default |
| Space above buttons | 16 | 20-24 | 24 inline; 16 round the buttons sticky |
| Gap | 12 | 12 | 12 |
| Phone | full width, stacked | full width, stacked, primary on top | full width, column-reverse (primary on top, DOM order safe first) |
| Sticky | n/a | n/a | position sticky, z-sticky, bg-surface |

## Timeline / activity feed

Sources: `reference/untitledui/components-activity-feeds/catalogue/01..07` (anatomy JSON and PNGs), `reference/alignui/source/.../vertical-stepper.tsx`.

| Part | AlignUI (vertical stepper) | Untitled (activity feed connected) | RSSB |
|---|---|---|---|
| Indicator | 20 numbered circle | 40 avatar with online dot | md 40 / sm 32: Avatar, FeaturedIcon (light) or a 24 status mark |
| Indicator to text | 10 | 12 | 12 |
| Title | label-sm 14/20 medium | text-sm 14/20 semibold, name | caption-bold 14/20 text-primary |
| Time | n/a | text-xs 12/18 tertiary, beside the name | label-sm 12/16 text-muted, a <time> |
| Body | n/a | text-sm 14/20 tertiary | caption-regular 14/20 text-secondary |
| Line | 1px stroke-soft | 2px gray-200 (connected), centred under the avatar, 4 from it | 1px border-default, 4 from the indicator; border-primary after a complete stage |
| Between events | 8 | ~32 (row pitch 72 with a 40 avatar) | 24 |
| Unread | n/a | 8 dot at the end, success | 8 dot at the end, bg-primary, read as "Unread" |
| Attachments | n/a | file icon + name + size | DocumentItem |
| Comment | n/a | message bubble on bg-secondary, radius-lg | TimelineComment: bg-subtle, radius-lg, 12/8 padding |

## Featured icon

Sources: `reference/untitledui/source/components/foundations/featured-icon/featured-icon.tsx`, `reference/untitledui/components-featured-icons/catalogue/01..`.

| Part | Untitled | RSSB |
|---|---|---|
| Sizes | sm 32, md 40, lg 48, xl 56 | sm 32, md 40, lg 48, xl 64 (avatar-*, empty-state-media; no 56 token, 64 is the Modal shell) |
| Icon | 16 / 20 / 24 / 28 | 16 / 20 / 24 / 24 (no 28 icon size) |
| light | tinted circle, brand-secondary fill | bg-<tone>-subtle, bulk icon in the tone's text colour |
| gradient | tinted outer ring round a solid circle (24 / 28 / 32 / 40) | ring: tinted outer round a solid circle 24 / 24 / 24 / 32, bold 16 icon (the RSSB Modal 64/32 and Drawer 48/24 shells, kept exactly) |
| dark | solid square, radius 6 / 8 / 10 / 12 | solid: radius-md / md / lg / xl, bold icon in the on-colour |
| modern | white square, ring-1, shadow-xs | outline: bg-surface, 1px border-default, no shadow (the RSSB Card shell) |
| outline (rings) | concentric faded rings | not taken: faint rings below 1.15:1 on surfaces |
| Tones | brand, gray, error, warning, success | primary, neutral, error, warning, success |

## Scroll area

Neither reference has a scroll-area page; Untitled's examples use `scrollbar-hide` / thin scrollbars, AlignUI's command menu and dropdowns use a thin 4-6 thumb. RSSB: `scrollbar-width: thin`, thumb border-strong (the audit's scrollbar finding 8.1 #45 asks border-strong for 3:1), 8 in Safari, rounded; fade over space-24 by mask.

## Document viewer

Neither reference has one. Built from RSSB parts: ButtonGroup sm for pages and zoom (as Untitled's pagination button groups), Button outline/secondary sm for Print and Download, ScrollArea for the canvas (bg-muted) and the thumbnail rail, Skeleton for loading, EmptyState for failure. Pages are bg-surface sheets with shadow-subtle, 16 apart, 16 from the canvas edge, at most 800 wide at 100%.
