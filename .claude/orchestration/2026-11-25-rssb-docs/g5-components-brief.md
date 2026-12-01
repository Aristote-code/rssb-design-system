# G5: six more components from the Figma backlog

Owner (2026-12-01), while G4 was being built: "after you finish this continue on the components." These six follow G4. As in G4, each covers a need the team's Figma shows (`audit/rssb-ds-figma-gap-audit.md`, `audit/imisanzu-ds-v2-audit.md`) and **none is a copy of the Figma drawing**: best answer to the need, in our look (`g2-look-brief.md`) on the canvas shell (`g3-canvas-shell-brief.md`), to our rules (tokens only; a state is never colour alone; no box in a box).

Order 1 to 6, one after the other, each finished and verified before the next. Read `g4-components-brief.md` first: its house rules, checks, "show each one in use" and report shape apply here unchanged (use `.next-g5` and `docs/_review/g5-components/`).

## 1. Member summary (the banner at the top of a member's home)
Need (gap audit rows 21 and 29: "Member summary banner on a gradient", "Member summary in a modal"): the first thing a member needs is who the system thinks they are and whether they are covered.
- A block for the top of a member page: the person's name with their avatar, a status in words with its dot (the same `status` the UserChip got in G4), and up to four facts as label over value (RSSB number, national ID, phone, date of birth), each copyable where a person would copy it.
- Look: the page's **one** tinted hero (`bg-primary-subtle`, no border, `radius-xl`), not a gradient and not white text on indigo. Values in `content-bold`, labels `caption-medium` `text-secondary`. On a phone the facts stack two by two.
- Sensitive values (national ID, phone) can be masked with a "Show" button; say how in the md.
- Decide whether this is a variant of an existing component (PageHeader's record form, StatCard banner, DescriptionList) or a new one; prefer extending what exists if it stays simple, and say why.

## 2. Page intro (the "Apply for services" hero)
Need (V2 audit, section 4 item 1: "Hero banner"): a landing page for a group of services wants one line that says what the page is for, with a picture.
- A quiet intro block: a title (`feature-bold`), one sentence, an optional action, an optional illustration at the end (the system's Illustration set, never a stock photo).
- It does not compete with the member summary: a page has one tinted hero at most. So the intro is **not tinted**: plain on the panel, the illustration carries the colour.
- A Don't: an intro on every page (it is for a landing page that opens a group of services, not for a list or a record).

## 3. Card with a picture
Need (gap audit row 10: "Card with a picture").
- A `media` slot at the top or the start of a Card: an image with a fixed ratio (16:9 or 4:3), cropped to cover, with the card's radius on its outer corners, and required alt text (or marked decorative).
- The card stays one link when it is clickable (the picture is not a second link).
- Md: when a picture earns its place (news, a service with a recognisable place or thing), and a Don't (stock pictures as decoration on a data page).

## 4. Menu item with an avatar
Need (gap audit row 16: "Menu item with an avatar").
- In DropdownMenu (and the Select and Combobox option, if the same row component serves them): an item may start with a 24 Avatar in place of an icon, with a second line under the label (an email, a role).
- Use: choosing a person (assign to an officer, switch account).

## 5. Modal: a result
Need (gap audit row 24: "Modal status strip and confetti success").
- A result form of the Modal: a FeaturedIcon in the tone of the result (success, warning, error) above the title, the title saying what happened, one sentence saying what happens next, then the actions. No confetti, no coloured strip across the top.
- The tone is never the only signal: the title says it in words.
- Md: use a modal result only when the person must acknowledge it before going on; otherwise a Toast or the confirmation page.

## 6. Badge: a solid style
Need (gap audit row 11: "Filled badge").
- `appearance="solid"`: the tone's strong fill with white text, for the rare badge that must be seen first (a count on a tab, "Overdue" on a record header). Default stays the soft tint.
- Contrast for every tone in both themes through `check:contrast`. The dot and icon options still work.
- A Don't: solid badges down a table column (that is what the soft ones are for).

## Not in this batch (left on the list on purpose)
The floating action button, the promo card in the side menu, gradients, the secondary purple scale, the check circle, the chart's area fill: decorative, or needed by one screen only.

## Before the six: four small fixes from the review of G4 (do these first, as one round)

G4 (Input `trailingIcon`, `success`, `copyable`; DocumentItem `to-upload`; MonthStatus; UserChip `status`) is built and accepted; its report's weak points are real. Look at `docs/_review/g4-components/` first.

a. **DocumentItem, one start line.** In a stack, the to-upload rows' icon floats while uploaded rows have a 40 tile, so names do not line up. Give the to-upload icon the same 40 slot (no fill needed) so every row's name starts on one line.
b. **DocumentItem, a rejected row.** With "Upload again" beside it, the reason is squeezed into a narrow column and wraps to three lines. Put the reason on its own line across the row's full width, under the name and its facts; the buttons stay at the end of the first line.
c. **UserChip status on a phone.** Below 640 the chip is only the avatar, so a sighted person never sees the status. Show the tone's dot at the avatar's corner there (the words stay in the chip's spoken name and in the menu); warning and neutral tones too. Not colour alone: the menu's first line says it in words; say so in the md.
d. **Input, the copy button.** Its icon reads heavier than the read-only value beside it: use `icon-default` at rest and `icon-strong` on hover and focus.

Checks and screenshots as for a component round; replace the affected pictures in `docs/_review/g4-components/`.
