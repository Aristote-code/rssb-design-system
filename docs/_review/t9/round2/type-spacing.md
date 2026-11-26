# Docs type and spacing: Untitled UI vs ours (T9 round 2)

Untitled values were measured in a headed Chromium probe of `/react/components/badges` and `/react/components/buttons` at 1440 and 1920 on 2026-11-26. The raw numbers are in `untitled-type-1440.json` and in `../untitled-measure.json`. Ours were read from the docs chrome classes before and after this round. Values are size/line-height/weight in px. Only docs-chrome classes changed; the RSSB product tokens did not. AlignUI's structure stays: H2 bottom rule, steps, raised tab chips, sidebar without row fills, rail border with an active bar.

Side by side at 1440: `compare-1440-type-spacing.png` (before | after | Untitled Buttons).

| Item | Untitled (measured) | Ours before | Ours after |
|---|---|---|---|
| Page title (H1) | 24/32/600 | 32/40/550 (`text-3xl`) | 24/32/550 (`text-2xl`) |
| Lead | 16/24/400, max 768 | 16/24, 18/28 from 768 | 16/24 at all widths, max 720 |
| H2 | 20/30/600, mt 32, mb 12, no rule | 24/32/550, mt 28 (40 from 768), pb 16 (24), mb 10 (16), rule | 20/28/550 (nearest chrome step), mt 32 (40 from 768), pb 12, mb 12, AlignUI rule kept |
| H3 (example / prose subsection) | 16/24/600, mt 32, mb 8 | 20/28 (24/32 from 768), mt 24 (32), mb 4 | 16/24/550, mt 32, mb 8 |
| Body paragraph | 16/24/400, 16 between paragraphs | 14/20, 16/24 from 768, mt 16 | unchanged (already matches); now capped at 720 |
| Inline code | mono 14/20/700, padding 2/6, radius 6 | mono 14/20/500, padding 1/8, radius 6 | mono 14/20/550, padding 2/6, radius 6 |
| Code block text | mono 14/24/500, padding 20 | mono 14/22, padding 16 | mono 14/24, padding 20 (line-number gutter kept) |
| Table header | 12/18/600, padding 8/16, filled row | 14/20 (16/24 from 768)/500, padding 6/16 (8/24), no fill | 12/16/550, padding 8/16, `bg-subtle` fill |
| Table cell | 16/24 (description 14/20), padding 12/16 | 14/20 (16/24), padding 16/16 (22/24) | same text, padding 12/16 |
| Preview / Code tabs | 36 tall, 14/20/600, padding 8/10, gap 4 | 28 tall, 14/20/500, padding 8/10 (round 1: 36, 500, gap 8) | 36 tall (`h-control-sm-height`), 14/20/700 (`text-caption-bold`, nearest preset), gap 4 |
| Example header to frame | 12 | 16 | 12 |
| Example blocks apart | 32 | H3 mt 24 (32 from 768) | H3 mt 32 |
| Preview frame | radius 20, padding 128/0, min height 320, centred | radius 20, padding 40, min height 256 | radius 20, padding 40, min height 320, centred. Small demos get Untitled's 320 (128 + 64 + 128) without 256px of extra air under tall matrices |
| Code view in frame | inner surface inset 8, radius 12 | inset 12 | inset 8 |
| Sidebar item | 14/20/600 in a 32 row, 2 apart (34 pitch) | 14/20/500, 20 row, gap 16 (36 pitch) | 14/20/550, 20 row, gap 14 (34 pitch); rows stay unfilled (AlignUI) |
| Sidebar category list | (flat list) | mt 16, gap 16 | mt 14, gap 14 |
| Rail label | "On this page", 12/18/600, sentence case | 11/12/550, uppercase, tracked | 12/16/550, sentence case |
| Rail items | 14/20/600, 8 apart (28 pitch), list inset 12 | 14/20/500, gap 16 (36 pitch) | 14/20/550, gap 8 (28 pitch); AlignUI border and active bar kept |
| Content column | main max 1216, centred, gutters 32 | 744 text block | up to 1216, centred; gutters 32 at 1024 rising to 56; prose capped at 720 |

Notes:
- The chrome's semibold is 550 (`--font-weight-semibold`), the DM Sans weight the docs already use for 600-style labels. Untitled's 600 and 700 map to it, except the tabs, which use the preset `text-caption-bold` (700).
- H2 line height is 28, not 30: the chrome type ramp has no 20/30 step, and adding one would mean editing the generated chrome map.
- Letter spacing stays the chrome's slight negative tracking, tuned for DM Sans; Untitled tracks Inter at `normal`.
