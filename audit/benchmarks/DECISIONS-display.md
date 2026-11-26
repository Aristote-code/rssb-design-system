# Decisions for builders: display components (wave C2)

What to build for Badge, Avatar + UserChip, Card, EmptyState, Spinner + ProgressBar + Skeleton and ScrollArea. Each decision overrides the matching line of its brief in `audit/briefs/` where they differ; everything a decision does not mention stays as the brief says. Evidence is in the benchmark named in brackets (`audit/benchmarks/<file>.md`, section). Visual values stay RSSB's (tokens in `tokens/tokens.json`, rules in `DESIGN.md`); these decisions change behaviour, structure and a few sizes.

`MISSING:` = a token proposed in `audit/briefs/README-display-overlay.md` §6 and not yet approved (see DE4). Overlay and navigation decisions (D-X…, D-D…, D-T…, D-S…) are in `DECISIONS-overlay-nav.md`; where both touch the same thing, the cross-reference is given.

## Cross-cutting

- **D-C1 Status icons, one per meaning.** Wherever a status icon appears (Badge, EmptyState, ProgressBar, messages): success `status-success`; warning `status-warning` (triangle); error `status-error` (octagon); in progress `clock`; information `status-info`. The RSSB Icon gives these semantic names (T8) because the Iconsax names read the wrong way round (`danger` is the triangle, `warning` the octagon); the old names are aliases that lint:usage flags. [badge §4, §6]
- **D-C2 Counts.** A count of new or pending items is Badge `primary` `sm`; `error` only for a count of failed or overdue items ("3 overdue"). Same as D-S6. Replaces README §5.2 "Counts use `error`". [badge §3]
- **D-C3 Loading timing.** Region indicators (Spinner, Skeleton) appear only after `LOADING_DELAY_MS = 1000` and, once shown, stay at least `LOADING_MIN_VISIBLE_MS = 500`. Button `loading` is immediate. Replaces the brief's 400 ms. [spinner-progress §3]
- **D-C4 Colour is never the only text cue, and indigo text means "link".** No non-link text in `text-link` (Card eyebrow moves to `text-secondary`). [card §3]

## Badge (`docs/registry/ui/badge.tsx`; brief `audit/briefs/badge.md`)

- **D-B1 Variants.** `neutral` (default) / `primary` / `success` / `warning` / `error`, tinted fill + same-hue text as brief §6. No Secondary-Purple, no filled/strong variant for any tone. [badge §4, §5]
- **D-B2 Sizes by padding, not height tokens.** `sm`: `caption-medium` (14/20/500), padding `space-2` top/bottom, `space-8` left/right → 24 tall. `md`: `content-accent` (16/24/500), padding `space-4` / `space-12` → 32 tall. `radius-sm`. Hug width, never truncate, never wrap inside. `label-xs` and `caption-bold` are no longer used by Badge. [badge §3, §4]
- **D-B3 Icon.** Prop `showIcon` (boolean, default `false`) draws the variant's fixed icon from D-C1 (`neutral` has none; `primary` uses `clock`, so leave it off for "New"); `icon-16` in `sm`, `icon-20` in `md`, gap `space-4`, `aria-hidden`. No free icon prop. [badge §4, §6]
- **D-B4 Placement rule (docs).** In a Status column every row has a badge; inline after a name or amount, badge only states that need attention. A record page shows one `md` badge near its title. [badge §3]
- **D-B5 Content.** Sentence case, one to three words, adjectives or states ("Paid", "In review", "Overdue"); never an action or a date. Non-interactive `<span>`; removable chips are a future `Tag`. [badge §3, §5]

## Avatar and UserChip (`avatar.tsx`, `user-chip.tsx`; brief `audit/briefs/avatar.md`)

