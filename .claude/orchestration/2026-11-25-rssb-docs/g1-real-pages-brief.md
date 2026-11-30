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
- One dev server only, port 3330, `NEXT_DIST_DIR=.next-g1`; stop it and remove `.next-g1` at the end; never port 3310. Restore `docs/tsconfig.json` if Next rewrites it. Do not put secrets or environment values on a command line (start servers with only the variables they need). Git is `/Library/Developer/CommandLineTools/usr/bin/git`; do not commit, push or deploy.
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
