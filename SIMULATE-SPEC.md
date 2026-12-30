# The fast forward — `fastforward.html` and `simulate.html`

Two standalone files, same constraints as the rest of the suite: one HTML file
each, no network, system fonts, runs from a double-clicked `file://`.

Until December 2026 the fast forward was a deck of five slides the facilitator
clicked through. It is kept whole in `archive/simulate-deck.html`, with its spec
(`archive/SIMULATE-SPEC-deck.md`), which is still the reference for the engine
and the matrix code that `simulate.html` kept. For a large room the argument is
now **played instead of shown**:

| file | for whom | what it is |
|---|---|---|
| `fastforward.html` | the room, each on a phone | the season in three minutes: three choices, then the game's thirteen weeks play by themselves |
| `simulate.html` | the facilitator, on the big screen | the code the room scans, then every combination at once, with and without the production pool |

## `fastforward.html` — the season in three minutes

Laid out for a phone held upright; on a computer the thirteen weeks take the
whole window and the result stands in two columns. In the
game's look: white cards on grey, one blue, the bags' own silhouettes and
colours, one bar at the foot with Back and the one thing to do next.

| screen | what is on it |
|---|---|
| cover | the three choices, named |
| 1 / 3 | **How many pieces do you make?** Target sell-through 60 to 100%; the production it makes, against the 260 expected |
| 2 / 3 | **How much goes to the boutiques at launch?** 30 to 100%; the split Paris / Tokyo / warehouse |
| 3 / 3 | **Who restocks the boutiques?** Three characters, one small example |
| the film | thirteen weeks, three beats each (arrivals, customers, shipment): about 25 seconds; under the chart Pause, a speed (× 0.5 to × 4), To the end, and the week itself, to pull back or forward |
| the result | the thirteen weeks (tap one), then the part read twice — **turnover first**, then margin — under its switch: the figure and its sum, where sales were lost and what was left, the three restockers on the same two choices, the matrix |

The first two choices are **lines with a knob**, as the game's own two setup
sliders (December 2026; they were rows of buttons): stops of 10, so that every
choice is a square of the matrix, the value in large above (*90% sell-through*,
*50% in the boutiques*), and under it what it means, whose bars grow and shrink
as the knob moves. The line is pressed or pulled anywhere, with the mouse or a
finger (`pull`, which the week of the film uses too: an iPhone only moves a
native range by its thumb); a finger that scrolls the page over it chooses
nothing; the arrows, Home and End move it.

Nothing is chosen for the player: the knob waits hollow, halfway, under *Slide
to choose*, and Next waits with it. Nothing is typed,
and nothing leaves the phone. `sessionStorage` keeps the three choices, so a
phone that locks comes back where it was.

### The season is the game's, week by week

The board is copied from `index.html` literal for literal — bags, the weekly
demand table, price, cost, the fixed-cost rule, 13 weeks, 50 pieces a week — and
`check-drift.mjs` compares the two files. `play(st, sp, restocker)` runs the
game's own cycle (`beginGame`, `beginWeek`, `doSell`, `doShip`): the launch is in
transit and lands in week 1; each week what was shipped the week before arrives,
customers are served from the shelf and whoever finds nothing is lost; then the
restocker ships for next week. Nothing leaves in week 13.

The launch is the game's `splitStock` (the launch share halved, each half
rounded to a whole piece). 100% in the boutiques is a square the game does not
offer and the big screen does: where the halves would exceed an odd production,
the odd piece goes to Paris, as `simulate.html` has it.

### The three restockers

| | forecast of next week, per bag and per boutique | on the example 2, 4, 6 |
|---|---|---|
| The Cautious | average of what was asked for over the last 3 weeks | guesses 4, keeps 12 |
| The Steady | average of the last 2 weeks | guesses 5, keeps 15 |
| The Reactive | last week | guesses 6, keeps 18 |

A week before the launch counts as the plan (2 pieces). Each keeps `COVER`
weeks of the guess on the shelf (rounded up to a whole piece) and asks the
warehouse for what is missing. When the warehouse is short of a bag, the two
boutiques are served in proportion to what they ask (the odd piece to the
bigger ask); when the week's asks exceed 50 pieces, every line is cut in
proportion, largest remainders first.

**`COVER` is 3, and it was measured.** A square on the big screen is the season
with a warehouse that resupplies at once and never guesses wrong — an upper
bound. Squares (of 40) where a restocker sells less than that, and by how much:

| weeks kept on the shelf | The Reactive | The Steady | The Cautious |
|---|---|---|---|
| 2 | 4 squares, 1 sale | 3 squares, 1 sale | 5 squares, up to 3 sales |
| 2.5 | 7 squares, 1 sale | 8 squares, 1 sale | 6 squares, 1 sale |
| **3** | **1 square, 1 sale** | **1 square, 1 sale** | **3 squares, 1 sale** |
| 4 | 4 squares, up to 2 | 3 squares, 1 sale | 3 squares, 1 sale |
| 5 | 4 squares, up to 2 | 4 squares, 1 sale | 6 squares, 1 sale |
| 6 | 7 squares, up to 2 | 3 squares, up to 2 | 7 squares, up to 2 |

At 3 weeks the phone lands on the figure of the big screen in 115 of its 120
seasons and one sale (1 000 €) under it in the other five (90/60 for The Steady
and The Reactive; 100/30, 100/40, 100/50 for The Cautious). At 2 weeks none of
the three reached the best square of the matrix (80/30, 72 000 €). So who
restocks changes the film and hardly the result. The result screen shows it with
the three figures side by side and says nothing more: a sentence that spelt it
out between the restockers and the matrix (*the season was decided before week
1*) was not understood, and went at the end of December 2026.

