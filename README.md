# Grid Puzzle Sprint: Fastest Exact Solver in Node 22

[![make.fun · u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1](https://make.fun/badge/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1.svg)](https://make.fun/bounty/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1)
[![rank](https://make.fun/badge/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1/t-hoshino0329/makefun-grid-puzzle/rank.svg)](https://make.fun/bounty/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1)
[![reward](https://make.fun/badge/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1/t-hoshino0329/makefun-grid-puzzle/reward.svg)](https://make.fun/bounty/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1)

Bounty: https://make.fun/bounty/u-kaji-titi-grid-puzzle-sprint-fastest-exact-solver-75a0eee1

Reads the single `/input/*.in` file, decides for each puzzle whether it has exactly one
Latin-square completion, and writes the grid (or `NONE`) to `/output/<stem>.out`.

## Approach

- `main.ts` is a one-line `import './solve.mjs';` so Node 22 type stripping costs almost nothing.
- Input is parsed byte-by-byte from one `readFileSync` Buffer; output is built in a growable
  `Uint8Array` and written with a single `writeFileSync`.
- Non-square grids, out-of-range clues and repeated clues in a row/column are rejected up front.
- Exact-cover search over three constraint kinds: each empty cell needs a digit, each
  row needs every digit once, each column needs every digit once. State is six bitmask
  arrays (digits per row/col, rows/cols holding each digit, empty cells per row/col), so a
  placement and its undo are a handful of OR/XOR operations; popcount via a lookup table.
- At every node the solver picks the constraint with the fewest options — a cell's candidate
  digits, a row+digit's possible columns, or a column+digit's possible rows — returns at 0,
  branches immediately at 1, and stops at the second solution.
- Plain cell-only MRV was the first version; it was equally fast on easy puzzles but took
  10-40 ms on single few-clue 9x9 puzzles with no or multiple completions. The exact-cover
  branching removes those outliers (worst puzzle ~0.03 ms). Checked against a brute-force
  counter on every 1x1-3x3 input and all clue subsets of several 4x4 squares.

## Run

```
node main.ts
```

MIT licensed.
