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

## Doors

The repo is public, so the door lessons are not in it. They live in
`src/content/doors/`, which git ignores. Keep that folder as a checkout of
the private content repo, one `NN.md` file per day:

```sh
git clone <private-doors-repo> src/content/doors
```

Without it the site still runs, with every door sealed. Deploy from a
machine that has the lessons: the build bundles them into the Worker, and
the Worker opens each door at 00:00 UTC on its day.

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
├── pages/             The calendar, the doors and their share images, on demand
├── lib/doors.ts       The only reader of door content; returns open doors
├── lib/og-card.ts     Share cards rendered with Takumi from styles/og.css
├── build/             Build check that keeps door content out of assets
├── content/doors/     Private lessons, ignored by git
├── scripts/           Christmas countdown and the Web Audio sound
├── layouts/           Page shell with meta tags and fonts
└── styles/            Tokens, reset and the layout primitives
astro.config.ts        Astro, the Cloudflare adapter, fonts and CSS targets
cloudflare.config.ts   Worker name, bindings, domains and observability
```

Conventions for CSS and browser support are in [AGENTS.md](./AGENTS.md).
