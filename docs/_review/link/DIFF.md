# Link: intentional differences

| What | Canonical | Built | Why |
|---|---|---|---|
| Underline at rest | AlignUI and Untitled: hover only | always underlined | RSSB D-C4 (colour never the only cue) and WCAG 1.4.1 for inline links; matches Button `variant="link"`, which is already underlined at rest, so a standalone Link and a link-style Button look the same. |
| Weight of standalone | 500 / 600 | 700 (caption-bold / content-bold) | Same type as Button `variant="link"`. |
| Colour variants (gray, black, error) | AlignUI has five | one (text-link) | Indigo means link (D-C4); grey links are breadcrumbs only. |
| Disabled | AlignUI has it | none | A link that cannot be followed is plain text. |
| External | not in references | `external` prop | Requirement: icon + visually hidden new-tab words. |
| `replacesElements: ["a"]` | — | not set | Would make lint:usage flag every raw `<a>` across other components' examples (Button asChild, menu items). Owner decision. |
