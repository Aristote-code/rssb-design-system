# RSSB design system: fresh-eyes audit before developer handover

Audited 6 Dec 2026, read-only. Evidence is in `evidence/` (check output and sweeps) and `shots/` (screenshots). Repository paths are relative to `rb-design-system/`.

## 1. Verdict

1. The system is not ready to hand over yet, but it is close. The components are strong: 107 specs, every one with a fixture and a browser test, code examples with imports, and every built-in check passing (`specs --check`, `check:docs`, `validate:tokens`, `check:contrast`; 41 internal links return 200; no console errors and no sideways scroll at 390 on the pages sampled).
2. What blocks handover is the product around it: README and Installation give two different install stories, there is no version, changelog or status label, and a developer cannot run the tests or the accessibility checks from the repository alone.
3. Before teams copy components into products, fix the prop names (variant and tone, words for translation, event and boolean names). After they copy, every rename is a breaking change in every product.
4. Two rule tables in `DESIGN.md` contradict the components (label gap, dialog padding), and the whole dark theme is still marked "proposed".
5. Do first: one install story, tag v0.1.0 with a changelog and status labels, put the test tools in CI, then the naming pass and the sidebar. That is about 2 weeks of work (section 5).

## 2. Missing

| What | Kind | Why a team needs it | Priority | Who has it |
|---|---|---|---|---|
| Changelog and release notes | Process | Teams copy files. Without a log they cannot tell what changed or what to copy again. `git tag` is empty and the only history is `HISTORY.md`, a log of prompts. | Must, before handover | All seven |
| Versioning policy (semver, tags, a version per component) | Process | "v0.1" appears everywhere and `rssb add --force` overwrites files, so nobody knows which version a product runs. | Must | Carbon, Atlassian, Polaris |
| Component status and lifecycle page (draft, beta, stable, deprecated) | Doc | Status exists only in spec-meta and is never shown (see M2). | Must | Atlassian, Polaris, Carbon |
| Browser and device support statement | Doc | Nothing in Introduction or Installation says which browsers, screen readers or Android versions are supported. Member portals run on low-end Android. | Must | GOV.UK, Carbon |
| Testing guide for product teams, plus CI | Process | Playwright and axe-core are not dependencies, and there is no `.github/` workflow (B3). | Must | Carbon, GOV.UK |
| Accessibility foundation page | Foundation | 66 pages say "WCAG", but no page states the target (for example 2.2 AA), how it is tested, or which assistive technology was used. | Must | GOV.UK, Carbon, Atlassian |
| Localisation page | Foundation | The only guidance is two sentences in Introduction ("Languages"). A team needs: long Kinyarwanda strings, date, number and RWF formats for each locale, the `text` prop contract, the translation-file shape, and `lang` switching. | Must | Polaris, Carbon (globalization), Material |
| Theming and dark mode page | Foundation | How to switch `data-theme`, follow `prefers-color-scheme`, and the approval status of the dark values (M9). | Must | Untitled, AlignUI, Polaris |
| Ownership and support (who owns the system, where to file issues, how to request a component) | Process | `AGENTS.md` says what to do when something is missing (RSSB-GAP) for agents only. Humans have no route. | Must | GOV.UK, Carbon |
| Contribution guide for people | Doc | `AGENTS.md` is written for agents. A human contributor has no short guide. | Soon | Carbon, GOV.UK, Atlassian |
| Deprecation policy | Process | Needed as soon as the first rename lands (M3 to M6). | Soon | Atlassian, Polaris |
| Motion foundation page | Foundation | `tokens.json` has 10 motion tokens. Only `duration-fast` and `ease-standard` are general; 8 are Guide-only. There are no enter or exit durations for overlays, and no page. | Soon | Carbon, Material, Atlassian |
| Layout and breakpoints page | Foundation | Breakpoints (640, 768, 1024) and stacking order are hidden inside Spacing. Page margins, max content width and columns at each breakpoint are not documented in one place. | Soon | Carbon, Material, Untitled |
| Content and writing page | Foundation | `DESIGN.md` has a Writing section (line 237), but the docs site has no page for it. | Soon | GOV.UK, Polaris, Atlassian |
| Data visualisation page | Foundation | The `chart-*` colour tokens exist, but nothing documents series order, accessible patterns or chart types. | Soon | Carbon, Atlassian |
| Radio cards (choice tiles) | Component | Choosing a scheme, a benefit or a payment method is a common RSSB choice. `radio.md` has no card form. | Soon | Untitled, AlignUI, Polaris |
| Public site header and footer | Component | Top bar is the product header. A public RSSB page has no footer. | Soon | GOV.UK, Untitled |
| Framework statement (React 19 only? RSC and `"use client"`? Next.js optional) | Doc | Installation says "Next.js is not required" but does not say what works without it. | Soon | Untitled, AlignUI |
| Elevation and layers page (Shadow plus `z-*` together) | Foundation | The shadow page and the stacking order live apart. | Later | Atlassian, Material |
| Density | Foundation | A compact density exists only in Table. | Later | Carbon, Atlassian |
| Token formats beyond CSS and Tailwind (JSON in DTCG format, or a JS object) | Doc | Native, mobile or non-Tailwind teams have nothing to consume. | Later | Carbon, Material |
| Number stepper input (counts such as dependants) | Component | — | Later | Carbon, Atlassian |
| Cookie consent banner; accessibility statement and help pages | Pattern | Needed by public sites. | Later | GOV.UK |

