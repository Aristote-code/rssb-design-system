# Skeleton: measurements (AlignUI | Untitled | RSSB)

Internal review file; never linked from the docs.

Neither reference has a skeleton component: `reference/alignui/INDEX.md` ("Loading / progress / skeleton: ui-progress-bar, ui-progress-circle (no skeleton)") and `reference/README.md` ("Untitled has no accordion, card, skeleton or stepper component page"). The RSSB values come from the brief (`audit/briefs/spinner-progress.md` §4), DECISIONS D-L4 and the benchmark (Citi Bike, Thumbtack, NN/g), on the references' shared conventions for the parts a skeleton mirrors:

| Property | Reference convention used | RSSB |
|---|---|---|
| Fill | both systems' neutral track colour (AlignUI `bg-soft-200`, Untitled `bg-tertiary`/`bg-quaternary` for the progress track and spinner ring) | `bg-muted` (the ProgressBar track and spinner ring) |
| Text line | n/a | line box = the text style's line height (20 / 24 / 32), bar 8 shorter (12 / 16 / 24), `radius-sm` |
| Paragraph | n/a | lines stacked at the line height, last line 60% |
| Block | n/a | `radius-md` (control radius), sized like the control or media it stands for |
| Circle | the Avatar it stands for | `radius-full`, `size-avatar-*` |
| Motion | Tailwind `animate-pulse` (opacity, 2 s) | `motion-safe:animate-pulse`, still under reduced motion |
| Accessibility | n/a | shapes `aria-hidden`; `SkeletonGroup` `aria-busy="true"` + visually hidden `role="status"` label |
