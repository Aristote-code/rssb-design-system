# Spinner, ProgressBar and Skeleton: UX benchmark

Wave C2. Brief: `audit/briefs/spinner-progress.md` (Button spinner `354:1512`; Daniel `424:466`, `567:16716`); shared rules: `audit/briefs/README-display-overlay.md` (§5.2, §6, §7 Q8).

Method: Mobbin standard search only; every screen below was opened with `mobbin_get_screen_detail`; nothing was saved to the Mobbin account. The Apple HIG progress-indicator page did not render and is not used as evidence.

## 1. Surveyed

### Product examples (Mobbin, all inspected)

| # | Product, platform | Link | What it shows |
|---|---|---|---|
| 1 | Citi Bike, iOS (ride history loading) | [screen](https://mobbin.com/screens/400a3ae1-51e5-4f27-9f53-ec93b53f112f) | Skeleton that **mirrors the real list** (section label, circle + two lines, footer line), very light neutral grey, square ends; the real nav bar and title stay. |
| 2 | Thumbtack, iOS (results loading) | [screen](https://mobbin.com/screens/8d1ba56e-851d-4e85-af50-4d47d5f23638) | Skeleton cards (real card edge) with rounded neutral bars, a circle and a button block; a **real heading in words** says what is happening ("Scanning review data for all qualified pros.."). |
| 3 | Airtable, web (upload dialog) | [screen](https://mobbin.com/screens/f5b0dbcb-bf2f-4b46-aea2-96584e251470) | File name + size, a thin determinate bar along the footer, a small spinner + "Uploading: 98%", **pause and cancel** controls, title "Uploading 1 file". |
| 4 | Hinge, iOS (upload) | [screen](https://mobbin.com/screens/a4fa6171-5d16-46fa-adca-25af1431eb34) | Determinate bar (~6 px, round caps, brand fill on a light grey track) under a plain label "Uploading encrypted 3D face scan"; no percentage. |
| 5 | Brainly, iOS (new document) | [screen](https://mobbin.com/screens/b01d36ab-79dd-4c4f-902c-655a57fa7b9c) | "Uploading file..." strip under the nav and a submit button whose **label is replaced by a spinner**, form dimmed. Counter-example: the button loses its name. |
| 6 | Lightyear, iOS (transaction detail) | [screen](https://mobbin.com/screens/bc40b4de-9e9e-41a4-a388-b2d5b7e22ddd) | A long-running *business* process shown as a status ("Pending" badge) plus a **timeline of steps with dates** ("Withdrawal requested", "Withdrawal complete — Completes Tuesday, 14 July"), not a spinner or bar. |
| 7 | Contra, web (sidebar) | [screen](https://mobbin.com/screens/2925f100-f4f1-4db5-b951-928ac1816a3c) | Circular "44% Complete profile" widget: completeness, not loading. |

### Design-system references

| Source | URL | Facts used |
|---|---|---|
| NN/g, Skeleton screens 101 | https://www.nngroup.com/articles/skeleton-screens/ | Under 1 s: no skeleton or spinner ("a flash … can feel jarring"); 2–10 s: spinner for one module, skeleton for a full-screen load; over 10 s: progress bar; static skeletons mirror the layout; animated ones can be "distracting, annoying, or even create accessibility problems"; frame-only skeletons are not recommended; never for uploads/downloads. |
| NN/g, Progress indicators | https://www.nngroup.com/articles/progress-indicators/ | "Use a progress indicator for any action that takes longer than about 1.0 second"; looped animation for 2–9 s; percent-done for 10 s+; explain with text ("Loading comments…"); generous time estimates; steps ("3 of 50") are fine; let people stop long actions; show the first click was accepted instead of "don't click again". |
| IBM Carbon Progress bar | https://carbondesignsystem.com/components/progress-bar/usage/ | Heights **8 (big) and 4 (small)**; label above, helper text below, nothing inside the track; helper can be a count ("42/256 items"); error: bar stays, error helper text conveys the problem (not colour alone); success: bar complete + check icon; label required for accessibility (may be visually hidden); `progressbar` role. |
| IBM Carbon Loading | https://carbondesignsystem.com/components/loading/usage/ | Spinner when a wait exceeds ~3 s; "For full-screen loads, skeleton states are preferred over indicators"; small inline size near buttons; optional label ("Loading data…"). |

## 2. Pattern comparison

| Choice | Citi Bike | Thumbtack | Airtable | Hinge | Brainly | Lightyear | NN/g | Carbon | Figma |
|---|---|---|---|---|---|---|---|---|---|
| Indicator | skeleton | skeleton + words | bar + spinner + % | bar + words | strip + button spinner | status + timeline | by duration | by duration | spinner hidden in Button; 7-px gradient bar; indigo-tinted skeleton |
| Words | page title | **what is happening** | "Uploading: 98%" | **what is uploading** | "Uploading file..." | step names + dates | explain with text | label required | "Upload in Progress…" |
| Skeleton colour | neutral light grey | neutral | — | — | — | — | grey boxes | — | Primary300 20% |
| Bar height | — | — | ~2–3 | ~6 | — | — | — | 4 / 8 | 7 |
| Stop / cancel | — | — | pause + cancel | — | — | — | let users stop | — | — |
| Button while working | — | — | — | — | **label lost** | — | show click accepted | small inline loader | Loading boolean |

## 3. Recommendation

1. **Choose the indicator by what is known, then by duration** (NN/g, Carbon):
   - Pressed a button → Button `loading` (immediate feedback; label stays, unlike Brainly).
   - A region whose layout is known (list, card, page) → `Skeleton`.
   - A single small module, or layout unknown, 2–10 s → `Spinner` **with words**.
   - Measurable work (uploads, multi-file submissions) or over ~10 s → `ProgressBar` with label, value or steps, time hint, and Cancel.
   - A business process that takes days (claim review, withdrawal) → a status Badge plus a timeline of steps (Lightyear): a future Stepper/Timeline, never a spinner.
2. **Wait about one second before showing a region indicator** (NN/g: under 1 s no spinner/skeleton; flashes are jarring). The brief's 400 ms is replaced by 1000 ms; once shown, keep it at least 500 ms so it does not flicker (engineering constant).
3. **Always say what is loading** (NN/g, Thumbtack, Hinge): a standalone Spinner shows its label by default; a Skeleton region has a visually hidden status text and keeps the real page heading.
4. **Skeletons mirror the real layout, neutral grey, real chrome kept** (Citi Bike, Thumbtack, NN/g). Pulse gently only under `motion-safe`; static otherwise.
5. **ProgressBar anatomy from Carbon**: label above, value at the end of the label row, hint below, track 4 or 8, nothing inside the track; error keeps the bar and states the problem in text; a Cancel action for uploads (Airtable, NN/g).
6. **Success is words + icon, the bar keeps its colour.** Carbon turns the bar green; RSSB's success hues fail 3:1 on white (`success-600` 1.77:1, `success-700` 3.16:1 marginal, `tokens.json` notes) and a colour change adds nothing the words do not say.

## 4. Figma vs best practice → decision

| UX choice | Figma origin | Best practice | Decision |
|---|---|---|---|
| Spinner only inside Button (hidden boolean) | `354:1512` | standalone spinner with label (Carbon, NN/g) | **Keep brief** (standalone 16/20/24) and **change** `showLabel` default to `true`; hidden label only when adjacent text already says what loads |
| Page-level spinner delay 400 ms | brief §7 | ~1 s (NN/g) | **Change**: 1000 ms delay, 500 ms minimum on screen, for Spinner and Skeleton regions; Button `loading` is immediate |
| Progress bar 7-px gradient stroke fading to transparent | Daniel `567:16716` | solid indicator, 4 / 8 (Carbon) | **Keep brief**: solid `MISSING: bg-progress`, `MISSING: progress-sm-height` 4 / `progress-md-height` 8 |
| "69% Upload in Progress… 15s left" | Daniel | label names the thing, generous estimate in words, steps allowed (NN/g, Carbon) | **Keep brief** content rules ("Uploading payslip.pdf", "About 15 seconds left", "2 of 3 files") |
| Completed bar `Success500` (1.6:1) | Daniel | success shown with icon + words | **Keep brief**: bar stays `bg-progress`; `tick-circle` + "Uploaded" in `text-success` |
| Error state | none in Figma | bar stays, error text below (Carbon) | **Keep brief**, icon `status-error` (octagon, the error mark, `badge.md` §4; Iconsax `warning`) instead of the triangle |
| No cancel | Daniel | stop long actions (NN/g, Airtable) | **Change**: uploads put a Button `ghost` `sm` "Cancel upload" at the end of the label row (composition, not a ProgressBar prop) |
| Skeleton indigo tint `Primary300` 20%, radius 10 | Daniel `424:466` | neutral grey (Citi Bike, Thumbtack, NN/g "gray boxes") | **Keep brief**: `bg-muted`, `radius-sm` lines, `radius-md` blocks, `radius-full` circles |
| Skeleton as loose rectangles | Daniel | mirror the real layout; keep real header | **Keep brief** and add: page title, tabs and toolbar render for real; only data areas are skeletons |
| Skeleton pulse | — | animated can distract (NN/g); static allowed | **Keep** gentle pulse under `motion-safe`, static under reduced motion |
| Steppers in the same frames | Daniel, Eric `1401:2067` | claim/withdrawal timelines (Lightyear) | **Later** (see §5) |

## 5. Open questions answered

- **README §7 Q8a / brief Q1: Stepper as its own component later?** **Yes, later**, and scope it as two uses: a form *stepper* (Eric's Option 2, numbers + labels) and a status *timeline* for long business processes (claim submitted → in review → approved, with dates), the Lightyear pattern. The timeline is the one members will see most (checking a claim), so it should be prioritised in the next display wave.
- **README §7 Q8b / brief Q2: neutral or brand skeleton?** **Neutral `bg-muted`.** Every surveyed skeleton is neutral grey; NN/g describes grey boxes; an indigo tint reads as content or selection in RSSB, where indigo is the action colour.

No escalation.

## 6. Token and spec implications

- `MISSING: bg-progress` (light primary-600, dark primary-300) and `MISSING: progress-sm-height` 4 / `progress-md-height` 8 stay (Carbon uses the same heights).
- No `bg-skeleton` token.
- Timing constants (not tokens): `LOADING_DELAY_MS = 1000`, `LOADING_MIN_VISIBLE_MS = 500`, documented in the Spinner and Skeleton specs.
- Spec changes: Spinner `showLabel` default `true`; ProgressBar `status="error"` icon `warning`; ProgressBar docs show the Cancel composition and the steps form of `valueText` ("2 of 3 files").
