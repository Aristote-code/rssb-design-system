# Accordion: intentional differences

| What | Reference / brief | RSSB | Why |
|---|---|---|---|
| Indicator | AlignUI plus/minus; Figma indigo disc | chevron-down, rotates | D-A1 |
| Open fill | AlignUI whole item grey | title row `bg-primary-subtle` only | D-A2 and brief §4: one surface for the body |
| Default type | brief "single" | "multiple" | D-A3 |
| Show all sections | none | ghost Button sm with 4+ items | D-A3; words via AccordionTextProvider / text |
| Flush variant | none | `variant="flush"` | D-A4 |
| hidden="until-found" | brief | set after mount where supported; beforematch opens | D-A5 |
| Height animation | brief: height over duration-fast | none; chevron turns over duration-fast | animating height needs measuring or interpolate-size; hidden content must stay findable |
| Built on Radix | brief | own APG implementation | no new dependency during parallel work; Radix has no until-found |
| Title row radius | — | radius-lg (bottom square while open) | the tint follows the box corner; no arbitrary value |
| Region role | always | always | each body labelled by its title |
