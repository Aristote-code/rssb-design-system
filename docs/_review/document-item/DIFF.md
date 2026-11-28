# Document item: intentional differences

- Tile with a bulk RSSB icon instead of a file-format icon with a coloured type tag: RSSB has no file-format icons; the type is in the meta words ("PDF, 85 KB").
- Status is a Badge after the name (IMISANZU status pill) rather than Untitled's icon + word in the meta line: review status is the row's main fact in back-office screens.
- No red row edge on rejection: the Badge and the reason in text-error carry it; one emphasis is enough.
- View is a visible outline Button (IMISANZU "Open to review" / "View"), not hidden behind a menu; Download and Remove stay icon-only as in Untitled.
- Below 640 the actions drop under the text (viewport breakpoint, no container queries in the preset).
- Upload progress is out of scope: a file still uploading is a ProgressBar; it becomes a DocumentItem when it ends.
