# Design

Mode: Operate. Mobile-first, one column, max width 30rem. Built with the Impeccable skill.

## World

The crawl is run like a stock listing. The status board is the club's own "noteringslista", set on the salmon paper of the Swedish business daily. The scene that decides light versus dark: seven friends thumbing this on the sofa the night before, then crowding around one phone at a pub table under yellow light. A light, saturated ground with heavy navy type stays legible there and looks nothing like the black-and-neon pub app.

The world lends four things only: type, palette, density and one signature move. Layout, navigation and controls are plain web conventions.

## Colour (committed: the paper owns the surface)

| Token | Value | Job |
| --- | --- | --- |
| `--paper` | `#f6cbb1` | Page ground |
| `--paper-deep` | `#efb999` | Empty meter segments, quiet hover, disabled |
| `--paper-light` | `#fce6d8` | Input wells |
| `--ink` | `#1b1f3a` | Text, header band, primary buttons, redaction bars |
| `--ink-soft` | `#4a4560` | Secondary text (6:1 on paper), tinted from the ink, never grey |
| `--rule` | ink at 20% | Hairlines between rows |
| `--green` / `--green-tint` | `#0c5a3c` / `#cfd9b9` | "Tecknad", open market, own-pick note, focus ring |
| `--red` / `--red-tint` | `#9c1428` / `#f9b8a6` | Refusals, closed market, destructive actions |

Green and red carry state only. They never decorate.

## Type

One family: Schibsted Grotesk (variable, self-hosted via `@fontsource-variable/schibsted-grotesk`), a Nordic news face.

- Title: 900, `clamp(2.25rem, 11.5vw, 3.25rem)`, line-height 0.98, tracking -0.035em
- Section heading: 800, 1.25rem
- Row name / labels: 700-800, 1.0625rem
- Body: 400-500, 1rem, line-height 1.45
- Table headers and tickers: 600-800, 0.75-0.8125rem, uppercase, tracking 0.06em
- Tabular numerals only on stop numbers, tickers and the code field

## Layout and spacing

Spacing scale 0.25 / 0.5 / 0.75 / 1 / 1.5 / 2 / 3 rem. Rows are separated by hairlines, not boxed in cards. A 2px ink rule opens each main block. Touch targets are at least 3rem; primary buttons 3.5rem. Radius 6px throughout.

## Components

- **Masthead:** ink band, wordmark SUNK7, two nav links (Listan, Teckna). Current page underlined.
- **Board:** real `<table>`: ticker, name, pick, status. A registered pick is a solid redaction bar; a missing one a dotted line.
- **Meter:** seven segments, one per member.
- **Dock:** the primary action fixed to the bottom edge on the list page.
- **Person picker:** radio group drawn as full-width buttons; selected is ink-filled.
- **Alert:** full border and tint with a leading icon; title names the problem, body the way out.
- **Receipt:** definition list after a successful registration.
- **Route:** ordered list with large stop numbers, Maps link and distance to the next stop.
- **Buttons:** primary (ink fill), quiet (outline), danger (red outline). Destructive admin actions need a second tap.

## Signature move

Redaction. Before the reveal every registered pick is a black bar. At the reveal the bar lifts off each bar name in walking order (clip-path wipe, 0.9s, exponential ease-out, 0.22s stagger). It plays once on load of a revealed list or when the reveal lands while the page is open. With reduced motion the names are simply there.

## Voice

Swedish. Prospectus language applied to sticky floors: "teckna", "handelsstopp", "emissionen", "styrelserummet". Errors drop the joke far enough to say what happened and what to do.

## Icons

Authored inline SVG, 24px grid, 2.25 stroke, round caps. No emoji.
