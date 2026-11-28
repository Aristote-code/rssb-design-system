# Drawer measurements (internal)

Sources: `reference/alignui/ui-drawer/catalogue/02-basic.{open-1440.png,tsx.txt}`, `reference/alignui/source/alignui-nextjs-typescript-starter/components/ui/drawer.tsx`; `reference/untitledui/components-drawers/catalogue/01-drawer-example.light-{1440,390}.png`, `reference/untitledui/source/components/application/slideout-menus/slideout-menu.tsx`.

| Part | AlignUI | Untitled | RSSB |
|---|---|---|---|
| Edge | right, flush, full height | right, flush, full height | end edge, flush, full height |
| Width | max-w 400 | max-w-100 (400) | up to dialog-sm-width 440 |
| Page left in view | none at 390 | pl-6 (24), md:pl-10 (40) | 24, 40 from 640 |
| Radius | 0 | 0 | 0 |
| Edge line / shadow | border-l | ring + shadow-xl | shadow-float |
| Header | p-20, title inline with close | px-24 pt-24 (16 on phones), close top-12 right-12 | px-24 pt-24 (16 across on phones), close top-12 end-12, title pe-64 |
| Title | 18/24 | 16/24 600 | highlight-medium 18/24 |
| Body | flex-1 | px-24, gap 24, scrolls | px-24 py-24, flex-1, scrolls as a focusable region |
| Footer | p-20, border-t, full-width button, gap 16 | p-16 px-24, top line, buttons at the end, gap 12 | py-16 px-24, border-t border-default, end-aligned, gap 12, wraps |
| Phone variant | none (side sheet) | none (side sheet) | none: stays a side sheet (no bottom sheet: neither reference shows one) |
| Motion | slide from right 200 | slide 300/500 | slide duration-fast; fade under reduced motion |
