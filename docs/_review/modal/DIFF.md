# Modal: intentional differences (internal)

| What | Reference / decision | RSSB | Why |
|---|---|---|---|
| Widths | AlignUI and Untitled 400 | 440 / 576 / 640 | Existing dialog-*-width tokens (D-D1); room for Kinyarwanda and French |
| Padding | DESIGN.md "Dialog padding space-32", D-D1 32 | 24 (16 on phones) | Canonical: Untitled 24/16; AlignUI 20. DESIGN.md line "Dialog padding; between sections space-32" needs the owner to change to space-24 |
| Footer gap | D-D2 space-8 | 12 | Both references 12 |
| Footer layout | D-D2 end-aligned always | sm and centred: equal widths; md/lg: end | Both references share the width in 400-wide dialogs; Untitled's wider dialogs line up at the end |
| Phone layout | D-D3 flush bottom sheet, top corners only, primary at the bottom, Button lg | Floating card docked 16 from the bottom and sides, all corners 16, primary on top, Button md | Canonical Untitled; Modal brief §7 also puts the primary on top |
| Close button | Untitled 36 | 40 (Button md) | D-D4, D-X5; same 20 icon as both references |
| Title | Untitled 16/24 600, AlignUI 14/20 | highlight-medium 18/24 | DESIGN.md type role "Dialog title" |
| Description | brief content-regular 16 | caption-regular 14 | Both references 14 |
| Scrim blur | both blur the page | none | No blur token; bg-scrim alone |
| Close motion | both animate out | closes at once | No keyframe tokens in the preset; opening fades via a transition |
| Header/footer dividers | AlignUI always | only around a scrolling body | Untitled has none; the lines show where the scroll region ends |
| Focus return | Radix returns to a Dialog trigger only | also to the button that opened a controlled modal, and to the menu button when opened from a Dropdown menu item | APG: focus returns to the invoking element |
