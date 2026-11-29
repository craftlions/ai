# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two groups of developers, reading the same lessons:

- **Working developers shipping AI features** into production software. They
  want practical, code-level craft they can use that day.
- **Capable developers new to building with LLMs.** They can code but have not
  shipped much with models yet, and need each lesson to be followable without
  prior AI work.

They come back once a day through December, open that day's door, read a
short lesson, and leave. Each door records its own reading time.

## Product Purpose

Advent of AI 2026 at advent.craftlions.ai/2026: 24 practical AI engineering
lessons, one door a day, unlocking at 00:00 UTC from December 1 to 24.

It serves three goals in a fixed order:

1. **A free gift to the developer community.** This wins whenever the goals
   conflict.
2. **A showcase of craftlions' craft.** craftlions is a studio. The calendar
   shows how it works through the quality of the lessons and the site, not
   through a sales pitch.
3. **A runway for a future craftlions.ai product.** The calendar builds an
   audience ahead of it. What the product is has not been decided.

Success means people come back daily and share doors. Sign-ups for the door
reminder and the product waitlist are secondary returns.

## Positioning

Practical AI engineering lessons from a studio that does the work, on a real
door-by-door schedule. The calendar keeps its promise: a door that has not
opened is never sent to a browser, and the lessons are not in the public
repo, so a door's title, summary and category cannot be read early.

## Operating Context

- **The December ritual.** One visit per day, triggered by the unlock. Doors
  open at 00:00 UTC, which is the previous afternoon or evening in the
  Americas and the morning in Asia-Pacific.
- **Sharing single doors.** Each lesson has its own URL at `/2026/day/<n>`. A link
  to a door that has not opened shows a sealed view with a countdown.
- **Request-time unlocks.** The calendar and door pages render on demand in
  the Worker, which checks the UTC time of each request. A door opens at
  00:00 UTC without a rebuild, as long as its lesson was deployed ahead of
  time. A door whose day has come but whose lesson is not deployed stays
  sealed. The in-browser countdown counts to zero but does not reveal
  content.
- **Private lessons, public code.** The repo is public. The lessons live in
  a private checkout at `src/content/doors/`, which git ignores, and reach
  the Worker only through a deploy from a machine that has them.
- **After the season.** From 2027 on, every door counts as open and the
  calendar stays up as an archive.
- **Measurement.** Cloudflare Web Analytics runs on every page. Door
  feedback votes live in D1.

## Capabilities and Constraints

**Built**

- 24 doors. Door 24 (Christmas Eve) is the finale.
- Each door has three states:
  - **past:** opened on an earlier day.
  - **today:** the door that opened today.
  - **locked:** not yet open. It renders a sealed view with a countdown to
    its unlock.
- Door fields: day, title, summary, category, reading time, takeaway, and a
  Markdown body with titled code blocks (Expressive Code).
- Six fixed categories: prompting, agents, tooling, models, patterns, finale.
- Today's door leads the calendar page. Before December 1 it counts down to
  door 1, on December 24 it is the finale, and after the season it starts
  the reader at door 1. The calendar below it is the archive.
- A calendar status clock: the countdown to the next door.
- An opt-in Jingle Bells soundtrack. It is a public-domain melody synthesized
  with the Web Audio API, uses no audio files, and only plays after a press.
- A 404 page.
- Share images for the calendar and every door, open or sealed.
- Door feedback after the takeaway: "Was this door useful?" with Yes or No,
  then an optional level (too basic, about right, too advanced). Votes are
  anonymous rows in D1 with no free text, no IP address and no cookie, and
  each IP is rate limited without being stored.
- A dev-only tool to preview any date or unlock every door: the Dev Bar. It
  exists only in `astro dev`; production has no way to open a door early.
- Astro 7 on Cloudflare Workers at advent.craftlions.ai/2026. Browser target
  is Baseline Widely available.

**Planned, not built**

- **Daily door reminder.** Tells people when the next door opens. The channel
  (email or another) is undecided.
- **Product waitlist.** Sign-up for the upcoming craftlions.ai product.

A contact or hire-craftlions ask was offered as an option for December and
not chosen.

**Open decisions**

- What the craftlions.ai product is.
- Which channel the reminder uses.
- Where the private lesson repo lives, and whether deploys move from a
  laptop to CI with access to it.

**Terminology**

- **door:** one daily lesson.
- **sealed:** a locked door.
- **Advent of AI:** the series.
- **craftlions ai:** the brand, written in lowercase.

## Brand Commitments

- The name is **craftlions ai**, always lowercase. The full logo, lion icon
  over wordmark, is `src/assets/logoWithText.svg`. The site header uses only
  the wordmark, `src/assets/wordmark.svg`.
- The series is **Advent of AI 2026**.
- The visual rules the repo has committed to are in `AGENTS.md`. They become
  DESIGN.md's job once that file exists.
- No voice is confirmed yet.

## Evidence on Hand

- **No lessons in the repo.** The placeholder lessons were removed. The real
  ones live outside the public repo, so only the schedule and the categories
  are visible here. Do not invent lesson titles or quote content.
- **Logo:** `src/assets/logoWithText.svg`, and the wordmark cut from it,
  `src/assets/wordmark.svg`.
- **Share images.** Takumi renders 1200×630 cards in the Worker at request
  time: the calendar at `/2026/og.png`, an open door at `/2026/og/<n>.png`,
  and a sealed door at `/2026/og/sealed/<n>.png`, which shows only the
  number and the unlock date.
- **Seasonal favicon.** `public/favicon.svg` is the lion icon in a Santa hat
  for the advent season.
- **Nothing else exists yet.** There are no testimonials, subscriber or
  visitor numbers, client list, press, case studies, author bylines, or
  product details. Do not invent them, and do not name or tease specific
  product features.

## Product Principles

1. **The gift comes first.** Every lesson is free and readable without
   signing up. Reminder and waitlist asks come after the content, never
   before it or in its way.
2. **A door opens on time, not before.** The unlock schedule is the promise.
   No surface, metadata or share preview leaks a door that has not opened.
3. **Useful today, followable by newcomers.** Each lesson leaves an
   experienced developer with something to apply right away, without losing
   someone new to building with models.
4. **Craft is the showcase.** craftlions proves itself through the work: the
   lessons and the site. It does not use pitches or hire-us prompts.
5. **Promise only what is decided.** Mention the future product only as far
   as it has been decided.
