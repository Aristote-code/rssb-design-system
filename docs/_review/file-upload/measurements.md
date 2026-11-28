# File upload measurements (AlignUI | Untitled | RSSB)

Sources: `reference/alignui/ui-file-upload/catalogue/01-overview.anatomy.json` + `.light-1440.png`, `reference/alignui/source/.../components/ui/file-upload.tsx`; `reference/untitledui/components-file-uploaders/catalogue/01-file-upload-example.anatomy.json` + `.light-1440.png`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Zone | 400 wide, padding 32, gap 20, radius 12, 1px dashed stroke-sub | 512 wide, padding 16, gap 12, radius 12, solid border | form width (400), padding 32, gap 16, radius-lg (12), 1px dashed border-strong |
| Zone icon | 24 linear icon | 40 featured icon box | 40 tile, bg-primary-subtle, bulk 24 (as DocumentItem) |
| Title | 14/500 "Choose a file or drag & drop it here." | 14 "Click to upload or drag and drop" (link) | caption-medium "Choose a file or drag and drop it here" |
| Hint | 12/400 types and size | 12 types and size | caption-regular text-muted, types and size |
| Button | 32 stroke "Browse File" | inline link | Button outline sm (36) "Choose file" |
| Hover | bg-weak-50 | none | bg-subtle |
| Row | n/a in base | radius 12, padding 16, 40 file icon, 28 delete, 8 bar | radius-lg, padding 16, 40 tile, ProgressBar sm (4), Button ghost sm (36) |
| Row states | n/a | uploading %, complete (check), failed (red border, Try again) | uploading (sent of size, time left, Cancel), complete (status-success "Uploaded"), error (border-error, reason, Try again) |
