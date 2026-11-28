# Date picker: intentional differences

- **Trigger is a typed field, not a button.** AlignUI and Untitled open the calendar from a button showing the date. RSSB members type dates of birth and document dates far faster than they pick them, and GOV.UK-style typed entry is the accessible path; the calendar opens from a FieldAction at the end of the box. Validation flows through Field.
- **Panel built on the Radix popover primitive, not on PopoverContent.** RSSB Popover requires a visible title and close button and is fixed at 320 wide; the canonical calendar has neither and the range needs two months (about 600). DatePicker reuses `Popover` (state) and `PopoverTrigger` (aria-haspopup, aria-expanded, aria-controls) and draws its own content with the same surface tokens, offset 8 and collision padding 8.
- **Day radius radius-md** (AlignUI 8) rather than Untitled's full circle: DESIGN.md radius table gives controls radius-md.
- **Weeks start on Monday** (Rwanda, IMISANZU Mo-Su); `weekStartsOn={0}` for Sunday.
- **Typed format DD/MM/YYYY** (Rwanda), not Untitled's MM/DD/YYYY.
- **TimeSlotGroup added** (not in either reference): the IMISANZU schedule-appointment screens need times of a day; built as a native radio group in a Fieldset so examples need no raw buttons.
- **Day size token missing:** RSSB-GAP calendar-day-size (40); `h-control-md-height` and `w-[var(--rssb-control-md-height)]` stand in.
- IMISANZU outlines the selected day; RSSB fills it (canonical in both references, stronger state).
- **Other months' days are left empty**, as Untitled's two-month calendar does: the faded numbers both references show in a single month fail text contrast in dark (axe color-contrast), and they cannot be chosen.
