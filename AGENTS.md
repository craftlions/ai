# Agent notes

## Browser support

This project's Baseline target is Baseline Widely available.

The `browserslist` field in `package.json` is the single source for build
targets. `astro.config.ts` turns it into the lightningcss targets and into
Vite's `build.cssTarget`, which the CSS minifier uses.

## CSS

- Native CSS, no framework. Site-wide tokens, the element reset and page
  defaults live in `src/styles/global.css`, in the layers `reset`, `theme` and
  `base`. `global.css` imports `src/styles/layout.css` into a fourth layer,
  `layout`.
- Component styles go in the component's scoped `<style>` block and stay
  unlayered, so they win over the global layers.
- Size type with the fluid `--step-*` tokens and spacing with the fluid
  `--space-*` tokens. They come from Utopia; regenerate them from the links in
  `global.css` instead of editing values. Fixed pixels are only for the
  `--border-*` widths and offsets tied to them.
- Build layout from the Every Layout primitives in `layout.css` (Stack, Box,
  Center, Cluster, Cover, Icon, Container) rather than hand-written flexbox or
  grid. Configure one by setting its `--<primitive>-*` custom properties on
  the same element in the scoped style. Add a primitive from the book, such as
  Sidebar, Switcher, Grid, Frame, Reel or Imposter, when a page needs it.
- Keep layout intrinsic: no viewport `@media` breakpoints for layout. When a
  component has to change with its size, make it a `.container` and use
  `@container` queries.
- Text blocks are capped at `--measure` (60ch) by a base rule.
- Use the color tokens from `global.css`. The site is dark only
  (`color-scheme: dark`). Its look follows the bfcm.shopify.com live dashboard:
  near-black paper, off-white ink, pastel highlights, big numbers in the
  display font (`--font-display`) over uppercase Inter labels.
- Wrap hover effects in `@media (hover: hover)` and decorative animation in
  `@media (prefers-reduced-motion: no-preference)`.
