# Error summary: benchmark (internal)

Internal review note, not linked from any page. Written while building `error-summary` (no Figma brief exists for it; it was found missing while building Field, which used an unstyled heading-and-links block with an RSSB-GAP marker in `docs/app/components/field/_examples/error-summary.tsx`).

Sources: GOV.UK Design System (primary, a government service like RSSB), USWDS, Carbon, Atlassian, and six Mobbin web screens inspected one by one with `mobbin_get_screen_detail` (standard search only; nothing saved to the account). Rules already decided: `audit/benchmarks/DECISIONS-forms.md` D-F4 (validation timing and when a summary shows), D-F5 (error markup), D-F6 (never disable submit).

## 1. Design systems

| | GOV.UK error summary | USWDS | Carbon | Atlassian |
|---|---|---|---|---|
| Exists as a component | Yes: `govukErrorSummary` | No: an Alert (`usa-alert--error`, `role="alert"`); guidance only says long forms keep inline validation next to any errors at the top | No: inline errors at fields; an inline or toast notification for form-level failures | No: inline field messages; a Section message (error) at the top for form-level failures |
| When | Every time there is a validation error, even one | (Alert) any failure | Form-level failure only | Form-level failure only |
| Heading | Fixed "There is a problem", an `h2` | Short title that starts with the type ("Error ...") | Notification title | Section message title |
| Content | One link per error, same words as the inline message; optional description | Free text | Free text | Free text, optional actions |
| Link target | The field; a multi-field answer (date) links to the first field in error, else the first field; radios and checkboxes the first option | n/a | n/a | n/a |
| Focus | Moves to the summary on page load (JS, `tabindex="-1"` on the container), visible focus outline | Not moved | Not moved | Not moved |
| Link click | Focuses the input and scrolls its label (or the fieldset legend when legend and input fit in half the viewport, always for radios / checkboxes) into view; no hash jump | n/a | n/a | n/a |
| Live region | `role="alert"` on an inner element (moved there in v4.4 so JAWS reads the whole summary; `aria-labelledby` removed) | `role="alert"` | `role="status"` / `alert` by kind | none by default |
| Page title | "Error: " added to the start of the `<title>` | - | - | - |
| Placement | Top of `main`, under the back link or breadcrumbs, above the `h1` | Top of the form | Top of the form | Top of the form |
| Look | White, 5px red border all round, black heading, bold red links | Tinted red fill with a thick left bar | Tinted fill, left bar, icon | Tinted fill, icon |
| Empty | Renders nothing (v5.4 stopped an empty `ul`) | - | - | - |

## 2. Mobbin screens (inspected)

