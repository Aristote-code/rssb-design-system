# T22 — "What's new" announcement modal (approved by user 2026-11-28)

User: after a release, when people log in, show what changed in a modal that is "slightly different from other modals". Reference images (user's, in session images 14–16): an AI-workflow onboarding card (media on top, title, text, "Explore" + "Next"), a marketing page showing whole product screens on a gradient, and an "invite created" modal with a blue media area on top. Their words: the media area shows the **whole screen at smaller dimensions** (not a cropped half like image 2), on a **gradient close to our branding**, with a **video presenting the new changes and how to navigate them**; several features need a **way of showing progress**. User approved all of the boss's additions below ("that's exactly what I need").

## Component
New component `announcement` ("Announcement", group overlay), built on the existing Modal (`docs/registry/ui/modal.tsx`): reuse its Radix dialog, overlay, focus trap, close button, radius, shadow and tokens; do not fork Modal styling. Size = Modal xl (800, `dialog-xl-width`); on phones (<sm) a full-height sheet.

Anatomy, top to bottom:
1. **Media stage**: full-bleed inside the panel's top (inset like the reference, radius one step below the panel), aspect 16:10. Background a soft brand gradient built from RSSB indigo tokens (primary-subtle → primary tints; dark-mode version from tokens). If a gradient token is missing, propose it in `tokens/PROPOSALS.md` and report it. Do not hard-code colours. On it, a **browser-style frame** (window bar with 3 dots, radius, `shadow-float`) holding the media: `video` (src + poster, muted, playsInline, autoplay when allowed) or `image`, or any React node (`media` slot) for live demos.
2. **Progress**: a story-style segmented bar across the top of the stage, one segment per step; the current segment fills with the video's progress (or a set duration for images/nodes, default 6s); it advances to the next step when it ends. Pausing stops the fill.
3. **Pause/play** button on the stage (icon-only Button with aria-label; required: WCAG 2.2.2 for motion > 5s). Under `prefers-reduced-motion`: no autoplay, show the poster plus a play button, and no auto-advance.
4. **Body**: centred title + one or two lines of text, Modal type styles. All words live here, never in the video, so rw/en/fr stay translatable.
5. **Footer**: "2 of 3" step text + Back (hidden on step 1) + Next; the last step's main button says "Got it" and closes. An optional secondary action (e.g. "Open claims" link to the feature). Close (X) anywhere = dismiss.

API sketch (adjust to match Modal conventions, report final): `<Announcement open onOpenChange steps={[{ id, title, description, media: { type: "video", src, poster } | { type: "image", src, alt } | ReactNode, action?: { label, href } }]} release="2026-12" onSeen={(release)=>…} />`. The component does not store "seen" itself; document the pattern (store per user per release; show once on login). Keyboard: Left/Right arrow keys move between steps when focus is not in a text control; Escape closes. Announce step changes politely (aria-live "Step 2 of 3: <title>").

## Also
- **User chip menu**: add a "What's new" menu item example that reopens the announcement (docs example only; no User chip API change unless trivial, report it).
- **Demo media for the docs**: the user has no recordings yet. Build demo clips as **live, animated mini-screens made from RSSB components** (scaled RSSB screen in the frame: e.g. Claims list → zoom/pan into a new "Filter by status" control, a cursor + highlight ring shows the click). This follows the approved "zoom in on what changed" idea: start on the whole screen, then ease into the changed area. Three steps for the main example: e.g. new claim filters, download statements as PDF, add dependants online. CSS/JS animation, sharp at any scale, reduced-motion = still frame. Also show one example with a `video` source (a poster image + a short placeholder you generate from the live demo is NOT required; just show the API with a poster and a note in specs that real clips are silent, wordless, 6–12s, 16:10, MP4/WebM).
- Docs page `/components/announcement`: hero, examples (three steps, single feature, image media, reduced motion, phone, dark), usage rules, writing guidance (title says what's new in ≤6 words, text says the benefit, one feature per step, max 4 steps).
- spec-meta, `specs/announcement.md` (≥4 good, ≥2 bad), generated spec, fixtures, `announcement.test.mjs` (steps, progress advance, pause stops progress, reduced motion = no autoplay/no advance, keyboard arrows, focus trap, last step closes, phone sheet, no console errors light/dark).

## Rules
- ONLY builder (user's Mac): one dev server on port 3383 (`NEXT_DIST_DIR=.next-announce`), tests `--jobs 1`, minimal browser runs; clean up server/tsconfig line/dist dir. Leave port 3310 alone.
- Preset classes only, lint:usage clean; Iconsax via `<Icon>`; local references only (`reference/`), no live alignui/untitledui; original drawings.
- Report: API, files, screenshots (1440 light/dark each step, 390 phone, reduced motion) in `docs/_review/t22-announcement/`, frame strip of the zoom demo, tests, gaps/proposed tokens, open questions.

## Added reference (user, 2026-11-28)
`images/17.png` (Framer "Welcome to Components"). "Close to what I was saying", but the media goes ON TOP and the explanation below. Like: whole screen in a frame on a rich gradient, media inset in the modal padding with its own radius, and a clear play affordance for video.
