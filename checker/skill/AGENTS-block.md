## RSSB design system

This product uses the RSSB design system. Its rules, specs and components live in the design-system repository (`DESIGN.md`, `AGENTS.md`, `specs/`, `docs/registry/ui/`); `rssb` is its checker (CLI, and an MCP server with `rssb mcp`).

New screen:

1. `npx rssb layout "<what the screen is for>"`: take the one layout (L1 to L12) and the one pattern it names, and read that pattern's Don'ts.
2. Build inside the AppShell, only from the components the pattern lists (`npx rssb add <component>` copies one into `components/ui`), each with only the props and values its spec allows. Layout classes in `className`, never colour, height, padding, radius or type. Everything else uses semantic token classes (`bg-surface`, `text-secondary`, `p-24`); icons are `<Icon name="…" />`.
3. When nothing fits, use the closest intent and leave `{/* RSSB-GAP: <what is missing> */}`; never invent a token, prop, variant, component or layout.
4. `npx rssb check <files>` after every screen (`--render` to check it in a browser too); fix every error.

Existing screen:

1. `npx rssb report <files> --out rssb-report` for the before score and screenshots.
2. `npx rssb fix <files>` applies the safe mechanical fixes (stock Tailwind classes translated to the RSSB classes of the same value); the structural rebuild is yours.
3. Fix the rest by hand in this order: tokens and colour, spacing and size, raw elements to components, icons, type, writing, accessibility, the pattern's Don'ts. Check again after each.
4. Report the before and after score, the findings left with their reason, and each RSSB-GAP.

There is no ignore comment: a finding is fixed by using the system.
