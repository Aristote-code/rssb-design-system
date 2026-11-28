# D3: intentional differences from the references

- Context menu is a part of Dropdown menu (`DropdownMenuContextTrigger`), not a new component: Untitled UI does the same (one Dropdown, only the trigger changes), and RSSB keeps one item style. No sub-menus (Untitled's Advanced example has them; RSSB Dropdown menu rule 8 forbids them).
- Context menu is never the only way: the row or card keeps its more Button. Untitled's demo area is right-click only; RSSB members use phones and keyboards.
- A right-click on a link, field or selected text keeps the browser's menu (Open in new tab, Copy). Neither reference handles this.
- No custom touch long-press: Android fires `contextmenu` on long-press natively; iOS Safari does not, and a custom long-press fights scrolling. The more Button covers touch.
- Selected row stays `bg-primary-subtle` (Untitled uses the hover grey): the existing RSSB Table decision.
- Sort icon 16 linear (RSSB icon set) instead of AlignUI's 20 filled and Untitled's 12 stroke-3.
- Selection checkbox is its own column (AlignUI, Untitled `selectionBehavior="toggle"`), not inside the name cell.
- Row actions are turned off while rows are selected (existing RSSB rule), so the right-click menu turns off with them.
