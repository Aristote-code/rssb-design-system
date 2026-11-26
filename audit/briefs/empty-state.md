# Empty state: component brief

Wave C2 (display). Fills a region that has no content yet, no results, or could not load, and says what to do next. Code name `EmptyState`; file `docs/registry/ui/empty-state.tsx`.

`MISSING: name` marks a value no token covers (README §6).

## 1. Sources

| Node | Where | Role |
|---|---|---|
| `2148:31` Empty State | EMPTY STATE `20:49`, canonical, published | **Wins** for structure and spacing: padding 64, gap 16, 64px round icon holder in Primary50, title, description, one primary CTA. Bound to variables. |
| `436:14957` States (Error state `436:14896`, Empty state `436:14895`) | DRAFT - SANDRA `19:16` | **Adds** the error variant (warning icon, "Something went wrong…", Contact support + Refresh page) and the two-action footer. Values lose to canonical (gap 24/16/4, `#141C24` title). |
| `436:14868` Illustration (Document - Upload, Document - Search) | DRAFT - SANDRA | Optional illustration (paper stack + 56px icon disc). Allowed in the `media` slot; not built into the component. |
| `1366:17831` Design/System/Empty states | DRAFT - ERIC `1343:16048` | Documentation of Sandra's States with annotations ("Main focus: Illustration", "Icon"). Confirms illustration is the focus for page-level empty states; no new values. Its header text is copied from Pagination (a documentation slip, not a design value). |
| `422:13690` Breakpoint3 in Component 5 | DRAFT - SANDRA (Tables `411:8113`) | Empty table screen using States: evidence for the in-table use. |

## 2. Anatomy

```
<EmptyState>          div, centred column
  ├─ media            icon in a round holder (default) | illustration (media slot)
  ├─ title            heading element (h2–h4)
  ├─ description?     one or two sentences
  └─ actions?         0–2 Buttons (or links)
```

## 3. Props / variants

| Prop | Type | Default | Notes |
|---|---|---|---|
| `variant` | `"empty" \| "no-results" \| "error"` | `"empty"` | Sets the default icon and colour. `empty`: nothing created yet (canonical). `no-results`: a search or filter matched nothing (Sandra's Document - Search). `error`: content could not load (Sandra's Error state). |
| `size` | `"sm" \| "md"` | `"md"` | `md` page or panel (canonical); `sm` inside a table body, a card or a dropdown. |
| `icon` | `IconName` | `folder-open` / `search-normal` / `status-error` by variant | Overrides the default icon. |
| `media` | `ReactNode` | none | Replaces the icon holder with an illustration (`md` only). Illustrations are product assets, decorative (`alt=""`). |
| `title` | `string` | required | |
| `titleAs` | `"h2" \| "h3" \| "h4"` | `"h2"` | By document outline. |
| `description` | `ReactNode` | none | |
| `actions` | `ReactNode` | none | Buttons. At most one `primary`; a second action is `secondary` or `outline`. |

## 4. Sizes and spacing

| Part | `md` | `sm` | Figma canonical |
|---|---|---|---|
| Padding | `space-64` | `space-32` | 64 (`Spacing/xxl`) |
| Gap (media → title → description → actions) | `space-16` | `space-12` | 16 (`Spacing/sm`); Sandra 24 / 16 / 4 |
| Title to description | `space-8` | `space-4` | 16; Sandra 4 |
| Icon holder | `MISSING: empty-state-media` = 64, `radius-full` | 48 (`MISSING`, same token family) | 64, `Radius/Round` 999 |
| Icon | `icon-24` | `icon-24` | `⌕` text glyph 24/31 |
| Title style | `feature-bold` | `content-bold` | 18/26 700 (no style) |
| Description style | `content-regular` | `caption-regular` | 14/20 400 |
| Max text width | `MISSING: measure-narrow` (about 400; Figma content 272–352) | parent | 272 |
| Actions gap | `space-8` | `space-8` | Sandra 16 |
| Actions size | Button `md` | Button `sm` | 34 hand-built frame; Sandra Button Small |
| Container radius | `radius-lg` when it has its own fill | none | none (canonical); Eric's preview 10 |

