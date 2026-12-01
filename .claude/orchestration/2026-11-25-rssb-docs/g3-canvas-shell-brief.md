# G3: the canvas shell (one shell for staff, employers and members)

Owner (2026-12-01), about the indigo top bar the team's V2 member screens use, sharing three reference designs: "solving the top menu issue where we had the top bluish/purple colour from V2, can we use this instead, what do you think?" The design lead said yes and why; the owner: "Yes, build it."

The three references share one shell (I looked at one still of each; you cannot open them, so here is what they show):
- **One tinted canvas fills the window.**
- **The side menu sits directly on the canvas**, logo at its top, fixed to the page. It has no edge of its own: it is the canvas.
- **The top is a thin strip on the same canvas**: no coloured bar, no line. At its start, where you are ("Workspace › Campaigns"); at its end, a search, notifications and the person.
- **The page's content is a white rounded panel set into the canvas**, starting at the menu's edge and under the strip, with a small margin at the window's end and bottom.

This replaces the question of a second, indigo shell for member products: **there is one shell**. Build it in `AppShell` and `TopBar` so every screen inherits it, then show it on real pages.

Working state: the G1 shell and the G2 look pass are in the working tree, uncommitted, and pass the full verify. Snapshot for comparison only: git ref `refs/snapshots/g2-look-verified`. "Before" pictures: `docs/_review/g2-look/`.

Read first: `AGENTS.md`, `DESIGN.md`, `g1-real-pages-brief.md` with its five addenda and `g2-look-brief.md` (everything in them still holds unless this brief changes it), `specs/app-shell.md`, `specs/top-bar.md`, `specs/side-navigation.md`, `specs/breadcrumbs.md`, `specs/page-header.md`, `specs/patterns-overview.md`, and the registry files of those components.

## Decisions

1. **Canvas.** On a wide screen (from `breakpoint-lg`) the window's background is the menu's tint, `bg-subtle`. The side menu no longer has a fill or an edge of its own: it reads as part of the canvas. It stays full height and fixed while the page scrolls.
2. **Content panel.** The page's content sits in a panel: `bg-page`, radius `radius-xl` on all four corners, no border, no shadow. It starts at the menu's end edge, directly under the top strip; 12 from the window's end edge and 12 from its bottom. It is at least as tall as the window allows, so a short page still shows a full panel.
   - **The document scrolls, not the panel.** No nested scroll container on real pages: find-in-page, anchor links, the skip link, scroll restoration and printing keep working. The top strip stays in place while the page scrolls under it (see 3). Say in your report how the panel's top corners behave while scrolling and whether it looks right.
   - Inside the panel: 40 at the start and end, 32 above the first block, 48 under the last. The 1280 content cap stays, inside the panel.
3. **Top strip.** On the canvas, no fill of its own, no line. 16 above and below its controls.
   - **Start: where you are.** A `Breadcrumbs` trail: the menu section, then the page ("Applications › Pension applications"); on the home page, just "Home"; on a record or a flow step, the record or step last ("Applications › PA-2026-1042"). It starts on the panel's content start line. It is not a heading: the page keeps its one `h1` (hidden on menu pages, as G1 decided).
   - **End: search, notifications, language where the product has it, then the person's chip**, ending on the panel's end edge. The staff search moves here from the start.
   - On the canvas, the search and the chip are `bg-surface` (white) so they stand off the tint: the search with a `border-default` hairline, the chip with none. Neither has a shadow.
   - Still no page actions in the top strip (top-bar rule 5 stands).
4. **Every variant uses it**: staff, employer and member. The public variant (no side menu) is unchanged.
5. **Below `breakpoint-lg`** there is no canvas: the page is white edge to edge, with the top bar as G1 left it (menu button, search, chip) and no breadcrumb unless there is room for it on one line.
6. **Dark theme.** Use the same roles (`bg-subtle` canvas, `bg-page` panel) and look at the result. In our dark values the panel will be darker than the canvas. If that reads wrong, do not invent a colour: list a `bg-canvas` token as a gap, with the two values you would give it, and leave the roles as they are.
7. **What does not change:** the logo at the top of the menu and everything else about the menu; no big page title and no explainer sentences; the spacing rhythm 8/16/24/48; the whole G2 look (figure tiles are still `bg-subtle` fills inside the white panel; the table card keeps its hairline).

