# T25: Solid "bold" Iconsax style in the icon system

User (earlier): the avatar's filled icon should be the solid one; the queue item is "add the bold style". The free pack at `/Users/ariga/Downloads/iconsax-free/svg/rounded/<category>/bold/` has a bold twin for every free icon. Licence rules hold: never serve pack files, never print icon data on pages, free tier only.

## Do
1. **Generator.** Extend `docs/scripts/build-icons.mjs` and `docs/scripts/icon-list.json` so every icon also records its **bold** twin, the same way `bulk` is recorded: `{ source, sha256 }`, or `{ fallback: "bulk"|"linear", reason }` when the free set has no usable twin. Output ICON_NODES_BOLD in `docs/registry/ui/icon-data.ts`. All shapes are `fill="currentColor"`. `npm run icons -- --check` validates it.
2. **Icon component.** `variant="bold"` in `docs/registry/ui/icon.tsx`. Update spec-meta, regenerate specs, and update `specs/icon.md` with when to use each style:
   - linear: in controls and text
   - bulk: decorative two-tone in empty and feature spots
   - bold: a selected or active state (e.g. the active bottom-nav tab, a filled star) and solid marks such as the avatar's fallback person
3. **Lint.** Add the style rules to `lint:usage`: bold is allowed in controls only as a selected/active state indicator, never as default decoration. Add fixtures.
4. **Switch to bold:**
   - Avatar's fallback icon.
   - The Modal / Drawer / Announcement icon-shell inner 16px icon. Today it is `bulk`; the user asked for "the filled one" in shells. Bold reads cleaner at 16 on a solid circle. Switch it, check contrast, and update their tests.
5. **Icons foundations page.** Show the three styles side by side, with the rules.
6. **Tests.** Run icon, avatar, modal, drawer, announcement, command-menu, `check:contrast`, `specs --check`, `check:docs` and `test:lint-usage`.

## Rules
- ONLY builder: port 3397 (`NEXT_DIST_DIR=.next-icons`), `--jobs 1`, cleanup, leave 3310 alone.
- Report before/after screenshots of the avatar and a modal icon shell, in `docs/_review/t25-icons/`.
