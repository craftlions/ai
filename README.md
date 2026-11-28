# craftlions ai

The splash page for [craftlions.ai](https://craftlions.ai). An
[Astro](https://astro.build) site that runs on Cloudflare Workers.

## Setup

[mise](https://mise.jdx.dev) installs the pinned Node.js, aube and hk
versions from `mise.toml`. Its postinstall hook then installs the
dependencies and the git hooks.

```sh
mise install
```

## Commands

| Command            | Action                                                |
| :----------------- | :---------------------------------------------------- |
| `aube dev`         | Start the dev server at `localhost:4321`              |
| `aube check`       | Sync Astro types and type-check the project           |
| `aube build`       | Build the site to `./dist/`                           |
| `aube preview`     | Build, then serve the build locally in workerd        |
| `aube deploy`      | Deploy the Worker with the `cf` CLI                   |
| `aube types`       | Regenerate the Worker types in `.cloudflare/types/`   |
| `aube update`      | Update the browserslist database                      |
| `aube biome check` | Lint and format check (the pre-commit hook runs this) |

## Layout

```text
src/
├── worker.ts          Worker entrypoint: static assets, then Astro
├── pages/index.astro  The splash page
├── scripts/           Christmas countdown and the Web Audio sound
├── layouts/           Page shell with meta tags and fonts
└── styles/            Tokens, reset and the layout primitives
astro.config.ts        Astro, the Cloudflare adapter, fonts and CSS targets
cloudflare.config.ts   Worker name, bindings, domains and observability
```

Conventions for CSS and browser support are in [AGENTS.md](./AGENTS.md).