## 3. Not aligned

### Blocker (3)

**B1. The repository gives two different install stories.** `README.md:1-31` describes "RS Design System", an npm package `rs-design-system-0.1.0.tgz` that ships tokens and the preset (root `package.json` is named `rs-design-system`). `AGENTS.md:28` and `/installation` say "The design system is not an npm package: its files are copied". Three names are in use: RS, RSSB, and `rssb-checker`. A developer who opens the repository reads the README first.
Fix: choose one distribution model, rewrite `README.md` to point to `/installation`, and use one name.

**B2. There is no version, changelog or release, so copied components cannot be tracked.** `git tag` returns nothing. There is no CHANGELOG. `SITE.version = "v0.1"` (`docs/lib/nav.ts:166`). The "Keep up to date" section on `/installation` says to copy the files again with `--force`, which overwrites them.
Fix: tag `v0.1.0`, add `CHANGELOG.md`, and have `rssb add` write the version into the copied file header.

**B3. A developer team cannot reproduce the tests or the accessibility checks.** `docs/package.json` has neither `playwright` nor `axe-core`. The tests fall back to `~/.claude/skills/extract-site/node_modules/playwright` (`AGENTS.md`, verify step 10). axe is skipped unless `AXE_PATH` is set (`docs/scripts/tests/_lib.mjs:5`, `:97-99`). There is no `.github/` folder, and `netlify.toml` builds without running `verify`. So the accessibility claims on component pages are not enforced by default.
Fix: add both as devDependencies, run axe by default, and add a CI workflow that runs `npm run verify` on every PR.

### Major (10)

**M1. Two `DESIGN.md` spacing rules contradict the components.**
- Label to field: `DESIGN.md:130` says `space-8`, but `docs/registry/ui/field.tsx:531` uses `gap-4` and the Input page says "a label above the box, 4 apart".
- Dialog padding: `DESIGN.md:134` says `space-32`, but `docs/registry/ui/modal.tsx:130` says "Even padding on every side: space-24".

Agents and developers who follow `DESIGN.md` will build the wrong thing.
Fix: correct the table, and add a check that compares the role table with the component classes.

**M2. Draft status is invisible.** Announcement is `"status": "draft"` (`docs/scripts/spec-meta/announcement.json:5`, and `DESIGN.md:359` says "do not use yet"). Yet the sidebar and the page show it exactly like an approved component. `NavItem.draft` (`docs/lib/nav.ts:141`) is read only by the Helper (`components/helper/index-core.ts:53`). `ComponentDocPage` has `status` in its type (`:34`) and never renders it.
Fix: show a status badge in the sidebar and in the page header.

