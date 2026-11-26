# Pagination: UX benchmark

Wave C3. Brief: `audit/briefs/pagination.md` (Sandra `421:27238`, `421:31120`; Eric `1366:15964`); shared rules: `audit/briefs/README-display-overlay.md` (§5.3, §5.5, §7 Q12).

Method: Mobbin standard search only, every screen opened with `mobbin_get_screen_detail` before being described; nothing saved to the account. Pixel sizes read off Mobbin web screenshots are estimates: the 1920-wide captures appear to be a ~1440 px viewport scaled ×1.33 (Stripe's 28 px buttons measure ~38 px), so measured px ÷ 1.33 ≈ CSS px. The scale is not confirmed by Mobbin.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Airwallex, web (expenses table) | [screen](https://mobbin.com/screens/2022cc2c-c844-4524-8989-6f906a9b8810) | Below the table: square grey buttons First, Previous, current "1", Next, Last on the left; "Rows per page: 20" select and "1 - 4 of 4" on the right. |
| 2 | QuickBooks, web (bank transactions) | [screen](https://mobbin.com/screens/493f00d3-7e49-4996-882f-40e02f8a1d1e) | In the table toolbar, top right: "1-50 of 401", Previous arrow, "Page [1] of 9" with a typed page field, Next arrow. |
| 3 | Mercury, web (transactions) | [screen](https://mobbin.com/screens/ee50b360-f122-40cf-8e96-61567d032bc0) | Bottom left: "1-8 of 8 Groups · 4 Transactions" with Previous / Next chevrons only. |
| 4 | Uniswap, web (token table) | [screen](https://mobbin.com/screens/364e68e7-b4c4-46a4-826c-1ae343e637bb) | Centred under the table: "← Page 1 of 5 →"; the disabled Previous arrow is dimmed. |
| 5 | AWS Health Dashboard, web (admin) | [screen](https://mobbin.com/screens/2e83f4b0-7503-4d6e-b103-d61712d69cde) | Numbered pagination top right of the table: "‹ 1 2 3 4 5 6 7 … 26 ›", current page bold, first-page Previous dimmed. |
| 6 | Clerk, web (admin table) | [screen](https://mobbin.com/screens/3d5572e8-0f48-4e62-9abf-ed8f2e6dab6c) | Under the table: "Showing 3 items" left, Previous / Next icon buttons right, both disabled-looking with one page. |
| 7 | Lloyds Mobile Banking, iOS | [screen](https://mobbin.com/screens/00c91d4e-b681-4e5f-8a2f-a652026da1ca) | No page numbers on mobile: the statement is split by **month tabs** (May / June / July), filtered In / Out, grouped by day; download and search icons. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Pagination | https://design-system.service.gov.uk/components/pagination/ | Numbered list for pages of similar items; "block" Previous / Next for related content; on small screens show the current page, its neighbours, first and last; "Use ellipses (…) to replace any skipped pages" ("1 … 97 [98] 99 100"); current page `aria-current="page"`; links labelled "Page 1". Pages are links. |
| USWDS Pagination | https://designsystem.digital.gov/components/pagination/ | Seven equal slots; bounded sets show overflow only in slots 2 and 6; "Always highlight the current page"; overflow is "a non-selectable ellipsis"; a breakpoint at which full pagination displays. |
| IBM Carbon Pagination | https://carbondesignsystem.com/components/pagination/usage/ | Items-per-page selector, range and total, current page and total pages; sizes 24 / 32 / 40 (default) / 48; sits directly below the data table; at the small breakpoint the selectors go, the total, range and Previous / Next stay. |
| NN/g, Infinite scrolling | https://www.nngroup.com/articles/infinite-scrolling-tips/ | No option is "overall superior"; avoid infinite scroll for finding something specific, comparing items, or large low-bandwidth audiences; with pagination users can return to a page. |

## 2. Pattern comparison

| Choice | Airwallex | QuickBooks | Mercury | Uniswap | AWS | Clerk | Lloyds (mobile) | GOV.UK | USWDS | Carbon | Figma (Sandra) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Page numbers | current only | typed field | no | no | yes, with ellipsis | no | no (months) | yes, with ellipsis | yes, 7 slots | page select | yes, with ellipsis |
| Range "x–y of n" | yes | yes | yes | no | no | "Showing n items" | n/a | no | no | yes | no |
| Rows per page | yes | no | no | no | no | no | n/a | no | no | yes | no |
| First / Last buttons | yes | no | no | no | no (first and last numbers) | no | n/a | no (first and last numbers) | no (first and last numbers) | no | no |
| Prev / Next text | icons | icons | icons | arrows | icons | icons | n/a | words | words | icons | words + arrows |
| Boundary | disabled | disabled | disabled | dimmed | dimmed | disabled | n/a | omitted | omitted | disabled | not drawn |
| Position | under table | toolbar above | under table | under table, centred | toolbar above | under table | n/a | under list | under list | under table | under table |

Takeaways:
- Member-facing and government patterns use **numbered links with first, last and an ellipsis** plus worded Previous / Next (GOV.UK, USWDS, AWS, Sandra's draft). Back-office tables add a **range and total** (Airwallex, QuickBooks, Mercury, Carbon) and sometimes **rows per page** (Airwallex, Carbon).
- First / Last buttons (Airwallex) are redundant when the first and last page numbers are always shown.
- Mobile banking does not page through numbers: Lloyds chunks the statement by **period**, which is how members think about contributions and statements.

## 3. Recommendation

- **Links, numbered, with ellipsis** (GOV.UK, USWDS): Previous · 1 … 4 [5] 6 … 24 · Next. First and last always shown, one sibling each side (`siblingCount` 1), never more than 7 numbered slots (USWDS). Every page is a real `<a href>` so Back, refresh and sharing work (GOV.UK); `onPageChange` buttons only for client-side lists.
- **Previous / Next keep their words on every screen size.** Icon-only arrows (most fintech admin tools) save width but rely on the person reading an arrow; RSSB members have varied digital literacy. Labels: "Previous" / "Next" with `arrow-left` / `arrow-right`.
- **Compact layout below `breakpoint-sm`**: "Previous" · "Page 3 of 10" · "Next"; when the words do not fit on one line (long Kinyarwanda or French labels), the "Page 3 of 10" text moves to its own line above the two buttons (flex wrap), never truncated. GOV.UK keeps numbers on small screens; RSSB uses the text summary because a 343 px row of five number targets plus two worded buttons does not fit at 36 px targets.
- **Boundaries**: on page 1, Previous is shown disabled (`aria-disabled`, not a link), on the last page Next likewise. Sources split (GOV.UK and USWDS omit, Carbon and five of six products disable); RSSB keeps them because a stable layout and a visible "you are at the start" help people who are unsure where they are, and `justify-between` would otherwise jump.
- **Range and rows per page are the Table footer's job, not Pagination's**: "Showing 21–30 of 238 claims" (left) and, for officer tables only, a "Rows per page" Select (10 / 25 / 50) next to it (Airwallex, Carbon). Pagination stays one job: moving between pages.
- **After a page change**, focus moves to the list heading or table caption and "Page 3 of 10" is announced in a `role="status"` region (brief); the scroll position returns to the top of the list.
- **Member statements and contribution history**: prefer period navigation (year, then month) over numbered pages (Lloyds). Pagination is for unbounded lists (claims, members, facilities).
- **Not now**: typed page field (QuickBooks), First / Last buttons, infinite scroll, "Load more". A typed field may come later for officer tables with hundreds of pages.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Previous, numbers with ellipsis, Next (desktop) | Sandra `421:27238` | GOV.UK, USWDS, AWS | **Keep** |
| Mobile: "Page 1 of 10" with two **icon-only** arrows | Sandra Mobile `421:27272` | GOV.UK keeps words; Carbon keeps range + Prev/Next | **Change**: worded Previous / Next, summary text wraps above when needed |
| Previous drawn with `arrow-right` | Sandra `421:31006` | Left arrow (Eric's doc) | **Change** (brief already) |
| Current page = Hover variant (Primary50 fill) | Sandra | Current page highlighted (USWDS), own state, `aria-current` | **Keep the fill** (`bg-primary-subtle`, `text-link`, `caption-bold`) as its own state |
| Item 40 × 36, padding 12, gap 2 | Sandra `421:31120` | Square targets at control height | **Change** (brief already): square 36 / 40, gap `space-4` |
| Focus: 3 px `#D7D3F4` ring (1.45:1) | Sandra | Visible focus | **Change** (brief already): standard focus ring |
| No disabled Previous / Next | Sandra | Disable (Carbon, 5/6 products) or omit (GOV.UK) | **Add** disabled at the bounds |
| Bordered container, radius 10 | Sandra | Pagination sits on the table footer | **Change** (brief already): no container |
| No range / total | Sandra | Range + total under admin tables | **Add** to the Table footer pattern (not Pagination) |
| No rows-per-page | Sandra | Officer tables (Airwallex, Carbon) | **Add** to the Table footer for `compact` tables only |

## 5. Open questions answered

- **README §7 Q12 / brief Q1: pagination as links in the URL?** **Yes, links by default** (`getHref`), evidence GOV.UK (pages are links), NN/g (people return to a page; pagination supports finding and comparing). Not a brand call. The product teams still need to make lists addressable by `?page=`; that is an engineering confirmation, listed in DECISIONS as a dependency, not as a design escalation.
- **Pagination or infinite scroll on mobile?** Pagination (or period chunks) for RSSB lists: members look for a specific claim or month and many use low-bandwidth connections (NN/g).

## 6. Token and spec implications

- No new tokens. Item size reuses `button-sm-height` / `button-md-height`; `breakpoint-sm` (MISSING, 640) switches to compact.
- Spec: keep `page`, `pageCount`, `getHref`, `onPageChange`, `siblingCount` (default 1, max slots 7), `size` `sm | md`, `layout` `auto | full | compact`, `label`. Labels "Previous" / "Next" visible in every layout (remove icon-only compact).
- Table footer pattern (in `table.md` spec, not a Pagination prop): summary text + optional rows-per-page Select + Pagination.
