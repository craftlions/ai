# Agent notes

## Browser support

Target Baseline Widely available. The `browserslist` field in `package.json`
is the only source of build targets.

## Doors

- The repo is public. Lessons live in `src/content/doors/`, which git
  ignores. Never commit, move or quote one.
- Never create, overwrite, edit or delete a file in `src/content/doors/`,
  not even a test placeholder. The folder has no git history, so a write
  there cannot be undone. Test with the lessons that are there and the Dev
  Bar. `.claude/hooks/protect-doors.ts` blocks these writes for Claude Code
  unless the session starts with `ADVENT_DOORS_WRITABLE=1`.
- Read doors only through `getOpenDoors()` in `src/lib/doors.ts`. A page that
  shows doors sets `export const prerender = false`.
- No production clock override. The Dev Bar is dev only.
- A door's images are public under `/2026/_astro/` before the door opens.
- Share images render on demand in `src/lib/og-card.ts`. `/og/<n>.png`
  reads its door through `getOpenDoors()` and 404s while it is sealed. The
  sealed card shows only the number and the unlock date.

## Paths

- The site lives under Astro's `base: "/2026"`. Build every internal URL with
  `sitePath()` from `src/lib/paths.ts`, never a bare `/`. The Worker
  redirects any path outside the base into it.

## CSS

- Native CSS. Tokens, reset and page defaults go in `src/styles/global.css`.
  Component styles go unlayered in the component's scoped `<style>`.
- Size type with `--step-*` and spacing with `--space-*`. Regenerate them from
  the Utopia
  [type](https://utopia.fyi/type/calculator?c=320,16,1.2,1240,20,1.25,8,2,&s=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g=s,l,xl,12)
  and
  [space](https://utopia.fyi/space/calculator?c=320,16,1.2,1240,20,1.25,8,2,&s=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g=s,l,xl,12)
  calculators, never edit values. Pixels only for `--border-*` widths and
  offsets tied to them.
- Build layout from the Every Layout primitives in `src/styles/layout.css`,
  set through their `--<primitive>-*` properties. Add missing ones from the
  book.
- No viewport `@media` for layout. Use a primitive that switches on its own,
  else a `.container` with `@container` queries.
- A base rule caps text at `--measure`.
- Type: Rubik ExtraBold (`--font-display`) for big numbers and display
  headings, with `--leading-display` when it wraps. Labels are Inter capitals
  at 800 with `--label-tracking`. Everything else is Inter. `tabular-nums`
  only on numbers that tick.
- Arrows come from `Arrow.astro`, never a typed ← or →.
- Reuse `Chip`, `PillLink`, `Arrow`, `LiveDot` and the size tokens in
  `global.css`. A component that renders its root from a parent passes `class`
  and the rest of its props on.
- Colors only from the `global.css` tokens. `data-accent` sets `--accent` and
  `--on-accent`. Dark only, styled after the bfcm.shopify.com live dashboard.
- Hover in `@media (hover: hover)`, decorative animation in
  `@media (prefers-reduced-motion: no-preference)`.

## Derived values

Derive every size from a few named parameters in `calc()`. No magic numbers.
See `src/components/SoundtrackToggle.astro` and `PillLink.astro`.

- Optical padding: `px = py + var(--half-leading)`. Trim a line box with a
  negative `var(--half-leading)` margin. Set the font size on that element.
  Not for inline elements.
- Pill radius: `py + 0.5lh`, plus the border width.
- Nested radius: `max(0, r - p)`, with `p` the padding and border between. An
  icon at a pill's end gets `py` on its three outer sides.
- Extrusions: the face sits `--side` above its base. Hover lifts it
  `--side / 2`, pressing sinks it `--side / 2`.
- Round ends: add `r * (1 - pi / 4)` to that side's padding.
- Counts and proportions come from the layout they serve.
- Center glyphs on their centroid.
- Size relative to the text: `lh`, `cap`, `ex`, `em`.

## Comments

No comments in `.astro`, `.ts`, `.mjs`, `.js`, `.css`, `.json`, `.jsonc` or
`.svg` files. `lint/no-comments.ts` enforces it on commit. Lint suppressions
go in a `biome.jsonc` override.

## Commits

Commit atomically: one change per commit, each one building on its own.
