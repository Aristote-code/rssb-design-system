# G8a: where ours differs from the team's Figma renders, and why

Run 1 (Part 0, Part A, Part B, with the owner's addenda 2 to 4). Renders in `reference/imisanzu-front-office/`; ours in this folder and in `progress/`.

## Part 0: the "done" pop-up (`modal-congratulations-3859-88716.png`)

| Figma | Ours | Why |
|---|---|---|
| Confetti: one still vector 608 x 236 over a 409 panel | One still spray of 46 flecks in a box 148% of the panel's width, rising 64 above it, behind the panel's content (a negative layer in the panel), over the scrim | Same idea and proportions; drawn from tokens (chart colours, spacing sizes) so it follows the theme; placed so no fleck sits on the title, text, button or close (tested) |
| Flecks also low on the panel's sides | The spray stops at the foot of the result mark | Keeps the title band and the text clear at every width |
| Tick 93 in a soft green ring | FeaturedIcon ring 2xl: 96 (a 48 solid circle with a bold 24 tick) | 96 is two `space-48`; one size added to the scale for the result mark only |
| Reference in indigo inside the sentence, in a `#F2F4F7` box, radius 6 | The sentence stays a sentence; the reference in its own box (`bg-subtle`, `radius-sm`): label over the value in `text-primary` bold, selectable, with a Copy button | People read the number out on the phone or type it elsewhere; indigo text means a link here; 6 is off the radius scale |
| Close: a 25 grey disc | Ghost icon Button 40 | 24 target minimum and the system's close control |
| Panel radius 10 | `radius-lg` 12 | 10 is off the 4 grid (decided in G7) |
| Wash: lavender to white by 17%, linear | Eased out to 29% (OKLab, 14 stops), ending in `bg-raised` of the theme; half-way at 8.5% as Figma | The owner's "flowing, not cut" (addendum 2a) |
| 2px white stroke over the wash | 2px rim in `border-rim` (white; neutral-600 in dark), the wash clipped inside it | Same in light; in dark a white rim glares |
| Title 18/23.55 bold black | `highlight-medium` (18/24) `text-primary` | The type ramp |

## Part 0: member summary on the gradient (`screen-claim-active-contributors.png`)

| Figma | Ours | Why |
|---|---|---|
| Hard indigo underline shadow on the summary | none | The token is the promo card's only; a page-level card has no shadow (DESIGN.md Elevation) |
| "RAMA Eligible" with a green dot | Solid success Badge with its dot | Reads as a badge on indigo; the light tint looked like a white patch |
| No Show / Copy controls | Quiet `on-brand-ghost` Show and Copy | Ours (G5); now quiet, as asked |

## Part A: promo card (`nav-promo-card-11417.png`, `nav-promo-card-3859-109768.png`)

| Figma | Ours | Why |
|---|---|---|
| Sentence 10/16 `#F2F4F7` | `caption-regular` 14/20 `text-on-primary` | 10 pixel text is too small to read |
| Button 10/20, radius 5, padding 6 15, Drop Shadow | Button `on-brand` md (40): `bg-brand-accent`, 16 label, `button-radius` 8, no shadow | The system's sizes; on the gradient's bright end the accent and the gradient are close (see "what still looks wrong") |
| Close: a 16 disc | `on-brand-ghost` icon Button 36, named "Dismiss" | 24 target minimum |
| Padding 16 14 | 16 all round | The spacing scale |
| Gradient G1 linear | `gradient-brand`, eased | Addendum 2a |
| Banner "Voluntary Scheme" on the indigo-to-magenta gradient with a translucent button with a gradient edge | Banner on `gradient-brand` with an `on-brand` button | Owner removed `gradient-promo` and `gradient-hero` (addendum 4); a gradient edge on a button is not in the system |
| Hero "Apply for services" on the radial blue | not built | `gradient-hero` removed (addendum 4) |
| Coins / hands illustration | `media` slot (decorative; any RSSB illustration) | The illustration set has no such picture |

## Part B: pop-overs

| Figma | Ours | Why |
|---|---|---|
| Arrow 18 x 18 white, radius 3, top right, 9 above (`popover-arrow-11417-185670.png`) | 16 x 8 arrow in the panel's fill, edge and shadow, placed by side and alignment, flips with the panel | One arrow for Popover, Tooltip, HoverCard; Radix keeps it on the trigger |
| "Change time" link `#97A1AF` (2.61:1) | `text-link` | 4.5:1 |
| "Turn off reminders" title with a switch | Title "Declaration reminders" and a labelled Switch | A switch is named by its setting, not by an action (settings rule) |
| Contribution details (`owner-1669-20996.png`): 400 wide, radius 10, wash to white by 21%, shadow `0 0 55 0` 19% | max 400 (`drawer-sm-width`), `radius-lg` 12, `gradient-modal-wash` eased, `shadow-float` | The tokens with those jobs |
| Title 14 bold, line 12 grey | `content-bold` 16, `caption-regular` 14 `text-secondary` | The type ramp: no 12 pixel text |
| Hairline `#CED2DA` under the header | `border-default` | A divider is `border-default`; `#CED2DA` is our control edge |
| Row icons in a soft grey disc | 16 bulk icon in a 24 `bg-subtle` disc | Same idea, on the icon and avatar scales |
| Status row `#F9F9FB`, radius 8, Badge "No contributions paid" amber 10 pixel text | `bg-subtle`, `radius-md`, Badge warning (14, dark amber text) | Badge contrast 4.5:1 |
| Button 44 high, radius 6, gradient `#1C099A` to `#4023FF`, shadow `0 4 39 0` 36% | Primary Button md 40 (the action gradient, eased), `button-radius` 8, `shadow-action` `0 4 24 0` 24% | Every main button now takes the gradient (addendum 3); the glow softened (blur 39 to 24, alpha 36% to 24%): at 40 high the full glow spread wider than the button |
| Placeholder copy | Real copy (employer, period, status) | Docs are production |
| Notification pop-over opens on hover (`on-hover-1682-53825.png`) | Opens on a press or Enter, never hover alone | Hover-only content fails touch and keyboard |
| Notification header on a lavender band | No wash on the notification panel | Not asked; the wash is for washed panels (Modal, detail pop-over) |
| Quoted message in a bordered box | `blockquote` on `bg-subtle`, no edge | Fills, not outlines (DESIGN.md Elevation) |
| "View Application →" in indigo bold | Link standalone sm with the forward arrow | The system's link |

# G8b (run 2): where ours differs from the team's Figma renders, and why

## Part F and Addendum 6: leftovers of run 1

| Figma | Ours | Why |
|---|---|---|
| Primary button (`1669:20996` "Report issue"): gradient with no stroke | The gradient inside the Button's own 1 pixel border in the gradient's deep end (`border-action`, `#1c099a`); a 1px lit edge just inside it along the top (inner radius 7); the hover and pressed veils at the same inner radius; a small drop | Owner (addendum 6): one concentric stack, no double edge; the border keeps the edge crisp on white and grey |
| Promo card button: 10/20 label on a near-identical blue | `on-brand` with a lit 1px edge all round (white at 60% over the fill: 3.14:1 or more against every gradient stop at rest, hover and pressed) and a small drop (`shadow-on-brand-rest`) | The fill alone is 1.10:1 against the gradient's bright end: the button vanished (review of run 1) |
| Result pop-up "Back" button: no glow | The one full-width main action of a result pop-up takes `shadow-action` (`0 4 24 0` at 24%) | Addendum 3 point 4, now on both washed panels |
| Confetti spray falls beside the panel's upper sides | 12 more flecks run down beside the upper sides, outside the panel's width | As the Figma spray; still none on content (tested) |
| Member summary: hard indigo underline | The same `shadow-brand-underline` as the promo card | The two gradient surfaces are one family (review of run 1); this replaces run 1's row "none" |
| (no chart pin in Figma) | The pinned point's pop-over opens beside its bar (end, then start), above or below only when neither side fits | It covered the chart's title and other bars |

## Part E: flags in the phone input (no Figma render; benchmark: AlignUI "with select", Untitled "leading dropdown")

| Reference | Ours | Why |
|---|---|---|
| AlignUI: round flag, code, chevron, divider | Round Flag 20, 8, code, 4, chevron 16, full-height `border-soft` divider, the number 12 after | The common answer; round chosen over 3:2 (`progress/36-flag-shapes.png`): it fills the 20 square like our icons |
| Untitled: letters, no flag | Letters only as the fallback for a country with no drawing | Never an empty hole |
| List rows: flag, name, code | Flag 20, name, code at the end in `text-muted` tabular, the tick on the chosen row | As the benchmark; the tick is the Select's |
| A search box in long lists | Search box at the top when more than 10 countries (name, ISO code or calling code) | Radix Select cannot hold a text box: the list is a Popover with the Combobox's keyboard model |

## Part C: email (`email-gmail-mock-3576-46666.png`)

| Figma | Ours | Why |
|---|---|---|
| Logo centred, 80 high, on `#F9F9F9`, body radius 20 | Logo 69 x 64 (a hosted 2x PNG with alt "RSSB logo"), on `bg-canvas`; card `bg-surface`, `border-default`, `radius-lg` 12 | Tokens; mail clients need a PNG, sized in attributes |
| Illustration band ("Mail sent" drawing) on `#F4F5F8` | Optional `EmailIllustration` (72 to 96 high, `bg-subtle`); none in the three examples | The RSSB illustration set has no mail picture; the survivor's notice must be plain |
| "Dear John Doe 👋" | "Dear Jean," in bold, no emoji (refused by the code) | Restraint (GOV.UK Notify); a notice of a death takes no emoji |
| Two paragraphs of placeholder Latin, a raw link and a support email inline | Real copy: one condolence sentence, what happens next, who to call (4044) with the reference in bold | Docs are production; writing rules |
| "Best Regards," | "Kind regards, / The RSSB team" | Sentence case; a team signs |
| Amber footer bar `#F9BE5B` with Support · Privacy policy · Email preferences | Quiet centred text on the page: why you got this, call 4044 or visit www.rssb.rw, who and where | No token has the amber bar's job; Postmark's footer; links written out |
| One email | Parts (12) and ten ready emails, each with a subject, a preheader and a plain-text twin | Postmark's and React Email's model; the owner's "lots of libraries" |
| (Gmail chrome) | `EmailPreview`: sender, subject, first line, the email in a sandboxed iframe at 600 and 360, plain-text view | For the docs and for staff checking before sending |
| Button (none in this render) | One flat `bg-primary` cell, 44 high, centred; address written out under a rule | Addendum 3 point 8: no gradient in mail |

## Part D: text message (`sms-imessage-board-3576-47716.png`)

| Figma | Ours | Why |
|---|---|---|
| One iPhone frame with a notch, dark bezel, keyboard row, camera and App Store icons | Two plain outlines (Android and iPhone) with a status line as simple shapes; no notch, no maker's logo, no app icons | Owner: "the Android version and the iOS version"; brief: no trademarked art |
| Indigo "R" avatar | `bg-avatar` / `text-avatar` "R" on both | Same idea, our avatar tokens |
| "Member's Phone" amber label | "Android" / "iPhone" in `text-secondary` under each phone | No amber label token; plain words |
| 4044 in indigo `#3725C7` | 4044 underlined in each platform's own link blue (`text-sms-android-link`, `text-sms-ios-link`, the increased-contrast blues) | Drawn as each platform draws a tappable number; 4.5:1 on the bubbles |
| "dependents", 285 characters | "RSSB:" first, under 160 characters, one job | Writing rules (who it is from first; one part) |
| Sofia/DM Sans in the bubble | System font stack | On a real phone it resolves to the platform's face |
| No count | Characters, message parts, the character outside the basic set named, warning past `maxParts` | What a writer needs |

## Addendum 7: the warning wash

| Figma | Ours | Why |
|---|---|---|
| Warning pop-ups use the lavender wash | `gradient-modal-wash-warning` (warning-600 into the surface, eased to 38%; dark warning-900), set by Modal on a warning tone; success keeps the brand wash | Owner, 2026-12-01 |

## Run 3 (G8c): Part H and Part G

- **Text message preview, platform colours.** Run 2 approximated them; they are now the platforms' published values: iOS from Apple's system colours (systemBackground, systemGray5 bubble, label, opaqueSeparator, secondaryLabel, systemBlue), Android from Material 3's baseline roles (surface, surface container high and highest, on-surface, on-surface variant, primary). Moved only where a published value fails 4.5:1 on its own ground: iOS link `#007aff`/`#0a84ff` to `#005ee1`/`#2895ff`; iOS secondary label (laid on white) `#8a8a8e` to `#76767a`. Material 3's baseline is lavender-tinted (the screen `#fef7ff`, the purple link), so the Android drawing now reads faintly lavender, where run 2's neutral grey was closer to Google Messages with dynamic colour off. The meta and name tokens are split per platform (`text-sms-ios-meta` added) because one grey cannot be both palettes.
- **iPhone tail.** Redrawn as one curve: a bubble-coloured square fills the bubble's lower start corner and runs 8 out; a screen-coloured block rounded 16 cuts it, meeting the bubble's straight edge at a tangent (no notch); the tip is rounded 4. Still smaller than the real one (our bubble text is 14/20, the phone is drawn at about three quarters).
- **Amounts rule.** In `DESIGN.md` (Writing), with a Do and a Don't; no lint (a "Frw" or decimal check in JSX text would need a new rule with its own fixtures and checker cases; not cheap enough for this run).
- **Recipes.** The reference post's nine layouts were reduced to seven that RSSB has content for; nothing of its look (dark surface, sizes, type) is used: ours keep the raised surface, the wash and rim (detail form) and the arrow. All seven are built from existing parts; no new part was needed (the copy control is DescriptionItem `copyable`; switch and checkbox rows are the components' own labelled rows).
- **The glide.** Place and size ease with CSS transitions of `left`/`top`/`width`/`height` (and `transform` for the chart's flip to the left of a bar) over `duration-fast` on `ease-standard`, not a pure transform: the tips are small, so the layout cost is negligible and the size change needs real width and height anyway. The month pop-over moves by Radix's own positioning transform, eased once it has found its first place. Content fades in (no fade-out of the old words: a full cross-fade would need two copies of the content in the tip).
