# G4: five components from the Figma backlog

Owner (2026-12-01), asked what to take on from the two Figma audits: "let's start with the components first." The design lead chose these five. Each one covers something the team's Figma has and the coded system lacks (`audit/rssb-ds-figma-gap-audit.md`, `audit/imisanzu-ds-v2-audit.md`), but **none is a copy of the Figma drawing**: the owner's standing direction is a better design system, so each is the best answer to the need, in our look (G2: fills not outlines, colour with a job, calm and confident) and to our rules (a state is never colour alone; tokens only).

Order: 1 to 5, one after the other. Finish and verify each before starting the next, and keep the site working after each (the owner watches the preview).

Read first: `AGENTS.md` (the "Adding a component" section for number 4), `DESIGN.md`, `g2-look-brief.md`, the two audit rows named under each item, and the spec, md and registry file of every component you touch.

## 1. Input: an icon at its end, and a "checked" state

Need (gap audit row 14: "Input: trailing icon and Validated tick"): a field the system has checked (an RSSB number found, a national ID matched, a phone number confirmed) should say so; and a field sometimes wants a plain icon at its end.

Decisions:
- **`trailingIcon`**: an icon name. A 20 outline icon in `icon-default` at the end of the field, decorative (hidden from screen readers). Not with `trailingText`: one thing at the end.
- **`success`**: a short sentence ("Matches the national ID register"). When set: a tick icon in `text-success` at the end of the field (it takes the trailing icon's place), and the sentence under the field in `text-success` with the same tick before it, in the place the hint or error uses. **The field's border does not turn green**: the edge stays as it is, so green never competes with focus or error. `error` wins over `success` if both are set.
- It is announced politely when it appears (the message region, as the error is), and the field is described by it.
- Rules for the md: say what was checked and against what, in plain words; never "Valid", "OK" or a lone tick; use it only when the system really checked something the person could have got wrong, never for every filled field ("A tick on every field" is a Don't).
- Give the same two props to the fields built on the same base where they make sense: `IdNumberInput`, `PhoneInput`, `AmountInput` (success only). Say which you did and why not the others.

## 2. Input: a value people copy

Need (gap audit row 8: "Address field with a copy button"): a reference number, a payment code, a USSD code, a portal address that a person must copy exactly.

Decisions:
- **`copyable`** on a `readOnly` Input: a quiet icon button at the end of the field ("Copy {label}" as its name). On click the value goes to the clipboard, the button's icon becomes a tick for 2 seconds and "Copied" is announced politely; if the clipboard refuses, "Could not copy" is announced and shown as the hint.
- Words through the component's `text` prop (English by default), like the other components.
- Only with `readOnly`; in development, warn if used without it. The value is selectable as text as well.
- Md: when to use it (a value typed somewhere else: a bank reference, `*876#`), and a Don't ("A copy button on a value nobody needs to copy").

## 3. DocumentItem: a document still to upload

Need (V2 audit, section 4 item 5: "a named slot for one required document"): an application lists the documents it needs; each is missing, uploaded, checked or sent back.

Decisions:
- A new status **`to-upload`** on `DocumentItem` (it has `to-review`, `reviewed`, `rejected`): the document's name ("Work cease letter"), a line saying what is accepted ("PDF or photo, up to 5 MB"), "(Optional)" in words when it is not required, and one `outline` `sm` Button "Upload" that opens the file picker. Props: `onUpload(files)`, `accept`, `maxSize`, `required`. The same size checks and messages as `FileUpload` (reuse its logic; do not write a second copy).
- A quiet look: a `bg-subtle` fill tile with no border (G2: no box in a box), a 20 outline icon, no dashed drop zone. `rejected` gains "Upload again" beside its note. While a file is being sent: the name with a progress line, as `FileUpload` shows it.
- So a list of required documents is a stack of DocumentItems in different states. Write it as a short pattern in the md ("Required documents") with a good example of four documents in four states, and a Don't ("One big drop zone for five different documents").

## 4. MonthStatus: twelve months at a glance (new component, id `month-status`)

Need (gap audit row 22: "Month status strip" on the member's contribution page; the audit also notes Figma's is colour-only: green, red or grey squares with no words).

Decisions:
- One cell per month, in order, oldest first: a 40 square, `radius-md`, a fill and **an icon inside**, with the month's short name under it (`label-sm`, `text-secondary`). States:
  - `paid`: `bg-success-subtle`, a tick in `text-success`
  - `due`: `bg-warning-subtle`, a clock in `text-warning`
  - `missed`: `bg-error-subtle`, a minus or cross in `text-error`
  - `none` (not yet, or not expected): `bg-subtle`, no icon, the month name in `text-muted`
  Pick each icon from `specs/icon.spec.json`; the state must be readable with colour switched off.
- **A sentence above it says the same thing in words** ("10 of 12 months paid. Missing: March and July."), built from the data by default and replaceable. It is the accessible summary too; each cell also has its own name ("March 2026: missed").
- A cell with an `href` is a link (to that month's declaration or payment), with hover and the focus ring; without one it is not focusable.
- A legend under the strip, only for the states that appear. Words through `text`.
- Twelve cells in one row from `breakpoint-sm`; two rows of six below it. It also takes 6 or 24 months (24: two rows of twelve on wide, grouped by year with the year as a small label).
- Contrast: every icon on its fill, both themes, through `check:contrast`.
- Scaffold it with `npm run new:component -- month-status "Month status" display` (or the group the scaffold offers that fits), and deliver everything "Adding a component" lists: registry source, meta, generated spec, md with at least 4 good and 2 bad examples (a bad one: colour-only cells), docs page, fixtures, tests.

## 5. UserChip: a status under the name

Need (V2 audit, section 4 item 3: "Status dot and line in the user chip", "RAMA eligible").

Decisions:
- **`status`**: `{ label, tone }`, tone one of `success`, `warning`, `neutral`. It takes the second line's place (where `role` is): a dot in the tone's colour and the label in `text-secondary`. With no `status`, nothing changes.
- The dot is never alone: the label is always there, and it is part of the chip's spoken name ("Julie Ineza, RAMA eligible").
- For member products only, in the md: a status the person needs to see on every page (cover active, cover suspended). A Don't: a status that is really a notification ("3 new messages").
- Check it on the canvas shell's top strip (the chip is white on the tint there).

## Show each one in use
Beside the docs page examples, put each on one real page where it belongs, and say which: for example `success` and `copyable` on a lookup or payment step, the required documents on an application step, `MonthStatus` and the chip's `status` on the member's home or contributions page. Use the pages under `docs/app/screens`; do not add new patterns.

## House rules
- The dev server at http://localhost:3310 is the owner's preview: use it to look and for screenshots; never start, stop or restart it. If it is down for more than a minute, carry on with file work and say so.
- Browser tests against ONE production build of your own per component round: `NEXT_DIST_DIR=.next-g4 npx next build`, `NEXT_DIST_DIR=.next-g4 npx next start --port 3330`, test files one at a time against http://localhost:3330 (10 minutes at most per file), then stop it; remove `.next-g4` at the very end. Never `npm run verify`, `check:export` or the `test:components` batch. Never wait silently on a hung run: stop it and report.
- You are the only agent running; one browser at a time.
- Tokens and preset classes only; add nothing to `tokens/tokens.json` beyond what the scaffold writes for a new component (list anything else as a gap). No commit, push or deploy. Git: `/Library/Developer/CommandLineTools/usr/bin/git`. No Figma, no Mobbin, no secrets or environment values on a command line; never run a process listing that prints command lines with their environment.
- Do not touch `docs/_review/icons-pilot/` (parked). Icons come only from the existing set.
- Docs pages are production: no "new", "draft", "proposed" or Figma wording.

## Checks, in `docs/`, after each component
`npx tsc --noEmit -p .`; `npm run specs` and `npm run specs -- --check`; `check:tokens`; `check:contrast`; `check:docs`; `lint:usage` on what you changed; `rssb check` on the examples; `test:lint-usage`; `test:checker`; on the production build: the component's own test, every test of a component it changed, the real page it was put on (screens), preview-centre and site.

## Report
For each of the five: what you built and every decision you took where this brief left room; the real page it is on; a screenshot in `docs/_review/g4-components/<id>-{light,dark}.png` (and at 390), looked at at full size, with what still looks weak; the commands and their results. Then: which finished Figma documentation pages change (Input certainly), gaps, anything not done.