## Make it part of the system
- `AppShell` and `TopBar` (and `SideNavigation` where its fill lives): props, specs, mds, spec-meta, fixtures and tests. Rules to write: the canvas and the panel (app-shell); the strip's start and end (top-bar); "the breadcrumb says where you are; the page does not repeat it in a big title" (patterns-overview, page-header). A Don't for a coloured top bar ("A filled brand bar across the top of a product").
- The shared pattern shell (`docs/app/components/_patterns/…` and `docs/app/screens/_shell.tsx`): every one of the 32 real pages gets a breadcrumb that matches its menu selection.
- The docs pages for App shell, Top bar, Side navigation and Page layouts, and `docs/app/figma/_lib/shells.tsx` (list which Figma frames change).
- In the docs' scaled preview the frame's rounded edge is the window's edge: check the canvas and the panel sit well inside it (no double rounding fighting each other).

## Prove it
Real pages at 1440 by 900, light and dark, and at 390 light: `/screens/list-page/staff-queue`, `/screens/dashboard/staff`, `/screens/dashboard/employer`, one member page (`/screens/dashboard/member-phone` at 390, and a member page at 1440 if one exists), and one record page (`/screens/record-detail/staff-member`) for the breadcrumb with a record. Then open every one of the 32 real pages at 1440 and look for anything the panel breaks (a sticky footer bar, a page that assumed a white window, a full-bleed band).

## Two small leftovers from G2, while you are there
- List page: the "Review" and "View" row buttons are different widths. Give the action column one width so the labels line up (in the Table or the example, whichever is right).
- Employer dashboard at 390: the declarations table clips its Status column. Make it fit or scroll in a way that shows it can scroll.

## House rules
- The dev server at http://localhost:3310 is the owner's preview. Use it to look and to take screenshots. It stops and restarts by itself; if it is down for more than a minute, do not start one: carry on with file work and say so in your report.
- **For the browser tests, use a production build, not the dev server**: once your changes are in, run ONE `NEXT_DIST_DIR=.next-g3 npx next build`, serve it with `NEXT_DIST_DIR=.next-g3 npx next start --port 3330`, run the test files against `http://localhost:3330` one file at a time (`node scripts/tests/<id>.test.mjs http://localhost:3330`, AXE_PATH set, 10 minutes at most per file), then stop that server and remove `.next-g3`. If a fix is needed after a test, rebuild once more at the end; do not rebuild for every file. Never run `npm run verify`, `check:export` or the `test:components` batch.
- You are the only agent running; one browser at a time.
- Tokens and preset classes only; add nothing to `tokens/tokens.json` (list gaps). No commit, push or deploy. Git: `/Library/Developer/CommandLineTools/usr/bin/git`. No Figma, no Mobbin, no secrets or environment values on a command line; never run a process listing that prints command lines with their environment.
- Playwright: `~/.claude/skills/extract-site/node_modules/playwright`. axe: `AXE_PATH=/Users/ariga/Documents/twist-feedback/node_modules/axe-core/axe.min.js`.
- Docs pages are production: no "new", "draft", "proposed" wording.

## Checks, in `docs/`
`npx tsc --noEmit -p .`; `npm run specs` and `npm run specs -- --check`; `check:tokens`; `check:contrast` (every new pair: breadcrumb text and icons on `bg-subtle`, the search and chip on the canvas, both themes); `check:docs`; `lint:usage` on what you changed; `rssb check` on the examples; `test:lint-usage`; `test:checker`; then, on the production build: app-shell, top-bar, side-navigation, breadcrumbs, page-header, user-chip, list-page, dashboard, record-detail, screens, patterns-overview, preview-centre and site.

## Report
- What changed, component by component, and every decision you took where this brief left room.
- Screenshots in `docs/_review/g3-canvas/` (the pages and sizes under "Prove it"); look at each at full size and say honestly what still looks wrong. Say how the page looks while scrolled (take one screenshot scrolled halfway down the list page).
- Measurements on the list page at 1440: canvas margins, panel edges, the strip's height, the start and end lines shared by the breadcrumb, the panel content and the chip.
- Dark theme: what you see, and the `bg-canvas` gap if you think one is needed.
- Every real page the panel broke, and what you did.
- Which finished Figma documentation frames change.
- Commands and results; anything not done.

## Addendum 1, 2026-12-01 (owner, selecting the back link "← Possible duplicates" above a record's title, with the breadcrumb showing right above it)

"Since we have breadcrumbs do we still need this? Instead we can make the breadcrumbs more good looking and functional to replace this."

