# Side navigation: intentional differences (internal)

| What | Reference / brief | RSSB | Why |
|---|---|---|---|
| Item height | Untitled 36; DECISIONS D-S4 48 | 40 | Canonical is 36; 40 keeps the touch target ≥ 40 in the drawer and size parity (control-md-height). 48 made the list sparse next to the references. |
| Label | Untitled 14/20 600; D-S4 content-regular | content-accent 16/24 500 | Body size 16 for primary navigation (brief); 500 is the closest RSSB weight to Untitled's 600. |
| Item padding | Untitled 8; brief 16 | 12, gap 8 | Between the two: 16 text needs a little more room than Untitled's 14. |
| Current | Untitled grey active fill | bg-primary-subtle + text-link | D-S4; current must differ from hover (bg-subtle). |
| Section label | Untitled uppercase 12/18 | caption-medium sentence case, text-secondary | RSSB writing rules (no uppercase labels); text-secondary for contrast (8.4:1). |
| Search in nav | Untitled 01/02, Figma NavBar | none | D-S5: global search is a TopBar job. |
| Collapsible groups | D-S5 "flat list in v1" | SideNavigationGroup (disclosure) | The orchestrator's task asks for collapsible groups; IMISANZU Gen 2 nests sub-items (Applications > Old age pension). |
| Drawer trigger | Untitled icon-only hamburger | ghost Button md with icon + word "Menu" | D-S2 (findability of hidden navigation). |
| Drawer | RSSB Drawer (end edge, 440, bg-raised) | RSSB Drawer with layout classes: start edge, flush, 272 max (100vw - 48), slides from the start | The navigation drawer belongs at the start edge (D-S2); the Drawer has no side prop yet (RSSB-GAP). bg-raised in the drawer, bg-surface in the panel. |
| Collapsed tooltips | Untitled slim: tooltip right | RSSB Tooltip, side right | Reuse. |
| Collapse control | Untitled slim has none visible; D-S3 footer | ghost icon Button at the foot (arrow-square-left/right) | D-S3. |
| Logo | RSSB logo asset | `logo` slot; examples use a bulk security-safe icon tile | No RSSB logo asset in the repo (RSSB-GAP). |
| Count badge | Untitled sm 22 tall | Badge sm 24 | Reuse of the RSSB Badge. |
