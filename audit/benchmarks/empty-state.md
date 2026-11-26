# Empty state: UX benchmark

Wave C2. Brief: `audit/briefs/empty-state.md` (canonical `2148:31`, Sandra `436:14957`, `436:14868`); shared rules: `audit/briefs/README-display-overlay.md` (§5.5, §6, §7 Q7).

Method: Mobbin standard search only; every screen below was opened with `mobbin_get_screen_detail`; nothing was saved to the Mobbin account.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Expensify, web (expenses, first use) | [screen](https://mobbin.com/screens/d43d78b1-61b6-4a9a-a953-ce45235a8acb) | Centred illustration, title "No expenses yet", one sentence, two buttons side by side (secondary "Take a test drive", primary "Create expense"). The toolbar (search, Filters, Create) stays on screen. |
| 2 | Contra, web (invoices, empty) | [screen](https://mobbin.com/screens/5aa3d019-3e42-485b-938d-d5ccc4afebba) | Empty state **inside the list container**, which keeps its header ("0 invoices"), tabs and search; a 24-px icon in a 64-px raised tile, title "Invoice your clients", two-line description, one primary "Create invoice". |
| 3 | AllTrails, iOS (search, no results) | [screen](https://mobbin.com/screens/74be79ee-548e-4c85-81c0-7c9794ca8a22) | The query stays in the search field; icon illustration, "No results found", "Try a new search or adjust your filters", one primary "Clear search". |
| 4 | Airbnb, iOS (search, no results) | [screen](https://mobbin.com/screens/6ce3bee2-db16-4065-8e66-ac1c8c331136) | One sentence ("Try changing or removing some of your filters…") then **one button per active filter** ("Remove price filter", "Remove “Wifi”"); the filter button shows the count "9". |
| 5 | Lloyds Mobile Banking, iOS (error) | [screen](https://mobbin.com/screens/7e8fb1e1-46f0-40dc-a9c9-7b6ef697d269) | Full-page error: illustration, "Something went wrong", a card with the plain reason ("We can't display this web page right now"), what to do, **a phone number link with opening hours**, full-width "Close". |
| 6 | Perplexity, iOS (search error) | [screen](https://mobbin.com/screens/53c1cd17-3832-45bf-adcc-d86bd15c7a15) | Compact inline error in a tinted box at the top of results: "Something went wrong. Please try again later." + "Try again" link; no icon. |
| 7 | Stripe, web (balances) | [screen](https://mobbin.com/screens/ec4bf8ef-b6b8-4fb7-b866-293ac767904e) | A dashed-edge slot "+ Set up automatic payouts" where a feature is not set up: an *add slot*, not an empty state. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| IBM Carbon Empty states | https://carbondesignsystem.com/patterns/empty-states-pattern/ | Types: no data (first use), user action (no results), error management; anatomy image (optional) / title / body / primary action / optional secondary link; small tiles and side panels **left-aligned**, large spaces centred; "Avoid dead ends"; offer one main action; with several empty states on a screen use tertiary buttons; illustrations decorative (`alt=""`), don't repeat them across widgets; "Don't joke" in errors; an empty state should replace the element it stands in for. |
| NN/g, Designing empty states in complex applications | https://www.nngroup.com/articles/empty-state-interface-design/ | Three jobs: communicate system status, give learning cues, give direct pathways; never show "No records" while still loading. |
| Atlassian Empty state | https://atlassian.design/components/empty-state/usage | Centred stack; header is the only required part; widths 464 (wide) / 304 (narrow); spot illustration optional, skip it when space is small or visuals compete; "Avoid placing too many CTA buttons" (no two primaries); reading elsewhere → link, not a main button; tone: first use motivating, no results neutral. |

## 2. Pattern comparison

| Choice | Expensify | Contra | AllTrails | Airbnb | Lloyds | Perplexity | Carbon | Atlassian | Figma canonical / Sandra |
|---|---|---|---|---|---|---|---|---|---|
| Media | illustration | icon in 64 tile | icon illustration | small promo icon | illustration | none | optional image | optional spot illustration | icon in 64 circle / illustration |
| Title | status ("No expenses yet") | action ("Invoice your clients") | status | — (sentence only) | status | status sentence | short, positive | required | "No results" style |
| Actions | 2 (secondary + primary) | 1 primary | 1 primary | 1 per filter | 1 + phone link | 1 link | 1 main + link | ≤ 1 primary | 1 primary / 2 |
| Surroundings kept | toolbar | container header, tabs, search | query | filters | nav | search | replaces element | — | — |
| Alignment | centred | centred | centred | left | centred | centred | left in small, centred in large | centred | centred |
| Human help route | — | — | — | — | **phone + hours** | — | docs link | link | "Contact support" button |

## 3. Recommendation

1. **Three variants, three jobs** (Carbon, NN/g): `empty` (nothing yet: say what will appear and how to start), `no-results` (say which search/filters and how to widen them), `error` (say what failed, what to do, and where to get human help). Keep the brief's variants.
2. **Keep the surroundings.** The search field with the query, the filters and the toolbar stay visible (Expensify, Contra, AllTrails, Airbnb): the member needs them to recover. Never show the empty state while data is still loading (NN/g); loading is a Skeleton.
3. **Icon by default, illustration optional and only for a page-level first use** (Carbon, Atlassian). Keep RSSB's 64-px round tinted holder with a 24 icon; it is the Contra pattern in RSSB's shape.
4. **One primary action at most; a second action is quieter; a help route is a link** (Atlassian, Carbon). For errors: "Try again" (primary), then "Contact RSSB support" as a link (Lloyds shows the phone number and hours, the most useful form for members who cannot fix a system failure).
5. **No-results recovery is specific.** Name the query or filters in the description and offer "Clear filters"; when two or three filters are active, offer to remove each one (Airbnb).
6. **Small empty states align to the start** inside cards and side panels (Carbon); page and table empty states are centred.
7. **Phones**: padding drops from `space-64` to `space-32` below `breakpoint-sm`, illustration hidden, actions stacked full width.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Structure icon + title + description + CTA, padding 64, gap 16 | `2148:31` | same anatomy (Carbon, Atlassian) | **Keep** |
| 64 round Primary50 icon holder | `2148:31` | icon tile (Contra); optional media | **Keep** (RSSB look) |
| `⌕` glyph | `2148:33` | real icon | **Keep brief** (`folder-open` / `search-normal`) |
| Error icon `Danger` triangle in warning colours | Sandra `436:14896` | error mark in error colour (Carbon) | **Change**: `status-error` (octagon; Iconsax `warning`) in `text-error` colour on `bg-error-subtle`, the same icon Badge `error` uses (`badge.md` §4). The brief's `danger` triangle is the warning mark |
| Error actions "Contact support" + "Refresh page" (two buttons) | Sandra `436:14957` | primary retry + help as a link (Atlassian; Lloyds phone) | **Change**: "Try again" Button `primary`; "Contact RSSB support" as a link (Button `tertiary` `asChild` with `<a>`, or a text link with the phone number and hours when the product has one) |
| Second action `outline` | brief §3 | secondary/tertiary, never two primaries | **Change**: second action `secondary` (Expensify) for a real alternative, link for help |
| Illustration focus (Eric `1366:17831`) | Sandra `436:14868` | optional; skip in small spaces or when repeated (Carbon, Atlassian) | **Keep brief**: icon default; `media` only on `md` page-level first use; hidden below `breakpoint-sm` |
| Centred everywhere | canonical | start-aligned in small tiles/panels (Carbon) | **Change**: `align` `center` (default) / `start` (use in cards and side panels) |
| Padding 64 at every width | canonical | — | **Change**: `md` `space-64` ≥ `breakpoint-sm`, `space-32` below |
| Title 18/26 700 | canonical | concise sentence-case header | **Keep brief** (`feature-bold` md, `content-bold` sm) |
| Max text width 272 | canonical | 304–464 (Atlassian) | **Keep brief** `MISSING: measure-narrow` 400 |
| Empty copy reused error copy | Sandra | per-variant copy | **Keep brief** |
| In-table use | Sandra `422:13690` | Carbon: replace the element; table benchmark: keep header, full-width row | **Follow the table decision** (`DECISIONS-overlay-nav.md`, table benchmark §4): `EmptyState size="sm"` in one full-width row, header kept |
| Dashed "add" slot | — (Stripe) | different pattern | **Out of scope** (not an EmptyState) |

## 5. Open questions answered

- **README §7 Q7 / brief Q1: ship Sandra's illustrations, or icons only?** **Icons only in the design system.** Carbon and Atlassian treat illustrations as optional, decorative, and to be skipped in small or repeated places; the icon holder already carries the message. The `media` slot lets a product place an approved illustration on a page-level first-use state.

### Escalations

- **DE2. Illustration set.** Whether RSSB commissions or approves an illustration style (and whether Sandra's two document illustrations become product assets) is a brand decision. The system works without it.
- **DE3. Support route in error states.** The wording and channel members are sent to when something fails (phone number, opening hours, USSD, branch, web form, per product) is an RSSB service decision; the component needs the approved text in three languages. Default meanwhile: "Contact RSSB support" link to the product's help page.

## 6. Token and spec implications

- `MISSING: empty-state-media` 64 and `empty-state-media-sm` 48 stay; `MISSING: measure-narrow` 400 stays.
- README §6.3 usage-note extension (`text-link`, `text-error` as icon colours) stays.
- Spec: `variant` `empty | no-results | error`; default icons `folder-open` / `search-normal` / `warning`; `size` `sm | md`; `align` `center | start` (default `center`); `media` (md only, hidden below `breakpoint-sm`); `actions` limited by docs to one `primary` + one `secondary`, help as a link; padding `md` 64 → 32 below `breakpoint-sm`.
- Announcement rule (brief §7) unchanged: the parent's `role="status"` region reads the title after a search or filter change.
