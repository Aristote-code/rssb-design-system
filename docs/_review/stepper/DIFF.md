# Stepper: intentional differences

- Row height 40 instead of the IMISANZU Step's 44: no 44 token; 40 matches control-md (size parity) and the 40 touch target.
- Complete indicator is the status-success bulk icon (tinted circle, solid green check) instead of a solid green circle with a white check: there is no solid success background token and no plain check icon; the bulk status icon reads as the same mark.
- Vertical rail has no connector line (AlignUI / IMISANZU form); the horizontal form adds Untitled's connector, green after a complete step.
- Compact "Step 2 of 5" form below 640 (neither reference ships one; Pagination's compact layout is the in-system precedent).
- Labels 14 (caption) as both references, not IMISANZU's 16.
- `current` is 1-based, as Pagination's `page`; AlignUI's demo uses a 0-based index.
