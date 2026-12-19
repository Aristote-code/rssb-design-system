# Releasing

How to cut a version of the RSSB design system. The version is the `version` in the root `package.json`. The docs site, `rssb version` and the header line of every file `rssb add` and `rssb init` copy all read it, so it is changed in that one place.

## Steps

1. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and add an empty `## [Unreleased]` above it. Each line says what changed and what a product team does about it.
2. Set `version` in the root `package.json` to `X.Y.Z`.
3. From `docs/`, run `npm run verify`. Release only when every step passes.
4. Commit: `Release vX.Y.Z`.
5. Tag the commit: `git tag vX.Y.Z`.
6. Push the commit and the tag: `git push`, then `git push origin vX.Y.Z`.

Product teams then update their copy of the repository, run `npx rssb status` to see which copied files are older, and copy them again with the command it prints.

## Which number

Versions follow [Semantic Versioning](https://semver.org/):

- Patch (`0.1.1`): fixes that change no name, value or default.
- Minor (`0.2.0`): new components, props, values, tokens, icons or rules. Nothing a product uses stops working.
- Major (`1.0.0`): a breaking change. Before 1.0.0, a breaking change goes in a minor version.

## What is breaking

A change is breaking when a product that copies the new files, and changes nothing else, stops building, renders differently or fails `rssb check`:

- a component, prop, value, token, preset class or icon name removed or renamed;
- a default value changed;
- a component that needs a new npm package;
- a new rule at error level in the checker.

Start the changelog line with **Breaking:** and say what the product changes, for example: "**Breaking:** Badge `tone` is now `variant`. Rename the prop."

## Deprecation: one release of grace

A renamed name keeps working for one release:

1. The release that renames it keeps the old name working beside the new one: the component accepts both, or the icon keeps the old name in `icon.spec.json` `aliases`.
2. Add the old name to the component's spec-meta `propAliases` or `valueAliases` (or the icon `aliases`), so `npm run lint:usage` and `rssb check` point to the new name.
3. List it in the changelog under `### Deprecated`, with its replacement.
4. The next release removes the old name and lists it under `### Removed`, marked **Breaking:**.
