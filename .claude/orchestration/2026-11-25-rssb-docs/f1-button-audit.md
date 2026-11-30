# Button documentation audit (2026-11-29, read-only checker vs component, spec, tokens, button.md, DESIGN.md)

Numbers and token tables: no wrong number, no wrong token found. The weak parts are the shortened rules, the Don'ts/Do's and the hand-written text.

## Wrong facts
1. F2 Parts/Container says "radius from the variant": radius is one 8px for all; link has no height or padding.
2. F6 Shared tokens "the same for every variant and size" lists border-focus only: destructive variants use border-focus-error; value shown is light only.
3. F7 Don't "Solid red as the first step": the fix is called "quiet" but the example is a red outlined sm button on every row, which contradicts "repeated actions are ghost and sm" (source: button.md 370-384). NEEDS OWNER DECISION.
4. F7 Do "Card footer link": "its icon starts at the content edge" but the icon is trailing; the label starts at the edge.
5. F7 Do "Sign in with national ID": label "Continue with national ID" is 4 words, rule 12 says one to three.

## Misleading
6. F2 rules cut at the first sentence lose their meaning (rules 01, 02, 04, 06, 08, 09, 11). Write designer-facing short forms.
7. F2 rules lead claims "each one is checked in review" and that the Don'ts show all of them (6 mistakes, 12 rules).
8. F1 "For navigation it renders a link": only through asChild.
9. F1/F4 dark claims: dark values are a proposal not yet in the Figma source.
10. F5 Other attributes lead: className/style do change looks; onClick is wrapped.
11. F5 disabled default shows "none", other booleans "false".
12. State order and name differ between frame 1 (spec order, "Focus") and frames 3/4/6; never says keyboard focus.
13. F1 "3 languages" names only two; "3" is hard-coded.
14. F9 footer version is the docs package version, reads as Button's version; "Source" paths mean nothing to a designer.
18. F6 "none" for border/background is a transparent 1px border / transparent fill.
19. F8 "Pay 45,000 RWF" vs F7 "Pay contribution" for one flow.
20. F5 lead "drawn at every value" overclaims. 21. F3 lead: link has no icon-only column, not stated.

## Wording
15. Developer text on a designer page (file paths, aria-describedby, asChild, text-link, caption-bold, "below sm" meaning a breakpoint, "Spotlight" heading).
16. All 6 fix texts start "Fix:" under a heading "The fix".
17. Units missing in places ("2 wide and 2 away", "Small 36") while other frames say px.

## Fragile code (docs/app/figma/_components/button.tsx)
Hard-coded lists (VARIANTS, SIZES, STATES, RED_RING), hard-coded link numbers and token names, hard-coded "3" and descriptions, stale anchors (#frame-04-properties, #frame-06-donts-dos), hand-duplicated example markup that can drift from button.md.

## Found on the Figma side (boss, same day)
- Monospace text arrives as Liberation Mono, which Figma does not have: those labels cannot be edited or recoloured (16 on the grid frame). Fix at the source: a mono font Figma has.
- Binding bug found and fixed: transparent borders were matched to border/selection-on (indigo in dark). The binder now never binds transparent or semi-transparent paints.
- Buttons are plain frames, not components with variants.
