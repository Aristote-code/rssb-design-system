# Wave D — every remaining component RSSB needs (overnight run, 2026-11-28)

The source is the researcher gap analysis (Untitled + AlignUI local extracts, the IMISANZU inventory, standard DSs). It is built ONE batch at a time, after T22 → T24 → T23 → bold icons. Each batch: one worker, its own port, `--jobs 1`, cleanup, the full per-component Done list from AGENTS.md ("Adding a component"), with RSSB examples centred via ExampleWidth.

**Before building anything new, extend the existing component when the thing is a variant** (e.g. amount input = Input variant, not a new component). Check the existing spec-meta first; report the choice.

| Batch | Contents | Port |
|---|---|---|
| D1 Inputs | money/amount input (RWF, thousands separators, right-aligned figures), phone input with country code (+250 default), time input, month-year picker (contribution period), date-range presets (check the date picker first), password strength + rules checklist | 3386 |
| D2 Combobox family | combobox (searchable select, async/large lists: district→sector cascade, bank, employer), multi-select with chips, tag input, filter bar (chips + "More filters" + clear), table toolbar (search, filters, bulk-selection bar with count + actions, column visibility) | 3387 |
| D3 Table power | sorting, sticky header, row selection with checkbox + select-all, expandable row (detail panel), context menu (row actions on right-click and the ⋯ button); verify what Table already has, and extend Table rather than fork it | 3388 |
| D4 Choice and sections | radio card + checkbox card, settings list (switch rows), form section layout (title/description + field grid), inline-edit card section ("Edit" → fields → Save/Cancel) | 3389 |
| D5 Navigation | language switcher (Kinyarwanda / English / Français), mobile bottom navigation, section nav (in-page), side-navigation collapsed + mobile + app switcher (verify what exists), page header back link, dot stepper, load-more pagination | 3390 |
| D6 Display | status badge set check (dot + label: Pending, In review, Changes requested, Approved, Rejected, Paid; extend Badge if needed), avatar group, kbd, record header (avatar, name, IDs, status, actions), list-row card, summary total + page hero count, progress circle | 3391 |
| D7 Wave C rest | button group + action footer, timeline + activity feed (audit trail), scroll area, featured icon, document viewer (PDF/image, zoom, pages, download) | 3392 |
| D8 Feedback and overlays | page-level banner (Alert variant: dismissible, with actions; check Alert first), hover card, notification center (bell panel with tabs, unread), toast action check | 3393 |
| D9 Patterns | form wizard layout (step rail + content + sticky footer), lookup-then-confirm (NID/RSSB number lookup → result panel → eligibility), master-detail queue, auth pages (sign in, forgot password, verify OTP), error pages (404/403/500/maintenance, using illustrations), print layout (receipt/statement), QR code block | 3394 |
| D10 Charts | bar, line, donut + legend + tooltip, on tokens (dataviz palette from tokens; propose tokens if needed) | 3395 |
| D11 Extras | slider/range, rating, tree view (province→district→sector), signature pad, camera/photo capture (file upload variant), rich text editor (minimal: bold/italic/list/link), carousel, video player | 3396 |

Skipped as already covered: confirm-with-reason and session timeout (T23), offline and table states (illustrations + Table states), mobile bottom sheet (added to T24), command menu (T23), announcement (T22).

After the last batch: full `npm run verify`, commit, push (private repo), deploy to Netlify + Vercel, and a morning report for the user.
| T30 RSSB checker + prototyping kit (MCP + skill + CLI) | after release; brief t30-rssb-checker-brief.md | tbd |