The empty state has no edge or shadow of its own: it fills the card, panel or table body it sits in. When it stands alone on a page it takes `bg-subtle` + `radius-lg` (as Button's "Empty state call to action" example does).

## 5. States

Static. Its variants are the states of the region it replaces: `empty`, `no-results`, `error`. Loading is not an empty state: show `Skeleton` while loading and only then the empty state (`spinner-progress.md`). Buttons inside carry their own states (including `loading` on "Try again").

## 6. Colour

| Part | `empty` / `no-results` | `error` | Dark |
|---|---|---|---|
| Container fill (stand-alone) | `bg-subtle` | `bg-subtle` | neutral-800 |
| Icon holder | `bg-primary-subtle` | `bg-error-subtle` | primary-900 / error-900 |
| Icon | `text-link` colour (usage-note change, README §6.3) | `text-error` colour (same) | primary-300 / error-300 |
| Title | `text-primary` | `text-primary` | |
| Description | `text-secondary` | `text-secondary` | |

Contrast: `text-link` icon on `bg-primary-subtle` 7.80:1 light, 8.44:1 dark; `text-error` on `bg-error-subtle` 5.68:1 / 6.74:1; `text-secondary` on `bg-subtle` 8.02:1 light, 10.58:1 dark. Sandra's error uses a warning-coloured triangle (`Danger` bulk, `#FFA204`, 2.01:1 as a mark): the brief uses `status-error` (the octagon) in the error colours, because the region failed.

Status is not colour alone: the title says what happened.

## 7. Behaviour and accessibility

- Not a landmark. The title is a real heading in the outline of the page or panel.
- When it replaces results after a search or filter, announce it: the parent's `role="status"` region reads the title ("No claims match these filters"). Do not move focus to it.
- `error` after a failed load: same announcement; the "Try again" Button keeps focus while loading.
- In a table: render one row, one cell with `colSpan` = all columns, `EmptyState size="sm"` inside (table brief).
- Media is decorative (`aria-hidden`, `alt=""`).
- Responsive: centred column at every width; actions stack full-width below `MISSING: breakpoint-sm`; illustration hidden below it to keep the message above the fold.

## 8. Content

- Title: what is (not) here, in the member's words. Not "No data", not "Oops".
- Description: why, and what happens next. One or two sentences.
- Action: the one thing that fixes it, with the page's verb. An error offers "Try again" before "Contact support".
- `no-results` says which search or filters, and offers "Clear filters".

Examples:
- Claims list, nothing yet: title "No claims yet", description "When you claim a medical or pension benefit, it appears here.", action "Start a claim".
- Contributions search: title "No payments for March 2025", description "Check the month or the employer TIN.", action `outline` "Clear filters".
- Members table failed: title "Members could not load", description "Check your connection and try again. If it keeps happening, contact RSSB support.", actions "Try again" (primary) and "Contact support" (outline).

## 9. Figma differences

| What | Figma | Brief | Why |
|---|---|---|---|
| CTA hand-built 127x34, radius 10, half-pixel x 136.5 | | Button `md` | E1, M1, recheck Part 3 #7 |
| Icon `⌕` glyph in a 64 circle (21% of the circle) | | `search-normal` / `folder-open` / `status-error` at `icon-24` | E2, §8 #39 |
| Title 18/26 700 (no style) | | `feature-bold` (`md`), `content-bold` (`sm`) | §8 #23; DESIGN type roles; the Button `.md` empty-state example |
| Description 14/20 `Neutrals500` | | `content-regular` / `caption-regular`, `text-secondary` | DESIGN role: supporting copy |
| Circle radius `Radius/Round` 999 | | `radius-full` | §8 #14 |
| Sandra: title `#141C24` (unchecked draft variable) | | `text-primary` | §8 #1 |
| Sandra: gaps 24/16/4, buttons gap 16 | | `space-16`/`space-8` | §8 #11; DESIGN: `space-8` between buttons |
| Sandra: error icon `Danger` bulk in warning colours | | `status-error` linear in error colours | icon style rule (linear), status meaning |
| Sandra: copy "We had some trouble loading this page" on the **empty** variant | | per-variant copy | the empty state reused error copy |
| Eric: "Pagination UI elements…" header on the Empty states page | | n/a | documentation slip |
| Sandra illustration: gradient, background blur, `#D7D3F4` hard-coded | | optional `media`, product asset | §8 #22; no gradient or blur tokens |
| No `sm` size | | added for tables and cards | in-table use in `422:13690` |

## 10. Open questions

1. **Illustrations.** Ship Sandra's two document illustrations as product assets (SVG in the product, not the design system), or icon only everywhere (default)? If shipped, they need tokenised colours (`#D7D3F4` → primary-100) and no blur.

## 11. Renders

- `../shots-2/2148-31@2x.png` canonical.
- `shots/436-14957@2x.png` Sandra's States, `shots/436-14868@2x.png` Illustration.
- `shots/1366-17831@2x.png` Eric's documentation.