- **D-AV1 Six sizes.** `2xs` 16, `xs` 24, `sm` 32, `md` 40 (default), `lg` 48, `xl` 64. No 56. Figma Huge → `xl`; Figma Extra Large → `lg` or `xl` by layout. [avatar §4]
- **D-AV2 Kind.** `kind="person"` (default, `radius-full`) or `kind="organisation"` (rounded square: `radius-md` at ≥ 32, `radius-sm` at 16 and 24). Use `organisation` for employers, health facilities, banks. [avatar §3]
- **D-AV3 Fallback.** Image → initials → icon (`user` for a person, `building` for an organisation). Initials: none at 16; **one** initial at 24 (`caption-bold`); two at 32 (`caption-bold`), 40 and 48 (`content-bold`), 64 (`feature-bold`); first letters of the first two words as stored, `toLocaleUpperCase(lang)`. Fill `MISSING: bg-avatar`, text `text-secondary`; one neutral fill for everyone (no per-name colours). Fallback icon `icon-16` at 24/32, `icon-20` at 40, `icon-24` at 48/64. [avatar §3, §6]
- **D-AV4 No status dot, no AvatarGroup in this wave.** [avatar §5]
- **D-AV5 UserChip, one size, 48 tall.** Pill (`radius-full`), fill `bg-muted`, hover / open `bg-muted-hover`; padding `space-4` left/top/bottom, `space-12` right; Avatar `md` 40; avatar→text `space-8`; name `caption-bold` `text-primary`; role `caption-regular` `text-secondary`; text→chevron `space-8`; `chevron-down` `icon-20` `icon-default`. Name and role truncate with an ellipsis. No `size` prop (Figma Large dropped). [avatar §4]
- **D-AV6 UserChip behaviour.** WAI-ARIA menu button (`aria-haspopup="menu"`, `aria-expanded`, `aria-controls`; Enter/Space/Down Arrow open on the first item, Up Arrow on the last, Escape returns focus). The menu's first block repeats avatar, full name, role and organisation untruncated. Below `breakpoint-sm`: avatar + chevron only, name kept as the accessible name. [avatar §3]

## Card (`docs/registry/ui/card.tsx`; brief `audit/briefs/card.md`)

- **D-CA1 Name `Card`**, not "Container". [card §5]
- **D-CA2 Variants.** `outline` (default): `bg-surface` + `border-default` at `border-width`, `radius-lg`, **no shadow**. `subtle`: `bg-subtle`, no edge (a group inside a card or panel). No shadow variant. [card §4, §5]
- **D-CA3 Padding.** Default `padding="responsive"`: `space-24` at ≥ `breakpoint-sm`, `space-16` below. `padding="md"` forces `space-16`. Gap between parts `space-8` (brief). [card §3, §4]
- **D-CA4 Header.** `CardHeader` = optional eyebrow + `CardTitle` + optional `action` slot at the end (e.g. Button `tertiary` `sm` "Change", or a "View all" link with `arrow-right`). Eyebrow `caption-medium`, `text-secondary`, sentence case, **no dot**. [card §3, §4]
- **D-CA5 Footer.** Optional `CardFooter` for the forward action, Button `tertiary` `sm` (brief). At most one primary Button per view across all cards. [card §4]
- **D-CA6 Link card.** `CardTitle href` renders the title link stretched over the card (pseudo-element); trailing `chevron-right` `icon-20` `icon-default` at the end of the header; hover `border-strong`; focus ring on the card via `:focus-within`; no other interactive element inside. Remove `asChild` from Card. [card §3, §4]
- **D-CA7 Selectable card.** `CardSelectable` wraps a real Radio (single) or Checkbox (multi), shown at the start of the card **in every state**; the whole card is its `<label>`; selected = checked control + `bg-primary-subtle` + `MISSING: border-selected` (1 px). Description turns `text-primary` on the tint (brief). No corner tick icon. A group of selectable cards sits in a `<fieldset>` with a `<legend>`. Extra fields for the selected option may appear inside the selected card. Depends on Radio and Checkbox (forms wave). [card §3, §4]
- **D-CA8 When not to use (docs).** Page sections are headings + dividers, not cards; no card inside a card (use `subtle` or dividers). [card §3]

