# T19 — Select with a styled list + 16px field chevrons

User feedback (2026-11-27, with a screenshot of the Modal "Download statement" Year select):
1. "When you click on it, the drop down comes looking black, like the default HTML is not worked on… it's everywhere this component is used." The Select is a native `<select>`, so the OS draws the open list (dark/grey, unstyled).
2. "This chevron looking down here in this input and everywhere it's used, you're making it too big."

Evidence (local extracts): AlignUI `reference/alignui/ui-select/catalogue/*.open-1440.png` and Untitled `reference/untitledui/components-select/catalogue/*.open-1440.png` both open a custom listbox: white panel, radius ~8, soft shadow + 1px edge, 4px inset, rows ~36–40 with 12px side padding, hover tint, selected row marked (AlignUI ring/tint, Untitled check). Chevron: Untitled 16×16; AlignUI a 20 box with a thin small arrow.

## Do
1. **Rebuild `docs/registry/ui/select.tsx` as a custom listbox** (use `@radix-ui/react-select`, pinned, one `npm install` — it renders a hidden native select so form submission, `name`, `required`, `defaultValue`, form reset keep working). Keep the existing public API as far as possible (`Select`, items, `placeholder`, sizes sm/md/lg = 36/40/48, `disabled`, `invalid`, Field wiring: label, hint, error, "(Optional)", `aria-describedby`); list any API change.
   - Trigger: the field box (same look as Input), value text, chevron **16** at every size, placeholder `text-muted`.
   - Panel: reuse the Dropdown menu's surface tokens (bg-raised, border, shadow, radius, max height `menu-max-height`, scroll); item height 40 (48 touch), padding, 16 icon slot optional, selected = tick at the end or tint — match Dropdown menu's selected treatment so the two look like one family; group labels and separators; disabled items; typeahead; Home/End; long-label wrapping; RTL not needed.
   - Dark mode styled from tokens (no OS colours).
   - APG select-only combobox behaviour (Radix provides it); test keyboard, screen-reader names, form submit value, required error.
2. **Chevrons to 16 in every field-style control**: Select, Date picker trigger (if it has one), and any other `chevron-down`/`arrow-down` inside a field box (grep `docs/registry/ui`). Leave Buttons (their icon size is set by Button) and the User chip (its own decided size) unless the references clearly show 16 there too — report what you changed.
3. Update the Select page examples (all must open the styled list; keep every existing example, add "Open list", "Groups", "Disabled options", "Long options"), fixtures, `select.test.mjs`, `specs/select.md`, spec-meta, generated spec, DESIGN.md lines that say Select is native (edit in place). Every place that uses Select (Modal, Table page-size, Date picker, Card examples…) must keep working — run their tests too.

## Rules
- You are the ONLY builder running (the user's Mac freezes with parallel builders): one dev server (port 3380, `NEXT_DIST_DIR=.next-select`), tests with `--jobs 1`, minimal browser runs; stop the server, remove its tsconfig line, delete the dist dir at the end.
- Local references only. Preset classes only; lint:usage clean. No token edits (list gaps).
- Checks: `--only select` plus the components that use Select, preview-centre for those pages, `qa:sweep` on the select page (0 errors), specs, check:contrast, check:docs, test:lint-usage.

## Report
API changes, what changed where (chevrons), tests, check results, screenshots (open list light/dark, 1440/390), open questions.
