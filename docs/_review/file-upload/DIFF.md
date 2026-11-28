# File upload: intentional differences

- **Rows composed, not DocumentItem.** DocumentItem has no progress or retry slot; FileUploadItem uses DocumentItem's anatomy (bordered row, radius-lg, padding 16, the same 40 tile with a bulk icon) with a ProgressBar sm in place of the meta line. Files already sent are DocumentItems (shown in the "After the form is sent" example).
- **Bar kept on complete and error** (D-L3, Untitled): the ProgressBar announces the outcome once.
- **Zone icon in a tile** (Untitled-style box) with the bulk icon, matching DocumentItem, instead of AlignUI's bare 24 icon.
- **Button outline sm** rather than AlignUI's 32 stroke div or Untitled's inline link: a real, focusable control at RSSB control height.
- **Raw file input not added to replacesElements:** the shared lint fixture `scripts/__fixtures__/lint-usage/good.tsx:141` uses one; the owner can add `input[type=file]` to file-upload's meta once that fixture changes.
