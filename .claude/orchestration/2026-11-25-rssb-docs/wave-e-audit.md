# Wave E1 audit: RSSB design system coverage, layouts, inconsistencies

Read-only. I wrote nothing. Facts are what I opened and saw. Inferences are labelled **(inf)**. "Not verified" means I did not open the file.

## 0. Headline corrections to the Wave E plan

1. **A desktop side menu already exists.** The plan says "there is no side menu on desktop". That is wrong. `docs/registry/ui/side-navigation.tsx` and `specs/side-navigation.md` provide:
   - a floating panel from 1024 and a Drawer below 1024, controlled by `SideNavigationProvider` and the TopBar Menu button;
   - `collapsible`, which shrinks the panel to `w-sidenav-collapsed-width` (80) as an icon rail with tooltip labels (`side-navigation.tsx` lines 41-42);
   - a `<nav>` landmark with `aria-label` defaulting to "Main" (lines 213-370), sections and groups, a footer with UserChip, and an app switcher.
   - What is missing is an **AppShell composition** (provider, nav, top bar, `<main>`, skip link). See section 3.
2. **Only three Untitled UI extracts exist locally.** They are `components-badges`, `components-buttons` and `docs-theming` (`reference/untitledui/*/samples/timeline.md`). "Untitled coverage" below therefore comes from my own knowledge.
3. **AlignUI has 59 pages** (`reference/alignui/INDEX.md`). I used all of them.
4. **There is no `specs/patterns/` folder and no `docs/app/patterns/` folder.** Both globs returned nothing.
   - The six "patterns" are ordinary component entries with `"group": "patterns"`: `auth-layout`, `error-page`, `form-wizard`, `lookup`, `master-detail`, `print-document`.
   - Their specs live in `specs/<id>.md`.
   - **(inf)** E4's `specs/patterns/*.md` is a new location; `check:docs`, `specs --check` and the nav may need to learn it.
5. **The Components table in `DESIGN.md` has 98 rows.** Announcement is draft. `spec-meta/_planned.json` is stale: every item in it already exists.

## 1. Canonical component coverage

Legend: **have (id)**, **partial (gap)**, **missing**. I only list "missing" where RSSB would use it. Unverified "partial" notes are marked, and the checker or E3 worker should confirm them in the component's `.md` before building.

### Have (all group names from spec-meta)

| Family | Have (our id) |
|---|---|
| Actions | button, button-group, link |
| Forms | field, input, textarea, select, combobox, checkbox, radio, switch, slider, date-picker, time-input, otp-input, phone-input, amount-input, password-strength, search-field, tag-input, file-upload, photo-capture, signature-pad, rich-text-editor, rating, tree-view, form-section, editable-card, error-summary, filter-bar |
| Display | table, table-toolbar, card, badge, tag, avatar, avatar-group, user-chip, description-list, list-row-card, document-item, document-viewer, stat-card, summary-total, progress-bar, progress-circle, chart, timeline, accordion, carousel, qr-code, divider, kbd, empty-state, skeleton, spinner, featured-icon, video-player, page-header |
| Navigation | side-navigation, top-bar, bottom-navigation, breadcrumbs, tabs, segmented-control, stepper, section-nav, pagination, language-switcher |
| Overlay and feedback | modal, drawer, popover, tooltip, hover-card, dropdown-menu, command-menu, notification-center, alert, toast (announcement is a draft) |
| Layout | action-footer, scroll-area |
| Patterns | form-wizard, lookup, master-detail, auth-layout, error-page, print-document |

### Missing or partial, grouped by who has it

