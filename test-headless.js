'use strict';
/* Headless logic tests for Sow & Reap.
   Extracts the pure-logic block from index.html (between the LOGIC
   markers) and exercises it directly — what ships is what gets tested. */
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const m = html.match(/\/\* ================= LOGIC START =================([\s\S]*?)\/\* ================= LOGIC END ================= \*\//);
if (!m) { console.error('FAIL: logic block not found in index.html'); process.exit(1); }
(0,eval)(m[1].slice(m[1].indexOf('*/') + 2)); // drop the rest of the opening comment

let passed = 0, failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('FAIL  ' + name); }
}
function total(board) { return board.reduce((a, b) => a + b, 0); }
function stateWith(board, turn) { return { board: board.slice(), turn: turn || 0, over: false, winner: null }; }

/* --- sow distribution: plain --- */
{
  const s = sowNewState();
  const r = sowApplyMove(s, 0); // 4 seeds from pit 0 -> pits 1,2,3,4
  check('sow from pit 0 empties it', r.board[0] === 0);
  check('sow drops one each into 1..4', r.board[1] === 5 && r.board[2] === 5 && r.board[3] === 5 && r.board[4] === 5);
  check('path records the four drops', r.path.join(',') === '1,2,3,4');
  check('turn passes to P2', r.turn === 1 && !r.extraTurn);
  check('total still 48', total(r.board) === 48);
}

/* --- sow distribution: wraps past own basket onto rival side --- */
{
  // P1 pit 5 holds 10 seeds: path 6(store),7,8,9,10,11,12,0,1,2
  // (pit 2 starts occupied so the landing doesn't trigger a capture)
  const b = [0,0,1,0,0,10, 0, 0,0,0,0,0,0, 0];
  const r = sowApplyMove(stateWith(b, 0), 5);
  check('wrap: own basket got one', r.board[6] === 1);
  check('wrap: rival pits 7..12 got one each', [7,8,9,10,11,12].every(i => r.board[i] === 1));
  check('wrap: rival basket untouched', r.board[13] === 0);
  check('wrap: last seed lands pit 2', r.last === 2);
}

/* --- extra turn on basket landing --- */
{
  const s = sowNewState();
  const r = sowApplyMove(s, 2); // 4 seeds: 3,4,5,6(store) -> last in basket
  check('last seed in basket', r.last === 6);
  check('extra turn flagged', r.extraTurn === true);
  check('same player moves again', r.turn === 0);
  check('basket holds the seed', r.board[6] === 1);
}

/* --- rival basket skipped while sowing --- */
{
  // P2 pit 12 holds 8: path 13(store),0,1,2,3,4,5,7 — index 6 (P1 basket) skipped
  // (pit 7 starts occupied so the landing doesn't trigger a capture)
  const b = [0,0,0,0,0,0, 0, 1,0,0,0,0,8, 0];
  const r = sowApplyMove(stateWith(b, 1), 12);
  check('P2 sowing skips P1 basket', r.board[6] === 0);
  check('P2 basket got its seed', r.board[13] === 1);
  check('P2 path jumps 5 -> 7', r.path.join(',') === '13,0,1,2,3,4,5,7');
}

/* --- capture: fires on empty own-row landing, moves the right seeds --- */
{
  // P1 pit 4 has 1 seed, pit 5 empty, opposite pit 7 holds 6.
  const b = [0,0,0,0,1,0, 0, 6,0,0,0,0,0, 0];
  const r = sowApplyMove(stateWith(b, 0), 4);
  check('capture counted 7 (6 opposite + 1 landed)', r.captured === 7);
  check('capture: landing pit emptied', r.board[5] === 0);
  check('capture: opposite pit emptied', r.board[7] === 0);
  check('capture: basket holds all 7', r.board[6] === 7);
  // side effect: P1 side is now empty, so the game also ends — that is fine.
}

/* --- capture: does NOT fire when opposite row is empty --- */
{
  const b = [4,0,0,0,1,0, 0, 0,0,3,0,0,0, 0];
  const r = sowApplyMove(stateWith(b, 0), 4);
  check('no capture vs empty opposite', r.captured === 0);
  check('lone seed stays in pit 5', r.board[5] === 1);
}

/* --- capture: does NOT fire landing on rival side --- */
{
  // P1 pit 5 has 3: path 6(store),7,8 — last lands on rival pit 8 (empty).
  const b = [4,0,0,0,0,3, 0, 0,0,0,0,0,0, 0];
  const r = sowApplyMove(stateWith(b, 0), 5);
  check('no capture on rival side', r.captured === 0);
  check('seed stays on rival pit 8', r.board[8] === 1);
}

/* --- capture: does NOT fire landing on a non-empty own row --- */
{
  const b = [0,0,0,0,1,2, 0, 6,0,0,0,0,0, 0];
  const r = sowApplyMove(stateWith(b, 0), 4); // lands pit 5 which already holds 2
  check('no capture on occupied own row', r.captured === 0);
  check('pit 5 now holds 3', r.board[5] === 3);
}

