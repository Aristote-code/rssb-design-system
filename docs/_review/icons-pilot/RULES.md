# RSSB icons: the rules

How an RSSB icon is drawn, named, styled and used. The 12 pilot icons in this folder follow them (`build.mjs`); the sheets `sheet-*.png` and `styles-*.png` show the result. Rules marked **checked** are tested every time `build.mjs` runs, and the build fails when one is broken.

## 1. Ownership

1. An RSSB icon is RSSB's own drawing, made from scratch as vector code.
2. Never trace, copy, edit or convert a shape from another icon set, free or paid. Other sets may be studied for how they solve a problem (how a filled style is built, how small sizes are simplified), never for their shapes.
3. One drawing per icon. Every style is made from that one drawing (section 6), so an icon keeps its shape when its style changes.

## 2. When to draw one

1. Draw an icon only for something a product needs and the set does not have. Search the set first.
2. One meaning, one icon. Two icons never mean the same thing; one icon never means two things.
3. The object is one people in Rwanda recognise from daily life or from RSSB's own services (a feature phone keypad for USSD, a clipboard for a declaration). If the meaning needs explaining, use a label and no icon.
4. No letters, words or numbers inside an icon, and no flags.
5. **One way to draw a person:** a head and shoulders (a circle over a rounded body). Never a stick figure. A second, smaller head and shoulders is a child. The one exception is `wheelchair`, which follows the international symbol of access.
6. A picture is chosen because people will know it, never because it is easy to draw. (The first maternity icon was a pram, which is rare in Rwanda; it became a mother holding her baby.)

## 3. Names

1. Lower-case English words joined by hyphens. **Checked.**
2. The object first, then what makes it different: `document-add`, `phone-keypad`, `qr-code`.
3. The name says what is drawn, not where it is used: `umbrella`, not `insurance`. What it is used for is recorded beside the name.

## 4. The grid

1. A 24 by 24 box.
2. The centre of every line stays between 2 and 22 on both axes. **Checked.**
3. Every point sits on a quarter step (0, .25, .5, .75). **Checked.**
4. An icon with a closed shape reaches 16 to 20 on its larger side. **Checked** (the build lists any that fall short).
4a. Optical sizes, so icons look the same size side by side: a circle 20 across; a square 18; a tall shape 12 to 16 wide by 20 high; a wide shape 20 by 14 to 16. A shape made only of lines (a tick, an arrow) is smaller: about 15 by 10.
5. The drawing is centred in the box by eye, not by its bounding box: an arrow sits a little towards the way it points.

## 5. The line

1. One line weight: 1.5, with round ends and round corners, in the colour of the text around it.
2. Lines run flat, upright or at 45 degrees wherever the object allows it.
3. A dot is a zero-length line, so it is as wide as the line.
4. Two lines never come closer than 2, edge to edge. This is what keeps them apart at 16 pixels.
5. Corners: a container 16 or more across has radius 3; a small part (a clip, a screen) radius 1 to 1.5.
6. An arrow head is two 45 degree legs, 4.5 long.
7. No decoration: no shading, no perspective, no second object unless it is the meaning (the arrow in `paste`).

## 6. Two layers, six styles

Every icon is drawn in two layers:
- **Back**: the structure (a container, a base line).
- **Front**: the part that carries the meaning. The test: take it away and the icon means something else. **Checked: every icon has a front layer.**

The styles are made from those layers:

