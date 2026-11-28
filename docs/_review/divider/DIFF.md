# Divider: intentional differences

| What | Canonical | Built | Why |
|---|---|---|---|
| Label style | AlignUI 11px uppercase muted | 14px sentence case text-secondary | RSSB writing rules (no uppercase tracked labels) and 4.5:1 text contrast; text-soft-400 grey fails. |
| Semantics | AlignUI role=separator on every divider | decorative by default | Screen readers should not announce visual rules; opt in with decorative={false}. |
| Variants (line-spacing, solid-text, content) | AlignUI | label only | Spacing is the layout's job (className); solid-text is a section header, not a divider. |
