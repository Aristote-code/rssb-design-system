# Independent audit, Badge and Alert pages (2026-11-29, after F3). Page line refs are to docs/_review/f1-figma/audit/<id>-frames-text.txt

## Badge
1. Inconsistency: dot colour described three ways (F02 Dot, F05 showDot "in the label colour"; F06 "neutral dot is muted grey"). Truth: neutral label text-primary, neutral dot text-muted (badge.tsx 32-34). Say "(muted grey for neutral)" in F02 and F05; reword F06.
2. Misleading: F06 "Other tokens" lists only space-4, radius-sm, font-sans; component also uses text-muted (neutral dot) and space-12 (the 6px dot is half of it). Row "Dot 6px in an 8px box → space-8" names only the box token.
3. Misleading: Rule 05 "The variant's own icon" drops the exception "Leave it off for New and for counts" (badge.md 19) and says "use it where a status must stand out", which fights rule 06 (in a table, a dot; never both). Same conflict exists inside badge.md rules 5 and 6: fix the md too (icon on record pages, dot in tables and lists).
4. Misleading: F03 row "On a record, medium, with icon" and Overview imply every case status has an icon; Pending is neutral and neutral has no icon (badge.tsx 82-87). Say so.
5. Inconsistency: Rule 06 says a badge in a table has a dot, Do #1 "Status column in a contributions table" (badge.md 36-61) renders no dot. Add the dot to the example (md + docs example + live) or state the exception.
6. Misleading: Rule 09 text invents a comma ("Mugisha Eric, Suspended") and never says to put a space. Use: "Put a space between the name and the badge so screen readers do not run the words together, as in Mugisha Eric Suspended."
7. Omission: F08 third screen note does not explain the success "Active" badge shown beside the employer.
8. Wording: F05 id row "for an aria-describedby elsewhere"; F05 ref row "Ref<HTMLSpanElement>", "Forwarded to the span" (jargon). (The Documentation path in the hero is accepted by the boss: keep.)
9. Omission: Rule 04 drops "one md badge per record page; a status history is a timeline, not more badges" (badge.md 18).

## Alert
1. Wrong fact: "Planned maintenance on Saturday 6 December" (F07, F08; copied from alert.md 76). 6 December 2026 is a Sunday. Use a real Saturday (5 December 2026) everywhere incl. the md and docs example.
2. Cross-page inconsistency: same member, same claim, two references (Badge: "Claim CLM-2026-004812 … 18 November 2026"; Alert: "Reference CLM-2026-0142") and an email that belongs to another person ("mukamana@example.rw" for Habimana Eric). One reference format and a matching email.
3. Inconsistency: F06 colour table says edge "None (transparent)" for every variant, same frame says the banner has a 1px border-default edge under it (alert.tsx 106); F02 Container says "no edge" and "an edge under it" in one sentence. Inline: none. Banner: 1px border-default under it.
4. Misleading: F06 colour tokens list fill and label but not the icon colour (text-info/success/warning/error, alert.tsx 69-74); lead says "Fill and text", rows say "label".
5. Misleading: F06 banner row "Title and message → 14px/20px, one line → caption-bold": only the title is bold, the message is caption-regular, and they wrap as one paragraph.
6. Misleading: F06 inline "Message to actions 12px → space-12": the component uses gap-4 + mt-8 (alert.tsx 209, 222); inline action gaps (16px across, 8px down) are missing.
7. Misleading: F06 "Radius 0 → none": there is no radius-none token. Write "0px, no radius".
8. Inconsistency: F03 shows a dismiss button on Warning and Error (inline "Dismissible" column and banner row) while rule 05 says a problem that still applies stays until fixed. Show dismiss only on Info and Success, or label those cells as layout only.
9. Misleading: "Silent" (F01, rule 06): the default is read in reading order, not announced. Rule 06 also drops "keep the alert in the page and change its content".
10. Misleading: Rule 01 drops "success: on the page the person lands on after doing it" (alert.md 19).
11. Misleading: F02 "Dates and amounts in full" (md: give dates and amounts); F08 shows "2 Jan 2027" against full month names elsewhere. One date format.
12. Wording: "a Alert" (F02); F05 captions use role="status" / role="alert" and "aria-describedby"; F05 text row shows "Partial<AlertText>" without listing its five labels and their default words; "toast"/"error summary" lower case in rule 07, "Error summary" in F07.
13. Minor: rule 10 omits the lang advice; rule 03 asks for dates and amounts but its example message has none; F08 employer screen shows an Info alert "Registration in review" its note does not mention, next to a "New declaration" button the alert says is not possible yet.

## Across the two pages
- The same colour is called "label colour"/"variant's text colour" on Badge and "status colour" on Alert; Badge "Primary" and Alert "Info" use the same tokens (bg-info-subtle, text-info). Use one term ("status colour") and add one line on Badge: Primary uses the info tint.
