# Divider: measurements

Sources: `reference/alignui/ui-divider/catalogue/02-line-default`, `04-line-text.anatomy.json` (+ `source/divider.tsx.txt`), `reference/untitledui/components-content-dividers/catalogue/02-single-line.anatomy.json`, `03-dual-line`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Rule | 1px stroke-soft-200 (pseudo) | 1px border-secondary | 1px border-default (border-t / border-l) |
| Text divider | 11/12 500 uppercase, text-soft-400, gap 10 | 14/20 500 gray, gap 8–12 | 14/20 500 (caption-medium) text-secondary, gap 12, sentence case |
| Vertical | — | — | orientation="vertical", self-stretch |
| Role | role=separator always | div | aria-hidden by default; role=separator with decorative={false} |
