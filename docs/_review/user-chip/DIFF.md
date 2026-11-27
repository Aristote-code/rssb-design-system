# User chip: intentional differences (internal review, not linked from the docs)

Figma: `946:3588` Full_length_Avatar (render `audit/shots-2/946-3588@2x.png`). Comparison: `figma-comparison.png` (Figma | RSSB default, hover, focus), `reference-comparison.png` (AlignUI | Untitled | RSSB, menu open, light and dark). Measurements: `measurements.md`.

| What | Figma | RSSB | Why |
|---|---|---|---|
| Look (round 2, departs from D-AV5) | Neutrals100 pill, no edge | the Outline Button: bg-surface, 1px border-soft, shadow-control, radius-md 8; hover and open bg-muted | review round 2: canonical (Untitled's account card is a white, edged 8-radius control; AlignUI's trigger is outlined) and it keeps the bg-avatar circle apart from the fill in every state. D-AV5's bg-muted pill made bg-avatar equal the hover fill. Radius measured 8 in the local Untitled extract, so radius-md, not radius-lg |
| Sizes | Medium 60, Large 84 | one size, 48 (control-lg-height); no `size` prop | D-AV5, size parity with header controls |
| Padding | 10/10, 10/13 | 4 top, bottom, start; 12 end, from the outer edge (padding is space-4 / space-12 minus border-width) | D-AV5 |
| Avatar | Daniel's draft avatar `423:14642`, Medium / Huge | RSSB Avatar md 40, decorative | F5, C8, D-AV5 |
| Gaps | 16 / 24 | 8 avatar → text, 8 text → chevron | D-AV5 |
| Name | 20/24 %, 24/28.8 % | caption-bold 14/20, text-primary | D-AV5, F2 |
| Role | 12/14.4 % Neutrals400 (2.61:1) | caption-regular 14/20, text-secondary | D-AV5, 8.1 #21 |
| Chevron | 38px `arrow-square-down` with hidden square, Neutrals400 (2.37:1) | `chevron-down` 20, icon-default | F4, 8.1 #52 |
| Show arrow / Show Avatar booleans | both | dropped: the chip always opens the menu and always has an avatar | brief §3, D-AV6 |
| States | default only | hover and open bg-muted (edge and shadow kept), the Outline Button focus ring, aria-expanded | §8 #19, round 2 |
| Menu | none (Menu not in the file) | the RSSB Dropdown menu, opening with avatar, full name, role and organisation untruncated, then a separator | D-AV6 |
| Phone | — | avatar + chevron below 640, name kept as the accessible name | D-AV6 |
| Truncation | — | name and role end in an ellipsis when the layout narrows the chip | brief §4 |
| Keyboard | — | APG menu button (Enter, Space, ArrowDown first item; ArrowUp last; Escape back to the chip; Tab moves on) | D-AV6 |
| Avatar on the hovered / open chip | — | bg-avatar on bg-muted: 1.13:1 light, 1.49:1 dark, apart in every state (see measurements.md) | round 2 fixes round 1's merge |