**M3. The "meaning" axis has five prop names, and "danger" has two values.** Evidence: `evidence/prop-naming-sweep.txt`.
- The same five values (`neutral/primary/success/warning/error`) are `variant` on Badge and `tone` on FeaturedIcon.
- `tone` also takes `brand/current` (Spinner) and `positive/negative/neutral` (StatCard).
- `status` is `active/success/error` (ProgressBar).
- `appearance` is `soft/solid` (Badge).
- `kind` is used on Avatar, ErrorPage and IdNumberInput.
- Danger is `destructive` on Button and DropdownMenu but `error` on Alert, Toast, Badge and FeaturedIcon.

Fix: one rule, with `variant` for visual style and `tone` for meaning, one value set, and aliases kept for one release.

**M4. Translated words are passed three ways.**
- About 50 components take `text: Partial<XText>`.
- Announcement takes `labels: Partial<AnnouncementLabels>` for the same job.
- Rating takes both `text` and `labels`, where `labels` is the star words.
- Single string props are used elsewhere: `closeLabel` (Modal, Drawer), `removeLabel` (Tag), `dismissLabel` (PromoCard), `backLabel` (PageHeader), `menuLabel` (TopBar), `clearLabel` and `submitLabel` (SearchField), `collapseLabel`, `expandLabel` and `closeLabel` (SideNavigation), `newTabLabel` (Link), `moreLabel` (Breadcrumbs).

For a three-language product this is the API teams touch most.
Fix: `text` everywhere, documented on the Localisation page.

**M5. Boolean and event names do not follow one convention.**
- `hideSummary` (Chart) but `showSummary` (TaskList).
- `hideLabel` (Field, SearchField, OtpInput, ProgressCircle) but `showLabel` (Spinner).
- `onChange` (DatePicker, SlotPicker) but `onValueChange` (20 components).
- `onSelect`, `onItemSelect` and `onStepSelect` for similar jobs.
- `onSelectedChange` (Tag, TreeView) beside `onCheckedChange`.

Fix: use the Radix convention (`onValueChange`, `onOpenChange`, `onCheckedChange`), and `hide*` only where the default is on.

**M6. Form fields do not share one contract.**
- `invalid` exists on 13 fields but is missing on DatePicker, FileUpload, Rating, Slider, SignaturePad, RichTextEditor, PhotoCapture, SlotPicker, Radio and LocationSelect.
- Helper text is `hint` on most fields but `description` on Checkbox and Switch.
- Textarea and Field have no `size`. OtpInput has only `md/lg`, with `lg` as default.

Fix: define a field base (label, hint, error, invalid, required, disabled, readOnly, size) and apply it to every field.

**M7. The sidebar taxonomy hides components.**
- Feedback holds only Alert and Toast.
- Spinner, Skeleton, Progress bar, Progress circle and Empty state sit in Display. Error summary sits in Forms. Announcement and Notification center sit in Overlays.
- "Patterns" mixes 15 pattern pages, 4 guides and 9 real components: Sign-in pages, Confirmation, Error pages, Form wizard, Guide, Guide panel, Lookup and confirm, Master-detail queue, Print layout.
- Display has 30 items and Forms has 28.
- Patterns are served under `/components/*`.

Evidence: `evidence/sidebar-and-console.txt`, `docs/lib/nav.ts:47`, `:92-117`.
Fix: see section 4.

**M8. The email templates are untested in mail clients.** The "Tested in" table on `/components/email` lists Gmail, Outlook and Apple Mail as "Not opened yet / Not yet tested" (`docs/app/components/email/page.tsx:150-152`).
Fix: test in the real clients (or Litmus) before any team sends.

**M9. The dark theme is entirely unapproved, but presented as finished.** `tokens/PROPOSALS.md` (670 lines, "proposals to review"), §1 says "Dark theme (all proposed; nothing dark exists in Figma)". `validate:tokens` also lists 50+ light values that are not exact Figma values (`evidence/validate-tokens.txt`). The docs draw every component in dark with no caveat.
Fix: get the owner's sign-off, or mark dark as beta on the Colour page and the theming page.

**M10. The flagship Button page is off-template and has no Accessibility section.** It is the only component page built on a custom `DocPage` (`docs/app/components/button/page.tsx`, 926 lines). Its headings are Installation, Usage, Examples, API reference, while all 105 other component pages add Accessibility (`evidence/page-headings.txt`).
Fix: move it onto `ComponentDocPage`, or add the section.