| Style | How it is made | Its job |
|---|---|---|
| **Linear** | Both layers as a 1.5 line | The default. Inside controls, beside regular text |
| **Bold line** | Both layers as a 2 line | Beside a bold label (a button's label) |
| **Two-tone** | A line style. The outline stays at full strength; an inner or secondary part is at 40% (the arrow in `paste`, the keys of `phone-keypad`, the base line of `signature`) | Where a lighter icon is wanted at 20 or larger: secondary rows, long lists |
| **Bulk** | A filled style. **No outline.** The back layer is a filled shape at 40% that reaches the outer edge of the line it replaces; the front layer is solid on top | Decoration at 24 or larger: beside a figure, in an empty state, on a card |
| **Bold** | The back shape solid; front details cut out of it, or kept solid with a hairline gap when they sit on its edge | A selected or active state |
| **Accent** | Linear, with the front layer in a second colour | A state: the same icon says received, due or overdue |

Two-tone and bulk are different styles, and both are in the set: two-tone is a line with a light part; bulk is filled, with a light back shape. They are built the way the icons the system already uses build them (`study.mjs`, `study-styles.mjs`; `study-existing.png`, `study-twotone.png`).

Rules for the two-tone and filled styles:
1. The light tone is always 40% of the icon's colour, never a second colour.
1a. In two-tone the light part is never the outline: a container at 40% disappears at 16 pixels. For an icon with a closed shape it is the front layer or part of it; for an icon made only of lines it is the secondary line; an icon with no secondary part (`tick`, `enter`) is its linear drawing.
2. An icon made only of lines (`tick`, `enter`, `download`) has no bulk drawing: bulk shows its linear drawing. In bold it is its line at 2.25.
3. Where a container has two natural halves (the two faces of `send`), bulk may make one half light and one solid instead of container and detail.
4. A detail cut out of a bold shape keeps the line's weight (1.5), so it reads at 20 pixels.


## 7. Which style where

1. **Inside a control** (a button, a field, a menu item, a tab): linear, or bold line beside a bold label. Never bulk, never two-tone.
2. **Bold** only marks a selected or active state (the current item in a menu, an on toggle). Never the resting look of a control.
3. **Two-tone** is for places that want a quieter icon than linear, at 20 pixels or larger; never at 16.
3a. **Bulk** is decoration: 24 pixels or larger, never the only thing that carries a meaning, never inside a control.
4. **Accent** takes its colour only from the brand colour or a status colour (success, warning, error), and a word always sits beside it: colour alone never carries a state.
5. One style per group: the items of one menu, one toolbar or one list all use the same style.

## 8. Sizes

1. Icons are shown at 16, 20 and 24. Bulk and decoration may be larger, in steps of 8 (32, 40, 48, 64).
2. Beside text, the icon is as tall as the text's line or one step smaller: 20 beside 16 pixel text, 16 beside 14.
3. An icon whose details close up at 16 pixels has its own simpler drawing for that size (its `small` drawing in the source): fewer parts, never smaller parts. Six have one so far: `phone-keypad` (four keys, not nine), `qr-code`, `pension`, `occupational-hazard`, `declaration`, `employer`. The outline never changes between the two, so the icon keeps its silhouette.
4. Not done yet: fitting lines to the pixel grid at 16 and 20. Lines are soft at those sizes until it is.

## 9. Colour

1. An icon takes the colour of the text around it. No icon carries its own colour.
2. In the dark theme nothing changes in the drawing: the text colour changes, and 40% stays 40%.

## 10. Accessibility

1. An icon beside a label that says the same thing is hidden from screen readers.
2. An icon that stands alone is a control's only content only when its meaning is universal (close, search, menu), and it then has a spoken name.
3. An icon never replaces the word for a status or an error.

## 11. Before an icon joins the set

Each new icon is put on a sheet and looked at, at full size, by the person who drew it and by one other person:
1. At 64, 24, 20 and 16, beside three icons already in the set. It must look the same size and weight as its neighbours.
2. In every style it has, in light and in dark.
3. In a real control at 20 (a menu item or a button), next to its label.
4. The build passes (sections 3, 4 and 6).
5. Its name and what it is for are recorded.

## Known weak points of the pilot

- `signature`, `wheelchair` and `maternity` (the baby is only a circle) are the least settled drawings.
- No picture has been shown to staff or members without its label. Do that before the set is adopted (ten icons, five people, "what is this?").
- Some pilot icons sit a little smaller than the icons already in the system, which fill the box with large rounded containers (rule 4.4 needs tuning against them).
- Only six icons have a 16 pixel drawing (rule 8.3); no pixel fitting (rule 8.4).
