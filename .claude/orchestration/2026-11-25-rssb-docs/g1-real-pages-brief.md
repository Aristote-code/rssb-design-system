# G1: a real app shell, a one-line table header, and templates shown as real pages

Owner's review of the page templates (2026-11-30), in short:

1. "Make a real full page and then scale it to be smaller", not a page squeezed into a documentation frame.
2. "All the side menus should have the RSSB logo, because that's how it is in the Figma designs" (Imisanzu). "Make sure the side menu is done in a perfect way, so that all those page templates look real."
3. On tables: the title, and the search and filters, go **on the same line** (title at the start, search and filters at the other end), not the title with the tools under it.
4. Make the best patterns we can, bold and clear in the way Wise and Uniswap approach a screen. **That part is G2** and waits for a benchmark. G1 lays the ground and proves it on one template.

How it looks today (so you know what is being replaced): `docs/_review/e4a/list-page-1440-light-0.png`, and the live docs pages `/components/list-page`, `/components/dashboard`, `/components/side-navigation`, `/components/app-shell`, `/components/table-toolbar`. The pattern examples sit in `Screen` (`docs/app/components/_patterns/shell.tsx`): a 1280 by 800 box, cropped, zoomed to about 0.55 inside a padded preview, in a side menu that is a floating bordered card with no logo, under a top bar with a rule, above a PageHeader with a second rule.

