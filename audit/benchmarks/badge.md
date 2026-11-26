# Badge: UX benchmark

Wave C2. Brief: `audit/briefs/badge.md` (canonical `354:1850`); shared rules: `audit/briefs/README-display-overlay.md` (§5.2 status, §6, §7 Q1–Q3).

Method: Mobbin standard search only; every screen below was opened with `mobbin_get_screen_detail` before being described; nothing was saved, collected or commented on the Mobbin account. Sizes on web captures are estimates (1920-wide captures of a ~1440 viewport). Material 3 and Apple HIG pages did not render and are not used as evidence.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Mercury, web (transactions) | [screen](https://mobbin.com/screens/092df116-f17c-4ffe-89b6-4e2026e58168) | Only the exception is badged: "Failed" (red text, thin red edge, small radius, sentence case) right after the payee name; normal rows have no badge; the amount is also struck through. |
| 2 | Stripe, web (invoices) | [screen](https://mobbin.com/screens/0d5a5270-71cb-4ca7-96dc-179160ae1758) | "Overdue" badge right after the amount: dark red text on a light red fill, radius ~4, same text size as the cells, sentence case. Statuses are also the filter tabs (Draft, Open, Overdue, Paid). |
| 3 | Shopify, web (Bill Pay) | [screen](https://mobbin.com/screens/66edc694-d169-4c8d-9c07-dd660afc708d) | A Status column with one pill per row and a leading progress icon: "Overdue" orange fill, "Unpaid" grey fill; a warning icon + "Enter missing details" under the vendor; the nav count "4" is a **neutral** grey pill. |
| 4 | Expensify, web (expenses) | [screen](https://mobbin.com/screens/12345ff2-c224-44e5-991a-40687977ea94) | Status column of tiny pills (~10–11 px text): "Paid", "Outstanding", "Approved". Hard to read at a glance; the row-level hold message is a red dot + a full sentence. Nav counts are green pills. Counter-example for text size. |
| 5 | Lightyear, iOS (transaction detail) | [screen](https://mobbin.com/screens/bc40b4de-9e9e-41a4-a388-b2d5b7e22ddd) | One larger "Pending" pill (with a spinner glyph) at the top of the detail screen, above the amount; the detail below is a status timeline ("Withdrawal requested", date; "Withdrawal complete", expected date). Badge = summary, timeline = detail. |
| 6 | On, iOS (orders) | [screen](https://mobbin.com/screens/65105383-8a28-47d9-ad7c-35d4514b6776) | "CANCELLED" badge: uppercase, letter-spaced, neutral fill with a red dot carrying the colour. Counter-example: caps and colour-only-in-a-dot. |
| 7 | Neo Financial, iOS (pending payments) | [screen](https://mobbin.com/screens/376e0315-cc5e-466e-b7e0-0b4083da6f80) | No badge: the status is plain meta text in the second line ("You sent • In progress"). Shows the quiet alternative when the screen itself is already filtered to one status. |
| 8 | WeTransfer, web (documents) | [screen](https://mobbin.com/screens/ca81503e-bccd-4e5e-abf4-b74d5a9b8937) | Status as a coloured dot + word without a fill ("A la espera de otros"); the "Nuevo" (new) label on a nav icon is a filled blue pill. |
| 9 | Dropbox, web (account menu) | [screen](https://mobbin.com/screens/040ccd21-a6cb-4f5f-a6dd-9bc7eb26a077) | "New" beside a menu item is a **neutral** grey badge, not a colour. |
| 10 | Contra, web (sidebar) | [screen](https://mobbin.com/screens/2925f100-f4f1-4db5-b951-928ac1816a3c) | Red count "2" on Notifications (count shown as an alarm), "COMING SOON" uppercase label. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Tag | https://design-system.service.gov.uk/components/tag/ | Tags show status only; they "shouldn't be links, buttons, or other interactive elements"; use adjectives, not verbs; keep the set of statuses small ("The more you add, the harder it is for users to remember them"); tags moved from uppercase bold to **regular-weight sentence case in a larger size** because "uppercase text can be harder to read"; earlier white-on-dark tags were mistaken for buttons, so tags use light fills with dark text; keep a tag's colour consistent everywhere; never colour alone (WCAG 1.4.1). |
| IBM Carbon Status indicators | https://carbondesignsystem.com/patterns/status-indicator-pattern/ | "Relying solely on color to convey status is insufficient"; use at least two of colour, shape, symbol (the label counts); colour meanings red error, orange/yellow warning, green success, blue passive/progress, grey draft or not started, purple outliers; numbered count badges sit on header icons, at most three digits + "+"; more than five or six indicator kinds overwhelm. |
| IBM Carbon Tag | https://carbondesignsystem.com/components/tag/usage/ | Read-only, dismissible, selectable and operational tags are separate types; read-only tags are not keyboard operable. |
| Atlassian Lozenge | https://atlassian.design/components/lozenge/usage | Lozenge = "prominent, compact label" for status that affects action; **sentence case**; avoid long labels (max width 200, truncated text cannot be reached because lozenges are not focusable); non-interactive; "For tallies or scores, use a badge"; tags are for classifying metadata. |
| Shopify Polaris Badge (migration guide) | https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/badge | "Choose the new tone from the status meaning; don't use a value only to reproduce the previous color"; "Verify long and translated labels don't hide essential status information"; the newer badge has no `progress` property. |

## 2. Pattern comparison

| Choice | Mercury | Stripe | Shopify | Expensify | Lightyear | On | GOV.UK | Carbon | Atlassian | Figma `354:1850` |
|---|---|---|---|---|---|---|---|---|---|---|
| Fill | light tint + edge | light tint + edge | tint | tint | dark fill | neutral + dot | light tint, dark text | colour + shape + symbol | semantic colours | tint; Filled variant |
| Text vs cells | same size | same size | same size | **smaller (~10)** | larger | same | larger | 14–16 (icon indicator) | — | 10 / 14 |
| Case | sentence | sentence | sentence | sentence | sentence | **UPPER** | sentence | — | sentence | sentence |
| Weight | regular/medium | regular | medium | bold | medium | regular | **regular** | — | — | 600 |
| Icon | no | no | progress icon | no | spinner | dot | no | symbol recommended | optional, established meaning only | hidden close |
| Shape | ~4 radius | ~4 radius | pill | pill | pill | ~8 | — | — | — | 4 |
| Where | inline, exceptions only | inline after amount | Status column, every row | Status column | detail header | card | task list | lists, dashboards | inline | — |
| Counts | — | — | **neutral** | brand | — | — | — | separate badge | separate badge | — |
| Interactive | no | no (tabs filter) | no | no | no | no | **never** | read-only type | never | close chip |

## 3. Recommendation

1. **Light tint + dark text of the same hue, never a filled badge.** Every surveyed product and all four systems use a tinted fill for status; GOV.UK abandoned dark fills because users mistook them for buttons. RSSB's Primary button is an indigo fill with white text and radius 8: a filled indigo badge would look like a button to members with varied digital literacy. Keep the brief's five tinted variants.
2. **The word is the status; text the same size as the content around it.** Stripe, Mercury and Shopify set badge text at cell size; Expensify's ~10 px badges are the hardest to read in the sample; GOV.UK made tags larger. RSSB's `label-xs` (10 px) is too small for a phone-first audience. Use `caption-medium` (14/20, 500) in `sm` and `content-accent` (16/24, 500) in `md`. Weight 500: GOV.UK went to regular, Figma used 600; 500 is the nearest existing style and keeps RSSB's slightly firm label.
3. **Sentence case, one to three words, adjectives** (GOV.UK, Atlassian; Polaris: long and translated labels must not hide the status, which matters for French and Kinyarwanda). No uppercase (On's "CANCELLED" is the counter-example).
4. **Where to show it.** In a Status column, every row gets a badge (Shopify, Expensify: consistent scanning). Outside a Status column (inline after a name or amount), badge only the states that need attention (Mercury, Stripe): a list where every row says "Paid" hides the one "Overdue".
5. **Counts are not errors.** Shopify and Dropbox use neutral for counts and "New"; Carbon uses blue for passive notifications. Use `primary` `sm` for counts of new or pending items, `error` only when the count is of failed or overdue items ("3 overdue"). This matches the SideNav decision D-S6 (`DECISIONS-overlay-nav.md`).
6. **Optional icon with a fixed meaning per variant** (Carbon: colour + symbol + label). Icon names are fixed so the same status never gets two different icons (§4).
7. **Non-interactive, always.** A removable or selectable chip is a different component (Carbon Tag types, Atlassian tag vs lozenge, GOV.UK).
8. **Summary vs detail.** A record's page shows one `md` badge near its title (Lightyear); the history of the status is a timeline (future Stepper/Timeline), not more badges.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Subtle tint + coloured label | `354:1850` Filled=False | Tint + dark same-hue text (all) | **Keep** (brief §6 token pairs; contrast 5.68–16.51:1) |
| Filled (white on colour) variant | `354:1850` Filled=True | Dark fills mistaken for buttons (GOV.UK); no filled status badge in the finance sample except Lightyear's single detail-page pill | **Drop** for every variant, including `primary` |
| Label 10/20 (sm) and 14/24 (md), weight 600 | canonical | Same size as surrounding text; regular/medium weight (GOV.UK, Stripe, Shopify) | **Change**: `sm` `caption-medium` 14/20/500, `md` `content-accent` 16/24/500. Brief's `label-xs` / `caption-bold` are replaced |
| Heights 28 / 32 | canonical; Sandra 24 | — | **Change** to padding, not height tokens: `sm` = 20 line + `space-2` × 2 = 24; `md` = 24 line + `space-4` × 2 = 32. No `badge-*-height` tokens needed |
| Padding 16/8 asymmetric | canonical (G1) | symmetric | **Change**: `sm` x `space-8`, `md` x `space-12` (brief) |
| Fixed widths 89 / 120 | canonical (G2) | hug (all) | **Change**: hug, never truncate (brief) |
| Radius 4 | canonical | 3–4 (Stripe, Mercury, Atlassian) or pill (Shopify, Carbon) | **Keep** `radius-sm`: RSSB look, and it separates a badge from pill-shaped chips/toggles and from 8-radius buttons |
| Hidden close chip | `354:1853` | Removable = separate tag type (Carbon, Atlassian, GOV.UK) | **Drop** from Badge; future `Tag` |
| Secondary-Purple type | canonical | Carbon purple = "outliers"; GOV.UK: few statuses, one colour per meaning | **Drop** (see §5 Q1) |
| Destructive name | canonical | status is "error/critical" (Polaris, Carbon) | **Change** to `error` (brief) |
| Icon slot | hidden `MDS-Public-TW-Chip` | optional symbol repeating the word (Carbon, Shopify) | **Keep optional**, fixed per variant: `success` → `status-success`; `warning` → `status-warning` (triangle, Iconsax `danger`); `error` → `status-error` (octagon, Iconsax `warning`); `primary` → `clock` for in-progress states, none for "New"; `neutral` → none. Size `icon-16` in `sm`, `icon-20` in `md` (DESIGN Iconography) |
| Counts in red (`error`) | README §5.2 | neutral/brand for new items (Shopify, Dropbox, Carbon blue) | **Change**: `primary` `sm`; `error` only for counts of failed/overdue items |
| Status alone by colour | Sandra `297:20169` dot, Figma success dots | word required (GOV.UK, Carbon, Atlassian) | **Keep** brief rule: the word is required |
| Uppercase eyebrow / labels anywhere | Card eyebrow "CATEGORY" | sentence case (GOV.UK, Atlassian) | **Keep** brief (sentence case) |

## 5. Open questions answered

- **README §7 Q1 / brief Q1: Secondary-Purple?** **Drop it; no accent tokens.** Indigo `primary` and Secondary-Purple (`#5521B5`) are neighbouring hues: two badges a member cannot tell apart would carry different meanings, against "one meaning, one variant" (README §5.2) and GOV.UK's "keep a tag's colour consistent". Carbon reserves purple for outliers, which RSSB has no status for. Non-status categories ("Dependant", "Employer") use `neutral`. Decided, not escalated.
- **README §7 Q2 / brief Q2: a separate removable `Tag`?** **Yes, separate, later** (when filters arrive). Badge stays a `<span>` with no states. Evidence: Carbon (read-only vs dismissible tags are separate types; read-only is not keyboard operable), Atlassian (lozenge vs tag), GOV.UK (tags are never interactive).
- **README §7 Q3 / brief Q3: filled badges for `primary` only, or none?** **None.** GOV.UK replaced white-on-dark tags because they were mistaken for buttons; an indigo filled badge is visually the RSSB Primary button. If one status must stand out (e.g. "Overdue" on a statement), it gets the `md` size and the icon, not a fill.
- **Counts (README §5.2 "Counts use `error`").** Changed to `primary` (§3 point 5), aligned with SideNav D-S6.

No escalation for Badge.

## 6. Token and spec implications

- Drop `MISSING: badge-sm-height` and `MISSING: badge-md-height` (heights come from line height + `space-2` / `space-4`).
- `label-xs` loses its Badge use; its usage note ("Button tags, Small badge labels, counters") should drop "Small badge labels" (counters now use the `sm` badge too). No component in C2 needs `label-xs`.
- Drop `bg-accent-subtle` / `text-accent` from the proposal list.
- README §6.3 usage-note extension (status text tokens as icon colours) still needed for the badge icon.
- Spec (`badge.spec.json` when built): `variant` `neutral | primary | success | warning | error` (default `neutral`); `size` `sm | md` (default `md`); `icon` boolean `showIcon` (default `false`) that draws the variant's fixed icon, instead of a free `IconName`, so the same status always has the same icon; no `filled`/`emphasis` prop; element `<span>`, no role, no focus.
- `specs/icon.md` example "Status beside its word" uses `danger` for "Overdue": per this mapping `danger` (triangle) is warning and `warning` (octagon) is error. Builders of the Icon docs should align the example (naming trap: the Iconsax names are the reverse of their meaning). Done in T8: the example uses `status-error`, and the Icon has `status-*` names.
