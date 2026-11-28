# Tabs: intentional differences

| What | Reference | RSSB | Why |
|---|---|---|---|
| Chosen label colour | AlignUI black; Untitled brand | `text-link` | token note: "the selected nav item"; matches SideNav D-S4 |
| Bar colour | primary fill | `border-selected` (two 1px edges), drawn over a separate 1px line span | `bg-primary` is under 3:1 on dark surfaces; no 2px border-width token, so two 1px edges make the bar with no arbitrary value |
| Bar motion | AlignUI slides the bar | static | fewer moving parts; reduced motion by default |
| Focus ring | AlignUI none; Untitled inset | outside ring, list padded 4 | DESIGN Focus: never restyle the ring |
| Icon size | AlignUI 20 | 16 | DESIGN Iconography: 16 beside 14 text |
| Vertical chosen row | neutral grey fill | `bg-primary-subtle` + `text-link` | same as the SideNav current item |
| Vertical on phones | — | column above the panel | no orientation switch, aria-orientation stays true |
| No dependency | Radix / react-aria | own APG implementation | no new npm package while other workers install in parallel |
