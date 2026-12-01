# G7: bring the foundations close to the team's Figma (colours, gradients, edges), and document them

Owner (2026-12-01), pointing at the IMISANZU file's "FRONT OFFICE" page (`F1tX8Qw1e3zbrN1VJxX3jI`, node `611:3102`): "go back in this file and make sure that we come close to what we should do … I really need everything documented, and I don't want to have already what they have, but I need at least small things like tokens, like [colours, borders], gradients to be the same."

So: **components and patterns stay ours** (the better answer, already built). **Foundation values that carry the brand come from Figma**, exactly: the colours, the gradients, the page background, the shadows, the scrim. Where a Figma value fails a rule that protects people (contrast, target size), ours stays, and the page says why. And **all of it is documented** on the docs site.

What is already known (read it; do not redo it): `audit/imisanzu-ds-v2-audit.md`, section 1.1 (foundations as used on 97 screens of this page, with counts and node ids) and section 2 (the 30-row comparison with our tokens: 4 same, 21 different). Brand primary `#3725C7`, the tint `#EBE9F9`, the whole neutral ramp, DM Sans and four body type styles are already the same.

## Step 1: read the whole page, not one batch
The earlier audit read one batch (`11417:*`). Read the FRONT OFFICE page across its sections with the `figma-key` tools only (`get_figma_data` by node id, walking sections; `download_figma_images` into `reference/imisanzu-front-office/`, gitignored). Read-only; never any other Figma tool. Produce, in `audit/imisanzu-front-office-foundations.md`:
- every **gradient** (full CSS, where it is used: top bar, sign-in panel, hero, promo card, page wash, buttons if any), with counts and one node id each, grouped so near-duplicates are named as one ("the brand gradient, three variations");
- every **colour** by role (text, fill, stroke) with counts, and which of our tokens it equals;
- **radius**, **stroke width and colour**, **shadows**, the **scrim**, by count, per kind of thing (button, field, card, panel, modal, badge);
- the **buttons** in particular: each type's fill (flat or gradient), radius, height, label style, shadow. The owner believes their buttons use a gradient; the earlier renders show a flat `#3725C7` primary and a soft secondary. Establish which, with node ids and renders.
Say what you could not read.

## Step 2: align (decisions; apply them)
Follow the token file's conventions for every change (`validate:tokens`, `PROPOSALS.md` where a value is ours not Figma's, `npm run tokens`, usage notes, `check:contrast`).

