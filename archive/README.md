# Archive

Work that is no longer on the main path but is kept whole, because it was right
for what it was built for and may be wanted again.

| file | what it is |
|---|---|
| `simulate-five-boutiques.html` | The fast-forward deck as it was until November 2026: **five boutiques** (Paris, Tokyo, New York, Shanghai, London), a 650-piece board with its own forecast and its own season. Complete and working — open it like any other page of the suite. |
| `SIMULATE-SPEC-five-boutiques.md` | The spec that explains that deck: the season slide beat by beat, the colours, the flexible-capacity engine, and the study of how typical its season is. |
| `simulate-deck.html` | The fast-forward deck as it was until December 2026: **five slides** on the game's own board (the board, your combination, the season beat by beat, the limit and what flexibility can, every combination), clicked through by the facilitator. Complete and working. |
| `SIMULATE-SPEC-deck.md` | The spec of that deck: every slide and every beat, the colours of the demand grid, the flexible-capacity engine. Still the reference for the engine and the matrix code that `../simulate.html` kept. |

**Why it was replaced.** The deck now plays the game's own board — the same five
bags, Paris and Tokyo, the same forecast and the same season — so that a room
which has just played can put its own result beside every figure on the slides
(`../SIMULATE-SPEC.md`, "The board is the game's"). The five-boutique board made
the same argument on a wider network, with numbers nobody in the room had
produced.

**Why the five slides were replaced (December 2026).** For a large room the
argument is no longer shown, it is played: everybody scans a code and plays the
season in three minutes on a phone (`../fastforward.html`), and the facilitator
keeps the one slide that is shown to all - every combination, with and without
the production pool (`../simulate.html`). See `../SIMULATE-SPEC.md`.

Nothing here is checked by `check-drift.mjs`.
