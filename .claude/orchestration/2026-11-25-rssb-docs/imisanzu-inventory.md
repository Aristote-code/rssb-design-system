# IMISANZU back office: component inventory

Source: Figma `F1tX8Qw1e3zbrN1VJxX3jI`, page "BACK OFFICE - FINAL" (`323:2752`). This file is a taste reference, not a spec.
Method: listed all 387 top-level nodes (369 frames, 9 sections, 1 component set) and rendered 43 distinct frames at 0.6x, one from each duplicate pair (the `9237:*` / `9243:*` frames are copies of the `4xxx` Invalidity and `9237:104952` Survivor frames). Label banners were skipped. PNGs are in `/private/tmp/claude-501/-Users-ariga-Documents/f01d9abe-dd31-428c-aca9-10fe89447ba1/scratchpad/imisanzu/` (named `<node-id>.png`).

The file has three visual generations:
- **Gen 1, member portal** (Service Information, Bank Services, Dashboard/Empty, `326:*` to `341:*`): top nav pills, no sidebar, indigo promo banner.
- **Gen 2, back office** (Invalidity, Survivor's Pension, OH Investigation, Maker Checker, `4xxx` to `10xxx`): light-grey sidebar, DM Sans-like type, indigo `#3F35D6`-ish primary, peach status pills.
- **Gen 3, redesign** (Pension Applications `12111:*`, Support Officer redesign `11537:*`, OH audit and revamp `11881:*` / `11899:*` / `11915:*`): Inter type, "OH / Staff" sidebar, ⌘K search, dot status pills, and a documented **"States — components" sheet (`11915:19812`)**.

"Count" is the number of the 43 inspected frames where the component is visible, including behind modal scrims.

## 1. Components and patterns

| # | Component (DS name) | Count | Where (frame, node) | Variants seen | Distinctive |
|---|---|---|---|---|---|
| 1 | **Side navigation** | 35 | Invalidity home `4414:109281`; OH home `9311:26505`; Pension Applications `12111:186762`; OH Benefits `11881:20028` | Gen 2: logo + Home / Applications + one nested sub-item ("Old age Pension", "Occupation Hazard"), "Help & Support" pinned at the bottom. Gen 3: logo + "OH / Staff" app switcher, active item solid indigo with white text | ~200px wide, `#F3F4F8`-ish grey background. Gen 2 active item is a soft lavender pill; Gen 3 is solid primary |
| 2 | **Top bar / Header** | 40 | `4414:109281`, `7526:13425`, `12111:186762`, member portal `327:3691` | Gen 2: user chip only, top right. Gen 3: hamburger + search with `⌘K` hint + user chip. Gen 1: logo, Home/Settings nav pills, language select, user chip | User chip shows name + email or role ("Support officer") + chevron in a rounded grey capsule |
| 3 | **User chip / account menu** | 40 | same as above | avatar photo or placeholder icon, name, email / role / phone, chevron | Already in RSSB (`user-chip`) |
| 4 | **Search (command / global)** | 18 | `12111:186762`, `11881:20028`, `11537:300580`, `7526:13425` | table search with trailing icon; search + separate solid icon button (`9311:26505`, `7581:13023`); global ⌘K search in the top bar | Placeholder "Search by Application No, RSSB Nu…" truncates in almost every frame (field too narrow) |
| 5 | **Stat / metric card** | 8 | `4414:109281`, `9311:26505`, `7581:13023`, `12111:186762` | icon tile + label + big number; with a footer strip ("+1 from Yesterday" + arrow); 2-up and 4-up rows | Tinted 24px icon tiles (lavender, peach, pink, mint) keyed to status. Gen 3 cards have a coloured right-edge accent |
| 6 | **Page hero / header banner** | 1 | OH Benefits `11881:20028` | gradient indigo panel: title, subtitle, big count "5 across all benefits" | Only one in the file |
| 7 | **Table (data table)** | 12 | `4414:109281`, `9311:26505`, `7581:13023`, `12111:186762`, `11881:20028`, `11881:20392` | plain rows; status column; action column (outline "Review" button, eye icon button, "Review →" text link, two icon squares); expandable rows | Bold header text, no zebra striping, row dividers only, wrapped in a rounded bordered card. No pagination anywhere |
| 8 | **Expandable table row (accordion row)** | 3 | case review `11881:20392`, drawer bg `11881:21273`, states sheet `11915:19812` ("Beneficiary row") | collapsed, expanded (nested description list + document items), hover, focus (2px ring), warning-tinted, approved, rejected (struck through) | Chevron at the far left; expanded body is an inset grey panel |
| 9 | **Table states (loading / empty / no results / error)** | 1 | states sheet `11915:19812` | skeleton rows; empty ("No benefits to review"); no results ("No cases match 'OH2607'" + Clear search); error ("We couldn't load benefits" + Try again) | This is the "Loading / Empty / No results / Error" area. Centred icon + title + one line + secondary button |
| 10 | **Status badge / pill** | 23 | `4414:109281`, `12111:186762`, `11881:20028`, `7526:13425`, states `11915:19812` | Gen 2: rectangular peach "To be Reviewed", grey "Inactive", mint "Approved", plus "In review" outline. Gen 3: pill with a leading dot ("Not started, Pending, In review, Changes requested, Approved, Rejected, Paid"). Pension Applications: uppercase "REQUESTED FOR CHANGES" / "PENDING" | States sheet rule: sentence case, 12px, text + dot so status never relies on colour |
| 11 | **Tag / chip (neutral)** | 6 | "Deceased" tag `7526:13425`; "Invalidity Pension" tag `4415:110378`; "Applicant 1" tag `11899:19849`; "Shared · 3 dependents" `11915:19812` | small grey or lavender rectangles, sometimes with a warning icon ("Claimed by both", "Name differs") | |
| 12 | **Filter bar** | 4 | `9311:26505`, `7581:13023`, `12111:186762`, `4415:110378` | grey pill dropdown buttons with a funnel icon ("Filter by Status", "Incident type"), "Order By" pill, square filter icon button next to the search | Filters sit inline with the search, left aligned |
| 13 | **Segmented control / filter tabs with counts** | 2 | OH Benefits `11881:20028` ("All 5 · Survivor 1 · Funeral 1 …"); OH Case Review `10574:192731` ("Employee Details / Investigation Report") | pill track, active = solid primary or white thumb, count bubbles | |
| 14 | **Tabs (underline)** | 3 | Member profile `7526:13425`, deceased details `7526:14272`, `7525:12531` | Personal Details / Contributions / Applications; active = primary underline | Tab widths are uneven (gap between tab 2 and tab 3) |
| 15 | **Stepper, vertical (wizard rail)** | 15 | Bank T&C `327:3964`; Apply for Pension `5457:129654`, `8656:160988`; investigation `9361:111136`; Survivors redesign `11537:300580`, `11537:303468`; OH review `10997:128867`, `11881:20392` | numbered circle + label; states active (filled primary), inactive (outline or grey), done (green check or lavender check); Gen 3 active row gets a lavender pill background; `11881:20392` uses a left border bar | Lives in a left column inside the content card, ~220px |
| 16 | **Step (component set)** | 1 | `9361:109949` (`9361:109948` Active, `9361:109950` Inactive, `9361:110502` Done) | Active: lavender bg + filled indigo number. Inactive: grey number. Done: green check | 220×44. This is the only real component set on the page |
| 17 | **Section-nav list (step list used as in-page nav)** | 3 | `10574:192731`, `10997:128867`, `9361:111136` | same visuals as the stepper but used to switch report sections on review screens | Same visual as row 15 but used for navigation, not progress |
| 18 | **Description list (label–value)** | 16 | `5457:129654`, `8656:160988`, `7526:13425`, `10997:128867`, `12111:186324`, `11537:303468` | grid (2 to 4 columns, small grey label over bold value); horizontal row with vertical dividers (`4415:110378`); right-aligned key/value rows on grey (`10574:192731`, `10997:128867`); tiled boxes (`11881:20392`) | The workhorse of every detail and review screen. Cards often carry an "Edit" text link top-right |
| 19 | **List row card (record row)** | 7 | bank accounts `8656:163018`; applicants `8656:160988`; survivors `7526:13425`; beneficiaries `11537:303468`; claimed dependents `11899:19849` | grey rounded row of inline label/value pairs + trailing action (button, "View" link, edit/delete icon squares); selected = primary border | A horizontal description list in a row. Very common |
| 20 | **Record / entity header** | 7 | `9361:111136`, `10574:192731`, `10997:128867`, `11881:20392`, `7526:13425` | avatar (building icon / initials) + name + meta row "Case ID · Incident type" + status pill right; profile variant with "Deceased" tag + "Update Profile" button | Grey rounded panel at the top of a case |
| 21 | **Page header with back** | 13 | `326:3355`, `5457:129654`, `11537:300580`, `4415:110378`, `338:5770` | arrow or chevron + title ("Apply for Pension", "Patient Queue", "Services"); "< Back to Home" text-only variant | No breadcrumbs anywhere |
| 22 | **Card / section panel** | 40 | everywhere | white bordered card; grey inset sub-panel; nested cards (`8656:160988` stacks 5) | Radius ~8–12px, 1px light border, no shadow (Gen 3) |
| 23 | **Modal / dialog** | 10 | review document `4512:6663`; schedule appointment `4483:45168`; stop benefit `4772:105307`; update birth record `6988:87878`; life certificate `7512:60255`; add beneficiary `11537:302713`; Pension Applications detail `12111:185885` | form modal (one field + validation + footer); two-pane (details + preview / calendar); confirm-with-reason (select + destructive action); long scrolling detail modal; footer on a tinted strip (`4772:105307`) | Dark scrim (Gen 2) or blurred scrim (`6988:*`). Close "×" sits in a grey circle |
| 24 | **Drawer / side sheet** | 1 (+2 variants not rendered) | document drawer `11881:21273` (variants `11881:21752` request change, `11881:22236` approve) | right sheet ~320px: title + meta line, document preview, decision radio cards, full-width "Save changes" | Replaces the Gen 2 review modal |
| 25 | **Document viewer / preview** | 2 | `4512:6663`, `11881:21273` | placeholder doc canvas on grey; Gen 2 adds "Download Doc" | |
| 26 | **Document item / uploaded file row** | 6 | `8656:163018` (dashed upload tile "Notified document · Upload Completed · 85KB" + delete); `4415:110378`; `10997:128867`; states sheet | file icon + name + status pill + meta + action (Open to review / View / View request / Request document / Cancel); uploading "60%" | No drag-and-drop dropzone was seen, only the completed-file tile |
| 27 | **Calendar / date picker (inline)** | 2 | schedule appointment `4483:45168`, `4502:73683` | month grid Mo–Su, outlined selected day, disabled out-of-month days, prev arrow | Inside a two-pane modal with a doctor name and duration on the left |
| 28 | **Date input / time input** | 1 | investigation `9361:111136` | MM/DD/YYYY with calendar icon; HH:MM with clock icon | |
| 29 | **Select / dropdown field** | 6 | choose bank `327:3533`; stop reason `4772:105307`; witness `9361:111136`; add beneficiary `11537:302713`; payment split `8656:163018` | placeholder, filled, focus (primary border) | Already in RSSB (`select`) |
| 30 | **Text input + field** | 14 | `6988:87878`, `11537:300580`, `5466:155267`, `9361:111136` | default, focus, disabled/read-only (grey fill), valid (green helper "NIN Format is Valid!"), error (red helper), input with trailing solid search button (`5466:155267`) | Required asterisk in red; helper text below |
| 31 | **Textarea / comment box** | 4 | `4512:6663` ("Leave Comment (Optional)"); `10574:192731` (decision); `9361:111136`; states "Reason for change" | default, focus, filled, error, disabled; helper "Shown to the applicant." | |
| 32 | **Checkbox** | 5 | `326:3355`, `327:3964` (with error hint), `8656:160988`, `11537:302713`, `11537:303468` | consent checkbox; channel choice (Phone / Email) revealing an input | Already in RSSB |
| 33 | **Radio card (decision option)** | 3 | drawer `11881:21273`; account choice `11899:19849`; states `11915:19812` | label + description; default, hover, selected (primary border + tint), focus, disabled, error ("Choose a decision to continue") | |
| 34 | **Switch** | 1 | settings `338:5770` ("Enabled") | on | Already in RSSB |
| 35 | **Button** | 43 | everywhere; full matrix in states `11915:19812` | primary, secondary outline (primary text), neutral grey, ghost/link, destructive solid red, destructive soft (pink "Reset Application"), success solid green (Approve, `4512:6663`), disabled (pale primary), loading ("Saving…" keeps width) | States sheet: 4 types × 6 states, 4px focus ring |
| 36 | **Icon button** | 10 | edit/delete tinted squares `8656:163018`; eye action `9311:26505`; filled search square `9311:26505`; modal close circle | tinted lavender (edit), tinted pink (delete), outline square, filled primary | |
| 37 | **Button group / action footer** | 20 | wizards `5457:129654`, `11537:303468`; review `10574:192731`, `11899:19849` | left destructive or secondary (Reset / Cancel) + right Back / Next; Reject + Approve pair; footer status text "0 of 2 documents reviewed" + actions | Approve stays disabled until all documents are reviewed |
| 38 | **Link (inline / action link)** | 12 | "See Calculations" `5457:129654`; "Add accounts" `8656:163018`; "Review Document" `4415:110378`; "Edit details" `12111:186324`; "View" `8656:160988` | underlined primary; icon + link; plain primary text | |
| 39 | **Alert / banner** | 7 | member promo banner `327:3691`; warning banner `7526:14272` ("information … does not match"); info callout `11537:300580`; cap notice `11881:21273` | solid indigo promo banner with CTAs + dismiss; warning (peach, icon, close); info (lavender, icon) | |
| 40 | **Inline note / callout box** | 3 | schedule note `4483:45168`; computation formula `10997:128867`; "Paid to guardian's account" `11881:20392` | grey note with link; italic formula line; icon line | |
| 41 | **Inline error pill (form-level)** | 1 | schedule appointment `4502:73683` ("Please select date before proceeding") | red-tinted pill with icon in the modal header | Behaves like an error summary |
| 42 | **Toast** | 1 | states `11915:19812` | success ("Beneficiary list confirmed"), error ("Decision not saved") | Bottom-right, 400px, auto-dismiss after 6s; errors stay until closed |
| 43 | **Avatar** | 40 | user chip everywhere; initials `7526:13425` (KE), `11881:20392` (CM); queue rows `4415:110378`; building icon `9361:111136` | photo, placeholder, initials (grey or primary), icon avatar | Already in RSSB |
| 44 | **Master–detail queue list** | 2 (+5 behind modals) | Patient Queue `4415:110378`, `4513:14800` | left list of selectable cards (avatar + name + "Applied" date + arrow), selected = primary border; search + filter on top; right pane is the file review | |
| 45 | **Comparison table (match matrix)** | 1 | multi-applicant `11899:19849` | rows × application columns + "Match" result pills; header pill "4 of 4 match" | |
| 46 | **Summary / total highlight** | 2 | `10997:128867` (Total amount, primary border); `11881:20392` (total row) | | |
| 47 | **Mini stat tiles (breakdown)** | 2 | monthly salary tiles `10997:128867`, `11881:20392` | one main figure + 3 month tiles | |
| 48 | **Dropdown / action menu** | 1 (blurred) | behind stop-benefit modal `4772:105307` | menu under an actions button | Already in RSSB (`dropdown-menu`) |
| 49 | **Language selector** | 4 | member portal `327:3691` | "English ▾" text dropdown | Gen 1 only |
| 50 | **Top nav pills** | 4 | member portal `327:3691`, `338:5770` | Home / Settings, active = outlined pill | Gen 1 only |
| 51 | **Divider** | many | description lists, tables, `11537:303468` | horizontal; vertical dividers in `4415:110378` | |
| 52 | **Icon set** | — | states `11915:19812` | Phosphor regular 24px grid; fill for selected/status | The redesign states Phosphor. RSSB uses Iconsax, so treat this as a note only |

Not seen anywhere: breadcrumbs, pagination, tooltip, popover, timeline / activity log, progress bar, OTP, spinner (only "Saving…"), multi-file dropzone, charts.

Out of scope: `338:5523` "Clarity message to our Members" is an SMS mock-up on a phone (KIN / ENG), not a UI component.

## 2. What RSSB already has

RSSB registry: avatar, badge, button, card, checkbox, dropdown-menu, empty-state, error-summary, field, icon, input, otp-input, progress-bar, radio, search-field, select, skeleton, spinner, switch, textarea, user-chip.

| Seen in IMISANZU | RSSB status |
|---|---|
| Avatar | **have** (`avatar`) |
| Status badge, Tag/chip | **have** (`badge`); check the dot variant and the status set (Not started / Pending / In review / Changes requested / Approved / Rejected / Paid) |
| Button (all variants incl. loading, success, destructive-soft) | **have** (`button`); check that success and destructive-soft variants exist |
| Icon button | partly (`button` icon-only?) |
| Card / section panel | **have** (`card`) |
| Checkbox | **have** |
| Radio card (decision option) | partly (`radio`; the card variant is new) |
| Dropdown / action menu | **have** (`dropdown-menu`) |
| Table empty / no results / error | **have** (`empty-state`) |
| Inline error pill / form error | **have** (`error-summary`) |
| Field, Input, valid/error helper | **have** (`field`, `input`) |
| Textarea | **have** |
| Search (table + ⌘K) | **have** (`search-field`); the ⌘K hint may be new |
| Select | **have** |
| Table loading | **have** (`skeleton`) |
| "Saving…" | **have** (`spinner`) |
| Switch | **have** |
| User chip | **have** (`user-chip`) |
| Icons | **have** (`icon`, Iconsax) |
| **Missing:** Table, Expandable row, Side navigation, Top bar, Page header (back), Stat card, Tabs, Segmented control, Vertical stepper / Step, Description list, List-row card, Record header, Modal, Drawer, Document viewer, Document item / file upload, Calendar date picker, Date/time input, Alert/banner, Toast, Link, Filter bar, Comparison table, Master–detail list | **new** |

## 3. Page-level patterns

1. **Dashboard / list page:** stat cards row + search + filter pills + data table with status and a row action (`4414:109281`, `9311:26505`, `7581:13023`, `12111:186762`, `11881:20028`). Gen 3 adds a page hero and segmented count tabs.
2. **Multi-step wizard with a vertical stepper:** left step rail inside one card, form on the right, footer with Reset/Cancel on the left and Back/Next on the right. The last step is a review of stacked description cards with "Edit" links + consent checkbox + Submit (`5457:129654`, `8656:160988`, `11537:300580`, `11537:303468`, bank sharing `326:3355`).
3. **Lookup-then-confirm step:** enter ID / NID, then search, then a member details panel with an eligibility pill, then continue (`5466:155267`, `11537:300580`).
4. **Detail page with tabs:** record header (avatar, name, status tag, primary action) + underline tabs + description-list cards + list-row cards with per-row actions (`7526:13425`, `7526:14272` with warning banner, `7525:12531`).
5. **Master–detail queue:** a patient queue list on the left and file review on the right with the primary action top-right (`4415:110378`, `4513:14800`).
6. **Review / approve (maker–checker):** case header + section nav rail + read-only details + decision textarea + Reject / Approve (`10574:192731`, `9329:19208` list). The Gen 3 version reviews each document in a **drawer** with radio-card decisions, and the page-level Approve stays disabled until "N of N documents reviewed" (`11881:20392`, `11881:21273`).
7. **Investigation form journey:** long sectioned form (selects, read-only inputs, date/time, many textareas) driven by a section stepper with done checks (`9361:111136`, section `9314:29949`, 15 frames).
8. **Single-field action modal:** one input with live validation (valid green / error red) + Cancel / primary (`6988:87878`, `7526:13092`, `7512:60255`), and confirm-with-reason modals (`4772:105307`).
9. **Two-pane modal:** details or context on the left, document preview or calendar on the right (`4512:6663`, `4483:45168`).
10. **Reconciliation / comparison:** match matrix + side-by-side applicant cards + "resolve before confirming" radio cards + combined summary (`11899:19849`).
11. **Settings / consent management:** a simple list of granted permissions with a switch and expiry (`338:5770`).
