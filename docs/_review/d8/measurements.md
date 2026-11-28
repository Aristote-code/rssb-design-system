# D8 measurements (AlignUI | Untitled | RSSB)

Sources are the local extracts only.

## Notification center

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Panel width | n/a (no notification panel; `ui-notification` is a toast, 20 icon, 14/20, 16 padding) | 400 (`reference/untitledui/components-drawers/catalogue/18-notifications-menu.light-1440.png`) | drawer-sm-width 400, or the room on screen |
| Indicator | 20 icon | 40 avatar | Avatar sm / FeaturedIcon sm 32 (a 400 popover is narrower than Untitled's full-height drawer; Timeline sm uses 32 too) |
| Title / time | 14/20 medium | 14/20 medium name, 12 time beside it | caption-bold 14/20, label-sm 12 text-muted beside it |
| Body | 14/20 secondary | 14/20 secondary | caption-regular text-secondary |
| Unread | n/a | 8 dot at the end | 8 bg-primary dot at the end, "Unread" in the link's name |
| Row padding | 16 | 24 across, 24 between | 12 by 16, bg-subtle on hover (rows are links) |
| Grouping | n/a | none | h3 day headings, label-sm text-muted |
| Tabs | AlignUI tabs 48 tall, 24 gap | n/a | RSSB Tabs (48, 24 gap), Unread count Badge |
| Phone | n/a | full-height drawer (`18-notifications-menu.light-390.png`) | Drawer sm bottom sheet |

Untitled draws a dotted connector between avatars (a timeline). Left out: every row is a link with a hover fill, which a connector line crosses awkwardly in a 400 popover.

## Hover card

Neither reference has a hover card. Built on RSSB Popover's panel (bg-raised, border-default, shadow-float, radius-lg, 16 padding, 320 wide: AlignUI popover 320 wide, 16-20 padding). Header: Avatar md 40, content-bold title, caption text-secondary line (as Drawer/Modal headers and Untitled's avatar label group md: 40 avatar, 14 semibold, 14 regular).

## Alert banner

Already measured in T-batch work (AlignUI `ui-banner`, Untitled page-header banners): no change to the component.