## EmptyState (`docs/registry/ui/empty-state.tsx`; brief `audit/briefs/empty-state.md`)

- **D-E1 Variants and icons.** `empty` → `folder-open`, `no-results` → `search-normal`, `error` → `status-error` (octagon) in `text-error` on `bg-error-subtle`. Others as brief §6. [empty-state §4]
- **D-E2 Actions.** At most one Button `primary` and one Button `secondary` (DOM order secondary, then primary; side by side, `space-8`; stacked full width below `breakpoint-sm` in the same order, as D-D3). A help route is a link, never a second main button. `error`: "Try again" (primary) + "Contact RSSB support" link (text per DE3). `no-results`: "Clear filters"; with two or three active filters, one "Remove <filter>" action each is allowed. [empty-state §3, §4]
- **D-E3 Layout.** `align` `center` (default; page, table) or `start` (inside cards and side panels). `md` padding `space-64`, `space-32` below `breakpoint-sm`; illustration (`media`) only on `md` page-level first use, hidden below `breakpoint-sm`. Text width `MISSING: measure-narrow` 400. [empty-state §4]
- **D-E4 Context stays.** Search field (with the query), filters, tabs and toolbar remain rendered above an empty or no-results state. Never render an EmptyState before loading has finished (Skeleton first). In a table: one full-width row, header kept (table decision). [empty-state §3, §4]

## Spinner, ProgressBar, Skeleton (`spinner.tsx`, `progress-bar.tsx`, `skeleton.tsx`; brief `audit/briefs/spinner-progress.md`)

- **D-L1 Which one (docs table).** Button pressed → Button `loading`. Region with a known layout → Skeleton. Small module or unknown layout, a few seconds → Spinner with words. Measurable work (uploads, batches) or > 10 s → ProgressBar. A process lasting days (claim review) → status Badge + a future timeline, never a spinner. [spinner-progress §3]
- **D-L2 Spinner.** Sizes 16 / 20 / 24 (brief); `showLabel` default **`true`** ("Loading contributions"); hide the label only when adjacent visible text already says what loads; `role="status"` wrapper; timing D-C3. [spinner-progress §4]
- **D-L3 ProgressBar.** Label above (`caption-medium`), value or steps at the end of the label row (`caption-bold`: "64%" or "2 of 3 files"), hint below (`caption-regular`, `text-muted`, "About 15 seconds left"); track `bg-muted`, indicator `MISSING: bg-progress`, heights `MISSING: progress-sm-height` 4 / `progress-md-height` 8, `radius-full`; nothing inside the track. Success: bar stays `bg-progress`, `status-success` + past-tense words in `text-success`. Error: bar stays, `status-error` icon + reason in `text-error`. Uploads add Button `ghost` `sm` "Cancel upload" at the end of the label row (composition, not a prop). [spinner-progress §3, §4]
- **D-L4 Skeleton.** `bg-muted`; `radius-sm` text lines, `radius-md` blocks, `radius-full` circles; shapes mirror the real layout; the page title, tabs and toolbar render for real; region `aria-busy="true"` + visually hidden status text; gentle pulse under `motion-safe`, static otherwise; never for uploads. [spinner-progress §3, §4]

## ScrollArea (`docs/registry/ui/scroll-area.tsx`; brief `audit/briefs/scroll-area.md`)

