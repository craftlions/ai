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

Advent of AI 2026 on craftlions.ai: 25 practical AI engineering lessons, one
door a day, unlocking at 00:00 UTC from December 1 to 25.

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
opened is not in the build, so its title, summary and category cannot be
read early.

## Operating Context

- **The December ritual.** One visit per day, triggered by the unlock. Doors
  open at 00:00 UTC, which is the previous afternoon or evening in the
  Americas and the morning in Asia-Pacific.
- **Sharing single doors.** Each lesson has its own URL at `/day/<n>`. A link
  to a door that has not opened shows a sealed view with a countdown.
- **Build-time unlocks.** Pages are prerendered. The unlock state comes from
  the UTC date at build time, or from `ADVENT_DATE` (`YYYY-MM-DD`). A door
  only goes live after the site is rebuilt and deployed past 00:00 UTC. The
  in-browser countdown counts to zero but does not reveal content. This repo
  has no daily rebuild trigger.
- **After the season.** From 2027 on, every door counts as open and the
  calendar stays up as an archive.
- **Measurement.** Cloudflare Web Analytics runs on every page.

## Capabilities and Constraints

**Built**

- 25 doors. Door 25 (Christmas Day) is the finale.
- Each door has three states:
  - **past:** opened on an earlier day.
  - **today:** the door that opened today.
  - **locked:** not yet open. It renders a sealed view with a countdown to
    its unlock.
- Door fields: day, title, summary, category, reading time, takeaway, and a
  Markdown body with titled code blocks (Expressive Code).
- Six fixed categories: prompting, agents, tooling, models, patterns, finale.
- Today's door leads the calendar page. Before December 1 it counts down to
  door 1, on December 25 it is the finale, and after the season it starts
  the reader at door 1. The calendar below it is the archive.
- Calendar status counters: a countdown to the next door and doors open out
  of 25.
- An opt-in Jingle Bells soundtrack. It is a public-domain melody synthesized
  with the Web Audio API, uses no audio files, and only plays after a press.
- A 404 page.
- Dev-only tools to preview any date or unlock every door: the Dev Bar and
  `ADVENT_DATE`.
- Astro 7 on Cloudflare Workers at craftlions.ai. Browser target is Baseline
  Widely available.

**Planned, not built**

- **Daily door reminder.** Tells people when the next door opens. The channel
  (email or another) is undecided.
- **Product waitlist.** Sign-up for the upcoming craftlions.ai product.

A contact or hire-craftlions ask was offered as an option for December and
not chosen.

**Open decisions**

- What the craftlions.ai product is.
- Which channel the reminder uses.
- How doors get rebuilt and deployed daily.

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

- **Lesson content is placeholder.** In `src/content/doors/01.md` to `25.md`,
  only the schedule and the categories are real. Titles, summaries,
  takeaways and code may all change. Do not quote them as published content
  or build claims on them.
- **Logo:** `src/assets/logoWithText.svg`, and the wordmark cut from it,
  `src/assets/wordmark.svg`.
- **Wrong share image.** The default social image is
  `public/craftlions_ai_bench_dark_og.png`. It is left over from the removed
  bench page ("Bench AI. With style.") and does not describe Advent of AI.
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
