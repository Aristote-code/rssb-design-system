# Overnight Figma run: morning report (4 December 2026)

Stopped at **82% weekly usage**, the last point where it was safe to stop before your 85% limit; another batch would have gone over. It started at 65%. Everything below is in DS TEST only. Nothing was committed, pushed or deployed.

## What is in Figma now (26 pages)

**Tokens:** the variables and styles now come from `tokens.json` through a script, and a second run changes nothing:
- Variables: 68 primitives, 132 colours, 77 spacing and size, 12 radius and border.
- Styles: 22 text, 12 shadow, 14 gradient.

**Foundations (8 pages):** Colour, Gradients (a new page), Typography, Spacing, Radius, Shadow, Icons and Illustration. The Icons page also has **159 icon components** (`Icon / <name>`) that you can swap inside other components.

**Components, each with its docs page, real component sets and a designer check:**

| Component | Sets |
|---|---|
| Button | Button, Button / Icon only |
| Input | Input, Input / Password |
| Textarea | Textarea |
| Select | Select, Select / Option |
| Checkbox | Checkbox, Checkbox / Without label |
| Radio | Radio |
| Switch | Switch, Switch / Label first |
| Badge | Badge |
| Alert | Alert |
| Search field | Search field |
| Phone input | Phone input |
| Amount input | Amount input |
| Combobox | Combobox, Combobox / Multiple |
| Date picker | Date picker |
| Button group | Button group, Item, Icon only item |
| Tag | Tag, Tag / Selectable |
| Spinner | Spinner |
| Divider | Divider |

That is 27 component sets in all.

On every page:
- Colours, spacing and radius are bound to the variables, and the dark check finds 0 mismatches.
- The default variant is the normal size (Medium or Default).
- Hover and press are wired as interactions where the component has them.
- A long Kinyarwanda label grows the component sideways and keeps its height.

## Pictures

- Pilot: `docs/_review/f6-figma-pilot/progress/` (10–19)
- Foundations: `docs/_review/f7-figma-foundations/progress/` (01–08)
- Components: `docs/_review/f8-figma-batches/progress/` (01–59)

Each folder's `LOG.md` has one line per picture: what it shows and what still looks wrong.

## Still to do (next runs)

- About 80 components and the 26 pattern pages. Batches of 4–5 cost about 4% of weekly usage each.
- **Hero art (mine):** badge, search field, phone input, tag, spinner and divider. Their overview pages show the live component for now.

## Decisions I made overnight (tell me if you disagree)

- Every set's default variant is the spec's default size, so dragging a component in gives Medium.
- The "In RSSB screens" frames no longer put a table inside an outline card, to follow the checker.

## Questions for you

1. **Flags:** should Phone input get a Flag component set so the country can be changed on an instance? Its spec also has no Success state yet.
2. **Filled icons:** Button group's pressed items show the outline icon, because there are no filled icon components yet. Should filled ones be added?
3. **Scripts:** should the hand fixes made after the last runs become script options, so a re-run keeps them? These are the spinner margin, the divider sizes and the dark hero panel. I recommend yes.

## Known Figma limits (not fixable as things stand)

- The Button's lit top edge is a flat 1px line.
- Spinners don't move.
- 10 shadows keep their light colour in Dark mode.

## One thing to know

While stopping its server, one builder printed a process listing that included the docs server's environment, which held two API keys. The listing was only in that builder's own command output on this Mac. Nothing was copied, saved or sent anywhere, and the later builders were told never to print such listings. If you want to be safe, rotate the keys in `docs/.env.local` (Groq and the other one).