### The result is read twice

The result opens on the thirteen weeks, where the film ended. Under them comes
the part that is read twice: turnover first, margin second - the order of the
game, where a room sees its turnover and the P&L comes after.

Its switch is **the one of the production pool on the big screen**: a real
on/off toggle in a box, green when on. Its caption names the two readings,
*Turnover / Margin*, and the one in force is in bold (each name keeps the width
of its bold form, so the box does not change size). It is the first
thing in the part, at its top left, and it rides under the top bar while the
part scrolls (the matrix is three screens below the figure). Off, the part shows
the turnover; on, the margin: the figure (plain for the turnover; green, or red
when negative, for the margin), its sum (asked for, less sales lost; or
turnover, less production, less the fixed cost), the sentence under it, the
three restockers and the matrix. The state is a class (`.on`), not `:has()` as
on the big screen: a phone with an older browser must not show *Turnover* in
bold over a margin.

A second switch, the big screen's own, stands in the card of the matrix:
**Production capacity pool**, with the big screen's explanation word for word
(*50% of everything not in the boutiques at launch, shared across the five bags —
made only if needed*). It turns the matrix and nothing else: the season above it
was played without a pool. Under the matrix, two short lines say what it does to
the player's square (*the pool takes it from 72k to 86k*) and to the best one
(*Best margin 100% / 30% at 88 000 €. Without the pool: 80% / 30% at 72 000 €*).
Off for every new season, kept over a reload (`state.pool`).

The page ends on the matrix. It has no link out: the full-season simulator
(`play.html`) is linked from the big screen only.

Every season opens on the turnover (`start()` resets `state.metric`); a page
reloaded comes back on the reading it was showing. The two readings are not the
same height, so the switch holds in place what the player is looking at while
the part is repainted - the figure when the switch is still where it was drawn,
the block in the middle of the screen once it rides (by hand: `html` has
`overflow-anchor:none`).

### The matrix on the phone

It is the big screen's, square for square: `instant(st, sp)` is
`simulate.html`'s `run()` in a few lines, and the tests compare the two pages on
all 40 squares, turnover and margin; `pooled(st, sp)` is its `computeFlex()`,
compared the same way. It shows the figure the switch is on, each
with its own colour range. It is turned like the debrief's map —
**target sell-through across, low to high; share in the boutiques at launch
down the side, low at the top** — and, since the end of December 2026, in **the
big screen's colours** (until then it had the debrief's red-to-green ramp):
tiers, not a gradient — the best square dark green, everything within 5% of it
pale green, the rest white, the lowest quarter of the range and the worst square
in two pale reds — with the same key under it. `check-drift.mjs` compares the
colours, the two thresholds, the key and the words of the switch; the online
site's tests compare every square as it is drawn. The player's square is ringed. In the five
seasons that end under their square, the page says so under the matrix (*it
reads 67k: restocking with no delay. The Cautious lost 1 sale on the way*)
rather than leave two figures to be compared in silence.

## `simulate.html` — the big screen

Two stages and one way between them.

1. **The code to scan**, as tall as the window allows, with the three choices
   named, and under it, as wide as the code, the same address for whoever cannot
   scan: *Or go to sold-out-exp.web.app/fast*. There is no login and no code to
   type after it. The matrix is the answer to what the room
   is about to play, so it is not on screen yet.
2. **Every combination** (Enter, →, or the button; the stage is kept in the
   address as `#matrix`): turnover and margin of the 40 squares, the production
   capacity pool switched on and off over the whole field (the switch, or the P
   key), and the sentence that says where the best square is and whether the
   pool moved it. Below, the same code in small for whoever came in late, and
   the link to the full-season simulator (`play.html`). ← goes back to the code.

The engine and the matrix (`runBag`, `run`, `computeFlex`, `heat`, `matrix`,
`key`, `best`, `readMatrix`) are the deck's, unchanged: the reasoning is in the
archived spec. The squares are filled at start-up; there is nothing to play on
this page.

**The code is drawn by the page**, for the short address of the phone page
(`PHONE_URL`): `/fast` is a redirect of the online site to its `/fastforward`
(`firebase.json` of RGXSC/SoldOut). The address is the same wherever this page
is opened from — the site, GitHub, a disk — and there is no picture to
regenerate the day it moves. Until the end of December 2026 the code pointed at
the `fastforward.html` next to the file: 45 characters nobody could type, and a
finer code (33 modules a side; 29 now). A QR code model 2, byte mode, error
correction M, versions 1 to 6 (up to 106 characters), written out in the file
because nothing is imported; every module is a whole number of pixels.

## What was checked, and how to check it again

- `node check-drift.mjs` — five OK lines: the shared matrix functions, the
  fixed-cost rule in the four engines, the big screen's season totals, and the
  phone page (weekly demand, bags, weeks, shipping cap, economics, production
  rule, the squares, their colours and words, and the address the code carries),
  and the season sent by e-mail.
- December 2026, on every season the phone page can play:
  - 120 seasons against an independent weekly simulation: same sold, lost,
    produced and margin;
  - 40 squares against `run()` of the deck: same turnover and margin;
  - 105 seasons (every square the game offers × the three restockers)
    **replayed in the game itself** — `index.html` driven through `beginGame`,
    `doSell`, `doShip`, `closeWeek` with the phone's shipments — same sales week
    by week, same turnover and margin; and each export **read by the debrief**
    (`summary.html`, `addBlob`): same sold, produced, turnover and margin.
- The code: module for module against a reference encoder on 11 texts (versions
  1 to 6), and read back by two independent readers at six window sizes.
- Chromium only. Not tried on a real phone camera, nor under Safari or Firefox.