| Canonical component | Seen in | Status | RSSB need, and why |
|---|---|---|---|
| **App shell / page frame** (Frame, Unified Shell header, Navigation system) | Polaris Frame, Carbon UI Shell, Atlassian Navigation system, Material nav drawer + rail | **missing** (parts exist, no composition) | Every staff, employer and member product needs one frame. Today each product hand-writes the `flex` shell shown in `specs/side-navigation.md` lines 17-36. |
| **Skip link** | GOV.UK, Carbon, Polaris | **missing** | DESIGN.md demands keyboard reach. `form-wizard.tsx:80` already says "the skip link comes first", but no component or spec defines one. |
| **Layout primitives** (Stack, Inline/Grid, Container, Section, Bleed) | Polaris InlineStack/BlockStack/Box, Atlassian Primitives, Carbon Layout | **missing** | The rules say "space with gap on the parent". Without a Stack, AI output writes ad-hoc `flex`/`grid` and 4-column rows that break on phones. Needed for page layouts. |
| **Page layout templates** (Polaris Page/Layout, Atlassian Page layout) | all | **missing** | See section 3. |
| **Task list** (list of steps with a status) | GOV.UK Task list | **missing** | Employer onboarding, claim "what you still need to do", and registration for Ejo Heza or CBHI. `stepper` is linear; a task list is order-free. |
| **Confirmation panel / success page** | GOV.UK Panel, Polaris success banner | **missing as a page**. `modal` has a success pattern; `error-page` is the only status page. | After "Submit claim" or "Submit declaration" the person needs a reference number page. |
| **Bulk selection bar** for tables (Carbon batch actions, Polaris IndexTable bulk actions) | Carbon, Polaris, AlignUI data-table "Row Selection" | **partial, not verified**. `table` and `table-toolbar` exist; check for a selected-count bar. | Bulk assign, approve and export in queues. `modal` has a "Bulk action" pattern, so a trigger likely exists. |
| **Expandable table row** | Carbon, Atlassian dynamic table | **partial, not verified**. IMISANZU #8 "Beneficiary row" uses it. | Review screens with nested documents. |
| **Comparison / match matrix** | none canonical; IMISANZU #45 | **partial**. A Table plus Badge can express it, but no documented pattern. | Multi-applicant reconciliation (survivors). |
| **Radio card / selectable card** | Untitled, Polaris ChoiceList | **have, not verified as a component**: `modal.md` uses `CardSelectable`. | Decision options, bank account choice. |
| **Task or appointment time-slot picker** (inline calendar plus slots) | Material time picker, Atlassian calendar | **partial**. `date-picker` and `time-input` exist; IMISANZU #27 "Schedule appointment" needs date plus slot list. | Medical board appointments, life-certificate appointments. |
| **Cascading location select** (province > district > sector > cell > village) | none | **missing (composition)**. `combobox` and `select` exist; no documented pattern. | Rwanda addresses are on nearly every registration form. |
| **National ID / RSSB number input** (masked, checksum text) | GOV.UK reference number patterns | **partial, not verified**. `lookup` has a number field. | NIN is 16 digits; RSSB numbers have their own format. Lint cannot enforce the format without a component. |
| **Notes / comment thread** | Atlassian Comment | **partial**. `timeline` is read-only history; `textarea` writes. | Case notes in investigations and reviews. |
| **Autosave / draft status indicator** | Atlassian, Polaris | **missing** (a "Saved at 10:42" `ActionFooter start` status exists per action-footer rule 4). | Long investigation forms. Needs a rule, not a component. |
| **Toggle / segmented button** | Material | have (`button-group`, `segmented-control`) | none |
| **Split button** | Atlassian, Carbon OverflowMenu | have via `dropdown-menu` + outline icon Button (page-header rule 4) | none |
| **Inset text / warning text / notification banner** | GOV.UK | have (`alert` inline and banner) | none |
| **Character count** | GOV.UK | have (`textarea` `characterLimit` per modal.md) | none |
| **Date range picker** | Untitled, AlignUI | have, not verified (`modal.md` names `DateRangePicker`) | Statements, exports. |
| **Dot/status indicator** | AlignUI status-badge | have (`badge showDot`) | none |
| **FAB, menubar, color picker, transfer list** | Material, Atlassian | **not needed** | Do not build. |
| **Onboarding tour / spotlight** | Atlassian, Polaris | missing, low value | Defer. |
| **Cookie banner / site notice** | GOV.UK | missing, low | Only for public marketing pages. Defer. |

**Priority to build in E3:** App shell, Skip link, Stack/Grid primitives, Task list, Confirmation page. Then verify the "not verified" rows.

## 2. RSSB tool and flow coverage

All rows are **(inf)** from RSSB's public service areas. I did not research RSSB sources. IMISANZU frames are cited from `imisanzu-inventory.md`. Pattern status: ✓ means documented as a Patterns-group entry, ✗ means missing.

**Layout names used below.** L1 App shell. L2 List / queue. L3 Record detail. L4 Review & decide. L5 Form / wizard. L6 Dashboard. L7 Settings. L8 First-run / empty. L9 Auth. L10 Error. L11 Print. See section 3.

