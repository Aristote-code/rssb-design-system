# Dialog (Figma "Modal"): UX benchmark

Wave C3. Brief: `audit/briefs/modal.md`; shared rules: `audit/briefs/README-display-overlay.md` (§2 elevation, §3 scrim, §5.5 responsive, §6 tokens, §7 Q10 and Q16).

Method: Mobbin standard search only (no deep search, nothing saved to the account). Every Mobbin screen below was opened with `mobbin_get_screen_detail` and looked at before anything was written about it. Mobbin links need a Mobbin login. Design-system facts were read from the pages linked; anything not read from a page is marked "not verified".

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Expensify, web | [screen](https://mobbin.com/screens/090a3c6c-4743-4f76-bbe2-261f78c98c91) | Centred confirmation over a dimmed page: bold title "Closing your account cannot be undone.", body, two full-width stacked buttons, primary ("Yes, continue") on top, Cancel below. No close icon. |
| 2 | Mercury, web (banking) | [screen](https://mobbin.com/screens/00b9dcf4-fc00-4da0-9586-3487d7bbe42b) | Centred destructive confirmation, title names the object ("Cancel payment link for Mobbin Pte Ltd?"), buttons end-aligned: neutral "Close" then tinted destructive "Cancel Payment Link" on the right. No close icon. Blurred scrim. |
| 3 | Xero, web (accounting) | [screen](https://mobbin.com/screens/9917a567-7fa4-4d9f-91f3-49572e541439) | Task dialog with a form ("Add account details"): title left, close ✕ top-right, four fields, footer end-aligned: outline "Cancel", primary "Add" on the right. Dark scrim. |
| 4 | Stripe, web (payments) | [screen](https://mobbin.com/screens/90e889ac-eba5-41db-b706-dce058ce1c6e) | Long task dialog ("Add funds to your Stripe balance"): fixed header with a divider, body scrolls, fixed footer with a divider, "Back" (outline) and "Confirm transfer" (primary) end-aligned; primary looks disabled until the confirm checkbox is ticked. |
| 5 | Aave, iOS (finance) | [screen](https://mobbin.com/screens/5cebed66-f8f6-4256-a343-fddf326034d5) | Centred alert on mobile, large radius, title "Unlink …", the affected account shown as a row, side-by-side "Cancel" (neutral) left and "Unlink" (red) right. |
| 6 | Lightyear, iOS (investing) | [screen](https://mobbin.com/screens/2041c114-ecf9-499e-8603-b0aadd2506ab) | Bottom sheet confirmation ("Delete note"): full-width, top corners rounded, dark scrim, side-by-side "Cancel" (tint) and "Delete" (brand primary) of equal width. |
| 7 | Acorns, iOS (investing) | [screen](https://mobbin.com/screens/28fce0e2-d567-41ca-8f96-c6cb91d677c1) | Bottom sheet task ("Confirm customization") with a round ✕ top-right, content (an accordion and a note), "Back" (outline) and "Confirm" (primary, wider) at the bottom. |
| 8 | Wealthfront, iOS (banking) | [screen](https://mobbin.com/screens/9e0bc659-8984-475f-81b6-324fd0f47226) | Consequential task shown full-screen, not as a dialog: ✕ top-left, large title "Delete this category", what happens to the money, one tinted destructive button at the bottom. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| WAI-ARIA APG, Dialog (Modal) | https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ | Focus moves into the dialog on open, "generally" to the first focusable element; Tab / Shift+Tab wrap inside; Escape closes; focus returns to the invoking element unless it is gone or another place is more logical. |
| WAI-ARIA APG, Alert Dialog | https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/ | A modal dialog that "interrupts the user's workflow to communicate an important message and acquire a response"; keyboard rules as the modal dialog. |
| IBM Carbon, Modal | https://carbondesignsystem.com/components/modal/usage/ | Four sizes; two buttons: secondary left, primary right; one button sits on the right; passive modals (no actions) close by ✕, click outside or Esc; transactional modals have Cancel + primary; danger modal swaps the primary for a danger button. |
| Atlassian, Modal dialog | https://atlassian.design/components/modal-dialog/usage | Footer buttons on the right, primary right of secondary; clicking the blanket (scrim) and Esc close it; a header close button is required except in rare cases; do not open a dialog from a dialog; avoid large tables and horizontal scrolling in a modal. |
| NN/g, Modal & nonmodal dialogs | https://www.nngroup.com/articles/modal-nonmodal-dialog/ | Use modals for irreversible actions or loss of work, for information a user-started process needs, and for simple questions; avoid them for nonessential content and for high-stakes flows such as checkout. |
| GOV.UK Design System backlog #104 | https://github.com/alphagov/govuk-design-system-backlog/issues/104 | GOV.UK ships no general modal; contributors prefer inline alerts; reviewers note VoiceOver (iOS) and TalkBack do not support `aria-modal`, so swipe focus can leave the dialog unless the page behind is hidden. |
| Material 3 dialogs / bottom sheets | https://m3.material.io/components/dialogs/guidelines | Not verified: the page did not render for the fetcher. Not used as evidence. |

## 2. Pattern comparison

| Choice | Expensify | Mercury | Xero | Stripe | Aave | Lightyear | Acorns | Wealthfront | Carbon | Atlassian | Figma (RSSB) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Close ✕ | no | no | top-right | no | no | no | top-right | top-left (full screen) | passive: yes | required | canonical: inline glyph; Sandra: circle outside corner |
| Button order (desktop) | stacked, primary top | safe left, destructive right | safe left, primary right | safe left, primary right | safe left, destructive right | safe left, primary right | safe left, primary right | one button | secondary left, primary right | primary right | not specified |
| Footer alignment | full width | end | end | end | full width | full width | full width | full width | 50 % each | end | min (left) |
| Mobile form | n/a | n/a | n/a | n/a | centred alert | bottom sheet | bottom sheet | full screen | n/a | n/a | one 336 frame |
| Long content | n/a | n/a | n/a | header + footer fixed, body scrolls | n/a | n/a | sheet scrolls | page scrolls | n/a | avoid tables | none |
| Title names the object | partly | yes | yes | yes | yes | yes | yes | yes | n/a | n/a | yes in Sandra drafts |
| Button labels repeat the verb | no ("Yes, continue") | yes | no ("Add") | yes | yes | yes | no ("Confirm") | yes | n/a | n/a | "Got it" |

Takeaways:
- Desktop: every product with two buttons in a row puts the safe or secondary action first and the primary or destructive one last, at the end (right). Carbon and Atlassian state the same rule. No source puts the primary on the left.
- Mobile: two shapes are standard, a bottom sheet (Lightyear, Acorns) and a centred alert (Aave). Larger tasks go full screen (Wealthfront). No mobile example keeps a small 440-wide box floating in the middle for a form.
- The close ✕ is present on task dialogs (Xero, Acorns) and absent on short confirmations (Expensify, Mercury, Aave, Lightyear), which matches Carbon (passive vs transactional) and the brief's `alertdialog` rule.
- Weak labels ("Yes, continue", "Close" next to "Cancel …", "Confirm") are common even in best-in-class products and are exactly the confusion RSSB's writing rule prevents: Mercury's "Close" next to "Cancel Payment Link" makes "cancel" mean two things.

## 3. Recommendation

Keep the canonical Dialog (`2147:20`) as the desktop shape and make three behaviours explicit.

1. **Desktop (≥ `breakpoint-sm` 640):** centred box, `bg-raised`, `shadow-float`, `radius-xl`, padding `space-32`, gap `space-24`, widths 440 / 576 / 640. Footer end-aligned; DOM and visual order are the same: safe or secondary action first, primary or destructive action last (right). Evidence: Mercury, Xero, Stripe, Carbon, Atlassian.
2. **Mobile (< 640): bottom sheet.** Full width, anchored to the bottom, top corners `radius-xl`, bottom corners square, padding `space-24`. It grows with its content up to the viewport height minus `space-32` at the top; beyond that the header and footer stay fixed and the body scrolls (Stripe's structure, Acorns' and Lightyear's position). Footer buttons stack full width at Button `lg` (48), **in DOM order, so the primary is at the bottom**, nearest the thumb, and keyboard and screen-reader order match what is seen. Evidence: Lightyear, Acorns (sheets), Wealthfront (primary at the bottom), APG (focus order). Sources disagree on stacked order (Expensify puts the primary on top); RSSB chooses the order that keeps focus order equal to visual order without CSS reversal, which matters more for screen-reader and switch users than the visual habit. No drag handle: drag-to-dismiss has no keyboard equivalent and the ✕ or Cancel already closes.
3. **Close and dismissal.**
   - `dialog` (task or notice): ✕ top-right inside the padding (Xero, Acorns, Atlassian). Esc closes. The scrim click closes only when the dialog has no input the person could lose; a dialog with form fields ignores the scrim click and Esc asks "Discard changes?" when the form is dirty (NN/g: modals exist to protect work; Atlassian lets the blanket close, but Atlassian's users are office staff, RSSB's include first-time phone users who tap outside by accident).
   - `alertdialog` (destructive or irreversible): no ✕, no scrim dismiss, Esc = the safe choice, initial focus on the safe button (APG, Carbon danger modal).
4. **Use less.** Follow NN/g: a dialog for a confirmation, a short task started by the person, or a decision that blocks the next step. A long or high-stakes flow (registration, a claim with attachments, a payment) is a page, as Wealthfront does on mobile. GOV.UK's note on `aria-modal` support means the page behind must be hidden from assistive tech (Radix sets `aria-hidden` on siblings; builders must not remove that).

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Centred container 440, padding 32, radius 16, white + Shadow Float | canonical `2147:20` | Matches all desktop examples | **Keep** (`radius-xl`, `bg-raised`, `shadow-float`, `space-32`) |
| Sizes 440 / 575 / 632 | canonical + Sandra Clarity popups | Carbon has four sizes; three cover RSSB | **Keep** three: 440 / 576 / 640 |
| Header → body → footer gap 32 | canonical | 24 in Sandra and in every inspected dialog that groups title and body | **Change** to `space-24` (brief already) |
| Footer buttons hand-built 34 px, cross-axis MIN | canonical | Real Buttons, end-aligned | **Change**: Button `md` end-aligned on desktop, `lg` stacked on mobile |
| Button order not specified | — | Safe first, primary last (right) | **Decide**: safe first, primary last, on both layouts |
| Close is a `✕` text glyph in Neutrals400 (2.61:1) | canonical | ✕ icon button top-right on task dialogs | **Change**: Button `ghost` `iconOnly` `md` with `close`, top-right inside the padding |
| Sandra: 32 px white circle outside the corner | Sandra drafts | No product puts it outside the box | **Change** (brief already): inside the padding |
| Scrim `#0F171C` 50 % / Sandra 40 % | canonical / Sandra | All examples dim 40–60 % | **Keep** canonical 50 % as `bg-scrim` |
| Scrim click closes | not specified | Atlassian yes; protect input (NN/g) | **Decide**: closes only dialogs without form input; never `alertdialog` |
| Clarity popup: illustration, centred text, one full-width "Got it" | Sandra `443:23048` … | A one-button notice is a toast or an inline banner (GOV.UK prefers inline); a decision needs two labelled choices | **Keep** `align="center"` + media only for notices that ask a decision; **change** single "Got it" to verb + noun pair |
| Gradient fill, 3 px white stroke | Sandra | None of the examples use it | **Change** to `bg-raised` (brief already) |
| Mobile frame 336 (centred box) | Sandra `468:14866` | Bottom sheet or full screen | **Change**: bottom sheet below 640 |
| Title 18/26 700 (no style) | canonical | Clear, short, names the object | **Keep** size, use `highlight-medium` (DESIGN) |

## 5. Open questions answered

- **README §7 Q10a / brief Q1: close at Button `sm` or `md`?** **`md`** (40 box, 20 icon). Reasons: the dialog header has no other control to match, so size parity does not argue for `sm`; on the mobile sheet 40 is the smallest comfortable touch target in the system (WCAG 2.5.8 needs 24, WCAG 2.5.5 AAA asks 44; 36 with a 16 px glyph is small for the main way out); every inspected ✕ reads larger than 16 px (Xero, Acorns). Token follow-up: change `icon-24`'s usage note, which names "dialog close", to say the dialog close is a Button `md` (20).
- **README §7 Q10b / brief Q2: bottom sheet on mobile?** **Yes**, below `breakpoint-sm`, as in §3. Evidence: Lightyear, Acorns (sheets), Aave (the only centred mobile alert is a two-button confirmation, which the sheet also covers), Wealthfront (full screen for big tasks).
- **Stacked buttons: primary on top (brief) or bottom?** **Bottom** (DOM order), see §3 point 2. This changes the brief's line "footer buttons stacked, primary on top".
- **Not escalated.** None of these is a brand call.

## 6. Token and spec implications

- `bg-scrim` (MISSING): keep the README value (light neutral-900 at 50 %, dark black at 70 %). Used by Dialog, the sheet and the SideNav drawer.
- `dialog-sm-width` 440, `dialog-md-width` 576, `dialog-lg-width` 640 (MISSING): keep.
- Stacking (MISSING `z-*`): the README order puts `z-popover` (30) **below** `z-overlay` (40), so a Select or menu opened inside a dialog would render under it. Fix: `z-sticky` 10, `z-overlay` 40 (scrim, Dialog, drawer), `z-popover` 50, `z-toast` 60. See DECISIONS D-X1.
- `breakpoint-sm` 640: switches the dialog to the sheet.
- Max height: viewport minus `space-32` (desktop: top and bottom; sheet: top only). No token needed.
- Motion: fade (desktop) and slide-up (sheet) over `duration-fast` with `ease-standard`; under reduced motion, no slide, opacity only.
- `icon-24` usage note: drop "dialog close" (see Q10a).
