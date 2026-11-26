# Display, overlay and navigation briefs (waves C2 and C3)

Component briefs for building the next RSSB components. A brief is not a component: it fixes the sources, names, tokens, states and behaviour so a builder can write the code and the `specs/<id>.md` without reopening Figma. Read `DESIGN.md` and `specs/button.md` first; these briefs follow Button's naming style and its `docs/_review/t6/DIFF.md` approach (Figma value → token, every change with a reason).

Conventions in every brief: token names are from `tokens/tokens.json`; `MISSING: name` is a value no token covers (all listed in §6); "§8 #n" = `audit/audit.md` section 8 row n; letter ids (B1, G2, M1…) = `audit/recheck.md` Part 2; renders are under `shots/` (this folder, fetched for these briefs) and `../shots-2/` (the recheck's renders).

## 1. Index

| Brief | Code components | Winning Figma source | Status in Figma |
|---|---|---|---|
| [badge.md](badge.md) | `Badge` | `354:1850` (canonical, published) | canonical, needs fixes (G1–G9) |
| [avatar.md](avatar.md) | `Avatar`, `UserChip` | `946:3543` Base Avatar, `946:3588` Full_length_Avatar | canonical; Base Avatar unpublished (set error) |
| [card.md](card.md) | `Card` + slots | `2146:314`, `2146:10891`, `2146:10898` | canonical, clean; Daniel's drafts add media and styles |
| [empty-state.md](empty-state.md) | `EmptyState` | `2148:31` (+ Sandra `436:14957` for the error variant) | canonical |
| [spinner-progress.md](spinner-progress.md) | `Spinner`, `ProgressBar`, `Skeleton` | Button spinner `354:1512`; Daniel `424:466`, `567:16716` | drafts only; canonical pages empty |
| [scroll-area.md](scroll-area.md) | `ScrollArea` | `375:3011` _Scroll bar | canonical (internal) |
| [modal.md](modal.md) | `Dialog` (Figma "Modal") | `2147:20` Modal, `2147:19` Scrim | canonical; Sandra's 11 overlay frames add sizes and media |
| [accordion.md](accordion.md) | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` | Eric `2220:625` | draft only, all values hard-coded |
| [pagination.md](pagination.md) | `Pagination` | Sandra `421:27238`, `421:31120`; Eric `1366:15964` | drafts; PAGINATION ✅ page empty |
| [table.md](table.md) | `Table` + parts, `TableRowActions` | Sandra `410:2186`, `410:2133`, `421:36165`, `411:8113` | drafts; TABLES ✅ page empty |
| [side-navigation.md](side-navigation.md) | `SideNav` + parts | Daniel `563:7960`, `562:14330` | draft; SIDE NAVIGATION BAR ✅ page empty |
| [breadcrumbs.md](breadcrumbs.md) | `Breadcrumbs`, `BreadcrumbItem` | Eric `1401:2067` Option 4 (labelled by `1393:323`) | draft; BREADCRUMBS page empty |

Fetched for these briefs (GET only): 7 API requests (5 `nodes`, 2 `images`), 34 PNG downloads from the image CDN (no token sent), no 429. Log: `../raw/rest/briefs-display/requests.log`; responses: `../raw/rest/briefs-display/`.

## 2. Elevation per layer

DESIGN.md has three levels (page, surface, raised). Overlays add a scrim and a stacking order. No z-index tokens exist.

| Layer (bottom → top) | Components | Background | Edge / shadow | Stacking |
|---|---|---|---|---|
| Page | page body | `bg-page` | none | base |
| Surface | Card, Table container, SideNav panel, Accordion item, stand-alone EmptyState (`bg-subtle`) | `bg-surface` | `border-default` edge; Card `default` also `shadow-subtle` | base |
| Sticky | sticky table header, top bar | `bg-surface` | `border-default` bottom edge | `MISSING: z-sticky` |
| Navigation drawer (mobile SideNav) | SideNav `mode="drawer"` | `bg-surface` | `shadow-float` | `MISSING: z-overlay` (with its scrim) |
| Raised (non-modal) | menus, popovers, tooltips (future) | `bg-raised` | `shadow-float` | `MISSING: z-popover` |
| Scrim | Dialog and drawer overlay | `MISSING: bg-scrim` | none | `MISSING: z-overlay` |
| Dialog | Dialog content | `bg-raised` | `shadow-float`, `radius-xl` | `MISSING: z-overlay` (above its scrim) |
| Toast (future) | | `bg-raised` | `shadow-float` | `MISSING: z-toast` |

Rules: one modal layer at a time (no dialog over a dialog); a menu opened from inside a dialog sits above it (popover layer is portalled last). In dark, levels read through `bg-surface` (neutral-800) and `bg-raised` (neutral-700); shadows are secondary.

## 3. Scrim

- One token, `MISSING: bg-scrim`: light `#10161d80` (neutral-900 at 50%, Figma canonical `2147:19` is `#0F171C` at 50%), dark `#000000b3` (black at 70%: a 50% near-black scrim barely darkens a near-black page).
- Used by Dialog and the SideNav drawer only. Clicking it closes non-alert dialogs and the drawer.
- Sandra's frames use `#141C24` at 40%–43% (`448:16420` and siblings): replaced.
- DESIGN.md line "There is no info, scrim or status-border token yet" stays true until this token is approved.

## 4. Radius per container size

| Radius | Token | Used by (these briefs) |
|---|---|---|
| 4 | `radius-sm` | Badge, Skeleton text lines |
| 8 | `radius-md` | controls (Button, pagination items, row action buttons), side-nav items, Card media, Skeleton blocks |
| 12 | `radius-lg` | Card, Table container, Accordion item, EmptyState (stand-alone), SideNav panel (when floating) |
| 16 | `radius-xl` | Dialog |
| full | `radius-full` | Avatar, UserChip, progress track, accordion indicator, empty-state icon holder, status dot |

Rule: the bigger the box, the bigger the radius; nested boxes never use a larger radius than their parent. Figma's 10 (`Radius/m`), 20/20/10/10 (Accordion), 16 (Daniel's cards, table header cells) and 999 all map onto this scale.

