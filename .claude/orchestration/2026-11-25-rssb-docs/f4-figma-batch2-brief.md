# F4: Figma documentation pages, batch 2 (button-group, select, radio, switch, textarea)

Five more component pages, to the standard of the five that are done (button, input, checkbox, badge, alert). Those five went through two independent audits; this batch must arrive already correct.

## Read first, in this order
1. `AGENTS.md`.
2. `f2-figma-rollout-brief.md` (same folder): what exists, the layout and look rules, the module contract, checks, machine rules. All of it still applies. Step 1 of that brief is DONE: do not redo it.
3. `f3-figma-fixes-brief.md`: the rules for text on these pages (written for designers). Binding.
4. `f3-audit-button-input-checkbox.md` and `f3-audit-badge-alert.md`: the mistakes the first batch made. Each is a mistake you must not repeat. Read them as a checklist.
5. The finished modules as the pattern: `docs/app/figma/_components/input.tsx` (form field), `checkbox.tsx` (selection control with a group part), `badge.tsx`, `alert.tsx`, `button.tsx`; shared code in `docs/app/figma/_lib/` (`frames.tsx`, `source.ts`, `shells.tsx`, `samples.ts`).

## What to build
`docs/app/figma/_components/<id>.tsx` (plus `<id>-donts.tsx` where live Don'ts need it) for: `button-group`, `select`, `radio`, `switch`, `textarea`; registered in `MODULES`. Hero illustrations already exist (`docs/public/figma/<id>-hero.svg`): never create, edit or delete them or `docs/scripts/figma-art.mjs`.

## The lessons, as rules
- **Facts come from the sources, never from memory or invention.** Numbers, tokens, counts, prop lists and defaults are read from `specs/<id>.spec.json` / the component; example copy is the md's copy (rewrite developer wording plainly, add no facts). If the spec is wrong, fix its source (spec-meta or the generator), regenerate, and report it.
- **Every exported part of a component gets its properties** (Radio has RadioGroup, Select has its option parts, and so on): read them from the spec.
- **Rules:** each module exports `RULES` (short title + text that keeps the md rule's exception). After writing them, re-read every rule against `specs/<id>.md`.
- **One state order and one name per state on a page**; keyboard-only focus is "Focus (keyboard)"; a field that shows focus on click is "Focus".
- **Examples obey the rules on their own page** (no pre-ticked answers, no dismiss where the rules forbid it, labels within the word limit, required/optional marks as the rules say).
- **Sample people, employer and records come from `_lib/samples.ts`**; add to it rather than typing a new name, reference or email. Dates are written in full with the year ("5 December 2026") and the weekday must be right for that date.
- **Tokens frame:** a focus colour is labelled "focus ring"; a transparent edge or fill reads "None (transparent)"; "Other tokens" is computed; every token the component really uses appears (icon colours, dot colours, the edge of a second layout).
- **Wording:** written for a designer; prop names only in Properties, token names only in the tokens lists, nothing in camelCase in headings, column heads or running text; px on every measurement; sentence case; British spelling; the article follows the sound (use the helper).
- **Then audit your own five pages** against component, spec, tokens and md before you report, and list what you corrected. An independent audit follows.

## Checks and report
As in `f2-figma-rollout-brief.md` ("Checks", "Report") and `f3-figma-fixes-brief.md`: tsc (no errors under app/figma), lint:usage 0 on app/figma, rssb check only intentional live Don't findings, `node scripts/figma-export.mjs <id> --shots _review/f1-figma/<id>` (writes `single.html` too), every frame looked at at full size, `npm run check:docs`; and `npm run specs -- --check`, `npm run test:lint-usage`, `npm run test:checker` if you touched any md, spec-meta or generator. One dev server on port 3330 with `NEXT_DIST_DIR=.next-f2`, pages warmed before the site test, stopped and cleaned at the end; restore `docs/tsconfig.json`; never port 3310; never put secrets or environment values on a command line; no Figma tools; no commit; `/Library/Developer/CommandLineTools/usr/bin/git`.
