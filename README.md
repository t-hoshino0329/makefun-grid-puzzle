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
- Solver state is a row bitmask and a column bitmask per line; a cell's candidates are
  `FULL & ~(row | col)`, popcount via a 512-entry lookup table. All typed arrays are reused.
- Depth-first search branches on the empty cell with the fewest candidates (MRV), returns early
  when any cell has zero candidates (forward checking), takes naked singles immediately,
  and stops at the second solution.
- Hidden singles and a "fewest places for a digit in a line" branching rule were benchmarked
  too; on these Latin-square workloads their bookkeeping cost more than the pruning saved,
  so the plain MRV search was kept.

## Run

```
node main.ts
```

MIT licensed.
