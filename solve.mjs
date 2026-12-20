// Grid Puzzle Sprint solver: exact Latin-square completion, counts solutions up to 2.
// Byte-level parsing, bitmask row/col state, MRV branching with forward checking.
// Importing this module only builds lookup tables; call solveAll() to do the run.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const POP = new Uint8Array(512);
for (let i = 1; i < 512; i++) POP[i] = POP[i >> 1] + (i & 1);
const CH = new Uint8Array(512); // single bit -> ASCII digit
for (let d = 0; d < 9; d++) CH[1 << d] = 49 + d;

const R = new Int8Array(81), C = new Int8Array(81);
for (let i = 0; i < 81; i++) { R[i] = (i / 9) | 0; C[i] = i % 9; }
const cell = new Int16Array(81), sol = new Int16Array(81), E = new Int8Array(81);
const rowM = new Int32Array(9), colM = new Int32Array(9);
let FULL = 0, K = 0, count = 0;

// E[d..K) are the still-empty cells; pick the one with fewest candidates.
function search(d) {
  if (d === K) { if (++count === 1) sol.set(cell); return; }
  let best = d, bm = 0, bc = 99;
  for (let i = d; i < K; i++) {
    const e = E[i];
    const m = FULL & ~(rowM[R[e]] | colM[C[e]]);
    if (m === 0) return;
    const c = POP[m];
    if (c < bc) { bc = c; best = i; bm = m; if (c === 1) break; }
  }
  const e = E[best]; E[best] = E[d]; E[d] = e;
  const r = R[e], c = C[e];
  let m = bm;
  while (m) {
    const b = m & -m; m ^= b;
    rowM[r] |= b; colM[c] |= b; cell[e] = b;
    search(d + 1);
    rowM[r] ^= b; colM[c] ^= b;
    if (count > 1) break;
  }
  cell[e] = 0;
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
    const N = W;
    let ok = W === H;
    FULL = (1 << N) - 1; K = 0;
    for (let k = 0; k < 9; k++) { rowM[k] = 0; colM[k] = 0; }
    for (let r = 0; r < H; r++) {
      while (p < len && (buf[p] === 10 || buf[p] === 13)) p++;
      if (!ok) { p += W; continue; }
      const base = r * 9;
      for (let c = 0; c < W; c++) {
        const ch = buf[p++];
        if (ch === 46) { cell[base + c] = 0; E[K++] = base + c; continue; }
        const dg = ch - 49;
        if (dg < 0 || dg >= N) { ok = false; continue; }
        const b = 1 << dg;
        if ((rowM[r] | colM[c]) & b) { ok = false; continue; }
        rowM[r] |= b; colM[c] |= b; cell[base + c] = b;
      }
    }
    if (ok) { count = 0; search(0); }
    if (!ok || count !== 1) {
      ensure(5); out[op++] = 78; out[op++] = 79; out[op++] = 78; out[op++] = 69; out[op++] = 10;
      continue;
    }
    ensure(N * N + N); // exact bytes: N digits + LF per row
    for (let r = 0; r < N; r++) {
      const base = r * 9;
      for (let c = 0; c < N; c++) out[op++] = CH[sol[base + c]];
      out[op++] = 10;
    }
  }
  try { mkdirSync(outDir, { recursive: true }); } catch {}
  writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, op));
}
