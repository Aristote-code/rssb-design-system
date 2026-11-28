# RSSB icons: source and licence

The RSSB icon set is a curated subset of **Iconsax** free icons, in the linear style and its bulk (two-tone) and bold (solid) twins (Iconsax was called vuesax when the RSSB Figma file was made). Icons by [Iconsax](https://iconsax.io).

Official licence: the Iconsax Usage Manifesto, <https://docs.iconsax.io/license-and-terms/usage-manifesto> (terms of service: <https://docs.iconsax.io/license-and-terms/terms-of-service>). The Iconsax icons remain Iconsax's property; RSSB has a right of use, not ownership. This file is a summary for the team, not legal advice; the official text wins.

## What the free licence allows

- Integrating free icons into end products (websites, apps), personal or commercial, as many as needed. Attribution is not required for that use.
- Changing them (colour, stroke, size) inside the product. A modified icon still belongs to Iconsax.

## What it forbids

- Redistributing the icon files: loose SVGs, packs, fonts or any other form "outside the official platform", including handing them to clients or end users as files.
- Creating and distributing new icon packs or libraries from Iconsax icons, modified or not, and reselling or sublicensing them.
- Delivering the source files to the end user: the icons must arrive only integrated and working inside the product.

If this design system is ever distributed for third parties to build with (a public UI kit, template or package), the licence also requires a public, visible credit to iconsax.io with a link in the product or its documentation, and the redistribution limits still apply. Check with the design system owner before publishing it.

## How this project follows it

- **Only the icons RSSB uses.** `docs/scripts/icon-list.json` lists each icon (about 150 of the 1,210 free linear icons) with its bulk and bold twins: the ones the Figma file uses plus those RSSB components need. Nothing else from the pack is in the project.
- **Compiled into the component, never kept as files.** `npm run icons` (`docs/scripts/build-icons.mjs`) reads the listed SVGs from a local copy of the pack outside the project and writes their geometry into `docs/registry/ui/icon-data.ts`, which the `Icon` component draws. No `.svg` file from the pack is in the project, in `docs/public/` or on any route; the generator fails if one appears in `docs/public/` or `docs/app/`.
- **No downloads.** The docs show icons through the component, with their names and a JSX usage snippet. There is no "download" or "copy SVG" action, and the markdown and llms exports list icon names only.
- **Credit.** The Icons docs page and this file name Iconsax with a link.

## Rules for everyone (people and agents)

1. Do not publish the RSSB icons as a standalone set, package, font, sprite, Figma library or zip, and do not export `icon-data.ts` or the drawings as SVG files.
2. Do not add icons from the pack by hand or from any other library. A new icon goes into `icon-list.json` (the linear SVG and its bulk and bold twins, or a recorded fallback) and is compiled with `npm run icons`.
3. Keep the project's `icon-data.ts` inside RSSB product code. If the code is published (an open-source repository, a public npm package), review this licence first.
