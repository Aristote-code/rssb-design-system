# Empty state: every intentional difference from the RSSB Figma

Internal review note (never linked from pages). Figma sources: canonical `2148:31` (`audit/shots-2/2148-31@2x.png`), Sandra's States `436:14957` and Illustration `436:14868` (`audit/briefs/shots/`). Comparison: `figma-vs-code.png`; references: `compare.png`, `measurements.md`.

| What | Figma | Code | Why |
|---|---|---|---|
| Icon | `⌕` text glyph, 24, in the 64 circle | RSSB Icon at 24 in the 64 circle: `folder-open` (empty), `search-normal` (no-results), `status-error` (error), or `icon` | No glyphs (DESIGN Iconography); D-E1 |
| Icon style | Glyph in primary; Sandra a bulk warning triangle | Bulk two-tone in `icon-brand` for empty and no-results (the RSSB standalone style); `search-normal` linear (its bulk lens is a filled disc that no longer reads as a magnifier); error linear `status-error` | User direction: bulk indigo standalone icons. The bulk octagon in `text-error` has its mark at 2.71:1 on its own 0.4 fill (light), under 3:1, so error is linear (5.68:1) |
| Error icon | Sandra: triangle in warning orange (2.01:1) | `status-error` octagon in `text-error` on `bg-error-subtle` | The region failed: error, not warning (D-C1); contrast |
| Circle | 64, `Radius/Round` 999, Primary50 | `size-empty-state-media` (64) / `size-empty-state-media-sm` (48), `rounded-full`, `bg-primary-subtle` / `bg-error-subtle` | Tokens; a 48 holder for cards and panels |
| Title | 18/26 700, no style | `feature-bold` 24/32 (md), `content-bold` 16/24 (sm), `text-primary`, a real heading (`titleAs`) | No 18 bold in the ramp; 18/500 (`highlight-medium`) read weaker than the Button label; DESIGN panel-title role |
| Description | 14/20 Neutrals500 | `content-regular` 16/24 (md), `caption-regular` 14/20 (sm), `text-secondary` | Body copy role; readability for members |
| Text width | content 272–352 | `max-w-measure-narrow` 400 | Room for French and Kinyarwanda (+50%) |
| Gaps | 16 throughout; Sandra 24 / 16 / 4 | icon→text 16; title→description 8 (md) / 4 (sm); text→actions 32 (md) / 24 (sm), as Untitled | Canonical spacing from the reference, on the RSSB scale |
| Padding | 64 at every width | md 64, 32 below `sm:`; sm 32 above and below, none at the sides | D-E3; a start-aligned state lines up with its card's title |
| CTA | Hand-built 127x34, radius 10, half-pixel x | RSSB Button (md 40 by default), passed in `actions` | Size parity; no hand-built buttons |
| Two actions | Sandra: Contact Support + Refresh page, two filled buttons, gap 16 | At most one primary + one secondary, gap 8, secondary first; help route is a link (Button tertiary asChild) | D-E2; DESIGN: space-8 between buttons; one primary per view |
| Actions on phones | n/a | Stacked full width, DOM order, primary last | D-E2 / D-D3 |
| Alignment | Centred | `align` center (default) / start (cards, side panels) | D-E3, Carbon / Untitled drawer |
| Copy | "Nothing here yet", "Add new item"; Sandra's empty reused the error copy | Per-variant, content-specific RSSB copy | Content rules (brief §8) |
| Illustration | Sandra's document stack with gradient and blur, `#D7D3F4` | `media` slot only (md, from `sm:` up, decorative); the docs show the icon and an RSSB-GAP marker | No illustration set yet (DE2); no gradient or blur tokens |
| Container | Eric's preview radius 10 | No fill or edge of its own; it fills the card, panel or table body it sits in | Brief §4 |
| Size | One size | `sm` and `md` | In-table and in-card use (`422:13690`) |
