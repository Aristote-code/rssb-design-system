# Document item measurements (AlignUI | Untitled | RSSB)

Sources: `reference/untitledui/components-file-uploaders/catalogue/01-file-upload-example.*`, `reference/untitledui/source/components/application/file-upload/file-upload-base.tsx`; `reference/alignui/ui-file-upload/catalogue/01-overview.*`, `02-file-format-icon.*`, `reference/alignui/source/.../file-upload.tsx`. IMISANZU `8656:163018`, `11881:20392`, `11881:21273` as taste.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Row | dropzone only; file format icon 40 | bordered, radius-xl 12, padding 16, 12 between rows | bordered border-default, radius-lg, padding 16, 8 between rows in examples |
| File icon | 40 format icon with type label | 40 file icon with coloured type tag | 40 tile radius-md, bg-primary-subtle, bulk 24 icon (document-text / gallery / chart): RSSB has no file-format icons |
| Name | label-sm 14 | 14 medium | caption-medium 14, wraps (never cut) |
| Meta | 12 sub | 14 regular, size · status | caption-regular 14 text-secondary, "PDF, 85 KB · 12 Nov 2026" |
| Status | — | icon + word in the meta line | Badge sm after the name (To review warning, Reviewed success, Rejected error) |
| Actions | close X | trash icon button top-right | View Button outline sm + Download / Remove Button ghost sm icon only, 36 tall, 4 apart; under the text below 640 |
| Error | — | red row edge + "Try again" link | Rejected badge + reason in text-error under the meta |
