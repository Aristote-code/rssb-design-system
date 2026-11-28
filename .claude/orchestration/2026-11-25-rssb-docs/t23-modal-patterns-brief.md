# T23 — modal patterns: cover every kind of modal RSSB needs

User (2026-11-28): "there are many different varieties of modals that we didn't work on… uploading things, all those modals… I want to cover them all because modals really matter."

## What exists (docs/app/components/modal/_examples)
basic, centred, with-icon, title-only, destructive, irreversible, busy, action-error, form, from-menu, hide-close (session warning), unsaved, verification-code, media (add person), scrolling (terms), size-sm/md/lg, translated.

## Reference (local only)
`reference/untitledui/components-modals/catalogue/` (52 patterns: file upload, image crop, user selection, share, payment details/method, password prompt, two-factor, date picker, calendar event, centred video carousel, new message empty/filled, settings, invite…) and `reference/alignui/ui-modal`, plus `reference/alignui/ui-command-menu` and `reference/untitledui/components-command-menus`. Measure anatomy from these files; follow the RSSB Modal decisions already in DESIGN.md/specs/modal.md:
- centred by default
- 64/32/16 icon shell, tone matching the main button
- 32 padding
- footer rules
- max height 640, scrolling between dividers
- details in a subtle Card + DescriptionList
Never open the live sites.

## Build these as Modal examples (RSSB content, each centred via ExampleWidth, live and working)
**Uploading**
1. **Upload document**: drop zone (File upload) inside the modal, file list with per-file progress, error ("File is larger than 10 MB") and retry, replace/remove, Upload disabled until a valid file; Cancel during upload asks nothing and stops it.
2. **Bulk upload with results**: employer uploads a payroll CSV → processing state (Progress bar) → results: "218 rows added, 4 need fixing", list of the errors, "Download error report", "Upload again". Must handle the in-progress close (X becomes "Stop upload?").
3. **Profile photo with crop**: choose image → crop/zoom square → Save. If a crop control would need a new component, build a minimal example-level one only from RSSB parts and record an RSSB-GAP; report it.

**Confirming and finishing**
4. **Review before submitting**: payment or claim summary (subtle Card + DescriptionList, amount in large type), "Edit" back, "Submit claim".
5. **Success / done**: claim submitted, reference number with Copy button (toast "Copied"), "Track claim" + "Done". Success icon tone (add `success` to ModalIconTone if needed; tone rule = main button stays primary, document it).
6. **Waiting on the phone**: mobile money "Approve the payment on your phone" with a countdown, Resend prompt, Cancel; success and expired states.
7. **Bulk action confirm**: "Delete 12 drafts?" with the count in the title and the main button.

**Back-office decisions**
8. **Reject with a reason**: required Select of reasons + Textarea note (character count), error summary on submit.
9. **Approve with a note**: optional note, approve primary.
10. **Assign / reassign case**: search + selectable list of officers (Avatar, name, role, current workload Badge), one selected, "Assign".
11. **Request more documents**: checklist of document types (Checkbox) + message to the member.

**Sharing, export and security**
12. **Export / download**: format (radio cards: PDF / CSV / Excel), date range (Date picker), include options (Switch), "Download". The existing "Download statement" form can be folded in.
13. **Share a link**: read-only link field + Copy, expiry select, who can open it.
14. **Confirm with password**: before changing bank account, "Enter your password to continue". Password Input with show/hide; wrong-password error.
15. **Session about to end**: live countdown (aria-live polite at minute steps), "Stay signed in" / "Sign out". Replaces or extends hide-close; keep amber per earlier decision.

**Viewing**
16. **Document preview**: large modal (xl) with a page image, page count, zoom, Download/Print; note the document viewer component comes later (RSSB-GAP if needed).
17. **Image/photo carousel**: e.g. evidence photos for an occupational-hazard claim, prev/next, counter.

**Search**
18. **Command menu (⌘K)**: the Top bar already shows ⌘K. Build `command-menu` as a NEW component (group overlay) on the Modal dialog: search input, grouped results (Pages, Members, Claims, Actions), keyboard up/down/enter, recent searches, empty state, loading, shortcut hints. Full component files per AGENTS.md "Adding a component". Wire the Top bar search example to open it.

## Rules
- Each pattern = one `_examples/<name>.tsx` on the Modal page, grouped under clear section headings on the page (Uploading, Confirming, Decisions, Sharing and security, Viewing). Keep every existing example.
- **Only reusable behaviour belongs in Modal.** Add an API only when a pattern can't be built without it, for example a `success` tone or a footer slot for the step text. List every API change.
- Update `specs/modal.md` with a "Which modal pattern" table (scenario → pattern → key rules) and good/bad examples for upload, review, reject-with-reason; DESIGN.md modal lines in place; regenerate specs; extend `modal.test.mjs` (upload progress/error, countdown aria-live, reject requires a reason, assign selection keyboard) and the command-menu test.
- ONLY builder (user's Mac): one dev server on port 3384 (`NEXT_DIST_DIR=.next-modals`), `--jobs 1`, minimal browser runs; clean up server/tsconfig line/dist dir. Leave 3310 alone. Preset classes only; lint:usage clean; no new tokens unless unavoidable (report).
- Report with screenshots in `docs/_review/t23-modals/` (each pattern at 1440 light, a few dark and 390), API changes, gaps, tests, open questions.