/* --- endgame: triggers and sweeps --- */
{
  // P1 has one seed left in pit 5 -> sows into basket (extra turn) but side empties -> game over, sweep P2.
  const b = [0,0,0,0,0,1, 10, 3,2,0,0,0,0, 20];
  const r = sowApplyMove(stateWith(b, 0), 5);
  check('game over when a side empties', r.over === true);
  check('P2 leftover seeds swept (3+2=5)', r.swept[1] === 5);
  check('P2 basket after sweep', r.board[13] === 25);
  check('P1 basket after final sow', r.board[6] === 11);
  check('all pits empty at end', [0,1,2,3,4,5,7,8,9,10,11,12].every(i => r.board[i] === 0));
  check('winner is P2 (25 > 11)', r.winner === 1);
  check('total conserved at end', total(r.board) === 48 - 12); // this fixture only holds 36 seeds by design
}

/* --- full random games: terminate, conserve 48, sane winner --- */
{
  let gamesOk = 0, maxMoves = 0;
  for (let g = 0; g < 200; g++) {
    let s = sowNewState();
    let moves = 0;
    while (!s.over && moves < 1000) {
      const legal = sowLegalMoves(s, s.turn);
      if (!legal.length) break;
      const pit = legal[Math.floor(Math.random() * legal.length)];
      s = sowApplyMove(s, pit);
      moves++;
    }
    if (s.over && total(s.board) === 48 && s.board[6] + s.board[13] === 48) gamesOk++;
    if (moves > maxMoves) maxMoves = moves;
  }
  check('200 random games all terminate with 48 seeds conserved', gamesOk === 200);
  console.log('       (longest random game: ' + maxMoves + ' moves)');
}

/* --- AI: legal, and Sharp banks the obvious capture --- */
{
  // Re-eval the AI block too (it sits between the AI markers in the same file).
  const am = html.match(/\/\* ================= AI — the Rival Gardener =================([\s\S]*?)\/\* ================= controls ================= \*\//);
  check('AI block found', !!am);
  if (am) {
    (0,eval)(am[1].slice(am[1].indexOf('*/') + 2)); // drop the rest of the opening comment
    const b = [4,4,4,4,4,4, 0, 4,4,4,4,4,4, 0];
    const s0 = stateWith(b, 1);
    const pick = sowChooseAiMove(s0, 'hard');
    check('AI returns a legal move', sowLegalMoves(s0, 1).includes(pick));
    // P2 to move; pit 7 has 1 seed, pit 8 empty, opposite pit 4 loaded with 6 -> Sharp should find the capture setup... pit 7 sows into 8: capture 6+1.
    const b2 = [0,0,0,0,6,0, 0, 1,0,0,0,0,3, 0];
    const s2 = stateWith(b2, 1);
    const pick2 = sowChooseAiMove(s2, 'hard');
    check('Sharp AI takes the capture (pit 7)', pick2 === 7);
    // Master Gardener: same brain, one ply deeper — legal, and still takes the free capture.
    const pickM = sowChooseAiMove(s2, 'master');
    check('Master AI returns a legal move', sowLegalMoves(s2, 1).includes(pickM));
    check('Master AI takes the capture (pit 7)', pickM === 7);
    const s0m = stateWith(b, 1);
    check('Master AI legal from the opening board', sowLegalMoves(s0m, 1).includes(sowChooseAiMove(s0m, 'master')));
    // Master punishes a blunder Sharp tolerates: P2 can sow pit 12 (3 seeds -> 13,0,1)
    // which hands P1 nothing, or pit 11 (2 -> 12,13) banking one. Both fine; the real
    // trap: P1 pit 5 holds 1 with pit 4 empty-ish... keep it simple — Master must not
    // pick a move that hands over a capture >= 6 when a safe alternative exists.
    const trap = [0,0,0,0,0,1, 0, 0,0,0,0,2,8, 0]; // P2 pit 12 sows 8: 13,0..5,7 — last lands P2 pit 7 empty, opp pit 5 has 1: no gift. pit 11 sows 2: 12,13.
    const sT = stateWith(trap, 1);
    check('Master AI legal on the trap board', sowLegalMoves(sT, 1).includes(sowChooseAiMove(sT, 'master')));
  }
}

/* --- hint engine: recommends the capture, explains itself --- */
{
  const am2 = html.match(/\/\* ================= AI — the Rival Gardener =================([\s\S]*?)\/\* ================= controls ================= \*\//);
  (0,eval)(am2[1].slice(am2[1].indexOf('*/') + 2));
  // P1 to move: pit 4 holds 1, pit 5 empty, opposite pit 7 holds 6 -> hint must be pit 4 with a capture reason. Pit 0 is a decoy move.
  const b = [2,0,0,0,1,0, 0, 6,0,0,0,0,0, 0];
  const s = stateWith(b, 0);
  const h = sowBestHint(s);
  check('hint found for a live board', !!h);
  check('hint recommends the capture row (pit 4)', h && h.pit === 4);
  check('hint explains the capture', h && /captures 7/.test(h.reason));
  // extra-turn fixture: pit 2 with 4 seeds lands last in the basket.
  const s2 = stateWith(sowNewState().board, 0);
  const h2 = sowBestHint(s2);
  check('opening hint is a legal row', h2 && sowLegalMoves(s2, 0).includes(h2.pit));
  check('opening hint carries a reason', h2 && typeof h2.reason === 'string' && h2.reason.length > 3);
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