## 5. Shared decisions

### 5.1 Table density

| Density | Row height | Cell padding x / y | Controls in cells | For |
|---|---|---|---|---|
| `comfortable` (default) | `MISSING: table-row-comfortable-height` 56 | `space-16` / `space-8` | Button `sm` (36) | member-facing lists |
| `compact` | `MISSING: table-row-compact-height` 44 | `space-12` / `space-4` | Button `sm` (36) | officer back-office tables |

Text `caption-regular`, headers `caption-bold` on `bg-subtle`, dividers `border-default`. Figma rows are 70 (open question in `table.md`).

### 5.2 How status is shown

- **Words first.** A status is always a word ("Paid", "Overdue", "In review"), shown in a `Badge`. An icon may repeat it; a colour or a dot alone never carries it (DESIGN Colour).
- **One meaning, one variant**, across products:

| Meaning | Badge `variant` | Fill / text | Examples |
|---|---|---|---|
| Done, approved, active | `success` | `bg-success-subtle` / `text-success` | Paid, Approved, Active, Uploaded |
| Needs attention soon | `warning` | `bg-warning-subtle` / `text-warning` | Due 15 Dec, Suspended, Expiring |
| Failed, refused, overdue | `error` | `bg-error-subtle` / `text-error` | Overdue, Rejected, Failed |
| In progress, informational, new | `primary` | `bg-primary-subtle` / `text-link` | In review, Submitted, New |
| Neutral category | `neutral` | `bg-muted` / `text-primary` | Dependant, Draft |

- Counts (side navigation) use `error` Badge `sm` with the noun in the accessible name ("2 new").
- Progress uses `ProgressBar` with words for the outcome ("Uploaded", or the error text), never a green bar alone.
- Figma's filled (white-on-colour) badges and the `Success500`/`Warning` hues as marks fail contrast (8.1 #11, #13, #47, #48) and are not used.

### 5.3 Interaction states shared by these components

| State | Token(s) | Where |
|---|---|---|
| Hover on a row or list item | `bg-subtle` | Table rows, SideNav items, Accordion trigger |
| Hover on a small item | `bg-muted` | pagination items |
| Selected / current | `bg-primary-subtle` + `text-link` + a non-colour cue (checkbox, `aria-current`, tick icon, weight) | Table row, Card, SideNav item, pagination current page |
| Selected edge (cards) | `MISSING: border-selected` | Card |
| Focus | outline `border-focus`, `focus-ring-width`, `focus-ring-offset` (inset where a container would clip it) | every interactive part |
| Motion | `duration-fast` + `ease-standard`, off under `prefers-reduced-motion` | hover fills, accordion, dialog fade, nav collapse |

