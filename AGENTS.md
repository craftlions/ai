# Agent notes

## Browser support

This project's Baseline target is Baseline Widely available.

The `browserslist` field in `package.json` is the single source for build
targets. `astro.config.ts` turns it into the lightningcss targets and into
Vite's `build.cssTarget`, which the CSS minifier uses.

## CSS

- Native CSS, no framework. Site-wide tokens, the element reset and page
  defaults live in `src/styles/global.css`, in the layers `reset`, `theme` and
  `base`.
- Component styles go in the component's scoped `<style>` block and stay
  unlayered, so they win over the global layers.
- Use the color tokens from `global.css`. Dark mode works through
  `light-dark()` and `color-scheme: light dark`, not through
  `prefers-color-scheme` media queries.
- Wrap hover effects in `@media (hover: hover)` and decorative animation in
  `@media (prefers-reduced-motion: no-preference)`.