Taste reference, **look only, never copy measurements or text**: `reference/imisanzu/pension-applications.png`, `oh-home.png`, `oh-benefits.png`, `invalidity-home.png` (the owner's Imisanzu back-office designs: a full-height tinted side menu flush to the window edge, the RSSB logo with the product name and role at its top, a white page, the user chip at the top right, no rules between the top bar and the page). Measurements come from our tokens and from `audit/briefs/side-navigation.md` and `audit/benchmarks/side-navigation.md`, `table.md`.

Read first: `AGENTS.md`, `DESIGN.md`, `specs/side-navigation.md`, `specs/app-shell.md`, `specs/top-bar.md`, `specs/table-toolbar.md`, `specs/table.md`, `specs/page-header.md`, `specs/list-page.md`, `specs/patterns-overview.md`, and the registry files of those components.

## Imisanzu is the product these templates are for

Owner, same day: "Remember the Imisanzu page I gave you in Figma: implement to what there is. All I want is consistency and better UI patterns, problem solving."

So a template is **the page Imisanzu really has, done once, consistently, with its problems solved**: the same job, the same parts a staff member expects in the same places (logo and product at the top of the menu, the queue's figures, search and filters, the table with a status and one action per row), drawn with our components and tokens. It is not a new invention and not a tracing either. Read `imisanzu-inventory.md` (same folder: the 43 frames, the 10 page patterns, the three visual generations and where they disagree) and look at `reference/imisanzu/*.png`.

For the proof template (Part D) that means the list page is Imisanzu's "Pension applications" (`pension-applications.png`): side menu with the RSSB logo, "Imisanzu" and the person's role; the page title; the figures; the applications table with search, filters, status and a row action; "New application" as the page's one filled button. Where Imisanzu's own frames disagree with each other (three kinds of row action, a search with a separate solid button in one frame and not in another, a placeholder that is cut off, no pagination anywhere, status in capitals in one frame and a dot pill in another), **pick the one answer our specs give and use it everywhere**; list each such choice in your report as "Imisanzu does A and B, the template does C because …".

## What the benchmark says (read `g2-benchmark-wise-uniswap.md`, same folder)

Wise, Uniswap and peers (Mercury, Remote, Stripe, Shopify) were opened on Mobbin. Their screenshots are zoomed about 1.3 times, so divide their sizes by 1.3. What G1 takes from it, as decisions:
- **Less chrome.** No floating card around the menu, no stacked rules, sections separated by space. (Wise has no rule anywhere on its home page; Remote's menu is a flush tinted panel with the logo at its top, the same shape as Imisanzu.)
- **The logo is the first thing in the menu**, top start, with real room around it (Wise: about 75 CSS px above the first item). Group labels in sentence case. One utility link pinned at the bottom (Help and support); the person's chip stays at the top end of the page, not in the menu.
- **A page title that leads.** Ours is 24/32, the same size as a table's title under it, which is why the pages read flat. Wise and Uniswap set the title at about 2 times body (about 31 to 34 CSS px). Our own token says so too: `heading-4` (32/38) "Section titles in product screens", `heading-3` (40/48) "Page titles in product screens". Decision: **PageHeader's title is `heading-4` on a wide screen and stays `feature-bold` below `breakpoint-lg`**; no change to its weight or colour. Update its spec, md, fixtures and tests, and look at every page that uses PageHeader.
- **A table's title sits clearly under the page title**: `highlight-medium` (18/24), as on Untitled's table header that this component was measured on, not `feature-bold`.
- **One filled button per view**; the rest outline or ghost. Check the list page keeps to it.
- Not taken: promotion in the chrome, lists with no column header or pagination, colour-only status. Staff tables keep their header, counts and pagination.

## Part A: the side menu and the shell (registry components; they are ours to change, with their specs, fixtures and tests)

Decisions (do not reopen):
- **Every side menu starts with the RSSB logo**, then the product's name and, under it, the organisation or role. In every variant: staff, employer and member (the member shell has no header today: it gets one). Collapsed rail: the logo alone. The drawer below 1024: the same header. The logo is `public/rssb-logo.svg` at `logo-height`.
- **On a wide screen the side menu is a full-height panel flush to the start edge of the window**: no outer margin, no card border, no radius, a quiet tinted fill (`bg-subtle`) against the white page (`bg-page`). It stays in place while the page scrolls. Check that the two surfaces separate in light and in dark; if they do not in one theme, one hairline on its end edge, nothing more.
- **At rest there is at most one rule between the top of the window and the page's first section.** Today the top bar's bottom border and the PageHeader's divider stack. In the shell on a wide screen the top bar sits on the page's own surface with no bottom border; if it is sticky and content scrolls under it, the border may appear only while scrolled. The public variant (logo in the top bar, no side menu) keeps its look.
- The selected item, item heights, icon sizes and the footer (Help and support, Settings, the collapse button) stay as specified unless you find them off their own spec; say so if you change one.

Make it enforceable, not just drawn:
- `specs/side-navigation.md` and `specs/app-shell.md`: the rule, a good example, and a Don't ("A side menu with no logo") with its fix. `SideNavigationHeader` warns in development when it has no `logo`; add a lint or checker rule for a header without `logo` if it can be detected from the source (with its failing and passing test), otherwise say why not.
- Every example and fixture that draws a side menu passes the logo: the docs pages for side-navigation, app-shell, top-bar, page-layouts, every pattern (through the shared shell), and `docs/app/figma/_lib/shells.tsx` (the Figma "In RSSB screens" frames). List which of the fifteen finished Figma pages change, frame by frame, because they must be re-sent.

## Part B: the table header on one line (`docs/registry/ui/table-toolbar.tsx`)

- With a `title`: **one row**. Title and count at the start; the tools at the end of the same row, in this order: search, filters, then `TableToolbarActions`. Centred on one line with each other.
- When the row cannot hold both (a narrow table, a phone), the tools drop to a second line under the title and the search grows to the full width. Use wrapping, not a window breakpoint, so it works in a narrow card on a wide screen too.
- Without a `title` (a heading above the table names it): as today, search at the start, actions at the end.
- The bulk bar still takes the place of the whole row while rows are ticked, and the row must not change height when it appears or leaves.
- The search has one comfortable width at the end of the row (today examples pass `sm:min-w-dialog-sm-width`); decide it once in the component or keep it in examples, but every table on the site must agree.
- Update the file's own header comment, `specs/table-toolbar.md` (rules, good and bad examples: add the Don't "Search and filters under the title when they fit beside it"), spec-meta, the fixtures and `docs/scripts/tests/table-toolbar.test.mjs` (title and search share a line at 1280; they stack at 390; no height jump into and out of the bulk bar). Then open **every** page that uses `TableToolbar` (grep) and look at each one.

## Part C: templates as real pages

1. **A real page for every template example.** A hidden route, for example `docs/app/screens/[pattern]/[example]/page.tsx`: the example inside the product's real `AppShell` filling the window, `layout="auto"`, not `contained`, a real `<main>`, a real skip link, **none of the docs site's chrome**. Not in the nav, search, sitemap, llms files or markdown twins; `robots: noindex` (do it the way `docs/app/figma` does). Adding a screen should touch only that pattern's own folder if you can arrange it; one small shared map is acceptable if not.
2. **Examples become honest product pages.** They are no longer drawn inside a docs page, so the page title is the page's `h1` (drop `titleAs="h2"` and move the levels under it up one). The Code tab then shows what a product's `page.tsx` really returns.
3. **The docs preview is that real page, scaled.** Replace `Screen` and `Phone` in `_patterns/shell.tsx` with a preview that loads the real route in a same-origin frame at a real window width (1440 for desktop, 390 for phone) and scales it to the preview's width. Requirements:
   - The whole page shows: no crop and no inner scrollbar. Desktop is at least 900 tall (a real window) and grows to the page's own height. Mind the feedback loop between the frame's height and `100dvh` inside it when you measure.
   - No padding and no second border around the screen: the preview frame's rounded edge is the window's edge.
   - The desktop screen is drawn as large as the page allows: on a 1440 window, at 0.7 scale or more (about 1008 wide). Pattern pages may use the full main column for this (over or without the "On this page" rail). If the docs layout cannot give 0.7, tell me what it can give and why.
   - Phone previews are drawn at 390, unscaled, centred.
   - A plain link "Open full page" beside the Preview and Code tabs opens the real route in a new tab.
   - The frame follows the docs theme, live, in light and dark, and loads lazily. It stays a working page (links, tabs, menus work inside it).
   - Preview and Code tabs, copy, keyboard behaviour: as today.
4. Every pattern page uses it (they all go through the shared shell: 15 files, about 69 uses). The Page layouts thumbnails (`Thumb.tsx`) are diagrams and stay.
5. Checks must know the new pages: the console-error test, `check:export` and axe open every `/screens/...` route in light and dark, and each must pass on its own as a real page (one `main`, one `h1`, landmarks, skip link).

## Part D: prove it on one template

`/components/list-page`, the staff "Pension applications" example, in the new shell with the new table header, looking like a product someone would ship: check alignment of the page title with the table's edges, the rhythm between header, figures and table, the top bar, the side menu. Fix what looks off **in the components or the shell**, not with one-off classes in the example. Do not redesign the other patterns' content: that is G2.

## Rules of the house
- **One dev server only, and it is already running: http://localhost:3310** (the owner has it open as a preview). Use it; do not start another dev or build server, do not stop or restart it, and do not delete `.next`. If it has died, tell me instead of starting one. Run browser tests against it (`VERIFY_BASE=http://localhost:3310`), one test file at a time (`--jobs 1`). Restore `docs/tsconfig.json` if Next rewrites it. Do not put secrets or environment values on a command line (start servers with only the variables they need). Git is `/Library/Developer/CommandLineTools/usr/bin/git`; do not commit, push or deploy.
- Tokens only (`AGENTS.md`). No new token without need: if one is truly missing, use the closest and list it under "Design system gaps".
- No Figma tools, no Mobbin, never open alignui.com or untitledui.com (local extracts are in `reference/`). `reference/` and `figma/` are gitignored and stay local.
- Docs pages are production: no "draft", "proposed", "new" or Figma/audit wording on a rendered page.
- Do not touch `docs/public/figma/*.svg`, `docs/scripts/figma-art.mjs` or the fifteen Figma modules beyond the shared shells file.

## Checks, in `docs/`
`npx tsc --noEmit -p .`; `npm run specs` then `npm run specs -- --check`; `npm run check:tokens`; `npm run check:contrast`; `npm run check:docs`; `npm run lint:usage` on what you changed; `node ../checker/bin/rssb.mjs check` on the examples; `npm run test:lint-usage`; `npm run test:checker` (update `checker/test/docs-baseline.json` only for changes you can justify one by one); `npm run test:components -- --only <id>` for side-navigation, app-shell, top-bar, table-toolbar, table, page-header, list-page and the site-wide console test. Do not run the full `npm run verify`: I will.

## Report
- What changed, file by file, and every decision you took where this brief left room.
- Screenshots in `docs/_review/g1/` at 1440 by 900, light and dark: the real page `/screens/list-page/<staff example>` (and at 390), the docs page `/components/list-page` showing the scaled preview, `/components/side-navigation`, `/components/app-shell`, `/components/table-toolbar`, `/components/dashboard`. Look at each at full size before you report, and say what still looks wrong.
- The scale the desktop preview reaches at 1440 and at 1920 windows.
- Which Figma frames changed (for re-sending).
- Every command and its result; anything you could not do and why; design system gaps.

## Addendum, 2026-11-30 (owner, looking at the live preview; overrides anything above that disagrees)

The owner selected the side menu in the preview and asked why it "hangs" (a card floating inside the window) when in Figma it is fixed to the page, and gave the frame to implement: Imisanzu `5461:143253`, saved as `reference/imisanzu/owner-shell-5461-143253.png`. Also: "you don't need to add lines between everything" and "every title doesn't need to have an explainer".

Measured from that frame (taste and structure; our tokens give the values):
- Side menu: full window height, flush to the start edge and the top and bottom, no border, no radius, fill `#F4F5F8` (our `bg-subtle`). RSSB logo (about 39 by 36) with the product name beside it, 24 from the start edge and 32 from the top. Items: 12 padding, 12 between icon and label, radius 8; the selected item a lavender fill with a bold primary label; a nested sub-item under its parent with a small dot; "Help & Support" pinned at the bottom. No toggle floating in the corner of a card.
- Top of the page: only the person's chip at the top end. No rule under it.
- The page: a search, the figures, then a row with the section's title at the start ("Recent applications", about 18 bold) and the one filled button at the end ("New application"), then the table in a quiet card with row lines only. No line under the page header, no explanatory sentence under any title.

Decisions:
1. **No rules between the parts of a page.** Top bar: no bottom border in the shell (not even one). PageHeader: `divider` is off by default (it stays as an option for the rare page that needs it; when Tabs follow, the Tabs' own line is the only one). Space separates sections. Lines stay only where they separate rows of data (table rows, list rows) and on the edges of cards and fields.
2. **A title stands alone by default.** Remove the description under the page title and under section, card and table titles in every template example unless the sentence tells the person something they need in order to act (a deadline, a consequence). "Applications assigned to your team, newest first." goes. Write the rule into `specs/page-header.md` and `specs/patterns-overview.md` with a Don't ("A sentence under every title"), and make the examples obey it.
3. **The proof template implements this frame**: the staff list page for pension applications with the logo menu (Home, Applications with its nested item, Help and support at the bottom), the figures, the table's title on one line with search and filters, "New application" as the one filled button, the table with a status and one "Review" action per row, pagination under it (Imisanzu has none; staff need it). Row action: one answer from our specs, used on every row.
4. Check the side menu's own page and the App shell page the same way: nowhere on the site may a side menu be drawn as a floating card inside a window.

## Addendum 2, 2026-11-30 (owner): "work on the paddings as well and the margin and the spacings"

Today's shell is tight and uneven (8 around the top bar, 24 between every section whatever it is, 4 between menu items that are 40 tall, a compact table). Imisanzu `5461:143253` is roomy and regular. Measured on that frame (1528 wide): menu 196 wide; content starts 36 from the menu and ends 58 from the window edge; logo 32 from the top and about 30 above the first item; menu items 12 padding all round (about 41 tall) with 16 between groups; person's chip 70 from the top; about 45 to 52 between the page's sections (search, figures, table); about 20 between the table's title row and the table; 20 padding inside the table card; row pitch 72; 33 between figure cards. Wise, at CSS size: 46 to 60 between sections, 60 high rows, 24 to 40 padding inside cards.

Decisions (token steps only; fix it in the shell and the components so every template inherits it, never with one-off classes in an example):
1. **One rhythm, four steps, used the same way everywhere**: 8 inside a group (icon to label, title to its count), 16 between related things (a section's title row and its content, cards in a row at phone width), 24 inside cards and between cards in a row on a wide screen, **48 between the sections of a page on a wide screen (32 below `breakpoint-lg`)**. Page header to the first section: the same step as between sections.
2. **The page's own margins** on a wide screen: 40 at the start and the end of the content (the menu's edge to the content, the content to the window), 32 above the top bar's content, 64 under the last section. Below `breakpoint-lg`: 16 at the sides, 24 above. Cap the content at a comfortable width (about 1280) and say what you chose and why.
3. **Top bar**: its content sits on the same start and end lines as the page content under it (the chip's end edge lines up with the table's end edge and the filled button's end edge); enough air above and below that it does not look pressed against the window (16 at least).
4. **Side menu**: 24 above the logo and 16 at the sides; 32 between the logo block and the first item; items 48 tall as `audit/briefs/side-navigation.md` specifies (12 above and below a 24 line: they are 40 today), 4 between items, 24 between groups; the bottom link 24 from the bottom edge.
5. **Table in a queue**: default density, not compact (rows about 56 or more, as the spec's default gives); 24 at the start and end of the first and last cells so text lines up with the toolbar's title; 24 around the toolbar; the footer the same.
6. **Edges line up.** On the proof page the page title, the first figure card, the table card and the top bar's first item share one start line; the chip, the filled button and the table share one end line. Inside the table card, the title, the first column's text and the footer's count share one start line.

In your report add a **spacing table for the proof page at 1440**: every gap and padding from the window's edge inwards (shell, top bar, page header, between sections, figure cards, toolbar, table header, rows, footer, menu), measured in the browser (`getBoundingClientRect`), with the token it comes from. No value off the four steps without a reason beside it. Then the same check on the dashboard page so I can see the rhythm holds on a second template.

## Addendum 3, 2026-11-30 (owner, selecting the "Dashboard" page title on the real staff dashboard page)

"Actually this is not needed, instead the search that was parallel with profile should be brought back."

1. **The top bar's search comes back**, at the start of the top bar on the same line as the person's chip at the end, wherever it was before G1 (the staff shell: "Search by case ID, name or ID number"). Removing it was not asked for. It starts on the content's start line and the chip ends on the content's end line (Addendum 2, point 3).
2. **A dashboard / home page shows no visible page title.** The side menu's selected item already says where the person is, so "Dashboard" in large type adds nothing: the page starts with its content right under the top bar. The page still has exactly one `h1` for screen readers and the document outline (visually hidden); give PageHeader a documented way to do that rather than a one-off class, and write the rule into `specs/dashboard.md` and `specs/page-header.md` ("Home and dashboard pages: the title is for screen readers only"), with the example obeying it. My reading, to be confirmed by the owner: this applies to dashboard and home pages; a list, a record or a form page keeps its visible title because it names the thing (as Imisanzu's "Pension Applications" does).
3. With no visible title on the dashboard, check the space between the top bar and the first block is still one section step and that the top bar does not look detached.

## Addendum 4, 2026-11-30 (owner's answer to "from every page, or only dashboard and home?"): "Every page"

This replaces Addendum 3 point 2's "my reading" and the earlier decision to enlarge the page title.

1. **No page shows a large title that repeats where the person is.** On every page reached from the menu (dashboard, a queue or list, settings, payments, statements, reports…) the page starts with its content directly under the top bar. The `h1` stays for screen readers and the document outline, visually hidden, through the documented PageHeader option; it is the default in every template.
2. **Undo the `heading-4` change**: PageHeader's visible title, where one is still shown, is `feature-bold` as before G1. Remove the "page title that leads" rule from anything you wrote.
3. **Where the page's one filled button and other page actions go** now that the title row is gone: on the first section's title row, at its end (as Imisanzu does: "Recent applications" at the start, "New application" at the end). On a list page that is the table's toolbar: title and count, then search and filters, then the filled button last, all on one line; it wraps as Part B says.
4. **A page about one record, or a step of a flow, still says which record or step it is**, because the menu cannot: the record's name with its reference, status and actions (and the back link), or the step's title. That is content, not a repeated label. Show it at section-title size, not as a display title, and keep it on one line with its actions. If you think a pattern needs a visible title for another reason, do not add it: list it in the report for the owner.
5. Write the rule into `specs/page-header.md` and `specs/patterns-overview.md` (rule, good example, a Don't: "A big title that repeats the menu item"), and make every pattern example obey it. Check each of the 15 pattern pages still reads clearly with the title gone: the first thing on the page must make it obvious what the page is.

## Addendum 5, 2026-11-30 (owner, selecting the side menu's footer row): "these too should be on the same line"

The bottom of the side menu stacks "Help and support" and, under it at the end, the collapse button (footer-row is a column, 128 tall). **Put them on one line**: the bottom link at the start, the collapse button at the end of the same row, centred on each other, the row 24 from the bottom edge. With two bottom links (Help and support, Settings) the collapse button shares the line of the last one. Collapsed rail (80 wide): the two cannot sit side by side, so the link's icon and the expand button stack, centred. Fix it in `side-navigation.tsx` (not in an example), update its spec, fixtures and test (same line when expanded: equal centre y; stacked when collapsed), and check the drawer below 1024 (no collapse button there, the close button is at the top).