### Minor (11)

**m1. Section names drift.** "RSSB screens" is used on 37 pages and "In RSSB screens" on 4 (amount-input, password-strength, phone-input, time-input). 69 component pages have neither. Pages with extra h2s off the template: Chart (5), Modal (6 recipe groups), Bottom navigation, Language switcher and Section nav ("Behaviour"), Popover ("Recipes").
Fix: one name, and recipes as h3 under Examples.

**m2. Pattern pages read differently from component pages.**
- At 1440, "On this page" is collapsed at the top instead of in the right rail (`shots/components_list-page-1440-light.png` against `shots/components_table-1440-dark.png`).
- Pattern pages put Don'ts before Do's and Anatomy after Examples. Component pages have no Do and Don't sections; their rules sit under Usage.

Fix: one page frame, and the same order (Overview, Anatomy, Usage with do and don't, Examples, Accessibility, API).

**m3. Nav titles hide the import name.** Sign-in pages is AuthLayout, Error pages is ErrorPage, Print layout is PrintDocument, Lookup and confirm is Lookup, Master-detail queue is MasterDetail, Text message preview is SmsPreview.
Fix: print the import name under the page title.

**m4. Some subjects are covered twice.** Email (Messages) and Email preview (Display); Text message (Messages) and Text message preview (Display). Page layouts, Prompt to layout guide and Patterns overview all describe L1 to L12.
Fix: merge into one page each.

**m5. Figma provenance appears in developer docs.** "Same as Figma" tables are on four foundation pages (`foundations/colour/page.tsx:131`, `gradients:186`, `shadow:47`, `radius:41`), and Figma notes sit in shipped source comments (`announcement.tsx`, `modal.tsx`). Figma work is paused.
Fix: move them to an internal page.

**m6. Production text still says "yet".** `DESIGN.md:120` says "no mobile ramp yet". Email says "Not yet tested".
Fix: state the decision instead.

**m7. Some type line heights are off the 4px grid.** heading-1 60/70, heading-4 32/38 and display-2 96/100, against the "4px grid" principle.
Fix: confirm these are intended, or round them.

**m8. Size names and defaults vary without explanation.**
- Default `sm` on Badge, AvatarGroup and Modal; default `lg` on OtpInput.
- PromoCard uses `size` for `compact/banner`, which is a layout choice, not a size.
- Icon sizes are `16/20/24`.

Fix: document the defaults, and rename PromoCard's prop to `variant`.

**m9. The Table example breaks at desktop width.** At 1440 the toolbar title "Pension applications · 48 applications" wraps onto 4 lines beside the search, and columns are cut off (`shots/components_table-1440-dark.png`). The floating Helper button also covers the end of the right rail.

**m10. Some spec names point at a sub-part.** `spec.name` is DrawerContent (drawer), ModalContent (modal), DropdownMenuItem (dropdown-menu) and RadioGroup (radio).
Fix: name the root export.

**m11. The repository to hand over contains internal files.** Committed: `docs/dbg.png`, 382 `docs/_review` files, 219 `audit/` files and `HISTORY.md`. `docs/tsconfig.json` includes 9 stale agent build folders (`.next-d8`, `.next-t13b`, `node_modules/.cache/rssb-t7e-dev`, and others).
Fix: move them out or ignore them, and clean the include list.

## 4. Arrangement

| Today | Proposed | Why |
|---|---|---|
| **Getting started:** Introduction, Installation | **Get started:** Introduction, Installation, Theming and dark mode, Using with AI tools (the MCP, skill and checker half of Installation), Status, Changelog, Contributing and support | A developer's day one is install, theme, and what is safe to use. Agent setup is half of Installation today. |
| **Foundations:** Colour, Gradients, Typography, Spacing, Radius, Shadow, Icons, Illustration | **Foundations:** Colour (with Gradients as a section), Typography, Spacing, Layout and breakpoints, Radius, Elevation and layers, Motion, Icons, Illustration, Accessibility, Content and writing, Localisation, Data visualisation | This matches mature systems, and gives each token family that exists a page. |
| **Components:** Actions 2, Forms 28, Display 30, Feedback 2, Overlays 10, Navigation 12, Layout 5 | **Components:** Actions (Button, Button group). Inputs (text, number and ID fields, Select, Combobox, Date picker, Time input, File upload, and the like). Selection (Checkbox, Radio, Switch, Segmented control, Slider, Rating, Tag input, Tree view). Form layout (Field, Form section, Editable card, Error summary, Action footer). Data display (Table, Table toolbar, Filter bar, Description list, Stat card, Summary total, Chart, Timeline, Month status, List row card, Member summary). Content and media (Card, Promo card, Accordion, Avatar, Avatar group, Badge, Tag, Flag, Featured icon, Document item, Document viewer, Video player, QR code, Kbd, Divider, Comment thread). Feedback (Alert, Toast, Announcement, Empty state, Progress bar, Progress circle, Skeleton, Spinner, Notification center). Overlays. Navigation. Layout (App shell, Page header, Grid, Scroll area, Skip link, Sign-in layout, Master-detail, Print layout, Form wizard, Guide, Guide panel) | Groups of at most about 15 that match how people look things up. Feedback holds what it should, and real components leave Patterns. |
| **Patterns (28):** 3 guides, Page layouts, 15 patterns and 9 components, in one alphabetical list under `/components/` | **Patterns** at `/patterns/` (redirects from the old URLs): Overview and rules, Choose a layout (Page layouts merged with Prompt to layout), then the 15 pattern pages grouped by task (Find and review: List page, Record detail, Review and decide, Reconciliation, Support record. Apply and pay: Long form, Task list hub, Single-task flow, Payment flow, Monthly declaration, Appointment booking. Home and settings: Dashboard, Settings, Statements, First run and empty) | Patterns sit apart from components in GOV.UK, Polaris and Atlassian. A task grouping beats the alphabet when there are 15 items. |
| **Messages:** Email, Text message (and the two previews sit in Display) | **Messages:** Email (with Email preview), Text message (with Text message preview) | One place for each channel. |
| How rules are enforced (inside Patterns) | **Tooling:** Checker and rule enforcement, Prompt-to-layout lookup, Token and class reference | It is about tooling, not a pattern. |

Search works from keywords in spec-meta, and the quick search is visible on every page. Keep it, and add import names (m3) to the keywords.

## 5. The order to fix things in

1. **Half a day:** rewrite README into one install story with one name (B1). Remove internal files from the repository and clean the tsconfig include list (m11).
2. **1 day:** tag `v0.1.0`, add CHANGELOG and a release checklist. Show status in the sidebar and page header, and add a Status page (B2, M2).
3. **1 to 2 days:** add Playwright and axe-core as devDependencies, run axe by default, add a CI workflow running `verify` on PRs. Write the Accessibility foundation page from what CI proves (B3).
4. **Half a day:** correct `DESIGN.md:130` and `:134` and add a check that compares role tables with component classes (M1). Remove the "yet" wording (m6).
5. **3 to 4 days, breaking, before any team copies:** the naming pass (M3 variant and tone, M4 `text`, M5 events and booleans, M6 field contract, m8 PromoCard, m10 spec names), with aliases and a deprecation note in the changelog.
6. **1 day:** re-arrange the sidebar and move patterns to `/patterns/` with redirects (M7, m3, m4). Move Button onto the shared template (M10). Use one section-name set and one page frame (m1, m2).
7. **Owner decision, 1 meeting:** approve or mark as beta the dark theme and the light values not taken from Figma (M9). Move "Same as Figma" to an internal page (m5).
8. **2 to 3 days:** the foundation pages for Theming and dark mode, Localisation, Motion, Layout and breakpoints, Content and writing, and Data visualisation. Add the browser support and ownership statements.
9. **1 day:** test the email templates in Gmail, Outlook and Apple Mail (M8). Fix the Table toolbar wrapping and the Helper overlap (m9).
10. **Later:** radio cards, public header and footer, number stepper, cookie banner, density, a DTCG token export, an Elevation page.
