# Breadcrumbs: intentional differences

Internal review only.

| What | Decision / brief | Built | Why |
|---|---|---|---|
| Ancestor colour and underline | D-B3: text-link, underlined at rest | text-secondary, underline on hover only; current text-primary | Wave brief: where a decision conflicts with the canonical AlignUI/Untitled look, follow canonical. Both references draw grey ancestors without a resting underline. Not a WCAG 1.4.1 issue (links are not in running text). Revert to D-B3 by changing the `colours.link` row if the owner prefers. |
| Current page colour | brief: text-primary | text-primary | AlignUI; Untitled's brand-coloured current would read as a link (D-C4). |
| Leading icons / home icon | D-B3: none | none; "Home" as a word | Canonical shows a home icon; D-B3 and Kinyarwanda readers favour the word. |
| Gap | brief space-8 | space-8 (AlignUI 6, Untitled 8) | Untitled. |
| Collapse control | brief ghost sm iconOnly | same, with negative margin so the row stays 20 | Size parity: the Button keeps its 36 box; the trail line does not grow. |
| `moreLabel` | — | a string with `{count}` | Server components cannot pass functions; strings come from translation files. |
| `icon` prop | brief §3 | removed | D-B3. |
