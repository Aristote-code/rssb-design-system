# Avatar: intentional differences (internal review, not linked from the docs)

Figma: `946:3543` Base Avatar (render `audit/shots-2/946-3543@2x.png`). Comparison: `figma-comparison.png` (Figma | RSSB), `reference-comparison.png` (AlignUI | Untitled | RSSB). Measurements: `measurements.md`.

| What | Figma | RSSB | Why |
|---|---|---|---|
| Sizes | 7 (16, 24, 32, 40, 48, 56, 64), Tiny…Huge | 6: 2xs 16, xs 24, sm 32, md 40, lg 48, xl 64 | D-AV1: 56 dropped (off Primer's scale, unused in the survey); Huge → xl |
| Type property (Images / Initials / Illustration) | a variant | none: the content decides (image → initials → icon) | brief §2, D-AV3 |
| Duplicate variant `946:3578`/`946:3580` | set in error | one md; no AvatarGroup | D-AV4 |
| Organisation shape | none | `kind="organisation"`: radius-sm at 16/24, radius-md from 32 | D-AV2 |
| Initials colour | Neutrals500 on Neutrals200 (4.06:1) | text-secondary on bg-avatar (6.80:1 light, 5.56:1 dark) | §8 #35 |
| Initials sizes | 8/18 at 16 … 24/36 at 64, % line heights | none at 16; one letter caption-bold at 24; caption-bold 32; content-bold 40, 48; feature-bold 64 | D-AV3; the RSSB type ramp |
| Fallback art | 3D "Avatar Illustration", 53–61% glyph | Iconsax `user` (person) / `building` (organisation): 16 at 16–32, 20 at 40, 24 at 48/64 | D-AV3, A2, A7 |
| 2xs (16) content | 8px initials | always the icon, no letters | tokens.json note "Avatar 2xs: icon only, no initials"; see report open question |
| Extra Small padding 14/17 inside 24 | | none, content centred | A4 |
| Constructions (FIXED, HUG + gap, ELLIPSE) | three | one box, image covers it | A6 |
| Fill | Neutrals200 | bg-avatar (neutral-200 light, neutral-600 dark) | a step above the bg-muted UserChip |
| Status / action dot | Sandra's 6px orange dot, Success500 dots | none | D-AV4, Carbon (colour alone) |
| Photos | Images variant | `src` exists; docs show initials and icon only | user decision: no photos needed (DE1) |
| Accessibility | none | role="img" + aria-label=name; `decorative` → aria-hidden | brief §7 |
