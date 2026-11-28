# Toast measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/ui-notification/catalogue/03-with-action.open-1440.png`, `reference/alignui/source/.../components/ui/notification.tsx` and `notification-provider.tsx`, `reference/alignui/ui-toast/catalogue/01-overview.open-1440.png`, `reference/untitledui/components-notifications/catalogue/05-icon-error.light-1440.png`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Position | bottom right | bottom right | bottom right, 24 from the edges; below 640 bottom, full width, 16 from the edges |
| Width | 390 | ~384-400 | 400 (`measure-narrow`) |
| Surface | filled or light status colour | white, border, shadow | `bg-raised`, `border-default`, `shadow-float` |
| Padding | 14 | 16 | 16 |
| Radius | 12 | 12 | `radius-lg` |
| Icon | 20 status | 20 status in a ring | 20 status (D-C1) |
| Title / text | 14 medium / 14 | 14 semibold / 14 | 14 bold / 14 `text-secondary` |
| Action | underlined link button | brand link button | Button `link` sm, 12 below |
| Gap between toasts | stacked deck | 8-12 | 8, newest last, 3 at most |
| Duration | 4000 (sonner) | n/a | 6000 info/success, 10000 warning or with action, error until dismissed |
