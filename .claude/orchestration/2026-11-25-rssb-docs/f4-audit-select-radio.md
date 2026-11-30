# Independent audit, batch 2: Select and Radio (2026-11-29)

## Select
1. WRONG FACT, F05 `open` and `defaultOpen` Default "false": spec default is null for both. Show "not set".
2. WRONG FACT, F02 part 7 and F03 Open note: "4px under the box and as wide as it": the list is as wide as the box but never narrower than 192px (select.tsx 125; F06 itself says "Width at least 192px"). "as wide as the box, and at least 192px".
3. F06 Option padding "8px on every side": on touch screens it is 12px above and below (select.tsx 142). "8px across, 8px above and below (12px above and below on touch screens)".
4. F07 Do for "A pre-selected answer and a generic error": text says "and an error that says what to choose" but the Do picture shows no error line (the md fix passes an undefined error). Show an error such as "Select how this dependant is related to you", or reword.
5. F01 "8 options or more … Fewer than 8 that people compare are radios": source says 2 options, or 3 to 7 that people compare, are radios (select.md rule 1). Say that.
6. F07 title "A DropdownMenu as a form value picker": component identifier in a title. "A dropdown menu as a form value picker".
7. F05 "Other attributes" lists `form` and `onOpenChange`, which are the component's own props in the spec (with type and default); `ref` is missing; SelectSeparator (an exported part with no props) is never named. Move the two to the main list, and name the separator in the intro.
8. F05 SelectItem `disabled` example caption "true: months still to come" on August to December 2026: the docs example disables only the months not yet ended (November, December; select/_examples/disabled-options.tsx). Caption "true: months not yet ended" and match the example.
9. Wording, F03 row label "Text" beside "Leading icon": reads as a content type. "No icon".

## Radio
1. F06 Dot row "5px in from the edge" with token space-4 alone: 5px is border-width (1px) + space-4 (4px) (radio.tsx 148). Show both.
2. F06 Disabled, chosen: "a pale indigo circle with a faded dot": the dot token is white in the light theme (grey only in dark). "a pale indigo circle with a white dot (grey in the dark theme)".
3. Wording, F06 Disabled: "edge, none (transparent) in the light theme" (twice) and "0px / none": "None (transparent)" and "No token".
4. F07 Don't "Props from another library" and its Do: text names three wrong props, the code has four (onChange too); the Do says "stacked options" where the md allows side by side for two short options. Add the missing one; "side by side only for two short options".
5. F08 "Member: start a claim": five options in an order that is neither by size/time nor alphabetical, against this page's rule 04. The fault is in docs/app/components/radio/_examples/claim-type.tsx: reorder there (alphabetical), then the page.
6. F05 `disabled` example: group reads "How often your contributions are paid (Optional)": an answer set by someone else is not optional (rule 03). Fault in radio/_examples/disabled-group.tsx (missing required): fix there.
7. F02 rule 01 drops "or one consent box" (checkboxes) and "with no Save" (switch) from radio.md rule 1. Restore both.
8. Minor, F05: RadioGroup `ref` not listed; Radio has no "Other attributes" row though the md examples use class and lang on it; `form` shown under Other attributes though it is an own prop.
9. Minor, invented copy, F03/F04/F06: error "Select a payment method" on every matrix example; the sources use "Select how you want to receive your pension". Use the md's text (and fix the docs fixture if it invents it).

## Could not verify from text (check in the pictures)
- Radio F05/F07 follow-up examples list text for BOTH "Mobile money number" and "Bank account → Account number"; the Do says the other option's field is hidden while Mobile money is chosen. If both show in the picture, fix the example.
- "Small16px circle" / "Medium20px circle" in Radio F03/F04: missing space or extraction artefact.
