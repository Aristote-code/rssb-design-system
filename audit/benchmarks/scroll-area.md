# Scroll area: UX benchmark

Wave C2. Brief: `audit/briefs/scroll-area.md` (canonical `375:3011` _Scroll bar; Sandra `295:14037`, `301:54877`, `421:36165`); shared rules: `audit/briefs/README-display-overlay.md` (§6.1, §7 Q9).

Method: Mobbin standard search only; every screen below was opened with `mobbin_get_screen_detail`; nothing was saved to the Mobbin account. Caveat: Mobbin web captures come from macOS, whose default overlay scrollbars are hidden at rest, so "no scrollbar visible" means "no author-drawn persistent thumb", not "no scrollbar".

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Buy Me a Coffee, web (country combobox) | [screen](https://mobbin.com/screens/045bb308-cd49-43eb-84bb-924e11fba9e4) | Popover list scrolls under a **pinned search field**; no custom thumb; the last row is **cut in half** as the cue that more follows. |
| 2 | H&M, web (shipping location dialog) | [screen](https://mobbin.com/screens/7765267e-dbed-488f-bc9b-84f76f26a446) | Dialog with a **fixed header** (title + close) and a scrolling body of ~40 rows; no custom thumb. |
| 3 | Stripe, web (balances, recent activity) | [screen](https://mobbin.com/screens/ec4bf8ef-b6b8-4fb7-b866-293ac767904e) | The activity table scrolls **horizontally inside its own region** (first column clipped at the left with a soft edge shade); the page itself never scrolls sideways. |
| 4 | Klook, iOS (compare packages) | [screen](https://mobbin.com/screens/e9e526e6-3b82-4cf4-a87d-2aa509653a98) | A table wider than the phone: the next column is **clipped at the right edge** ("Dedu…"), the cue for horizontal scrolling; first column wraps. |
| 5 | Lloyds Mobile Banking, iOS (home) | [screen](https://mobbin.com/screens/79ee9615-7e38-44c5-9386-c3811168a0ad) | Horizontal chip tabs clipped at the right ("Bor…") as the scroll cue. |
| 6 | Airbnb, iOS (search, no results) | [screen](https://mobbin.com/screens/6ce3bee2-db16-4065-8e66-ac1c8c331136) | Filter chip row clipped at the right edge, same cue. |
| 7 | Contra, web (sidebar) | [screen](https://mobbin.com/screens/2925f100-f4f1-4db5-b951-928ac1816a3c) | The sidebar scrolls on its own (the "DISCOVERY" section is cut at the bottom) while the page content stays put; no custom thumb. |

### Design-system and standards references

| Source | URL | Facts used |
|---|---|---|
| W3C, Understanding WCAG 2.2 SC 1.4.11 Non-text contrast | https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | Exempt when "the appearance of the component is determined by the user agent and not modified by the author"; author-styled parts must meet 3:1. |
| Deque axe rule `scrollable-region-focusable` | https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable | "Elements that have scrollable content should be accessible by keyboard"; fix with `tabindex="0"` on the region (WCAG 2.1.1). |
| MDN `scrollbar-gutter` | https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-gutter | `stable` reserves the gutter so content does not shift; Baseline 2024; no effect with overlay scrollbars. |
| Radix UI Scroll Area | https://www.radix-ui.com/primitives/docs/components/scroll-area | Even the leading custom-scrollbar primitive keeps native scrolling ("Scrolling is native; no underlying position movements via CSS transformations") and shows its bars on hover by default. |

## 2. Pattern comparison

| Choice | Buy Me a Coffee | H&M | Stripe | Klook | Lloyds / Airbnb | Contra | WCAG / axe | Radix | Figma |
|---|---|---|---|---|---|---|---|---|---|
| Scrollbar | native (overlay) | native | native | native | native | native | UA default exempt | native scrolling, custom bars | custom 8-px Neutrals200 thumb (1.24:1) |
| More-content cue | half-cut last row | cut list | edge shade | cut column | cut chip | cut section | — | — | thumb length variants |
| Fixed parts | search field | header | — | header | — | — | — | — | — |
| Keyboard | listbox items focusable | links focusable | region | — | chips focusable | links | `tabindex="0"` if nothing focusable | native | — |
| Page scrolls sideways | no | no | **no** | no | no | no | — | — | — |

## 3. Recommendation

1. **Native scrollbars, unstyled.** No product in the sample draws its own persistent thumb; even Radix keeps native scrolling underneath. Native bars stay exempt from 1.4.11 only while "not modified by the author", work in Windows high-contrast modes, and keep touch momentum, keyboard and zoom. So: no `scrollbar-color`, **and no `scrollbar-width: thin`** either (the brief proposed thin): thin is an author modification, and a thinner bar is a smaller drag target for members with less precise pointing.
2. **Show that more exists by cutting content, not by drawing chrome.** Size scroll viewports so the last visible row or column is partly cut (Buy Me a Coffee, Klook, Lloyds, Airbnb). Lists: max height = a whole number of rows + half a row.
3. **Fixed header and footer, scrolling middle** (H&M dialog, Buy Me a Coffee pinned search): dialog bodies, menu lists with a search field, the SideNav item list.
4. **Horizontal scroll only inside a region, never the page** (Stripe, Klook). Wide tables use the table brief's scroll mode (focusable region, sticky first column).
5. **Keyboard**: a region with no focusable children gets `tabindex="0"`, `role="region"` and an `aria-label` (axe); a region with focusable children does not.
6. **`scrollbar-gutter: stable`** on vertical regions whose content length changes while open (filtered lists), so items do not jump sideways with classic scrollbars (MDN); harmless with overlay bars.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Custom 8-px thumb in a 16-px gutter, `Neutrals200` (1.24:1) | `375:3011` | native (all surveyed); author-styled thumbs must reach 3:1 (WCAG 1.4.11) | **Change** (brief): native, unstyled |
| Thin bar | brief §4 (`scrollbar-width: thin`) | UA default keeps the exemption; bigger target | **Change**: do not set `scrollbar-width` |
| `Length` 25 / 50 / 75 % variants | `375:3011` | thumb follows content (native) | **Keep brief** (removed) |
| Shown only in the dropdown (`Show _Scroll bar` boolean) | Sandra `301:54877` | always native when content overflows | **Keep brief** (`overflow: auto`) |
| Horizontal bar under the desktop table | Sandra `421:36165` | region scroll, page never scrolls sideways (Stripe) | **Keep**, inside a focusable region (table benchmark D-T2) |
| No more-content cue | — | partly cut last row/column (Buy Me a Coffee, Klook) | **Add** as a sizing rule (no new visual) |
| Edge shade on the clipped side | — | Stripe | **Not in v1** (needs a shade colour token; the cut content is enough); revisit with the table sticky column |
| `scrollbar-gutter: stable` everywhere | brief §4 | useful when length changes | **Change**: only on vertical regions whose content changes while open |
| Region focus ring | none | visible focus | **Keep brief** (inset ring) |

## 5. Open questions answered

- **README §7 Q9 / brief Q1: native or a custom thumb that passes 3:1?** **Native, unstyled.** A passing custom thumb (`neutral-500`, 5.03:1) would be far darker than the Figma look and would still lose the OS behaviours; the light Figma thumb (1.24:1) fails. No product in the sample needs one.

No escalation.

## 6. Token and spec implications

- Drop `MISSING: scrollbar-thumb` from the proposal list.
- No new token for scroll cues (sizing rule only).
- Spec: `orientation` `vertical | horizontal | both`; `label` required when the region has no focusable children (then `tabIndex=0`, `role="region"`); `stableGutter` boolean (default `false`, set `true` for lists that filter while open); docs rule "viewport height = whole rows + half a row"; no `scrollbar-width` / `scrollbar-color` in the component CSS (a lint rule could flag both in product code).
