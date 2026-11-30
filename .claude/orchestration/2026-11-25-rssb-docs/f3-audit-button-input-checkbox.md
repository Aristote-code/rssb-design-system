# Independent audit, Button, Input and Checkbox pages (2026-11-29, after F3)

## Button: first-audit findings
18 of 21 FIXED. PARTLY: #2 and #10 (below). Row-delete fix landed but now conflicts with the spec (below).

## Button: still to fix
1. F6 "Other tokens" lead "Tokens Button uses outside the tables above" is false: border-focus and border-focus-error are in the colour tables above. List only what really is outside (font-sans, duration-fast, ease-standard, and focus-ring-width / focus-ring-offset if shown), or reword the lead.
2. Spec conflict with the owner's decision: specs/button.spec.json ghost `avoid` says "anything destructive", while the row-delete fix is now a small ghost button. Change the ghost guidance at its source (docs/scripts/spec-meta/button.json), run `npm run specs`: ghost is not for destructive actions, except a row's delete that only opens a confirmation.
3. F2 rule 03 titled "Red for deleting only": md rule 3 and the F3 Destructive lead say "deleting or irreversible actions". Title "Red for deleting or irreversible actions", and add "never repeated on every row".
4. F2 rule 04 drops: the link variant has no control height and never sits in a row of controls.
5. F2 rule 11 drops: do not darken the soft edge. (low)
6. F5 Other attributes: lead says "passed to the element as they are" but the onClick row says "Not called while loading"; the style row says "Inline styles. Do not restyle" while the lead calls it layout-only. Make lead and rows agree.

## Input
1. WRONG FACT, F5: onChange "ChangeEventHandler<HTMLButtonElement>", onBlur "FocusEventHandler<HTMLButtonElement>". They are input events (input.tsx 46 extends InputHTMLAttributes). The page copied a bug in specs/input.spec.json (202, 210): fix the spec generator, run `npm run specs`, and check every other spec for the same wrong element type.
2. F6 Focus card labels border-focus "edge": it is the focus ring colour (field.tsx 644); the edge is border-primary. Label it "focus ring" as Button does.
3. F6 Error card lists only border-error, while its text mentions the message and error icon: add text-error (field.tsx 216) and the focus ring token.
4. F5 inputMode: values run together ("nonetexttel…"), Default "none" reads as the real value "none"; the lead and example say "decimal: rates", unsupported. Show the default as "not set", separate the values, drop the rates claim.
5. F2 Value part "Never reformatted while they type": only rule 7 (phone numbers) supports it. Limit it to phone numbers.
6. F2 rule 09 "Nothing else goes inside a box": a box does hold the leading icon and leading/trailing text. "No extra icon or button goes inside a box."
7. F3/F6 small size "its 14px text makes phones zoom in": the spec says iOS. Say "iPhones".
8. F2 rules lead "15 rules for using a Input" → "an Input" (make the article follow the first sound for every component).
9. F7 Do title "Date of birth in a Fieldset": component name. "Date of birth as one group".
10. F3 Disabled column hint reads "8 digits, on your card" while the page says to say why in the hint: show a reason in the disabled example.
11. F2 rule 03 drops "inputs inside a group show no mark". (low)
12. F7/F8 example copy differs from specs/input.md (contribution amount hint, "each quarter", national ID hint; the error-messages table shows 6 of the md's 8 rows): use the md copy.

## Checkbox
1. WRONG FACT, F5: "Each property of Checkbox" lists no CheckboxGroup props, though the spec has them (checkbox.spec.json 232-360: legend, hint, error, required, hideNecessity, disabled, size, orientation, name, value, defaultValue, onValueChange) and rules 02, 03 and the examples rely on the group. Add a CheckboxGroup section.
2. F7 Do "Documents attached checklist" breaks rules 04 and 02: docs/app/components/checkbox/_examples/documents.tsx 13-14 sets defaultValue (pre-ticked answers) and hideNecessity. Remove both; use the md hint.
3. F5 exclusive example: docs/app/figma/_components/checkbox.tsx ~305 pre-ticks an answer (defaultValue ["none"]). Start empty.
4. F6 Focus (keyboard) card labels border-focus "edge": label it "focus ring".
5. F6 "Other tokens … outside the tables above": space-8 and control-md-height are in the Sizes block. Only what is really outside.
6. F6 Ticked card shows border-selection-on as an edge: it is transparent in light. "None (transparent) in the light theme".
7. F6 cards mix Ticked and Mixed in with states while F1 says "5 states" and "3 values": put values under their own heading.
8. F2 rule 02 "ending with a question mark": md says "when it is one".
9. F7 Don't 5 fix "edges that meet contrast in both themes": md says 3:1 for hover, error and checked edges; the resting edge is deliberately under 3:1. Use the md wording.
10. Unsupported hand-written example copy (declaration "and may be reported"; consent "your dependants", "You can stop sharing at any time in Settings"; "Up to 12 weeks of pay around the birth"; "If an illness or injury stops you working"): use the md copy.

## Could not verify (kept open)
Kinyarwanda strings; whether the hidden "Error:" prefix shows; the rendered ghost "Delete claim".