| Product or tool | Screens | Layout | Pattern we have | Missing |
|---|---|---|---|---|
| **Pensions: old age** (staff) | Applications queue; apply on behalf (wizard + NID lookup); case review; calculations; payment schedule | L2, L5, L4, L3 | form-wizard ✓, lookup ✓, master-detail ✓ | Review & decide ✗, record-detail ✗, queue-list ✗ |
| **Invalidity** (staff) | Application; medical board appointment; assessment form; review; stop benefit | L5, L3, L4 | same | Appointment scheduling ✗; stop-benefit as a confirm-with-reason modal exists (`modal.md` "Reject with a reason") |
| **Survivors** | Applicants list; deceased profile with warning banner; reconciliation of claimed dependants; payment split | L3, L4 | master-detail ✓ | Comparison / reconciliation ✗ (IMISANZU #45) |
| **Occupational hazards** (OH) | Injury report (employer); investigation form (long, sectioned, 15 frames); benefits review (funeral, survivor, etc.); expandable rows with documents | L5, L4, L3 | form-wizard ✓, section-nav component ✓ | Long sectioned form with section nav ✗; review with drawer ✗ |
| **Medical scheme / CBHI** | Facility checks cover; voucher or claim submission; returned claims | L5, L2 | lookup ✓ (explicitly for facilities) | Facility claims list ✗ (side-nav example "Health facility" exists) |
| **Maternity leave** | Claim form with employer data; document upload; status tracker | L5, L3 | form-wizard ✓ | Status tracker page ✗ (timeline component exists) |
| **Ejo Heza (savings)** | Balance dashboard; contribute (payment); statement; withdrawals; beneficiary | L6, L5, L11 | print-document ✓ | Payment-with-mobile-money page ✗ (the "waiting on the phone" modal exists) |
| **Employer registration** | Wizard; document upload; review before submit; confirmation | L5, success page | form-wizard ✓ | Confirmation page ✗ |
| **Monthly declaration** | Bulk upload of payroll CSV (modal pattern exists); validation errors; review; submit; payment | L5 | modal "Bulk upload with results" ✓ | Declaration as a whole-page flow ✗ |
| **Payments & penalties** | Contributions list; invoice; pay (mobile money, bank); penalty explanation; receipt | L2, L3, L11 | print-document ✓ | Receipt/confirmation ✗, list ✗ |
| **Member self-service** | Dashboard; statements (periods, not pages: pagination rule 8); dependants (list-row-card); bank accounts (list-row-card; IMISANZU #19); consents (switches, IMISANZU #11) | L6, L2, L7 | list-row-card component ✓ | Dashboard ✗, settings ✗, statements ✗ |
| **Life certificate** | Pensioner confirms they are alive: photo capture or office appointment; status | L5, L8 | photo-capture ✓ | Single-task flow ✗ |
| **Back office: queues** | My queue; unassigned; overdue; assign (modal ✓); filters (filter-bar ✓) | L2 / master-detail | master-detail ✓ | Queue as a list page ✗ |
| **Maker-checker** | Maker submits; checker sees summary + what changed; approve or reject with reason | L4 | modal approve/reject ✓ | **Review & decide pattern** ✗; decision recorded in `timeline` |
| **Document review** | Per-document approve or request change; count "N of N reviewed" (document-item rule 5) | L4 | document-item ✓, document-viewer ✓, drawer ✓ | Drawer-vs-modal inconsistency, see section 4 |
| **Appointments** | Schedule (two-pane modal, IMISANZU #23); reschedule; calendar | L3 + modal | none | Appointment slot picker ✗ |
| **Case investigation** | Section-driven form; witness; dates; report | L5 long form | section-nav ✓ | Long-form layout ✗ |
| **Support / call centre** | Member search; member profile with tabs; case log; notes | L3, L2 | lookup ✓ | Record detail with tabs ✗; notes thread ✗ |
| **Reports** | Filters; charts; table; export; scheduled | L6, L2 | chart ✓, filter-bar ✓ | Report page ✗ |
| **Sign-in, reset, locked account** | Auth pages | L9 | auth-layout ✓ | none |
| **Errors** (403, 404, 500, offline, maintenance) | Error pages | L10 | error-page ✓ | none |

**Patterns we document vs. missing**
- Documented: form-wizard, lookup, master-detail, auth-layout, error-page, print-document.
- Missing (the E2/E4 list):
  1. app-shell
  2. list-page
  3. record-detail
  4. review-and-decide
  5. dashboard
  6. settings
  7. first-run / empty
  8. confirmation page
  9. long sectioned form
  10. appointment scheduling
  11. reconciliation (comparison)
  12. task-list page
  13. report page
  14. bulk upload flow (page-level)
  15. payment flow (page-level)

## 3. Page layouts

**Minimal canonical set**

| # | Layout | Content region (main) | Examples |
|---|---|---|---|
| L1 | **App shell** | SideNavigation + TopBar + `<main>`; wraps L2 to L8 | all products |
| L2 | **List / queue** | PageHeader, optional StatCard banner, TableToolbar + FilterBar, Table, Pagination | claims queue, contributions |
| L3 | **Record detail** | PageHeader (name and status), Tabs or SectionNav, Cards with DescriptionList | member profile, case |
| L4 | **Review & decide** | Record header, SectionNav rail, read-only sections, decision panel, ActionFooter sticky | maker-checker |
| L5 | **Form / wizard** | PageHeader, Stepper or FormSections, ErrorSummary, ActionFooter sticky | applications |
| L6 | **Dashboard** | PageHeader, StatCard row, 1 to 2 Cards or Charts, ListRowCards | member and employer home |
| L7 | **Settings** | PageHeader, Tabs or SectionNav, FormSections with switches | consents |
| L8 | **First-run / empty** | EmptyState with illustration and one primary Button | new employer |
| L9 | **Auth** | `auth-layout` | sign-in |
| L10 | **Error** | `error-page` | 404 |
| L11 | **Print** | `print-document` | certificate, receipt |

L12 is optional: **Confirmation** (success panel, reference number, next steps, one Button). It is a variant of L8/L10, not a new layout.

**AppShell today: confirmed.**
- `grep` for "AppShell", "app shell", "skip link" and `<main` over `specs/*.md`, `DESIGN.md` and `docs/registry/ui/*.tsx` found no component. The hits were only comments (`side-navigation.tsx:137`, `error-page.tsx:11`, `form-wizard.tsx:80`) and `<main>` inside the auth and error examples.
- Both `specs/side-navigation.md` (lines 17-36) and `specs/top-bar.md` (lines 108-130) show a hand-rolled shell. The two shells differ: side-nav uses `flex items-start gap-16 bg-page lg:p-16` with a sticky panel; top-bar's example puts `TopBar` and `SideNavigation` as siblings with no layout. **Inconsistent.**
- `SideNavigation` warns in the console if the provider is missing (`side-navigation.tsx:339`).

**What an AppShell needs (to build in E2)**
1. One component wrapping `SideNavigationProvider`, nav slot, `TopBar`, and `<main id="main" tabIndex={-1}>` (the focus target).
2. **Skip link** as the first focusable element ("Skip to main content", visible on focus, translated). Not in the system today.
3. **Landmarks:** `<nav aria-label>` (done), `<header>` TopBar (done), exactly one `<main>`, a `<footer>` only on public pages. Two-nav pages need different `aria-label`s.
4. **Widths:** panel from 1024; collapse to the 80 px rail with a saved preference (done as `collapsible`); Drawer below 1024 (done).
5. **BottomNavigation for member apps.** Component exists. A member shell must hide the TopBar Menu button on phones and not offer a drawer, or members get two menus. Today `top-bar.md` rule 1 always draws the Menu button below 1024.
6. **Page padding and bottom clearance:** `pb-64` under main when bottom navigation is present (bottom-navigation rule 6).
7. **Focus management on route change** and the one-`h1` rule. Today `TopBar title` and `PageHeader` are both allowed to be the `h1` (top-bar rule 2, page-header rule 1), so the shell must decide who owns it.
8. **Scroll model:** page scroll vs. main scroll, and sticky z-tokens (`z-sticky`).
9. **Responsive rules** only at the `sm`/`md`/`lg` breakpoints in DESIGN.md.
10. **Variant matrix:** staff (collapsible, app switcher), employer (no collapse), member (bottom nav on phones, side nav from 1024), public (no navigation).

## 4. Inconsistencies

Each was seen in the file named.

| # | Conflict | Where | Suggested resolution (inf) |
|---|---|---|---|
| 1 | **"There is no bottom navigation"** vs. a Bottom navigation component for member and pensioner phones | `specs/side-navigation.md` rule 2 vs `specs/bottom-navigation.md` rule 1 | Rewrite side-nav rule 2 to point to the member variant |
| 2 | TopBar always draws a Menu button below 1024 (rule 1) while member apps use BottomNavigation on phones | `specs/top-bar.md` rule 1 vs `bottom-navigation.md` rule 1 | A shell variant decides; mention `menuButton={false}` for members. Only used in a "bad" example today |
| 3 | **Page title style**: DESIGN.md says product page title is `heading-3` (40/48); PageHeader draws it `feature-bold` (24/32) and says "never restyle" | `DESIGN.md` Type table (line 92) vs `specs/page-header.md` rule 2, `page-header.tsx:162` | Choose one. DESIGN.md line 97 also gives `feature-bold` to "card or panel title" |
| 4 | **Two possible `h1`s**: TopBar `title` is the `<h1>`; PageHeader title is also the `<h1>` | `top-bar.md` rule 2, `page-header.md` rule 1 | The shell rule says which one |
| 5 | **"Never disable submit"** (button, input, checkbox, select, rating and others) vs **Approve disabled until all documents reviewed** and upload main button disabled until a file is there | `specs/button.md` rule 6, `input.md` rule 5 vs `specs/document-item.md` rule 5 and lines 85+, `modal.md:64` | State the carve-out in DESIGN.md (work-gated actions with a visible reason) or drop the rule |
| 6 | **Approve with a note: "nothing blocks Approve"** (modal) vs. Approve blocked by unreviewed documents (document-item) | `modal.md:72` vs `document-item.md` rule 5 | Same carve-out |
| 7 | **Drawer vs. Modal for review and decide.** Modal rules own Approve, Reject, Assign and Request documents. Drawer rule 1 says a decision needing full attention is a Modal. IMISANZU Gen 3 reviews each document in a drawer with radio-card decisions. | `modal.md:62-82`, `drawer.md` rule 1, IMISANZU #24 and pattern 6 | Pick: drawer for per-document review (page stays in view), modal for the final approve or reject. Write it as a rule in the review-and-decide pattern |
| 8 | Badge **dot vs icon**: list-row-card rule 5 uses `showDot` for case status; badge rule 5 says `showIcon` for record pages. The Badge itself warns when both are set. | `specs/list-row-card.md` rule 5, `specs/badge.md` lines 20 and 262 | A status-column rule: dot in lists, icon on record pages. Already half-stated; make it one line |
| 9 | IMISANZU's uppercase status pills ("REQUESTED FOR CHANGES") vs. sentence case | IMISANZU #10 vs `DESIGN.md` Writing, `badge.md` rule 2 | DESIGN.md wins; note only |
| 10 | **Section nav vs. Stepper vs. Tabs**: rules agree. The same visual in IMISANZU (#15 and #17) is two components here. | `section-nav.md` rule 1, `stepper.md`, `tabs.md` | Fine, but add a one-table decision in the patterns docs |
| 11 | **Collapse to rail: officer tools only** (side-nav rule 8) vs. Material and Polaris practice of rail for all; "employer" unspecified | `side-navigation.md` rule 8 | Accept; state in the shell variants |
| 12 | **Footer help text:** action-footer `start` holds "one quiet action (Save draft)"; form-wizard `saveExit` is a separate tertiary "Save and exit" with `align="between"` and "no `start`" | `action-footer.md` rules 4-5 vs `form-wizard.md` rules 3-4 | Make explicit where Save and exit sits on a wizard step |
| 13 | **Button count limit:** ActionFooter allows up to 3; PageHeader allows 2 plus a menu; Alert allows 2; StatCard banner allows primary + secondary | various | Fine, but a single "max actions" table avoids drift |
| 14 | **Which breakpoints:** SectionNav collapses below 1024, SideNav below 1024, Breadcrumbs below 640, ActionFooter at 640, Master-detail Drawer below 1024; DESIGN.md lists sm 640, md 768, lg 1024 only | various | Layout doc should list which pattern changes at which breakpoint |
| 15 | `_planned.json` lists 21 components that all exist | `docs/scripts/spec-meta/_planned.json` | Empty it. The comment says only the owner edits it |
| 16 | DESIGN.md line 330 "Not in the system yet: none", yet Announcement is "in progress" | `DESIGN.md:328-330` | Generated text; fine |

I did not check the other spec pairs for conflicts (e.g. table vs. table-toolbar, toast vs. alert). Run a second grep pass in E4.

## 5. Prompt → layout catalogue (first draft, 36 intents)

Format: prompt, layout, pattern, key components. "(new)" means the pattern or layout must be written in E4, "(have)" means a Patterns-group page exists.

| # | Prompt | Layout | Pattern | Key components |
|---|---|---|---|---|
| 1 | build the claims queue | L2 | list-page (new) or master-detail (have) | PageHeader, StatCard banner, TableToolbar, FilterBar, Table, Badge, Pagination |
| 2 | work through pension applications one by one | L2/L4 | master-detail (have) | MasterDetail, Drawer below 1024, ActionFooter |
| 3 | page to approve an invalidity case | L4 | review-and-decide (new) | PageHeader, SectionNav, DescriptionList, DocumentItem, Textarea, ActionFooter, Modal approve/reject |
| 4 | maker-checker review | L4 | review-and-decide (new) | same plus Timeline for the decision log |
| 5 | review each uploaded document | L4 | review-and-decide (new) | DocumentItem, Drawer, DocumentViewer, radio cards |
| 6 | employer monthly declaration form | L5 | declaration flow (new) | FormWizard, FileUpload (bulk), ErrorSummary, SummaryTotal |
| 7 | upload payroll CSV with errors | L5 / Modal | modal "Bulk upload with results" (have) | Modal, FileUpload, ProgressBar, ErrorSummary |
| 8 | member dashboard | L6 | dashboard (new) | PageHeader, StatCard, ListRowCard, Alert, BottomNavigation on phones |
| 9 | employer dashboard | L6 | dashboard (new) | StatCard row, Table (recent), Alert banner |
| 10 | staff dashboard / work overview | L6 | dashboard (new) | StatCard banner, Chart, queue shortcuts |
| 11 | member profile / find a member | L3 | record-detail (new) + lookup (have) | Lookup, PageHeader, Tabs, DescriptionList |
| 12 | show my claims | L2 | list-page (new) | ListRowCard (short) or Table, Badge, EmptyState |
| 13 | claim details with timeline | L3 | record-detail (new) | PageHeader, Badge, Timeline, DescriptionList, DocumentItem |
| 14 | apply for old age pension | L5 | form-wizard (have) | FormWizard, Stepper, Lookup step, Review step |
| 15 | register an employer | L5 | form-wizard (have) | FormWizard, FileUpload, Combobox for address |
| 16 | register employees in bulk | L5 + Modal | declaration flow / bulk upload | FileUpload, Table preview |
| 17 | check a patient's CBHI cover | Single task (L1 content) | lookup (have) | Lookup, Badge, Alert, DescriptionList |
| 18 | submit a health facility claim | L5 | form-wizard (have) | FormWizard, Table lines, SummaryTotal |
| 19 | report a workplace injury | L5 | form-wizard (have) | FormWizard, DatePicker, Textarea, FileUpload |
| 20 | investigation form for an injury | L5 long | long sectioned form (new) | SectionNav, FormSection, many Textarea, ActionFooter sticky |
| 21 | schedule a medical board appointment | Modal / L3 | appointment (new) | Modal two-pane, DatePicker, slot list |
| 22 | request maternity leave | L5 | form-wizard (have) | FormWizard, DatePicker, FileUpload |
| 23 | Ejo Heza balance and top-up | L6 / L5 | dashboard + payment flow (new) | StatCard, AmountInput, PhoneInput, Modal waiting |
| 24 | pay contributions or a penalty | L5 | payment flow (new) | AmountInput, SummaryTotal, Modal review-before-submit |
| 25 | download my statement | L2 + L11 | statement (new) + print-document (have) | SegmentedControl by period, Table, PrintButton |
| 26 | print a certificate or receipt | L11 | print-document (have) | PrintDocument, QrCode |
| 27 | add a dependant | L5 short or Drawer | form in Drawer | Drawer form, Fieldset, DatePicker |
| 28 | manage bank accounts | L2 short | list-row-card list (have component) | ListRowCard, Modal, Select |
| 29 | consent and notification settings | L7 | settings (new) | FormSection, Switch, Tabs |
| 30 | sign in / forgot password / verify code | L9 | auth-layout (have) | AuthLayout, OTPInput, Field |
| 31 | 404 / not allowed / system down | L10 | error-page (have) | ErrorPage |
| 32 | life certificate for pensioners | L5 short | single task (new) | PhotoCapture, Alert, ActionFooter |
| 33 | first time here / nothing yet | L8 | first-run empty (new) | EmptyState with illustration, one primary Button |
| 34 | confirmation after submitting | L8 variant | confirmation (new) | success panel, reference with Copy, one Button |
| 35 | assign cases to officers | Modal | modal "Assign a case" (have) | Modal, SearchField, CardSelectable |
| 36 | report page with filters and export | L6/L2 | report (new) | FilterBar, Chart, Table, Modal export |
| 37 | compare applicants / resolve duplicates | L4 | reconciliation (new) | Table matrix, CardSelectable, Alert |
| 38 | call-centre case with notes | L3 | record-detail (new) | Tabs, Timeline, Textarea notes |

**When no prompt fits (the rule E4 should write):** choose the closest of L1 to L12, put the gap in `RSSB-GAP`, never invent a layout. AGENTS.md already defines the `RSSB-GAP` marker and its report format.

## 6. Top "Don'ts" for vibe-coded RSSB screens

L = lint-detectable (static; lint-usage already does it or could). R = render-detectable (needs a browser). V = review-only. "(exists)" means it is in the lint rules in AGENTS.md lines 55 or the spec's bad blocks; "(new)" means no rule yet.

| # | Don't | Type |
|---|---|---|
| 1 | Hex, `rgb()`, named colour anywhere (exists: `colour-literal`) | L |
| 2 | Raw px or arbitrary values `p-[12px]`, `w-[120px]` (exists: `arbitrary-length`, `unknown-class`) | L |
| 3 | Tailwind default palette or spacing (`bg-white`, `p-6`, `font-bold`) (exists: `unknown-class`) | L |
| 4 | Primitive tokens (`primary-600`, `neutral-500`) in product code (exists) | L |
| 5 | Docs chrome classes or variables (`text-text-muted`, `--color-*`) (exists) | L |
| 6 | Raw `<button>`, `<input>`, `<select>`, `<table>` where a component exists (exists: `raw-element`) | L |
| 7 | Unknown prop or value on an RSSB component (exists: `unknown-prop`, `unknown-value`) | L |
| 8 | Another icon library, a text glyph or a raw `<svg>` (exists: `icon-import`, `raw-svg`) | L |
| 9 | Icon-only control without `aria-label` (exists: `button-icon-only-label`) | L |
| 10 | Bulk icon inside a control, bold as resting look (exists: `icon-bulk-in-control`, `icon-bold-in-control`) | L |
| 11 | Restyling a component with `className` (colour, height, padding, radius, font) (partly exists) | L |
| 12 | Custom card shadow or `box-shadow` literal; shadow other than `shadow-subtle` or `shadow-float` (new) | L |
| 13 | Z-index number instead of `z-sticky`/`z-overlay`/`z-popover`/`z-toast` (new) | L |
| 14 | `xl:` or `2xl:` breakpoints (DESIGN.md: only `sm`/`md`/`lg`) (new) | L |
| 15 | `focus:outline-none` or removing the focus ring (new) | L |
| 16 | `div` or `span` with `onClick` instead of a button or link (new) | L |
| 17 | Asterisk for required fields; mark only "(Optional)" (new) | L/V |
| 18 | Text from literals instead of translation files; hard-coded width on a button or label (partial) | V |
| 19 | Title Case or ALL CAPS labels, "OK", "Yes", "Click here", lone "Submit" (new) | L (string heuristics) |
| 20 | Two primary Buttons in one view, or more than one `primary` per page (new) | L (per file), R |
| 21 | Disabled submit to signal missing input (carve-out for review gating: see section 4 #5) (new) | L/V |
| 22 | Status by colour alone (empty Badge, dot with no word, red text only) (new) | L/R |
| 23 | Red for emphasis, or a destructive Button for Cancel, Close or Sign out (new) | V |
| 24 | Modal for a long or multi-step form (use a page or wizard) (new) | V |
| 25 | Stacked overlays: modal on a drawer or a second drawer (drawer rule 8) (new) | R |
| 26 | Second side navigation, or a hand-made hamburger in the TopBar (top-bar bad example) (new) | L/V |
| 27 | Page action inside the TopBar (Pay, Submit, Export) (new) | V |
| 28 | New layout outside the L1-L12 catalogue; screen not wrapped in the app shell (new) | L (shell import) / V |
| 29 | Two `h1`s, skipped heading levels, missing `<main>` (new) | R |
| 30 | Missing `lang` or the three-language rule (`rw`/`en`/`fr`) on the page (new) | L/R |
| 31 | Errors only in a toast or only in the summary; every error must be twice, same words (new) | V |
| 32 | Table with no pagination or empty state, or an empty state without an illustration (new) | V/R |
| 33 | Truncating labels or button text (`truncate`, `line-clamp`, `text-ellipsis` on labels) (new) | L |
| 34 | Hard-coded dates or amounts as text instead of `date`/`amount` props (description-list rule 4) (new) | V |
| 35 | Contrast below 4.5:1 for text or 3:1 for controls, via text-on-background pairs not in the token notes (exists in verify for the docs; no checker for product code) | R |
| 36 | Skip link missing or `<main>` not focusable (new, depends on the AppShell) | R |
| 37 | Touch targets below the md size on phones (`sm` controls on touch screens) (new) | R/V |
| 38 | Bottom navigation with more than five items, or no labels (new) | L |

**Count by type.** Static-lint feasible: about 22. Render needed: about 9. Review-only: about 7.

## Priorities: what to build first

1. **Decide the inconsistencies in section 4 (#1, #2, #3, #4, #5/#6, #7)** before writing any pattern page. Otherwise E4 pages will repeat the conflict. These are rule changes with examples, per AGENTS.md "Changing the rules".
2. **AppShell, skip link and layout primitives (E2).** Extend `side-navigation` and `top-bar`; do not create a second nav. Include the member variant with BottomNavigation.
3. **The layout catalogue (L1-L12) and the pattern pages in this order:** list-page, record-detail, review-and-decide, dashboard, settings, first-run and confirmation. These cover about 70% of the intents in section 5.
4. **Components:** Task list, Confirmation panel, then verify the "not verified" rows (bulk bar, expandable row, selectable card, NIN input, date range).
5. **Don'ts as lint rules (E5).** Start with the new static ones: #12 to #16, #19, #20, #26, #28, #33, #38.
6. **Housekeeping:** empty `_planned.json`, and decide the `specs/patterns/` location so `check:docs` and `specs --check` find the new files.

## Sources

- `/Users/ariga/Documents/rb-design-system/.claude/orchestration/2026-11-25-rssb-docs/wave-e-plan.md`
- `/Users/ariga/Documents/rb-design-system/.claude/orchestration/2026-11-25-rssb-docs/imisanzu-inventory.md`
- `/Users/ariga/Documents/rb-design-system/AGENTS.md`
- `/Users/ariga/Documents/rb-design-system/DESIGN.md`
- `/Users/ariga/Documents/rb-design-system/docs/scripts/spec-meta/*.json` (groups) and `_planned.json`
- `/Users/ariga/Documents/rb-design-system/docs/registry/ui/side-navigation.tsx`, `top-bar.tsx`, `page-header.tsx`, `form-wizard.tsx`, `error-page.tsx`
- `/Users/ariga/Documents/rb-design-system/specs/side-navigation.md`, `top-bar.md`, `bottom-navigation.md`, `drawer.md`, `modal.md`, `badge.md`, `document-item.md`, `action-footer.md`, `form-wizard.md`, `page-header.md`, `list-row-card.md`, `master-detail.md`, `section-nav.md`, `stepper.md`, `button.md`, `input.md`
- `/Users/ariga/Documents/rb-design-system/reference/alignui/INDEX.md`
- `/Users/ariga/Documents/rb-design-system/reference/untitledui/` (only `components-badges`, `components-buttons`, `docs-theming`)
- Full grep output of the spec rule lines: `/Users/ariga/.claude/projects/-Users-ariga-Documents/f01d9abe-dd31-428c-aca9-10fe89447ba1/tool-results/toolu_016aVDNURxtrgQak3FZjaVyD.txt`