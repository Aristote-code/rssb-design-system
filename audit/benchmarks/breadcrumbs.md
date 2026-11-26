# Breadcrumbs: UX benchmark

Wave C3. Brief: `audit/briefs/breadcrumbs.md` (Eric `1401:2067`, Option 4 `1401:2274`); shared rules: `audit/briefs/README-display-overlay.md` (§5.4 icons, §5.5, §7 Q15).

Method: Mobbin standard search only, every screen opened with `mobbin_get_screen_detail` before being described; nothing saved to the account. Design-system facts were read from the linked pages; the Atlassian and Material pages did not render and are not used as evidence.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Gusto, web (payroll, employer-facing) | [screen](https://mobbin.com/screens/39069fbe-dfd1-459c-95ba-75c3fd2b7d05) | "Taxes & Compliance / Tax exemptions / Set up a tax exemption" above the page title: ancestors **underlined** brand links, "/" separators, current page plain dark text; starts at the section (no Home) because a side navigation is present. |
| 2 | Kraken, web | [screen](https://mobbin.com/screens/6c0cd603-732a-43d1-a6e7-22351b72fbf1) | "Explore › All assets": parent in grey, current page dark and bold, chevron separator; starts at the section, side navigation present. |
| 3 | Clerk, web (admin) | [screen](https://mobbin.com/screens/3d5572e8-0f48-4e62-9abf-ed8f2e6dab6c) | "Endpoints › nvaF0q": parent grey, current item (a record ID) dark; chevron separator; starts at the section. |
| 4 | Airwallex, web | [screen](https://mobbin.com/screens/a0d37e57-5655-4f2e-b677-1d71d9f0149f) | "Connections / Gmail": the parent is **bold and dark**, the current page lighter: the hierarchy of weight is reversed compared with the others. |
| 5 | Uniswap, web | [screen](https://mobbin.com/screens/4c26f560-0494-491d-ae7a-5484b7e3bbc9) | "Home › Tokens › ETH (0xC02a…6Cc2)": starts with **Home** because there is no side navigation (top tabs only); current item is the record name with its ID. |
| 6 | Mercury, web (banking) | [screen](https://mobbin.com/screens/846891b2-a55a-4aef-8e84-a62bf8d16ac5) | "Fund account › Finalize setup" used as **steps of an onboarding checklist**, not as a hierarchy: a misuse that reads like navigation but is progress. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| GOV.UK Breadcrumbs | https://design-system.service.gov.uk/components/breadcrumbs/ | Start with the "home" page and end with the **parent** of the current page (guidance to include the current page was removed); on mobile you can "only show the first and last items" (`collapseOnMobile`); do not use breadcrumbs "to show progress through a linear journey or transaction". |
| WAI-ARIA APG Breadcrumb | https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/ | `nav` landmark labelled with `aria-label`; the current-page link has `aria-current="page"` (optional if the current page is not a link). |
| NN/g, Breadcrumbs: 11 design guidelines | https://www.nngroup.com/articles/breadcrumbs/ | Include the current page as the last item; it "should not be a link"; start with a link to the home page; ">" separator recommended ("/" acceptable); breadcrumbs do not replace global or local navigation; no wrapping to several lines, no tiny or crowded links; on mobile consider showing only the last level(s). |
| IBM Carbon Breadcrumb | https://carbondesignsystem.com/components/breadcrumb/usage/ | When space is short, collapse into an overflow menu, showing the first and the last two links; "Breadcrumbs should never wrap onto a second line"; current page not listed by default, may be added as a non-link; on mobile start with the overflow, then show one breadcrumb. |
| USWDS Breadcrumb | https://designsystem.digital.gov/components/breadcrumb/ | "a mobile-friendly breadcrumb may show only a page's direct parent"; "Wrap the breadcrumb bar instead of truncating. This is now the default behavior."; current page `aria-current="page"`; breadcrumbs go "up" to a parent, not "Back". |

## 2. Pattern comparison

| Choice | Gusto | Kraken | Clerk | Airwallex | Uniswap | GOV.UK | NN/g | Carbon | USWDS | Figma (Eric) |
|---|---|---|---|---|---|---|---|---|---|---|
| First item | section | section | section | section | **Home** | Home | Home | — | — | **Home** |
| Side nav present | yes | yes | yes | yes | no | — | — | — | — | yes (products) |
| Current page shown | yes, plain | yes, bold | yes | yes, lighter | yes | **no** | yes, not a link | optional | yes | yes, paler |
| Separator | / | › | › | / | > | › | > (or /) | / | › | › (Phosphor) |
| Ancestor style | **underlined** brand link | grey | grey | bold dark | grey | underlined link | link | link | link | brand, then Primary300 |
| Long trails | — | — | — | — | — | — | no wrap | overflow menu | wrap | fixed width |
| Mobile | — | — | — | — | — | first + last | last level(s) | overflow + one | parent only | — |

Takeaways:
- Products with a side navigation start at the section (4 of 4); the one product without starts with Home. GOV.UK and NN/g advise Home because their context is public websites without a persistent product navigation.
- Including the current page as a plain, non-link last item is the majority (5 of 5 product hierarchies, NN/g, USWDS, APG); GOV.UK alone ends at the parent.
- Separator, case and ancestor colour vary; the only underlined ancestors (Gusto, GOV.UK) are the most obviously clickable. Grey ancestors (Kraken, Clerk) and a de-emphasised current page (Airwallex) make it harder to tell which parts are links.
- Mercury shows why breadcrumbs and steps must stay separate (GOV.UK says the same).

## 3. Recommendation

- **Trail**: `nav aria-label="Breadcrumb"` › `ol`; ancestors are links; the last item is the current page as plain text with `aria-current="page"` (APG, NN/g, USWDS, 5/5 products). Sits directly above the page title (Gusto, Kraken, Clerk, Uniswap all do). Not on top-level pages.
- **Start at the section in signed-in products with a SideNav**; start at "Home" only on public RSSB pages without one (Gusto, Kraken, Clerk, Airwallex vs Uniswap; GOV.UK / NN/g for public sites).
- **Ancestors look like links without hovering**: `text-link` **and underlined** at rest (Gusto, GOV.UK); hover `text-link-hover`. The current page `text-primary`, same weight. Rationale: members with varied digital literacy need to see what is clickable; colour alone (link indigo vs dark text) is the only difference otherwise.
- **Separator** `chevron-right` `icon-16` `icon-default`, `aria-hidden` (NN/g recommends ">"). Gap `space-8`.
- **Long labels wrap; the trail is never truncated on desktop** (USWDS). Carbon and NN/g prefer no wrapping, but RSSB's Kinyarwanda and French labels are long and a truncated label hides the meaning; trails stay short anyway because RSSB hierarchies are 2–4 levels.
- **More than 4 levels**: first item, "…" Button (menu of the hidden levels), parent, current (Carbon's overflow). Rare; depends on the Dropdown menu brief.
- **Mobile (< `breakpoint-sm`)**: a single "‹ Parent" link (`arrow-left` `icon-16` + the parent's title), as USWDS's "direct parent" and NN/g's "last level(s)". It reads as "up", not browser Back, so the link text is the parent's name, never "Back".
- **Never for steps.** Progress through a claim or registration uses a Stepper (`spinner-progress.md` Q1), not Breadcrumbs (GOV.UK; Mercury shows the confusion).
- **No leading icons.** Without a "Home" item in products there is nothing for the `home` icon to mark; on public pages the word "Home" is enough.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Text trail "Home › Registration › Review" | Eric Option 4 `1401:2047` | Trail of ancestor links + current page | **Keep** the text trail |
| Starts with "Home" | Eric | Section start when a SideNav exists (4/4) | **Change** for products; **keep** Home on public pages |
| "Registration › Review" are steps of a process | Eric (and Options 1–3, 6 in the same frame) | Breadcrumbs are hierarchy, never progress (GOV.UK) | **Change**: steps go to a Stepper; breadcrumb examples use real hierarchy ("Claims › CLM-2026-0142") |
| Later items faded (Primary300 2.19:1, Primary400 3.53:1) | Eric Options 4, 5 | Ancestors as links, current as plain dark text | **Change** (brief already): ancestors `text-link` underlined, current `text-primary` |
| Ancestors not underlined | Eric | Underlined links are clearest (Gusto, GOV.UK) | **Change**: underline at rest |
| Phosphor `CaretRight` 16 | Eric | Chevron or ">" | **Keep** the chevron as Iconsax `chevron-right` 16 |
| Gap 24 / 32 | Eric | Tight grouping | **Change** (brief already): `space-8` |
| Leading 24 icon on every item | Eric Option 5 | None of the products use icons | **Change**: no icons (drop the `icon` prop) |
| Fixed 1253 frame, single line | Eric | Wrap (USWDS) | **Change**: hug and wrap |
| No hover, focus, current states | Eric | Required | **Add** (brief already) |

## 5. Open questions answered

- **README §7 Q15 / brief Q1: start at the section, without "Home"?** **Yes** in signed-in products with a SideNav (4 of 4 such products); **"Home" first** on public pages without one (Uniswap, GOV.UK, NN/g). Not a brand call.
- **Include the current page?** Yes, as plain text (majority of products, NN/g, USWDS); GOV.UK's opposite choice suits GOV.UK's page titles, which repeat the location in a large `h1` directly below; RSSB also has the `h1`, but the current item costs nothing and anchors the trail for screen-reader users who land on the `nav` first.
- **Underline links?** Yes, at rest (this benchmark's addition; the brief had underline on hover only).

## 6. Token and spec implications

- No new tokens. `text-link`, `text-link-hover`, `text-primary`, `icon-default`, `caption-medium`, `space-8`, `icon-16`.
- `breakpoint-sm` 640 (MISSING): switches to the parent link.
- Spec: remove `BreadcrumbItem` `icon`; keep `maxItems` (default 4), `layout` (`auto | full | compact`), `label`, `href`, `current`. Document "no steps" as a rule with a bad example in `specs/breadcrumbs.md`.
