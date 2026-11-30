# Independent audit, batch 2: Button group, Switch, Textarea (2026-11-29)

## Button group
1. WRONG FACT, F07 second Don't ("A group built from raw buttons"): text says "no name for the group", but the bad example's code has role="group" and a name (button-group.md 161). The real mistakes: no shared edge, no states, not the RSSB items. Drop the name claim.
2. Wording, F07 fix of the fourth Don't: running text contains a component name, JSX, an ARIA attribute and a camelCase prop ("A choice of one view is a SegmentedControl (radio semantics, arrow keys): <SegmentedControl aria-label=…>"). Use: "A choice of one view is a segmented control: one option is always chosen and the arrow keys move between options." JSX only in a code block.
3. F07 fourth Don't has a title but no explanation line (only code). Add one: "Month and Year are two views of one chart, so they are a choice of one, not two actions."
4. Unsupported claim, F07 Do "French labels": "French labels are longer; two items with icons still fit" (md shows only the example). Use: "Two French labels with icons: Modifier and Supprimer."
5. F05 aria-label row: Default "not set", note "Every group has one". It is required (or a visible label that names the group). Say so in designer words; and say in "Other attributes" that an item takes the standard button attributes such as disabled (a Do uses a disabled item).
6. (accepted, no change) "ButtonGroupItem" named in the Properties intro: allowed there.

## Switch
1. WRONG FACT, F05 `checked` Default "false": spec default is null (uncontrolled unless passed, switch.tsx 243-244). Only defaultChecked defaults to false. Show "not set (the switch keeps its own state)".
2. WRONG FACT, F02 rule 04 and F06 Sizes intro: "stacked switches sit 16px apart": true for medium labels only (24px label + 16px padding = 40px row). At small the row is held at 40px so labels sit 20px apart; with a description it differs again. Use: "Rows are never shorter than 40px; at medium, labels sit 16px apart."
3. F06 colour tokens: the "Values / On" block comes after Loading and On is a seventh block under "6 states"; "Default" is described as "Off". Put On directly after Default under a clear "Values" heading, as Checkbox does.
4. F06 Hover, Disabled, On: "track edge, none (transparent) in the light theme" → "None (transparent) in the light theme".
5. F03 "With a description", Disabled column: the On row gives the reason "Add a phone number to your account to turn this on" (it is already on). Use the Properties frame's reason for on-and-disabled: "Required on every employer account".
6. F07 Do "Consent management as a settings list" shows consent as switches while rule 01 says a consent is a checkbox (switch.md 166-180 has the same example). Add one line: these settings save the moment they change; they are not a confirmation sent with a form.
7. Minor, F06 "Thumb travel" token column lists only the width token: travel is width minus height, list both.

## Textarea
1. WRONG FACT, F08 intro "as members and employers see it": all three screens are member screens. "as members see it" (the shared lead must follow the screens actually shown).
2. F02 rule 08 drops the md's second half: "Count as the box counts, a line break as one character, and check again on the server."
3. F05 hint / F02 rule 03 say "one short sentence" but several shown hints are two sentences, and the read-only hint differs between F05 and F07 (md 236). Rule text: "short: one or two plain sentences". One read-only hint text on both frames (the md's).
4. Sample data: F03-F06 "Reason for the claim" is about a medical bill at Kibagabaga Hospital on 2 November 2026, F05 read-only is a pension complaint dated 12 November 2026 (the sample claim's date), F08 is an invalidity pension appeal. The shared claim is the maternity leave claim CLM-2026-0142. Either use the shared claim, or make these clearly other records (label "complaint"/"appeal", their own dates) and add them to samples.ts.
5. Wording, F07 fourth Don't: "maxLength drops the end of a pasted statement…" camelCase prop in running text. "A hard limit cuts the end of a pasted statement without a word, and a separate counter under the box is hard to read aloud and is not tied to the field."
6. F07 "The count in French": count "0/1 000" (space) and words "Il vous reste 1000 caractères" (no separator) disagree; rule 14 says the count follows the language's number format. Same fault in textarea.md 252-254: fix the md and the docs example, then the page.
7. "text area" (rule 11, a Don't title) vs "textarea" elsewhere: one spelling ("text area" in running text for designers; the component name is Textarea).
8. Minor, F06 colour tokens: Default lists no token for label, hint or count text, and the count's colours (muted, red when over) are in no table.

## Not flagged as page errors (source-level, for the owner)
- textarea.md's own example labels ("Describe what happened", "What went wrong") contradict its rule 2 (noun phrase).