### 5.4 Text glyphs and other icon families become Iconsax icons

| Figma | Node | Icon name |
|---|---|---|
| `✕` | `2147:26` (Modal) | `close` (in a Button `ghost` `iconOnly`) |
| `⌕` | `2148:33` (Empty State) | `search-normal` (no-results), `folder-open` (empty) |
| `→` in "Learn more →" | `2146:10897` (Card) | `arrow-right` (Button `trailingIcon`) |
| Solar `add-bold` / `minus-bold` | in `2220:625` (Accordion) | `add` / `minus` |
| Phosphor `CaretRight` | `1401:2059` (Breadcrumbs) | `chevron-right` |
| vuesax `arrow-square-down` with hidden square | `946:3594` (UserChip) | `chevron-down` |
| Sandra Previous with `arrow-right` | `421:31006` | `arrow-left` |

### 5.5 Responsive

No breakpoint tokens exist; these briefs need three (§6). Behaviour by breakpoint:

| Below | Component behaviour |
|---|---|
| `MISSING: breakpoint-sm` (640) | Pagination compact; Breadcrumbs back link; Dialog bottom sheet, buttons stacked; EmptyState actions stacked, no illustration; UserChip avatar only; Card horizontal → vertical |
| `MISSING: breakpoint-md` (768) | Table `stack` layout (when chosen); SideNav becomes a drawer |
| `MISSING: breakpoint-lg` (1024) | SideNav folded rail |

### 5.6 Naming, Figma → code

Figma `Type` → `variant`, `Size` Small/Medium/Large → `size` `sm`/`md`/`lg`, booleans → optional slots or props, `State` → real states (not props). Figma "Modal" → `Dialog`; "Full_length_Avatar" → `UserChip`; "NavBar" → `SideNav`; "_Scroll bar" → `ScrollArea`; Badge Destructive → `error` (Button keeps `destructive` for actions).

## 6. Missing tokens (proposed)

None of these exist; each brief cites them as `MISSING:`. Values are proposals for the design owner (they would go into `tokens.json` and `PROPOSALS.md`, which this task does not touch).

### 6.1 Colour

| Token | Light | Dark | Reason |
|---|---|---|---|
| `bg-scrim` | `#10161d80` (neutral-900, 50%) | `#000000b3` (black, 70%) | Dialog and drawer overlay; DESIGN says none exists. Figma `#0F171C` 50% (`2147:19`). |
| `bg-avatar` | {neutral-200} | {neutral-600} | Avatar fallback fill (Figma Neutrals200, `946:3544`); must differ from the `bg-muted` UserChip it sits in. Initials `text-secondary` 6.80:1 / 5.56:1. |
| `bg-progress` | {primary-600} | {primary-300} | ProgressBar indicator and brand Spinner: 3:1 against track and surface. `bg-primary` is 1.35:1 on the dark track. |
| `border-selected` | {primary-600} | {primary-300} | Selected Card edge; `bg-primary` as an edge is 1.72:1 on dark surfaces. Same values as `border-focus`, which is reserved for focus. |
| `scrollbar-thumb` (only if custom scrollbars are wanted) | {neutral-500} | {neutral-400} | 3:1 for a custom thumb; default brief uses native scrollbars and needs no token. |
| `bg-skeleton` (only if a brand tint is wanted) | — | — | Default uses `bg-muted`. |
| `bg-accent-subtle`, `text-accent` (only if Badge Secondary-Purple is kept) | `#f6f5ff` / `#5521b5` (Figma Secondary50 / Secondary, 8.55:1) | to pick | Non-status category badge; default drops it (`badge.md` Q1). |

### 6.2 Size, layout and stacking