1. **Gradients become tokens.** A new token group for gradients, each with Figma's exact stops, named by job: the brand gradient (the indigo of the top bar and promo), the deep brand gradient (the sign-in panel), the hero gradient (the radial blue of "Apply for services"), the page wash, and any other that step 1 shows is a real, repeated choice (one-off gradients are not tokens: list them). Dark-theme values proposed and recorded.
2. **Where a gradient may be used** ("colour with a job" still holds; write it as rules with Don'ts): the brand panel of a sign-in page; the member summary (it becomes the brand gradient with white text, as the team draws it, replacing the flat tint; check every text and badge on it for contrast); the page intro of a landing page (hero gradient, optional); a promotional card. **Never**: a button, a top bar, a table, a field, text. One gradient surface per page.
3. **The second brand blue** `#4933FF` joins the palette as a primitive with a semantic token for its job (the bright accent on a gradient surface: the button and bell that sit on the brand gradient). White on it is 6.56:1.
4. **The canvas is Figma's page background**: `bg-canvas` light becomes `#F4F5F8` (add the primitive if the ramp lacks it). Recheck every pair on it.
5. **Shadows**: our subtle and control shadows take Figma's named recipes exactly ("Drop Shadow" `0 4 30 0 rgba(21,25,49,0.05)`, "Shadow/xs" `0 1 2 0 rgba(16,24,40,0.05)`). Still only for things that float (G2).
6. **Scrim**: Figma's `rgba(16,24,40,0.7)` with an 8 blur behind modals and drawers.
7. **Edges and radii**: report first, change only what is a clear, repeated Figma choice that does not break a rule. Known: Figma's field edge `#E4E7EC` is 1.24:1 against white and fails the 3:1 a control's edge needs, so **our field edge stays**; say so on the page. For radii, compare per kind of thing (button, field, card, panel, badge) and align ours where Figma is consistent; where Figma has three values for one thing, ours stays.
8. **Kept on purpose, with the reason written down**: text greys that fail 4.5:1, status text and fills that fail, 8 and 10 pixel body text, fractional sizes, the second font used for one word.

## Step 3: document everything
- A new foundation page **Gradients** (`/foundations/gradients`), in the nav after Colour: each gradient drawn, its token, its stops, its job, the rules and Don'ts, light and dark.
- **Colour**, **Shadow**, **Radius** pages updated with the new and changed tokens.
- On each foundation page, a short section **"Same as Figma"**: a table of token, our value, Figma's value, and "same" or the reason it differs. Generated from data, not typed: extend what `validate:tokens` already knows ("40 light primitives equal Figma; not exact (listed in PROPOSALS.md)") so the table and the check read one source. Docs pages are production: plain words, no "draft" or "proposed" on the page (the reasons are stated as decisions).
- `DESIGN.md` (the colour and elevation sections), `AGENTS.md` if a rule for agents changes, the member-summary, page-header and modal specs.
- Lint: a gradient written by hand in product code is flagged (use the token); add the rule with its failing and passing test.

## Step 4: show it
The member home (`/screens/dashboard/member-phone`, and at 1440 if a member page exists there) with the gradient member summary; the canvas in its new colour on the staff list page; a modal with the new scrim. Screenshots in `docs/_review/g7-foundations/`, light and dark, looked at at full size, with what still looks wrong.

## House rules
As `g4-components-brief.md` (owner's preview on 3310: look, never restart; your own production build `NEXT_DIST_DIR=.next-g7` on port 3330 for browser tests, one file at a time, 10 minutes at most each; static checks before building; restore `docs/tsconfig.json`; remove `.next-g7`; never `npm run verify`, `check:export` or the batch; never wait silently). One browser at a time; you are the only agent. No commit, push or deploy. Git: `/Library/Developer/CommandLineTools/usr/bin/git`. Figma: `figma-key` tools only, read-only; never print or look for the token. No Mobbin. No secrets or environment values on a command line. Do not touch `docs/_review/icons-pilot/`.

## Checks
`tsc`; `tokens`, `validate:tokens`; `specs` and `--check`; `check:tokens`; `check:contrast`; `check:docs`; `lint:usage`; `rssb check`; `test:lint-usage`; `test:checker`; on the production build: member-summary, page-header, modal, drawer, app-shell, top-bar, side-navigation, dashboard, screens, the foundation pages' tests, preview-centre, site.

## Report
The audit file's headline numbers; the buttons finding; every token added or changed (name, old value, new value, Figma node); everything kept on purpose and why; the docs pages; the screenshots and what still looks wrong; commands and results; decisions for the owner.

## Addendum 1, 2026-12-01 (owner, after the brief was written). Binding; it widens step 1 and adds alignment decisions.

Owner, about the same FRONT OFFICE page: "check all the frames, check all the details, and make sure that we have everything … what I want is not anything that they have which is good and we don't have it to be lost." Named specifically: their pop-ups ("they really have good pop-ups", a faint gradient in them, "congratulations" pop-ups); the small card at the bottom of the side menu ("Want to go further? Contribute voluntarily"); their icon usage ("everywhere we're using the stroke one; they use duotone if it's not two-tone mostly"); their badges ("we made all our pills … circular, for them it's a rectangle with a small corner radius"); "a different kind of tooltip … according to certain components"; email templates and previews of the text messages RSSB sends ("we don't have those"). "I'm not saying change ours instantly and make them look like theirs, but we can adopt lots of things from theirs and make sure ours align."

### A. Step 1 becomes a full inventory of the page (still read-only, `figma-key` only)
Beside the foundations, the audit file gets a second part, **"Everything on the page"**: walk every section and list every distinct thing, each with a node id, a render in `reference/imisanzu-front-office/`, its anatomy in numbers, how many times it appears, and a verdict against our system (**have, same** / **have, differs: how** / **missing**):
1. **Every pop-up (modal)**, grouped by kind (confirm, form, result or congratulations, information, not eligible, document preview…): width, radius, padding, the scrim, the **gradient wash** (exact stops and where it sits), the header (icon, illustration, title, close), the text, the buttons' layout and order, any decoration (confetti, illustration). Say what makes them good.
2. **Tooltips**: every kind, what triggers each, its shape, arrow, colours, where it is used.
3. **The side menu's promo card** (`I11417:180674;1636:129759` and any other): anatomy, gradient, shadow, close button.
4. **Icon usage by place**: for each place (side menu items, inside fields, inside buttons, cards and figures, banners and alerts, lists, empty states), how many icons are Linear, Bulk and TwoTone, at which sizes. This is the evidence for the icon rule.
5. **Badges and tags**: every shape (radius, padding, height, type), per variant.
6. **Email templates** and **text-message (SMS) previews**: every frame, its structure and copy.
7. **Everything else we lack**: any component, state or pattern not in `DESIGN.md`'s Components table (stepper looks, upload cards, summary panels, link cards, language selector, notification bell…). The V2 audit lists 34 for one batch; cover the whole page.

### B. Alignment decisions to apply in this task
1. **Badges go back to Figma's shape**: a rectangle with a small radius (measure it; use the nearest radius token), replacing the pill from the G2 look pass. Update the spec, md, fixtures, tests and the G2 rule text that says "pills".
2. **Icon styles follow Figma's usage.** From the counts in A4, write the rule per place and apply it across the components and the real pages: where Figma uses bulk (two-tone, filled) or two-tone (line with a light part), ours does too; where it uses linear, ours stays linear. Add a **`twotone`** variant to the Icon component beside `linear`, `bulk` and `bold`, compiled the same way as the other styles from the local pack by `npm run icons` (same licence, same rules: no pack file in the project, nothing printed). Update `DESIGN.md` Iconography, `specs/icon.md`, and the lint rules that today forbid bulk inside a control, so the linter enforces the new rule, with tests. One limit stays whatever Figma does: an icon that is a control's only content must stay clear at 16 and 20; if a filled style clogs there, keep linear for that place and say so.
3. **Modal takes what makes theirs good**: the gradient wash (as a gradient token from step 2), the scrim with its blur, and their anatomy where it is consistent (radius, padding, header with icon, button layout). The result form of the Modal (built in G5) gains the celebratory treatment their "congratulations" pop-ups use, as a still decoration that respects reduced motion. Keep what protects people: focus trap, Escape, a title that says what happened, button order as our spec says unless theirs is consistent and sound.

### C. Not in this task (the next one builds them; your inventory is its brief)
The side menu promo card, the tooltip kinds, email templates, text-message previews, and every "missing" row from A7. Do not build them here; make each inventory row complete enough that a builder could.

### Order
A (inventory, together with the foundations audit) → the foundation alignments already in the brief → B1, B2, B3 → document → show. If you run short, finish the inventory and the foundations properly and say exactly what of B is left.
