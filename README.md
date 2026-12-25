# 🌱 Sow & Reap

A garden Mancala. Classic **Kalah (6 rows, 4 seeds)** reskinned into Rich's
garden world: six soil rows per gardener, seeds to sow, and a harvest basket
to fill. Working title — the name can change in one word.

**▶ Play it:** open `index.html` in any browser. Single file, no build step,
no external assets.

## How to play

- Your six **rows** are on your side of the board; your **harvest basket** is
  the big bed at your right end. Every row starts with 4 seeds (48 total).
- On your turn, pick one of your rows: all its seeds are picked up and sown
  one by one, counter-clockwise, including into your own basket. The rival's
  basket is always skipped.
- **Last seed in your basket → sow again** (extra turn).
- **Last seed in an empty row on your side → capture**: that seed and every
  seed in the row opposite go straight into your basket.
- The season ends when one side's rows are all empty. The other gardener
  sweeps their remaining seeds into their basket. **Fullest basket wins.**

## Modes

- **🤖 vs Rival Gardener** — a heuristic AI that values basket landings,
  captures, extra turns, and setting up captures. Three strengths:
  - 🌤️ **Gentle** — plays the same heuristics with a wandering eye; very beatable.
  - ⛈️ **Sharp** — no daydreaming, and it watches for captures you're setting up.
  - 🌻 **Master Gardener** — two-ply: it scores its move *and* your best reply
    to it, and picks the line that still looks good after you answer.
- **👥 2 Players** — pass-and-play on one device. Pass after each turn.
- **💡 Hints** (either mode) — a teaching mode: the recommended row pulses
  with a blue ring and the message line explains why it's strong (a capture,
  a free turn, seeds banked). Great for first-time players; remembered
  between visits.

Captures now land with a little ceremony — the basket bounces, a 🎯 chip
floats up with the haul, and the basket line shows who's ahead and by how
much. The board itself got a tactile pass: wood grain on the frame, woven
baskets, pitted soil, and seeds in mixed gold / cream / russet tones.

## Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Sow a row | Click a glowing row on your side | Tap a glowing row on your side |
| New game | 🔄 New Game button | 🔄 New Game button |
| Switch mode / difficulty | Buttons above the board | Buttons above the board |
| Teaching hints on/off | 💡 Hints button | 💡 Hints button |
| Sound on/off | 🔊 Sound button | 🔊 Sound button |

Fully playable on a phone: big tap rows, no hover-only interactions anywhere.
Seed-drop ticks are subtle WebAudio and mutable (choice is remembered).

## Tests

Headless, logic-level, no dependencies:

```
node test-headless.js
```

Covers sow distribution (including wrapping past the basket), the extra-turn
rule, the capture rule (fires only on an empty own-row landing, moves the
right seeds), rival-basket skipping, endgame sweep and termination, a
batch of full random-move games asserting the 48-seed total is always
conserved, the AI tiers (Sharp and Master both take the free capture), and
the hint engine (recommends the capture row and explains it).

## Tech

One self-contained `index.html`: the Kalah logic lives in a pure,
DOM-free block (between the `LOGIC START` / `LOGIC END` markers) that the
test suite extracts and exercises directly — what ships is what gets tested.
The UI animates each sow seed-by-seed over the logic's move path.

## License

MIT — see [LICENSE](LICENSE).