The owner is right: on a wide screen the back link and the breadcrumb say the same thing twice (and in this example they disagree: the trail's parent is "Pension applications", the back link says "Possible duplicates").

Decisions:
1. **Never both.** Where the breadcrumb shows (wide screens, in the top strip), a page shows **no back link**: the breadcrumb's parent item is the way back. Below `breakpoint-lg`, where the strip has no room for a trail, the breadcrumb takes its short form: **one back link to the parent** ("← Possible duplicates"). One component, two forms, so the two can never show together and can never disagree. Decide where the short form sits on a phone (the top bar or the top of the page) by what reads best, and say so. `PageHeader` keeps `backHref` for pages outside the shell (a public page, a flow with no menu); inside the shell it must not draw a second way back. Add a test: on every real page, at 1440 and at 390, there is exactly one way back, and its label and target are the breadcrumb's parent.
2. **The trail is always true.** Section of the menu, then the list or page the person came through, then the record or step: "Applications › Possible duplicates › Possible duplicate member". The parent's words are the words of the page it opens. Check all 32 real pages.
3. **Make Breadcrumbs better looking and more useful** (the component, its spec, md, fixtures and tests):
   - Parents are quiet links: `text-secondary`, and on hover and keyboard focus `text-primary` with an underline. The current page is `text-primary`, medium weight, not a link, `aria-current="page"`.
   - Separators: a 16 chevron in `icon-default`, 8 either side.
   - The first item may carry its menu section's icon (20, the same icon as in the side menu), so the trail visibly starts from the menu.
   - **A long trail folds.** More than three items: the first and the last two stay, the middle ones go behind a "…" button that opens a menu listing them.
   - **A long name is cut, not wrapped**: the current item truncates with an ellipsis at a sensible width and keeps its full text for screen readers and on hover.
   - **An item can open its siblings.** Optional: an item with a small chevron opens a menu of the pages beside it (under "Applications": Pension applications, Occupational hazards…), so a person can move sideways without the side menu. Use it on one real page as the example; it is off unless a product passes the list.
   - It stays one line in the strip at every width from `breakpoint-lg` up; if it cannot, it folds as above.
4. Rules to write: page-header ("Inside the App shell the breadcrumb is the way back; no back link"), breadcrumbs (the two forms, folding, siblings), patterns-overview Don't ("A back link and a breadcrumb on the same screen").

## Addendum 2, 2026-12-01 (owner, on a window about 2,270 wide, selecting the top strip): "can you fix this please, why is the breadcrumbs in the middle??"

What the owner sees: the strip is 1,993 wide with 356 of empty padding before the breadcrumb. The breadcrumb follows the page content, and the content is capped at 1,280 and **centred** in the panel, so on a wide window both float in the middle, far from the menu, while the search and chip sit at the far end. The cap and the centring were my decision in G1 (Addendum 2, point 2). On the canvas it is wrong.

Decisions (they replace "cap the content at about 1280"):
1. **Everything starts from the menu.** The panel's content starts 40 from the panel's start edge at every window width. It is never centred in the panel.
2. **The strip follows the panel, not the content.** The breadcrumb starts on that same line (panel start edge + 40). The chip ends on the panel's end edge. This holds at every width.
3. **The content fills the panel.** It ends 40 from the panel's end edge, up to a cap of 1,600 (start-aligned: on a window wider than that the spare room is at the end, inside the panel). Pages that are for reading or filling in (a form, a long form, a single task, settings) keep their own narrower measure as their layouts already give them, start-aligned too; say in your report which of the 32 pages those are and how wide their content is.
4. Check what stretching does on a very wide window: the figure tiles, a table, a two-column dashboard row. If something looks wrong stretched (a chart 1,000 wide and 200 tall, a tile with a figure lost at one end), fix it in the component or the layout and say what you did.
5. Tests: at 1440, 1920 and 2240 wide, on the list page, a dashboard and a record page: breadcrumb x = first content block x = panel x + 40; chip end = panel end; content end = panel end − 40 (until the cap). Screenshots of the list page and the staff dashboard at 1920 and 2240 in `docs/_review/g3-canvas/`.

## Addendum 3, 2026-12-01 (owner, same wide window, selecting `main` after Addendum 2 was applied)

"Can this be centred? … Make sure it's centred, this main, instead of it leaning on the other side. I think it could be better."

With Addendum 2 the content is capped at 1,600 and starts at the panel's start edge, so on a window wider than the cap all the spare room is at the end and the page leans to one side. The owner wants it balanced. This changes Addendum 2, points 1 and 3; point 2 stands.

Decisions:
1. **The content is centred in the panel** once the panel is wider than the content's cap: equal room at the start and the end, inside the white panel. Up to the cap nothing changes: the content fills the panel, 40 from each edge.
2. **The strip still follows the panel, not the content** (Addendum 2, point 2): the breadcrumb starts at the panel's start edge + 40 and the chip ends on the panel's end edge, at every width. So on a very wide window the breadcrumb and the content no longer share a start line; that is intended, and it is what stops the breadcrumb floating in the middle of the strip.
3. The cap stays 1,600. Reading and form pages keep their own narrower measure; centre those in the panel the same way if they looked start-aligned, and say which pages changed.
4. Tests, replacing Addendum 2's: at 1440 and 1920 the content fills the panel (content start = panel start + 40, content end = panel end − 40); at 2240 the content is 1,600 wide with equal room either side (within 1px); at all three, breadcrumb x = panel x + 40 and chip end = panel end. Screenshots of the list page and the staff dashboard at 2240.

## Addendum 4, 2026-12-01 (owner, selecting the top strip's search): "can you center this???"

The strip has three places, not two:
1. **Start: the breadcrumb** (panel start edge + 40).
2. **Centre: the search**, centred on the strip itself (the panel's width), whatever the widths of the two sides. Use three columns that keep the middle truly central (equal side columns), not a row where the search just floats between unequal neighbours.
3. **End: notifications, language where there is one, the person's chip** (ending on the panel's end edge).

- The search keeps its width (the top-bar search token). If the breadcrumb is long it folds or truncates (Addendum 1) before it can touch the search: 24 at least between them.
- A product with no top-bar search (employer, member) simply has an empty centre.
- Below `breakpoint-lg` nothing changes (the compact top bar as G1 left it).
- Rule in `specs/top-bar.md` (start, centre, end). Test at 1440, 1920 and 2240: the search's centre x = the strip's centre x (within 1px); it never overlaps the breadcrumb or the end group, including on the page with the longest trail.

## Fix round, 2026-12-01 (design lead's review of the G3 screenshots)

Accepted in the main. Six fixes:

A. **A trail never repeats the title under it.** At 1440 the centred search leaves about 350 for the trail, and the current page is cut to nothing ("Possibl…", "A."). On a page that shows its own title (a record, a flow step, a form), the trail shows **parents only**: it ends at the parent, which is a link and the way back ("Applications › Possible duplicates", then the title "Possible duplicate member" in the panel). On a page with no visible title (every page reached from the menu), the trail ends with the current page, as now. If a trail still does not fit, parents fold behind "…" before the last item is ever cut; the last item keeps at least 160. Update the rule in `specs/breadcrumbs.md`, `top-bar.md` and `page-header.md`, the short form on phones (it is still the back link to the parent), and the test.
B. **The menu and the trail agree.** On `/screens/reconciliation/duplicates` the menu selects "Pension applications" while the trail says "Applications › Possible duplicates". The selected menu item must be an item of the trail (here: "Applications › Pension applications › Possible duplicates", folded if needed), on all 32 pages. Add it to the screens test.
C. **`bg-canvas`.** You may add this ONE semantic token to `tokens/tokens.json` (the design lead decides it): light `{neutral-50}`; dark a value darker than `bg-page`, so the panel sits on the canvas in both themes (your `#0b1015` or a primitive step if the scale needs one); usage "The App shell's canvas: the window behind the side menu, the top strip and the content panel". Follow the file's conventions (`validate:tokens`, `PROPOSALS.md` for the dark value, `npm run tokens`). Use it for the canvas and the menu; check the chip and the search stand off it in dark, and that `check:contrast` covers the menu's text and icons on it.
D. **Forms keep a reading measure.** At 2240 the long form's inputs run the width of the panel. A column of fields is never wider than about 720 (use the measure token the form components already use, if there is one); a page with a section nav beside the form is that plus the nav. Apply it to the pages for filling in (long form, single task, appointment booking, payment flow, monthly declaration, settings, task-list hub), in their layout, centred in the panel like everything else. List the pages and their content widths at 1440 and 2240.
E. **preview-centre**: fix the top-bar docs example that is 784 wide in a 704 box.
F. Then ONE production build and every shell-related test on it, including user-chip and side-navigation, preview-centre and site. Retake `reconciliation-duplicates-1440-light.png`, `folded-trail-long-form-1440-light.png`, the list page and record page in dark, and the long form at 2240.

Report briefly: A to F, what changed, the measurements asked for, commands and results.
