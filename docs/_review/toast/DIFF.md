# Toast: intentional differences

- One surface for every variant (raised, with an edge): the status is the icon and the words. AlignUI's filled/light coloured toasts are not used (solid status fills fail contrast for body text).
- Toasts are a plain stack (gap 8), not Sonner's collapsed deck: every toast is readable and reachable without hover.
- Timings follow the product rules (6 s, errors stay) and WCAG 2.2.1: warnings and toasts with an action stay 10 s, all timers pause on hover, focus and a hidden tab.
- Announcement through two persistent live regions (role="status" and role="alert") instead of a role on each toast, so it is read reliably.
- No icon ring (Untitled), no avatar or image notifications: out of scope for a toast.