| # | App, screen | What it shows | Take-away |
|---|---|---|---|
| M1 | Amazon, sign-in with a wrong password ([screen](https://ujasntkfphywizsdaapi.supabase.co/storage/v1/object/public/content/app_screens/357c4b18-5dbc-4ad1-ab84-53214ae3d172.png)) | Box above the form: white fill, thin red edge with a thick red bar at the start, red octagon icon before a bold heading "There was a problem", then one plain line "Your password is incorrect" | Closest commercial match to GOV.UK: plain surface, red edge, status icon, a "problem" heading, the message below. No link (one field). |
| M2 | Udemy, bulk coupon CSV upload failed (dialog) ([screen](https://ujasntkfphywizsdaapi.supabase.co/storage/v1/object/public/content/app_screens/232a634d-e0b0-4181-ad20-6039737401bf.png)) | Salmon banner "Your CSV upload failed" with an icon, a paragraph ("No coupons have been created ... correct the errors below and upload the file again"), then a bullet "course_id is invalid in rows 2, 3, 4, 5, 6, and 1 more" | For file rows: say what was (not) imported in one sentence, then group rows by problem. Weakness: in a dialog that closes, the list is lost; long apology paragraph. |
| M3 | Spellbook, sign-in error ([screen](https://ujasntkfphywizsdaapi.supabase.co/storage/v1/object/public/content/app_screens/1d0586d8-b3e2-4e71-a2b4-7920ea67447c.png)) | Pale pink box at the top of the card, red circle icon, red text "Invalid email or password"; fields have no error of their own | Common SaaS banner. Shows the anti-pattern RSSB avoids: no field-level error, "Invalid" wording, red text on pink. |
| M4 | Pi, support form submit failed ([screen](https://ujasntkfphywizsdaapi.supabase.co/storage/v1/object/public/content/app_screens/2a97f4d4-6c69-4e09-a788-f6ef665c3453.png)) | Solid red toast at the top of the viewport with a triangle icon: "Failed to submit your request. Please check your connection and try again." | A service failure, not field errors: a toast is right for that and wrong for a list of answers to fix (it goes away, no links). Supports rule 9 (not a page message). |
| M5 | Tripadvisor, listing step 2 after step 1 saved ([screen](https://ujasntkfphywizsdaapi.supabase.co/storage/v1/object/public/content/app_screens/9791255d-4af1-4a37-8fb2-ec777b5ee575.png)) | Green success banner at the top of the form with a thick start bar, bold title, one sentence; labels say "(optional)" in words | Form-level status sits first in the form, title + one sentence. Same placement and anatomy as a summary, different status. |
| M6 | GitHub, Sponsors onboarding checklist ([screen](https://ujasntkfphywizsdaapi.supabase.co/storage/v1/object/public/content/app_screens/15337d66-af3e-4905-ad61-46b25bfa1eed.png)) | Card listing steps; the failed one in red with a status icon and a link "your Stripe dashboard" to fix it | A list of things to fix where each item links to where it is fixed. Red text links are readable when underlined and on white. |

Also looked at (record only, image not served by the image host, so not described visually): OpenTable iOS sign-up, "Please correct the highlighted field." under the fields with Continue disabled: a generic message plus a disabled button, both of which RSSB rules out (D-F5 specific wording, D-F6).

## 3. What RSSB builds, and why

| Decision | Choice | Evidence |
|---|---|---|
| Component | `ErrorSummary` in `forms` (beside Field), not `feedback`: it only exists with a form, links to form controls and shares Field's words | GOV.UK files it with form components; Carbon / Atlassian notifications (feedback) are a different job (M4) |
| When | Forms with more than three fields, on submit, even for one error; shorter forms focus the first invalid field | D-F4 (overrides GOV.UK's "always") |
| Heading | "There is a problem", real `h2` by default, `headingLevel` 2 / 3 / 4; feature-bold (panel title role) | GOV.UK; M1 uses the same idea |
| Words | `errorSummaryTitle` read from FieldTextProvider (typed `Partial<FieldText & ErrorSummaryText>`), `title` to override | Field words already live there; one provider per language |
| Look | `bg-surface` + 1px `border-error` + `radius-lg` (callout radius) + `status-error` icon 24; links `text-error`, underlined, `content-accent` | GOV.UK and M1 use a plain surface with a red edge. The tint (`bg-error-subtle`, M3, USWDS) was rejected: `border-focus` and the link colour are not checked on it (token notes), and the links need focus rings. 1px is the only border width token: the icon carries the weight GOV.UK's 5px border does |
| Focus | `tabIndex -1`, `useErrorSummary().focus()` after the errors are set (requestAnimationFrame, so it works when the summary mounts in the same update); focus-visible ring | GOV.UK. In a React app the summary appears after submit, so focus must follow the render |
| Live region | None (no `role="alert"`) | Focus already announces it; an alert inserted at the same time reads twice in an SPA. Matches Field's "errors are not live regions" |
| Link click | Focus the control with `preventScroll`, scroll the label into view; legend for radio / checkbox or when legend + control fit in half the viewport; ctrl / cmd / shift / middle clicks left to the browser; no hash change | GOV.UK `getAssociatedLegendOrLabel` |
| Fieldset | Link the group's one error to the first control in error, else its first control | GOV.UK date input rule |
| No target | Plain text item (`text-error`), for rows of an uploaded file | GOV.UK allows items without `href`; M2 |
| Description | Optional one sentence (what was or was not sent) | GOV.UK `descriptionText`; M2, M5 |
| Page title | Guidance + example: prefix with translated `errorPrefix` while shown | GOV.UK validation pattern |
| Empty | Renders nothing | GOV.UK v5.4 |
| Dismiss | No close button | GOV.UK; a dismissed summary hides errors that still exist |
