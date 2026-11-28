# Command menu: measurements (AlignUI | Untitled | RSSB)

Sources (local extracts only): `reference/alignui/ui-command-menu/catalogue/01-overview.open-1440.png` and `01-overview.tsx.txt`; `reference/untitledui/components-command-menus/catalogue/01-command-menu-example.anatomy.json` and `.light-1440.png`, `06-empty-state.light-1440.png`. RSSB: `docs/registry/ui/command-menu.tsx`, screenshots in this folder. Side by side: `command-menu-compare.png`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Panel width | 720 | 640 | 640 (dialog-lg-width) |
| Panel radius | 16 | 16 (rounded-xl) | 16 (radius-xl, the Modal's) |
| Search row height | 48 (h-12) | 56 (p-16 around a 24 input) | 56 (py-4 around a 48 box) |
| Search icon | 20, left | 20, left | 20, text-icon-default |
| Search text | 14 | 16 (text-md) | 16 (content-regular) |
| End of the search row | ⌘K chip + close X | ⌘/ chip | Close (Button ghost md, icon only); Esc in the key bar |
| Line under the search row | 1 | 1 | 1, border-default |
| List inset | 8 | 8 (px-2) | 8 (p-8) |
| Result height | 40 | 40 (min-h-10) | 40 (control-md-height; 48 under a coarse pointer) |
| Result padding across | 12 | 10 | 12 (as the Dropdown menu item) |
| Result icon | 20 | 20 | 20 |
| Result label | 14 / 500 | 14 / 500 | 14 / 500 (caption-medium) |
| Description | none | none (users list: 14 secondary) | caption-regular text-secondary |
| Group heading | 12 / 500 soft | none (dividers only) | caption-bold text-muted, with a border-default line between groups |
| Highlight | bg-weak fill | bg-secondary fill | bg-primary-subtle + text-link (the Dropdown menu's), focus ring inside from the keyboard |
| Shortcut chips | kbd 20 | kbd 24, border | 24 tall, caption-medium, border-default, radius-sm |
| Key bar | ↑ ↓ Navigate, ↵ Select + help link | none | ↑ ↓ to move, Enter to open, Esc to close; hidden below 640 |
| Empty | n/a | icon, title, text, centred | EmptyState sm (no-results) quoting the query |

## Intentional differences

- **Width 640, not AlignUI's 720:** the Modal's lg size, so the menu is one of the Modal sizes instead of a new token.
- **Close button instead of a ⌘K chip in the box:** the menu docks to the bottom on phones, where there is no Escape; the close button is the way out there. ⌘K already shows on the Top bar button that opens it.
- **Group headings:** RSSB results mix pages, members, claims and actions; Untitled's unlabelled dividers do not say which is which, so AlignUI's headings are kept, and they name each group for screen readers.
- **Highlight colours:** the Dropdown menu's highlight (bg-primary-subtle, text-link), so every RSSB list of choices highlights the same way; the grey fills of both references are 1.1:1 on the panel.
- **Descriptions:** member IDs, claim types and statuses tell similar results apart; neither reference needs them in its demo.
- **A scrim press does not close it:** like every RSSB modal with a field (specs/modal.md). Escape and Close do.