- **D-SA1 Native, unstyled scrollbars.** `overflow: auto`; no `scrollbar-color`, no `scrollbar-width` (the brief's `thin` is dropped). [scroll-area §3, §4]
- **D-SA2 Cue by sizing.** Viewport max height = whole rows + half a row, so the cut row signals more; horizontal regions let the next column or chip be visibly cut. No edge shade in v1. [scroll-area §3]
- **D-SA3 Structure.** Fixed header/footer, scrolling middle (dialog body, list under a search field, SideNav item list). Never two nested vertical scroll areas; the page never scrolls sideways; wide tables scroll inside their region (D-T2). [scroll-area §3]
- **D-SA4 Keyboard and gutter.** No focusable children → `tabIndex={0}`, `role="region"`, `aria-label={label}` (required), inset focus ring. `stableGutter` (`scrollbar-gutter: stable`) only for vertical lists that filter while open. [scroll-area §3, §6]

## Tokens (proposal list changes)

| Token | Action | Why |
|---|---|---|
| `badge-sm-height`, `badge-md-height` | **drop** | heights come from line height + `space-2` / `space-4` (D-B2) |
| `bg-accent-subtle`, `text-accent` | **drop** | no Secondary-Purple (D-B1) |
| `avatar-56` | **drop**; keep `avatar-16/24/32/40/48/64` | six sizes (D-AV1) |
| `status-dot` | **drop** | no card dot, no avatar dot (D-CA4, D-AV4) |
| `scrollbar-thumb` | **drop** | native scrollbars (D-SA1) |
| `bg-skeleton` | **drop** | neutral skeleton (D-L4) |
| `bg-avatar`, `bg-progress`, `border-selected` | keep | D-AV3, D-L3, D-CA7 |
| `progress-sm-height`, `progress-md-height` | keep | 4 / 8, same as Carbon |
| `empty-state-media`, `empty-state-media-sm`, `measure-narrow` | keep | D-E3 |
| `breakpoint-sm` 640 | keep (shared with D-X2) | Card padding, EmptyState, UserChip |

Usage-note edits (design owner): `label-xs` drop "Small badge labels"; `text-link` drop "eyebrow labels"; `shadow-subtle` and DESIGN Elevation name the `border-default` edge as the Card default; README §6.3 extensions (status text tokens as icon colours; `bg-muted-hover` for the chip) stay. `specs/icon.md` "Status beside its word" example uses `status-error` for "Overdue" (D-C1; done in T8).

## Open questions (README §7) — answers

| README §7 | Answer | Decision |
|---|---|---|
| Q1 Badge Secondary-Purple | drop | D-B1 |
| Q2 Removable `Tag` | separate component, later | D-B5 |
| Q3 Filled badges | none | D-B1 |
| Q4 Seven avatar sizes | six (drop 56) | D-AV1 |
| Q5 AvatarGroup / status dot | later / no dot | D-AV4 |
| Q6 Card or Container; edge + shadow | `Card`; edge only | D-CA1, D-CA2 |
| Q7 Illustrations | icons only in the system | D-E3, DE2 |
| Q8 Stepper; skeleton tint | later, form stepper + status timeline; neutral | D-L1, D-L4 |
| Q9 Native or custom scrollbars | native, unstyled | D-SA1 |
| Q16 Missing tokens | approve with the changes above | DE4 |

## Escalations (genuine brand or business calls)

- **DE1 Member photos.** Do RSSB products show members' photos (source, consent, privacy)? Default: no photos needed; initials → icon. [avatar §5]
- **DE2 Illustration set.** Does RSSB commission or approve an illustration style for page-level empty states (including Sandra's two)? Default: icons only. [empty-state §5]
- **DE3 Support route text.** Which channel and wording members get when something fails (phone, hours, USSD, help page), per product, in Kinyarwanda, English and French. Default: "Contact RSSB support" link to the product help page. [empty-state §5]
- **DE4 Token approval (owner of `tokens.json`).** Approve as `PROPOSALS.md` entries: `bg-avatar`, `bg-progress`, `border-selected`, `avatar-16/24/32/40/48/64`, `progress-sm-height` 4, `progress-md-height` 8, `empty-state-media` 64, `empty-state-media-sm` 48, `measure-narrow` 400 (breakpoints with E2 of `DECISIONS-overlay-nav.md`); drop the tokens listed above; apply the usage-note edits.
