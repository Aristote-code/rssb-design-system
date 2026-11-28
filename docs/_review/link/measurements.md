# Link: measurements

Sources: `reference/alignui/ui-link-button/catalogue/07-size.anatomy.json`, `08-underline`, `09-with-icon` (+ `source/link-button.tsx.txt`). Untitled UI has no separate link page in the extract; its link buttons are Button `link-color` / `link-gray`.

| Part | AlignUI | Untitled (button link) | RSSB |
|---|---|---|---|
| Sizes | medium 14/20 500, small 12/16 500 | sm/md 14/20 600, lg 16/24 600 | standalone sm 14/20 700 (caption-bold), md 16/24 700 (content-bold); inline inherits |
| Underline | transparent at rest, current on hover; `underline` prop | none at rest, underline on hover | underlined at rest, offset 4 (both variants) |
| Icon | 20 / 16, gap 4 | 20, gap 4 | 20 / 16, gap 4; inline 16 |
| Colour | gray default, primary option | brand or gray | text-link, hover text-link-hover; no visited |
| External | — | — | export icon + sr-only "(opens in a new tab)", target/rel |
| Target | 20 / 16 | 20 | md 24 line; sm 20 line + ::before to 24 |