| Token | Value | Reason |
|---|---|---|
| `badge-sm-height`, `badge-md-height` | 24, 32 | Fixed badge heights (Figma 28/32, Sandra 24); 32 is not reachable from a 20px line and the spacing scale. |
| `avatar-16`, `avatar-24`, `avatar-32`, `avatar-40`, `avatar-48`, `avatar-56`, `avatar-64` | 16 … 64 | Seven Figma avatar sizes; size tokens like `icon-16/20/24` (spacing tokens are not sizes; 56 is not on the spacing scale). |
| `dialog-sm-width`, `dialog-md-width`, `dialog-lg-width` | 440, 576, 640 | Canonical 440; Sandra 575 → 576 and 632 → 640. |
| `table-row-comfortable-height`, `table-row-compact-height` | 56, 44 | Table density (Figma 70). |
| `sidenav-width`, `sidenav-collapsed-width` | 272, 80 | Daniel's NavBar Full and Folded. |
| `progress-sm-height`, `progress-md-height` | 4, 8 | Progress track (Figma 7px stroke). |
| `status-dot` | 8 | Card eyebrow dot (Figma 8x8); a future avatar status dot. |
| `accordion-indicator` | 32 | Accordion plus/minus holder (Figma 32). |
| `empty-state-media`, `empty-state-media-sm` | 64, 48 | Empty state (and Dialog media) icon holder (Figma 64). |
| `measure-narrow` | 400 | Max text width in EmptyState (Figma content 272–352). |
| `logo-height` | 40 | RSSB logo in the SideNav header (Figma 41x37). |
| `breakpoint-sm`, `breakpoint-md`, `breakpoint-lg` | 640, 768, 1024 | No breakpoints exist in Figma or tokens; needed by six briefs. |
| `z-sticky`, `z-popover`, `z-overlay`, `z-toast` | 10, 30, 40, 50 | Stacking order (§2). |

Control heights: Pagination items reuse `button-sm-height` / `button-md-height` for size parity (DESIGN "Size parity"). If the design owner prefers, add neutral aliases `control-sm-height` / `control-md-height` / `control-lg-height` (36 / 40 / 48) for every control; the form-control briefs may propose the same.

Motion: Spinner rotation and Skeleton pulse follow the Button precedent (Tailwind `animate-spin` / `animate-pulse` under `motion-safe`); no duration token covers them. A `duration-slow` token is not proposed unless the team wants these tuned.

### 6.3 Usage-note changes (no new token)

| Token | Change | Why |
|---|---|---|
| `text-link`, `text-success`, `text-warning`, `text-error` | Also allowed as the colour of an icon beside or in place of their own text, on the same surfaces. | Badge icons, EmptyState icons, SideNav current icon, ProgressBar status icons. These pass 4.5:1, above the 3:1 icons need; adding `icon-brand`, `icon-success`… would duplicate them. |
| `bg-muted-hover` | Also the hover fill of a `bg-muted` surface that is not a Button (UserChip). | Same value as needed (neutral-200 / neutral-600); today its note limits it to Outline Pressed. |
| `icon-24` | The note names "dialog close", but the Dialog close is a Button `iconOnly` (16 at `sm`, 20 at `md`). Update the note or the Dialog choice (`modal.md` open question 1). | consistency |

## 7. Open questions (all briefs)

Genuine decisions for the user; each brief explains the default it uses meanwhile.

1. Badge: drop Secondary-Purple (default) or add an accent token? (`badge.md` Q1)
2. Badge: build a separate removable `Tag` (default) for Figma's close icon? (`badge.md` Q2)
3. Badge: ship filled badges for `primary` only, or none (default)? (`badge.md` Q3)
4. Avatar: keep all seven sizes (default)? (`avatar.md` Q1)
5. Avatar: AvatarGroup now or later (default later)? Status dot (default none)? (`avatar.md` Q2, Q3)
6. Card or Container (default `Card`)? Edge plus shadow by default (default yes)? (`card.md` Q1, Q2)
7. EmptyState: ship Sandra's illustrations as product assets, or icons only (default)? (`empty-state.md` Q1)
8. Stepper as its own component in a later wave (default yes)? Neutral skeleton (default) or brand tint? (`spinner-progress.md` Q1, Q2)
9. Native scrollbars (default) or a custom thumb that passes 3:1? (`scroll-area.md` Q1)
10. Dialog close at Button `sm` (default) or `md`? Bottom sheet on mobile (default yes)? (`modal.md` Q1, Q2)
11. Accordion: Eric's filled plus/minus discs (default) or a quiet chevron? (`accordion.md` Q1)
12. Pagination as links in the URL (default)? (`pagination.md` Q1)
13. Table: 56/44 rows (default) or Figma's 70? Scroll (default) or stack on phones? (`table.md` Q1, Q2)
14. SideNav: floating panel (default, as Daniel) or flush edge? Search inside the nav (default optional slot)? (`side-navigation.md` Q1, Q2)
15. Breadcrumbs: start at the section, without "Home" (default)? (`breadcrumbs.md` Q1)
16. Approve the missing tokens in §6, in particular `bg-scrim`, `bg-progress`, `border-selected`, `bg-avatar` and the three breakpoints, which most briefs depend on.
