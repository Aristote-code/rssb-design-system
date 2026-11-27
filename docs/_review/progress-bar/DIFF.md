# ProgressBar: differences from Figma

Internal review file; never linked from the docs. Figma: Daniel's Progress Indicator `567:16716` (draft). Images: `figma-vs-code.png`, `reference-compare.png`.

| # | Figma | Code | Why |
|---|---|---|---|
| 1 | 7 px stroke, gradient fading to transparent | Solid `bg-progress`, track 4 (`sm`) or 8 (`md`, default) | Gradient end fails 3:1; 7 off grid; D-L3, Carbon |
| 2 | "Upload in Progress…", 69% before the label | Label names the task ("Uploading payslip.pdf"), value at the end of the label row | Brief §8; AlignUI and Carbon anatomy |
| 3 | "15s left" in `Neutrals400` 2.61:1, 10/12 | "About 15 seconds left", `caption-regular` `text-muted`, under the bar | Contrast; words not abbreviations; no 10/12 style |
| 4 | Completed bar `Success500` (1.6:1), green tick | Bar stays `bg-progress`; `status-success` icon + past tense in `text-success` | Contrast; colour never the only cue (D-L3) |
| 5 | No error state | `status="error"`: bar stays, `status-error` + reason in `text-error` | D-L3, Carbon |
| 6 | `Primary10` panel, radius 10/10/0/0 | No panel; the bar sits in its card | `Primary10` dropped (§8 #8) |
| 7 | No cancel | Composition: Button ghost sm "Cancel upload" at the end of the label row (`-my-8`) | D-L3, NN/g |
| 8 | Label 16/24 500 and 10/12 700 | `caption-medium` label, `caption-bold` value | Brief §4; one type ramp |
| 9 | No accessibility | `role="progressbar"`, named, valuetext, described by the hint; outcome in an always-present `role="status"`; visible value `aria-hidden` | Brief §7 |
