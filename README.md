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
  captures, extra turns, and setting up captures. Two strengths:
  - 🌤️ **Gentle** — plays the same heuristics with a wandering eye; very beatable.
  - ⛈️ **Sharp** — no daydreaming, and it watches for captures you're setting up.
- **👥 2 Players** — pass-and-play on one device. Pass after each turn.

## Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Sow a row | Click a glowing row on your side | Tap a glowing row on your side |
| New game | 🔄 New Game button | 🔄 New Game button |
| Switch mode / difficulty | Buttons above the board | Buttons above the board |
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
right seeds), rival-basket skipping, endgame sweep and termination, and a
batch of full random-move games asserting the 48-seed total is always
conserved.

## Tech

One self-contained `index.html`: the Kalah logic lives in a pure,
DOM-free block (between the `LOGIC START` / `LOGIC END` markers) that the
test suite extracts and exercises directly — what ships is what gets tested.
The UI animates each sow seed-by-seed over the logic's move path.

## License

MIT — see [LICENSE](LICENSE).
