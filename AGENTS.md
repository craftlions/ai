# Agent notes

## Browser support

This project's Baseline target is Baseline Widely available.

The `browserslist` field in `package.json` is the single source for build
targets. `astro.config.ts` turns it into the lightningcss targets and into
Vite's `build.cssTarget`, which the CSS minifier uses.

## Doors

The repo is public, so door lessons never enter it. They live in
`src/content/doors/`, which git ignores. Never commit a lesson, never move
one into a tracked path, and never quote one in code, tests or docs.

- A door opens at 00:00 UTC on its day, checked on each request.
  `src/lib/doors.ts` is the only reader of the `doors` collection:
  `getOpenDoors()` returns just the doors whose day has come. Pages do not
  call `getCollection("doors")` themselves, and nothing renders a field of a
  door that is not in that map.
- Pages that show doors render on demand, with
  `export const prerender = false`. `getOpenDoors()` throws during
  prerendering, and `src/build/door-guard-plugin.ts` fails the build when a
  client chunk bundles door content.
- The Dev Bar is the only way to change the clock, and it exists only in
  `astro dev`. Do not add a production override, such as an environment
  variable, query parameter or cookie, that opens a door early.
- Images in a door's Markdown are published to `/_astro/` under hashed names
  when the site is built. They are unlisted but not gated, so a door's
  images must not give away its lesson.

## CSS

- Native CSS, no framework. Site-wide tokens, the element reset and page
  defaults live in `src/styles/global.css`, in the layers `reset`, `theme` and
  `base`. `global.css` imports `src/styles/layout.css` into a fourth layer,
  `layout`.
- Component styles go in the component's scoped `<style>` block and stay
  unlayered, so they win over the global layers.
- Size type with the fluid `--step-*` tokens and spacing with the fluid
  `--space-*` tokens. They come from Utopia; regenerate them from the
  [type](https://utopia.fyi/type/calculator?c=320,16,1.2,1240,20,1.25,8,2,&s=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g=s,l,xl,12)
  and
  [space](https://utopia.fyi/space/calculator?c=320,16,1.2,1240,20,1.25,8,2,&s=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g=s,l,xl,12)
  calculators instead of editing values. Fixed pixels are only for the
  `--border-*` widths and offsets tied to them.
- Build layout from the Every Layout primitives in `layout.css` (Stack, Box,
  Center, Cluster, Cover, Icon, Switcher, Frame, Container, Grid) rather than
  hand-written flexbox or grid. Configure one by setting its
  `--<primitive>-*` custom properties on the same element in the scoped
  style. Add a primitive from the book, such as Sidebar, Reel or Imposter,
  when a page needs it.
- Keep layout intrinsic: no viewport `@media` breakpoints for layout. Reach
  for a primitive that switches on its own, such as Switcher or Grid, before a
  query. When a component has to change with its size in a way no primitive
  covers, make it a `.container` and use `@container` queries.
- Text blocks are capped at `--measure` (60ch) by a base rule.
- Type has three roles. Display is Rubik ExtraBold (`--font-display` at
  `--font-display-weight`, the only weight loaded), for big numbers and
  display headings, with `--leading-display` when it wraps. Labels are Inter
  capitals at weight 800 with `--label-tracking`. Everything else is Inter.
  Give a number that ticks, such as a clock, `tabular-nums`, so it holds
  still. Static numbers keep proportional figures.
- The Inter subset has no arrows, so a typed ← or → falls back to a thin
  system glyph. Use `Arrow.astro`, drawn in Inter's units.
- Share what repeats. Chips (`Chip.astro`), pill links (`PillLink.astro`),
  arrows (`Arrow.astro`) and the live dot (`LiveDot.astro`) are components,
  and the page, message, chip and door sizes are tokens in `global.css`. A component that renders
  its root from a parent passes `class` and the rest of its props on, so the
  parent's scoped styles reach it.
- Use the color tokens from `global.css`. A category's pastel and its dark
  partner are `--accent` and `--on-accent`; set `data-accent` on an element
  to pick the pair for it and everything inside it. The site is dark only
  (`color-scheme: dark`). Its look follows the bfcm.shopify.com live dashboard:
  near-black paper, off-white ink, pastel highlights, big numbers in the
  display font (`--font-display`) over uppercase Inter labels.
- Wrap hover effects in `@media (hover: hover)` and decorative animation in
  `@media (prefers-reduced-motion: no-preference)`.

## Derived values

Design the rule, not the instance. A component declares a few parameters and
derives every other size from them in `calc()`, named so the derivation reads
without a comment. No magic numbers. The sound toggle in `src/components/SoundtrackToggle.astro`
and the pill link in `src/components/PillLink.astro` are worked examples.

- Optical padding: line boxes carry empty half-leading above the capitals and
  below the baseline. Give text the same visible space on every side with
  `px = py + var(--half-leading)`, and trim a line box to its capitals with a
  negative `var(--half-leading)` margin. The token resolves on the element
  that uses it, so set the font size on that element, not only on its
  children. It measures the line box, so it does not fit inline elements,
  whose background covers the font's content area instead.
- Pills: the radius is half the height. For one line of text that is
  `py + 0.5lh`, plus the border width when the pill has a border.
- Concentric nesting: an inner corner radius is the outer radius minus the
  padding and border between them, `max(0, r - p)`. Derive it in whichever
  direction keeps the parameters few: a door's radius is a chip's radius plus
  the door's padding and border. An icon at a pill's round end gets `py` on
  its three outer sides, so it shares the end's center.
- Extrusions: a pressable face sits `--side` above its base. Hover lifts it
  by `--side / 2` and pressing sinks it by `--side / 2`, while the base stays
  put.
- Counts and proportions come from the layout they serve. The door grid's
  `--grid-min` puts the board's width halfway between fitting five and six
  columns, and a door is a 4:5 panel at that five-column width.
- Round ends: over the full height a round end takes `r * (1 - pi / 4)` of
  width on average. Add that to the padding on that side so it looks as wide
  as a straight edge would.
- Glyphs center on their centroid, not their bounding box, such as a play
  triangle in a circle.
- Size relative to the text: `lh`, `cap` and `ex` units, `em` padding.

## Comments

Code has no comments: `.astro`, `.ts`, `.mjs`, `.js`, `.css`, `.json`,
`.jsonc` and `.svg` files. `lint/no-comments.ts` reads each file with its own
parser (`@astrojs/compiler-rs`, `oxc-parser`, css-tree's tokenizer) and hk
runs it on every commit. `lint/no-comments.baseline.json` holds the comments
a file may still have, and the count only goes down: the pre-commit hook
lowers it with `node lint/no-comments.ts --write`. Put a lint suppression in
a `biome.jsonc` override, not a `biome-ignore` comment.
