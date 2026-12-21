// Grid Puzzle Sprint solver: exact Latin-square completion, counts solutions up to 2.
// Byte-level parsing, bitmask state, exact-cover branching (cell / row-digit / col-digit).
// Importing this module only builds lookup tables; call solveAll() to do the run.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const POP = new Uint8Array(512);
for (let i = 1; i < 512; i++) POP[i] = POP[i >> 1] + (i & 1);
const IDX = new Int8Array(512); // single bit -> index
for (let d = 0; d < 9; d++) IDX[1 << d] = d;

// Exact-cover state (all bitmasks, O(1) place/undo):
const rowM = new Int32Array(9), colM = new Int32Array(9);     // digits present in row r / col c
const rowDig = new Int32Array(9), colDig = new Int32Array(9); // rows / cols already holding digit d
const rowEmp = new Int32Array(9), colEmp = new Int32Array(9); // empty cols of row r / empty rows of col c
const val = new Int8Array(81), sol = new Int8Array(81);       // digit index per cell (stride 9)
let N = 0, FULL = 0, count = 0;

// Each node branches on the tightest constraint: an empty cell (candidate digits),
// a row+digit (possible columns) or a col+digit (possible rows). 0 options = dead end.
function search(left) {
  if (left === 0) { if (++count === 1) sol.set(val); return; }
  let bc = 99, kind = 0, a = 0, b = 0, bm = 0;
  scan: {
    for (let r = 0; r < N; r++) {
      let em = rowEmp[r]; const rm = rowM[r];
      while (em) {
        const cb = em & -em; em ^= cb; const c = IDX[cb];
        const m = FULL & ~(rm | colM[c]); const p = POP[m];
        if (p < bc) { if (p === 0) return; bc = p; kind = 0; a = r; b = c; bm = m; if (p === 1) break scan; }
      }
    }
    for (let d = 0; d < N; d++) {
      const cd = colDig[d], rd = rowDig[d];
      let rs = FULL & ~rd;
      while (rs) {
        const x = rs & -rs; rs ^= x; const r = IDX[x];
        const m = rowEmp[r] & ~cd; const p = POP[m];
        if (p < bc) { if (p === 0) return; bc = p; kind = 1; a = r; b = d; bm = m; if (p === 1) break scan; }
      }
      let cs = FULL & ~cd;
      while (cs) {
        const x = cs & -cs; cs ^= x; const c = IDX[x];
        const m = colEmp[c] & ~rd; const p = POP[m];
        if (p < bc) { if (p === 0) return; bc = p; kind = 2; a = c; b = d; bm = m; if (p === 1) break scan; }
      }
    }
  }
  let m = bm;
  while (m) {
    const x = m & -m; m ^= x;
    let r, c, d;
    if (kind === 0) { r = a; c = b; d = IDX[x]; }
    else if (kind === 1) { r = a; d = b; c = IDX[x]; }
    else { c = a; d = b; r = IDX[x]; }
    const db = 1 << d, rb = 1 << r, cb = 1 << c;
    rowM[r] |= db; colM[c] |= db; rowDig[d] |= rb; colDig[d] |= cb; rowEmp[r] ^= cb; colEmp[c] ^= rb;
    val[r * 9 + c] = d;
    search(left - 1);
    rowM[r] ^= db; colM[c] ^= db; rowDig[d] ^= rb; colDig[d] ^= cb; rowEmp[r] ^= cb; colEmp[c] ^= rb;
    if (count > 1) return;
  }
}

let out = new Uint8Array(1 << 16), op = 0;
function ensure(n) { if (op + n > out.length) { const o = new Uint8Array((out.length + n) * 2); o.set(out); out = o; } }

// Reads the single *.in file from /input (fallback C:/input), writes <stem>.out to /output.
export function solveAll() {
  let inDir = '/input', outDir = '/output', names;
  try { names = readdirSync(inDir); } catch { inDir = 'C:/input'; outDir = 'C:/output'; names = readdirSync(inDir); }
  let name = '';
  for (let i = 0; i < names.length; i++) if (names[i].endsWith('.in')) { name = names[i]; break; }
  const buf = readFileSync(inDir + '/' + name);
  const len = buf.length;
  op = 0;

  let p = 0;
  for (;;) {
    while (p < len && (buf[p] < 48 || buf[p] > 57)) p++;
    if (p >= len) break;
    const W = buf[p++] - 48;
    while (p < len && (buf[p] < 48 || buf[p] > 57)) p++;
    const H = buf[p++] - 48;
    N = W;
    let ok = W === H, left = 0;
    FULL = (1 << N) - 1;
    for (let k = 0; k < 9; k++) { rowM[k] = 0; colM[k] = 0; rowDig[k] = 0; colDig[k] = 0; rowEmp[k] = 0; colEmp[k] = 0; }
    for (let r = 0; r < H; r++) {
      while (p < len && (buf[p] === 10 || buf[p] === 13)) p++;
      if (!ok) { p += W; continue; }
      const base = r * 9, rb = 1 << r;
      for (let c = 0; c < W; c++) {
        const ch = buf[p++];
        if (ch === 46) { rowEmp[r] |= 1 << c; colEmp[c] |= rb; left++; continue; }
        const dg = ch - 49;
        if (dg < 0 || dg >= N) { ok = false; continue; }
        const b = 1 << dg;
        if ((rowM[r] | colM[c]) & b) { ok = false; continue; }
        rowM[r] |= b; colM[c] |= b; rowDig[dg] |= rb; colDig[dg] |= 1 << c; val[base + c] = dg;
      }
    }
    if (ok) { count = 0; search(left); }
    if (!ok || count !== 1) {
      ensure(5); out[op++] = 78; out[op++] = 79; out[op++] = 78; out[op++] = 69; out[op++] = 10;
      continue;
    }
    ensure(N * N + N); // exact bytes: N digits + LF per row
    for (let r = 0; r < N; r++) {
      const base = r * 9;
      for (let c = 0; c < N; c++) out[op++] = 49 + sol[base + c];
      out[op++] = 10;
    }
  }
  try { mkdirSync(outDir, { recursive: true }); } catch {}
  writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, op));
}
