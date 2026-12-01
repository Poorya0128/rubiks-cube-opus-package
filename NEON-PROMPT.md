# NEON-PROMPT.md (v2): build and enter the Rubik's Cube solver (make.fun bounty rubiks-cube-solver-01-run-20261129)

You are the builder (Gemini 4 Neon in Antigravity on the person's VM). Execute this document from top to bottom.
Do not redesign anything. The planning agent built and measured a working probe of exactly this algorithm on
2026-12-01 (Node 22.23.4, Intel Xeon 8488C, ~20 M phase-1 nodes/s for an optimized inner loop). Every expected
number below comes from that probe or from an exact C optimal solver used only for measurement. Your job is to
implement the specification, prove it with the gates in section 8, package it, and prepare the submission.

Deadline: **2026-12-02T12:00:00Z**. The last submission before it is the final entry. Limits: 10 submissions
per UTC day, 20 in total.

This version replaces v1. If you already built v1, keep its code: sections 6.1–6.11 are unchanged except where
marked **[v2]**.

---

## 0. Hard rules

- **R1 Determinism.** The entry never reads the clock (no `Date`, `performance`, `process.hrtime`, timers), never
  calls `Math.random`, never reads environment variables except `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`
  (path overrides for local runs, exactly like the kit's starter), never uses the network, and loads only the
  Node built-ins `node:fs` and `node:path` (plus `node:zlib` in the optional packed variant of section 9).
  All effort limits are counted in work units (section 6.10), never in time.
- **R2 Submission needs the person.** Prepare everything, then stop and ask. Submit only after the person writes
  an explicit "submit" in chat. Never create wallets, log in, or approve anything on the person's behalf.
- **R3 Entry repository holds only the entry.** Every byte of every file in it counts toward size, the tie-break.
- **R4 Gates are binding.** When a gate fails, apply its fix steps. If they do not fix it, stop and report the exact
  command and output. Never guess, never change a constant except by the rules in sections 11 and 13 F3.
- **R5 Own code.** Write the solver yourself from this specification. Import kit files only inside tests.
- **R6 No new features.** Do not add techniques that are not in this document.

---

## 1. Results this plan delivers (measured; the two "Estimated" rows are estimates)

There are two constant sets, **SAFE** and **MAX**. They share all code and differ in two constants (section 6.13).

| | SAFE | MAX |
|---|---|---|
| Practice score (checked with the kit's scorer) | 835,615 (i009 at 18) | **843,270 (all 10 optimal)** |
| Practice lengths i001..i010 | 16 17 16 15 17 16 16 17 18 17 | 16 17 16 15 17 16 16 17 17 17 |
| Practice work units | 199,756,019 | 487,664,070 |
| Work cap TOTAL; work used on the 10 test sets | 360 M; 237–360 M (3 sets reach the cap) | 500 M; 500 M on all 10 |
| Search wall, planning probe, practice (1 process, tables loaded from disk) | 14.7 s | 45.1 s |
| Search wall, planning probe, test sets at the full cap ÷ practice (2 processes side by side) | 30.4–33.4 s ÷ 17.9 s = 1.70–1.87 | 42.6–47.8 s ÷ 46.3 s = 0.92–1.03 |
| Estimated wall of the optimized build, practice (A.5) | 9–11 s | 18–24 s |
| Estimated wall of the optimized build, worst case (work = TOTAL) (A.5) | 12–17 s | 17–25 s |
| Mean of 10 generator-drawn sets | 828,012 | 829,229 |

- 843,270 is the practice optimum; it cannot be exceeded. MAX reaches it; the cost is the i009 search
  (287,908,051 work units, ≈ 12–17 s optimized), see Appendix A.1.
- On the 10 test sets, MAX equals SAFE on 9 sets and is +12,173 on one (set s5: cubes i001 and i007 went 19 → 18
  because tier T19 could finish two searches that SAFE's lower TOTAL cut short). The tier that buys i009 (T18)
  succeeded 0 times in 9 attempts on those sets. So MAX mainly buys the practice number.
- The run time is set by the work cap, not by the cubes: MAX spends ~500 M on every set, SAFE up to 360 M. SAFE's
  practice run (200 M) therefore understates its final-set search time by up to 1.87×; the time gates in section 11
  are measured at the full cap.
- On the three test sets whose true optimum was computed with an exact solver, the optimum averages 850,122;
  both variants average 829,556 there (Appendix B).
- The house baseline scores ~565,000–600,000, far below both.

**Which variant ships** is decided mechanically (section 11) from T_V, each variant's slowest execution at its
full work cap: SAFE needs T_SAFE ≤ 22 s; MAX ships if T_MAX ≤ 22 s, needs the person's explicit "max" if
22 s < T_MAX ≤ 26 s, and is dropped above 26 s; a server time warning on MAX's practice grade sends the entry back
to SAFE. The person may overrule this at any time by writing "safe" or "max".

---

## 2. What changed from v1, and the measured reason

| Change | Evidence |
|---|---|
| Pass-1 levels at depth ≤ 16 get 6 M work instead of 20 M (`LOW`) | Practice work 304.8 M → 199.8 M with the same 835,615; 10-set mean 826,489 → 828,012. In v1 such levels succeeded 2 times in 30 attempts (at 4.4 M and 14.1 M) while each failure cost ~18 M; `LOW` keeps the first and loses the second (set s2, cube i010: 15 → 16). |
| New tier T19: any cube still ≥ 19 moves gets an n = 14 sandwich search (150 M) | Every such cube has a ≤ 18 solution (scramble ≤ 18). In the SAFE runs it succeeded on 4 of 6 cubes (5.9–99.5 M each; one went 19 → 16). |
| New tier T18 (MAX only): cubes at 18 get an n = 14 search (400 M) | Finds i009's 17 at 287.9 M (the only way found to reach 843,270). 0 of 9 successes on the test sets. |
| "Run restriction" inside the n = 14 tiers only | i009 at n = 14: 385 M → 288 M work. Not used elsewhere: in pass 1 and the n = 13 tier it lost real solutions (set s2 cube i001: found at 27.3 M without it, missed at 60 M with it). |
| Cross-axis pruning skipped when it cannot fire (`R ≥ 11`) | Same results; +3 % speed. |
| Phase-1 table built class-major with a per-class depth mask | 5.9 s → 3.44 s, identical table. |
| Measured and rejected: 2-bit table, plain/6-view optimal IDA*, wider prefixes, round-robin reallocation | Appendix A. |
| Time gates use T_V, the slowest execution at the variant's full work cap (section 11), not the practice run alone | SAFE's test sets at its 360 M cap took 1.70–1.87× its practice search time in the probe (practice uses 200 M); MAX's sets took 0.92–1.03×. The kit's RULES.txt (Time limits) advises keeping the slowest execution at about a third of the 60 s budget (20 s). |

---

## 3. Layout on the VM

```
KIT=~/workspace/makefun-cube/kit/rubiks-cube-solver-01-run-20261129-kit   # exists
DEV=~/workspace/makefun-cube/dev                                          # create: source, tests, scratch
ENTRY=~/workspace/makefun-cube/entry                                      # create: becomes the GitHub repo
```

| File in `$DEV` | Content |
|---|---|
| `core.mjs` | All algorithm code: cube model, tables, SEARCH, INNER, PHASE2, schedule, both constant sets. Top-level functions and constants that tests need are written `export function ...` / `export const ...`. No I/O. Tables are built by `export function buildTables()`. |
| `run.mjs` | The program. Its first line is the only import: `import { buildTables, solveSet, parse, moveName } from './core.mjs';`. Then it reads input, calls `buildTables()` and `solveSet(...)`, writes output (section 6.14). It runs the variant named by `VARIANT` in `core.mjs`. |
| `run_SAFE.mjs`, `run_MAX.mjs` | Dev only. Copies of `run.mjs` whose import line also imports `setVariant`, with the line `setVariant('SAFE');` (resp. `setVariant('MAX');`) immediately before the `buildTables()` call. Never packaged. |
| `build.mjs` | Builds `$ENTRY/main.ts` (section 9). |
| `test/gates.mjs`, `test/unit.mjs`, `test/practice.sh`, `test/random.sh` | Gates (section 8). |

`$ENTRY` contains only `LICENSE` (byte copy of `$KIT/starter/LICENSE`, counts 0 bytes), `main.ts`, and
`.makefun/owner.json` only if section 12.3 says so.

In `run.mjs` get modules with `process.getBuiltinModule('node:fs')` / `('node:path')`, never `import`, so the
built file has no imports.

---

## 4. The algorithm in one paragraph

Build the tables once per run (~4.5 s; every cube, axis and view shares them): Kociemba's phase-1 coordinate
(corner twist, edge flip, UD-slice position) reduced by the 16 symmetries that keep the U–D axis (exact up to 9,
"10" = 10 or more), two phase-2 pruning tables and small move tables. For each cube, a quick two-phase search
gives a first answer (18–22 moves). Then a **G1-sandwich search** looks for solutions of length ≤ D for
D = best − 1, best − 2, …: a solution is S = A · g · B, where A is a prefix of 0–5 moves (enumerated), B is a
phase-1 path found with the exact table on the *inverse* of the cube after A, and g is a middle part inside
G1 = ⟨U, D, R2, F2, L2, B2⟩ of at most `g` moves checked by a phase-2 search; n = |A| + |B| = D − g. It runs on 3
axes and 2 views (cube and inverse) with a 6-view lower bound. Pass 1 gives every cube cheap levels; leftover
work then goes, by priority, to the cubes most likely to improve (tiers R13, T19, T18). Every unit of work is
counted, so two runs write the same bytes and the wall time is bounded by the total budget.

---

## 5. Conventions (unchanged from v1; use exactly these)

- **Moves.** m = 3 · face + power. Faces 0..5 = U R F D L B. Power 0 = clockwise quarter turn (`U`), 1 = half turn
  (`U2`), 2 = counter-clockwise quarter turn (`U'`). Name: `'URFDLB'[m/3|0] + ['', '2', "'"][m%3]`.
  `invMove(m) = 3·(m/3|0) + (2 − m%3)`. `invSeq(S)` = reverse S, then `invMove` each element.
- **Canonical successors.** `NEXT[last]` = moves m = 0..17 ascending, leaving out every m whose face f satisfies
  `last < 6 && (f === last || f === last − 3)`. `last = 6` means no previous move. `NN[last]` = list length
  (15 for 0..2, 12 for 3..5, 18 for 6). Store as `Int8Array(7·18)` and `Int8Array(7)`.
- **G1 moves.** `G1MOVES = [0,1,2,4,7,9,10,11,13,16]`. `ISG1[m]` = 1 for those.
- **G1 membership mask [v2].** `MASK0[m]` = 7 if m is a half turn (`m % 3 == 1`), else `1 << (face(m) % 3)`
  (bit b set ⇔ move m lies in G1 of axis b; axis 0 = U/D, 1 = R/L, 2 = F/B).
- **Cubie cube.** `cp[8], co[8], ep[12], eo[12]`, numbering as the kit's `cube.mjs`. Product:
  `(Y·M).cp[i] = Y.cp[M.cp[i]]`, `(Y·M).co[i] = (Y.co[M.cp[i]] + M.co[i]) % 3`, edges the same with `% 2`.
  MOVE[3f+p] = BASIC[f] applied p+1 times; hard-code BASIC with the values of the kit's `cube.mjs`.
- **Facelets.** Own `parse(s)` / `toFacelets(c)` following the kit's algorithm; `parse` returns null if impossible.
- **Inverse.** `r.cp[c.cp[i]] = i; r.co[c.cp[i]] = (3 − c.co[i]) % 3; r.ep[c.ep[i]] = i; r.eo[c.ep[i]] = c.eo[i]`.
- **Binomial.** `Cnk(n, k) = 0` if n < k; precompute `CNK[n][k]` for n < 12, k ≤ 4.

---

## 6. Exact specification

### 6.1 Phase-1 coordinates (U–D axis)

| Name | Definition | Range | Solved |
|---|---|---|---|
| twist | `Σ_{i=0..6} co[i]·3^(6−i)` (co[0] most significant) | 0..2186 | 0 |
| flip | `Σ_{i=0..10} eo[i]·2^(10−i)` | 0..2047 | 0 |
| slice | `v=0,k=0; for j=0..11: if ep[j] ≥ 8 {k++; v += Cnk(j,k)}` | 0..494 | **494** |
| fs (flipslice) | `slice << 11 \| flip` (bitwise OR) | 0..1,013,759 | 494<<11 |

Setters: `setTwist(t)`: for i = 6..0: `co[i] = t%3; t = floor(t/3)`; `co[7] = (3 − (Σ co[0..6]) % 3) % 3`.
`setFlip(f)`: for i = 10..0: `eo[i] = f & 1; f >>= 1`; `eo[11] = (Σ eo[0..10]) & 1`.
`setSlice(v)`: `k = 4`; for j = 11..0 while k > 0: `x = Cnk(j,k)`; if `v ≥ x`: `v −= x`, mark j, `k−−`; marked
positions get edges 8,9,10,11 in increasing position order, unmarked positions get 0..7 in order.
Move tables (Uint16Array, index `x·18 + m`): `TW` (2187), `FL` (2048), `SL` (495): set only that coordinate on a
solved cube, apply move m, read the coordinate.

### 6.2 Geometry and symmetries

Facelet p = 9f + 3r + c (f in U R F D L B; r, c in 0..2), a = 2(c−1), b = 2(r−1):

```
U: ( a,  3,  b)   R: ( 3, -b, -a)   F: ( a, -b,  3)
D: ( a, -3, -b)   L: (-3, -b,  a)   B: (-a, -b, -3)
```

Symmetry = 3×3 signed permutation matrix M. `sigma[p]` = the q with `POS[q] = M·POS[p]`;
`pi[f] = floor(sigma[9f+4] / 9)`. `conjStr(s, M)`: `out[sigma[p]] = 'URFDLB'[pi[faceIndex(s[p])]]`.
`conjCube(c, M) = parse(conjStr(toFacelets(c), M))`.
- `ALL48`: for `pr` in `[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]`, for `sg` = 0..7:
  `M[i][pr[i]] = ((sg >> i) & 1) ? −1 : 1`, other entries 0, in this order.
- `UD16` = members of ALL48 with `M[1][1] ≠ 0`, ALL48 order. `INV16[s]` = index of the transpose. Expected
  `INV16 = 0,1,2,3,4,5,6,7,8,12,10,14,9,13,11,15`.
- `AXES`: `A0` = identity, `A1 = [[0,0,1],[1,0,0],[0,1,0]]`, `A2 = [[0,1,0],[0,0,1],[1,0,0]]`.
- `MAP[a][m]` = the move k with `conjCube(X·m, A_a) = conjCube(X, A_a)·k`. Expected `MAP[1] =
  6,7,8,0,1,2,3,4,5,15,16,17,9,10,11,12,13,14`, `MAP[2] = 3,4,5,6,7,8,0,1,2,12,13,14,15,16,17,9,10,11`.
  `INVMAP[a]` = inverse permutation. `XM[a][b][m] = MAP[b][INVMAP[a][m]]`. **[v2]** `MASKA[a][m] = MASK0[INVMAP[a][m]]`.
- Edge action of `UD16[s]`: for edge position i, `(x, y) = (sigma[EDGE_FACELET[i][0]], sigma[EDGE_FACELET[i][1]])`;
  j with `EDGE_FACELET[j] = (x, y)` (flag 0) or `(y, x)` (flag 1): `EP[s][i] = j`, `EF[s][i] = flag`.
  `conjEdges`: `ep'[EP[i]] = EP[ep[i]]`, `eo'[EP[i]] = eo[i] ^ EF[i] ^ EF[ep[i]]`.

### 6.3 Phase-1 symmetry table P1 (shared by all cubes, axes and views)

1. `TWC` (Uint16Array 2187·16): `TWC[t·16+s] = twist(conjCube(c_t, UD16[s]))`, c_t = solved cube with `setTwist(t)`.
2. `fsConj(fs, s)`: cube with `setSlice(fs>>11)`, `setFlip(fs & 2047)`; `conjEdges` with s; return `slice<<11|flip`.
3. Classes **[v2: Uint16]**: `FSC = Uint16Array(1013760)` (value 65535 = unassigned), `FSS = Uint8Array(1013760)`, `REP`, `STAB`.
   For fs ascending: if assigned continue; `c = REP.length; REP.push(fs); st = 0`; for s = 0..15:
   `g = fsConj(fs, s)`; if `g == fs`: `st |= 1<<s`; if g unassigned: `FSC[g] = c; FSS[g] = INV16[s]`. `STAB.push(st)`.
   Expected 64,430 classes; 2,033 with `STAB ≠ 1`.
4. `P1 = Uint8Array(64430·2187 = 140,908,410).fill(255)`; `MASK = Uint16Array(64430)`.
   `setTw(c, t, v)`: if `P1[c·2187+t] ≠ 255` return; set v; `MASK[c] |= 1 << v`; for u = 1..15 with bit u of
   `STAB[c]`: `t2 = TWC[t·16+u]`; if `P1[c·2187+t2] == 255` set v.
   Start: `fs0 = 494<<11`; `setTw(FSC[fs0], TWC[FSS[fs0]], 0)`. Then, for d = 0..8:
   ```
   for c in 0..64429:
     if (MASK[c] & (1 << d)) == 0: continue
     n = 0; for t in 0..2186: if P1[c·2187+t] == d: LIST[n++] = t       (LIST = Int32Array(2187))
     f0 = REP[c] & 2047; s0 = REP[c] >> 11
     for m in 0..17:
       fs2 = SL[s0·18+m] << 11 | FL[f0·18+m]; c2 = FSC[fs2]; u = FSS[fs2]
       for q in 0..n−1: setTw(c2, TWC[TW[LIST[q]·18+m]·16 + u], d+1)
   ```
   Finally every entry still 255 becomes 10. Measured: 3.44 s, histogram exactly as gate G2.3.
5. `H(t, f, s) = P1[FSC[fs]·2187 + TWC[t·16 + FSS[fs]]]`, `fs = s<<11 | f`. Inline it in hot loops.

### 6.4 Phase-2 tables

- `rank(a, n)`: `r = 0`; for i = 0..n−1: x = #{j > i: a[j] < a[i]}; `r = r·(n−i) + x`. `unrank(r, n)`: for
  i = n−1..0: `d[i] = r % (n−i); r = floor(r/(n−i))`; then `avail = [0..n−1]`, `out[i] = avail.splice(d[i],1)[0]`.
- `CPM`, `EPM` (Uint16Array 40320·10): q = `unrank(i, 8)`; cube `cp = q, ep = q ++ [8,9,10,11]`, orientations 0;
  apply `G1MOVES[k]`; `CPM[i·10+k] = rank(cp, 8)`, `EPM[i·10+k] = rank(ep[0..7], 8)`.
- `SPM` (Uint8Array 24·10): identity cp, `ep = [0..7] ++ (8 + unrank(i, 4))`; apply `G1MOVES[k]`;
  `SPM[i·10+k] = rank(ep[8..11] − 8, 4)`.
- `CPSP`, `EPSP` (Uint8Array 40320·24, index `a·24+s`): BFS from 0; neighbour `CPM[a·10+k]·24 + SPM[s·10+k]`
  (resp. `EPM`). `CPG1[c] = min_s CPSP[c·24+s]`.
- `CP18` (Uint16Array 40320·18): `q = unrank(r, 8)`; `q'[i] = q[MOVE[m].cp[i]]`; `CP18[r·18+m] = rank(q', 8)`.

### 6.5 Cubie-centric move tables

`CI` = inverse of `MOVE[m].cp`, `EI` = inverse of `MOVE[m].ep`.
`TC[m·24 + p·3 + o] = q·3 + (o + MOVE[m].co[q]) % 3`, q = CI[p]; `TE[m·24 + p·2 + o] = q·2 + ((o + MOVE[m].eo[q]) & 1)`,
q = EI[p] (both Uint8Array 18·24).

### 6.6 Outer state (per axis a, per depth)

For view cube V and axis a: `Y = conjCube(V, A_a)`. Codes `OC[a][Y.cp[p]] = p·3 + Y.co[p]`,
`OE[a][Y.ep[p]] = p·2 + Y.eo[p]`; `OY[a] = (twist, flip, slice)(Y)`. Applying move m (view frame):
`mm = MAP[a][m]`; `OC' = TC[mm·24 + OC]`, `OE' = TE[mm·24 + OE]`, `OY' = (TW[t·18+mm], FL[f·18+mm], SL[s·18+mm])`.
W = Y⁻¹ coordinates ("wi[a]"): `wt = Σ_{c=0..6} w_c·3^(6−c)` with `o = OC[c] % 3`, `w_c = (o == 0 ? 0 : 3 − o)`;
`wf = Σ_{e=0..10} (OE[e] & 1)·2^(10−e)`; `ws`: k = 0; for e = 0..11: if `(OE[e] >> 1) ≥ 8`: `k++; ws += Cnk(e,k)`.
Phase-2 arrays: `Wcp[c] = floor(OC[c]/3)`, `Wep[e] = OE[e] >> 1`. `hy[a] = H(OY[a])`, `hw[a] = H(wi[a])`.
**[v2]** Prefix run counters `PR[depth][b]` (b = 0..2) and `PRMAX[depth]`: at depth 0 all 0; when move m is
appended: `PR' [b] = (MASK0[m] >> b) & 1 ? PR[b] + 1 : 0`, `PRMAX' = max(PRMAX, PR'[0], PR'[1], PR'[2])`.

### 6.7 SEARCH(X, D, maxg, ming, OMAX, budget, runs) → { moves | null, g, i, v, work, out } **[v2: `runs`]**

`work` is local to the call, starting at 0. `A` holds prefix moves (view frame). `runs` is false except in the
T19 and T18 tiers.

```
nmax = D − ming;  nmin = max(0, D − maxg)
for i = 0 .. min(OMAX, floor(nmax / 2)):
  for v = 0, 1:                           # v = 0: V = X;  v = 1: V = inverse(X)
    set the depth-0 outer state of the 3 axes from V
    res = OUTER(0, 6)
    if FOUND: return { moves: S, g, i, v, work }
    if ABORT: return { moves: null, work, out: true }
return { moves: null, work }

OUTER(depth, last):
  if work > budget: return ABORT
  work += 7
  r = D − depth
  for a in 0..2: hy[a] = H(OY[a]); wi[a] = W coordinates; hw[a] = H(wi[a])
  if max(hy, hw) > r: return
  if r > 0 and ((hy all equal r) or (hw all equal r)): return
  if depth == i:
    for g = maxg down to ming:
      n = D − g;  if n < nmin: continue
      j = n − i;  if j < 0: continue
      if v == 0 and i > floor(n / 2): continue
      if v == 1 and i > ceil(n / 2) − 1: continue
      if runs and PRMAX[depth] > g: continue
      for a = 0..2:
        if hw[a] > j: continue
        b0 = (a+1) % 3;  b1 = (a+2) % 3
        sol = INNER(axis a, j, g, cross frames b0, b1, runmax = (runs ? g : 99), mask = MASKA[a])
        if sol: tail = invSeq(sol) mapped by INVMAP[a]; S = A[0..depth−1] ++ tail
                if v == 1: S = invSeq(S); return FOUND(S, g)
        if work > budget: return ABORT
    return
  for k in 0..NN[last]−1:
    m = NEXT[last][k]; A[depth] = m
    build depth+1 state of the 3 axes and the prefix run counters
    res = OUTER(depth+1, floor(m/3)); if FOUND or ABORT: return res
```

Equivalence-preserving speed-up (required): H ≤ 10 everywhere, so when r ≥ 11 no pruning test can fire. At
internal nodes with r ≥ 11 skip hy/hw; at leaves with r ≥ 11 compute only hw. Keep `work += 7` at every node.

### 6.8 INNER(axis a, j, g, cross frames, runmax, mask) → move list | null **[v2: runs, R ≥ 11 skip]**

Inputs: `(t0,f0,s0) = wi[a]`, `c0 = rank(Wcp of axis a, 8)`, cross coordinates `wi[b0]`, `wi[b1]`, maps
`M0 = XM[a][b0]`, `M1 = XM[a][b1]`, and `Wcp, Wep` of axis a.

```
if H(t0,f0,s0) > j: return null
if j == 0: if CPG1[c0] > g: return null; return PHASE2(empty path, g)
d = 0; T[0..]=(t0,f0,s0); C[0]=c0; L[0]=6; K[0]=0; X0[0]=wi[b0]; X1[0]=wi[b1]; RU[0][0..2] = 0
loop:
  if K[d] ≥ NN[L[d]]: if d == 0: return null; d −= 1; continue
  m = NEXT[L[d]][K[d]]; K[d] += 1
  (t, f, s) = moved by TW/FL/SL
  work += 1
  hv = H(t,f,s); rem = j − d − 1
  if hv > rem: continue
  if runmax < 99:                                   # run restriction (T tiers only)
    for b in 0..2: rb[b] = (mask[m] >> b) & 1 ? RU[d][b] + 1 : 0
    if any rb[b] > runmax: continue
  if rem == 0:
    if ISG1[m]: continue
    c = CP18[C[d]·18+m]; if CPG1[c] > g: continue
    P[d] = m; g2 = PHASE2(P[0..j−1], g); if g2: return P[0..j−1] ++ g2
    continue
  if rem == 1 and hv == 0: continue
  R = rem + g
  (ta,fa,sa) = X0[d] moved by M0[m]; (tb,fb,sb) = X1[d] moved by M1[m]
  if R ≤ 10:
    if H(ta,fa,sa) > R: continue
    if H(tb,fb,sb) > R: continue
  X0[d+1] = (ta,fa,sa); X1[d+1] = (tb,fb,sb); RU[d+1] = rb (or zeros if runmax == 99)
  P[d] = m; d += 1; T[d] = (t,f,s); C[d] = CP18[C[d−1]·18+m]; L[d] = floor(m/3); K[d] = 0
  if work > budget: return null
```

All stacks are preallocated typed arrays of length 32. Nothing is allocated inside the loop.

### 6.9 PHASE2(path, g) → G1 move list | null (unchanged)

```
work += 10
replay path on copies of Wcp, Wep: cp'[i] = cp[MOVE[x].cp[i]], ep'[i] = ep[MOVE[x].ep[i]]
c = rank(cp, 8); e = rank(ep[0..7], 8); s = rank(ep[8..11] − 8, 4)
lb(c,e,s) = max(CPSP[c·24+s], EPSP[e·24+s]); if lb > g: return null
for dd = lb .. g: if REC(c, e, s, dd, −1): return the moves REC pushed
return null
REC(c, e, s, rem, last): work += 1
  if c == 0 and e == 0 and s == 0: return true
  if rem == 0 or lb(c,e,s) > rem: return false
  for k in 0..9: m = G1MOVES[k]; fc = floor(m/3)
    if last ≥ 0 and (fc == last or fc == last − 3): continue
    push m; if REC(CPM[c·10+k], EPM[e·10+k], SPM[s·10+k], rem−1, fc): return true; pop
  return false
```

### 6.10 Work units (all of them)

+7 per OUTER node that passes its budget check; +1 per INNER child generated (before any pruning); +10 per
PHASE2 call; +1 per REC call. Budget checks exactly where shown.

### 6.11 simplify, verify, lower bound (unchanged)

`simplify`: repeat until nothing changes: scan i from 0; for k = 1 then 2: if `i + k < len`,
`face(S[i]) == face(S[i+k])` and (k == 1 or `face(S[i+1]) % 3 == face(S[i]) % 3`): `q = ((S[i]%3)+1 + (S[i+k]%3)+1) % 4`;
q == 0 → remove both, else `S[i] = 3·face + q − 1` and remove `S[i+k]`; restart.
`verify(X, S)`: apply S to a copy of X; accept only if solved; otherwise keep the previous best and print
`BUG verify <id>` to stderr.
`LB(X)`: for V in [X, inverse(X)]: `h[a] = H(coords of conjCube(V, A_a))`; `m = max(h)`; if m > 0 and all three
equal, m += 1. LB = max over both. Practice LBs: 10,10,10,10,9,10,10,10,11,10.

### 6.12 Why each tier exists

- Stage A: plain two-phase on 3 axes × 2 views, a valid 18–22-move answer, usually < 1 M work.
- Pass 1 levels: most cubes reach their optimum here (practice: 9 of 10).
- R13 (n = 13, cubes ≥ 18 moves): cheap and productive: 13 successes in 43 attempts over the 10 test sets, at 1.3–27.3 M each.
- T19 (n = 14, cubes ≥ 19): a ≤ 18 solution exists for every such cube; 4 of 6 found (5.9–99.5 M).
- T18 (n = 14, cubes still ≥ 18 after T19, MAX only): the only way found to give i009 its 17 (287.9 M).

### 6.13 Schedule: solveSet(cubes) **[v2]**

Constants: write both sets in `core.mjs`, plus exactly one line `export let VARIANT = 'MAX';` and
`export function setVariant(v) { VARIANT = v; }`. `solveSet` reads the constants of the current `VARIANT`.

| Name | SAFE | MAX | Meaning |
|---|---|---|---|
| AB | 20,000,000 | 20,000,000 | budget of each stage-A call |
| LEVEL | 20,000,000 | 20,000,000 | pass-1 level budget when D ≥ 17 |
| LOW | 6,000,000 | 6,000,000 | pass-1 level budget when D ≤ 16 |
| CUBE | 60,000,000 | 60,000,000 | pass-1 cap per cube (includes stage A) |
| RESCUE | 30,000,000 | 30,000,000 | tier R13 budget per cube |
| T19B | 150,000,000 | 150,000,000 | tier T19 budget per cube |
| T18B | 0 (tier off) | 400,000,000 | tier T18 budget per cube |
| TOTAL | 360,000,000 | 500,000,000 | cap for the whole set |
| NMAX, OMAX | 12, 5 | 12, 5 | |

```
total = 0
PASS 1, for each cube k in id order:
  if X is solved: best = []; write k; continue
  cw = 0; best = null
  for D in [22, 26, 30]:
    r = SEARCH(X, D, maxg = min(18, D − 9), ming = D − 12, OMAX = 0, budget = AB, runs = false)
    cw += r.work; total += r.work
    if r.moves: S = simplify(r.moves); if verify(X, S): best = S; break
  if best == null: best = []                       # never observed
  write k
  while best.length > LB(X) and cw < CUBE and total < TOTAL:
    D = best.length − 1
    r = SEARCH(X, D, maxg = min(9, D), ming = max(0, D − 12), OMAX = 5,
               budget = min(D ≤ 16 ? LOW : LEVEL, CUBE − cw, TOTAL − total), runs = false)
    cw += r.work; total += r.work
    if r.moves is null: break
    S = simplify(r.moves); if not verify(X, S): break
    best = S
  write k
order = cube indices sorted by best.length descending, ties by index ascending
TIER R13, for k in order:
  if total ≥ TOTAL or best.length ≤ LB(X) or best.length < 18: continue
  D = best.length − 1
  r = SEARCH(X, D, maxg = D − 13, ming = D − 13, OMAX = 5, budget = min(RESCUE, TOTAL − total), runs = false)
  total += r.work
  if r.moves: S = simplify(r.moves); if verify(X, S): best = S; write k
TIERS T19 then T18, with (minLen, B) = (19, T19B) then (18, T18B); skip a tier whose B is 0:
  order = cube indices sorted by best.length descending, ties by index ascending (recomputed per tier)
  for k in order:
    if total ≥ TOTAL or best.length ≤ LB(X) or best.length < minLen: continue
    D = best.length − 1
    r = SEARCH(X, D, maxg = D − 14, ming = D − 14, OMAX = 5, budget = min(B, TOTAL − total), runs = true)
    total += r.work
    if r.moves: S = simplify(r.moves); if verify(X, S): best = S; write k
```

The total work never exceeds TOTAL plus one level's overshoot (the budget check runs before each node), so the
wall time is bounded by the work rate of your build (section 7).

### 6.14 Program I/O (run.mjs)

```
fs = process.getBuiltinModule('node:fs'); path = process.getBuiltinModule('node:path')
I = process.env.MAKEFUN_INPUT_DIR ?? '/input';  O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
ids = fs.readdirSync(I).sort()
cubes = ids.map(id => parse(fs.readFileSync(path.join(I, id, 'cube.txt'), 'utf8').trim()))
buildTables()
solveSet(cubes) with a write callback:
  mkdirSync(join(O, id), {recursive: true}); writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n')
```

A cube that does not parse gets `'\n'`. Wrap each cube's work in try/catch; on an exception keep its best verified
answer. Print nothing to stdout; diagnostics go to stderr.

---

## 7. Performance (measured choices; implement all of them)

| Choice | Measured effect |
|---|---|
| P1 built class-major with the MASK skip (6.3) | 3.44 s (probe: 5.9 s scan-based, 9.75 s queue-based). Move + symmetry tables 0.58 s. |
| Capped P1 (values ≥ 10 stored as 10) | Same outputs as the exact table on practice and 3 test sets; exact build needs 10.2 s. |
| Iterative INNER with typed-array stacks, inlined H, `FSC` as Uint16Array | 17.3–24.8 M nodes/s on this CPU, against 7.4 M/s for the probe's recursive closure version. |
| Cross-axis H only when R ≤ 10 (6.8) | +3 % (2,845 → 2,748 ms on one i009 chunk), identical results. |
| Skip H at outer nodes with r ≥ 11 (6.7) | Removes most outer lookups; identical results. |
| W coordinates from contribution tables while updating codes | Replace the per-node 30-step sums: `WT[c·24+code]` (c = 0..6), `WF[e·24+code]` (e = 0..10), and a 4096-entry `SLICE_OF_MASK` table indexed by the 12-bit mask of edges with `(code >> 1) ≥ 8`. |
| 2-bit (mod 3) P1 table | Rejected: only +5–10 % (17.6 → 19.5 M nodes/s); more code. |
| No allocation inside OUTER, INNER, REC | The probe's allocating outer loop ran ~1 µs per node; the target is ≤ 0.3 µs. |

Speed targets on the VM: table build ≤ 4.5 s; gate G3 ≤ 3.5 s; gate G3b ≤ 17 s; T_SAFE ≤ 22 s (section 11.1;
SAFE's practice run alone is expected at 9–11 s, its worst case at 12–17 s). The MAX rule is in section 11.

---

## 8. Verification gates

Tests may import the kit's `program/scorer/checker/cube.mjs` as a reference. Run every gate after every change
to `core.mjs`; record outputs in `$DEV/GATES.log`.

### 8.1 G1–G2: model and tables (unchanged from v1)

| Gate | Check | Expected |
|---|---|---|
| G1.1 | 1,000 random 30-move sequences: your `toFacelets()` equals the kit Cube's | all equal |
| G1.2 | `parse(toFacelets(c))` round-trips them | all equal |
| G1.3 | `conjCube` of 20 random cubes by all 48 matrices | none null |
| G1.4 | `conjEdges` equals the edges of `conjCube`, 50 cubes × 16 UD symmetries | all equal |
| G1.5 | `INV16`, `MAP[1]`, `MAP[2]` | values in 6.2 |
| G2.1 | sha256 of the little-endian bytes of `TW ‖ FL ‖ SL` (Uint16) | `0280d23263044e161250412f4e5b99ae044873f90c74c009e7a092dc6e22aebb` |
| G2.2 | flipslice classes; classes with `STAB ≠ 1` | 64,430; 2,033 |
| G2.3 | P1 histogram of values 0..10 | `1, 1, 5, 44, 487, 5841, 68364, 776568, 7950748, 52098876, 80007475` |
| G2.4 | 300 cubes of 1–6 random moves: H equals a plain iterative-deepening phase-1 search with goal (0, 0, 494) | all equal |
| G2.5 | `CPSP` histogram | `1,10,67,404,2023,8504,28545,69734,127540,179700,189120,199200,116112,44416,2304` |
| G2.6 | `EPSP` histogram | `1,10,67,456,3063,18202,86691,290812,434814,120488,11818,1114,144` |
| G2.7 | `CPG1` histogram | `1,10,67,330,752,1400,2752,4384,6208,7136,8064,6528,2432,256` |
| G2.8 | all tables built | ≤ 4.5 s |

### 8.2 G3: SEARCH unit test (unchanged; `runs = false`)

`SEARCH(X, D, maxg = 9, ming = D − 12, OMAX = 5, budget = 20,000,000, runs = false)`, D = the optimal length:

| Cube | D | Result | g | i | v | work | Moves (before simplify) |
|---|---|---|---|---|---|---|---|
| i001 | 16 | 16 | 8 | 0 | 1 | 1,347,832 | `B2 U B2 L D L2 U2 B L2 B2 D2 F2 B2 D' F2 D2` |
| i002 | 17 | 17 | 5 | 0 | 0 | 637,997 | `U' R2 F2 L2 U R' B L2 F2 D' F2 D2 F' U' L' U' B2` |
| i003 | 16 | 16 | 4 | 0 | 1 | 2,374,496 | `U L2 D R L' B D2 R D' R2 L U' F2 L' F2 R'` |
| i004 | 15 | 15 | 4 | 2 | 0 | 1,612,076 | `B' L' D R2 D' U' R D' R' D2 B L' D F L2` |
| i005 | 17 | 17 | 6 | 0 | 1 | 3,708,011 | `R2 F' B D' B2 D R D L2 F' R' B U2 D2 B' U2 B` |
| i006 | 16 | 16 | 5 | 1 | 1 | 3,061,222 | `B2 D' F2 R U' D B U L U' B2 U2 D2 B L2 D` |
| i007 | 16 | 16 | 4 | 4 | 1 | 11,180,952 | `D2 R' D2 F D' R2 D2 L U2 B2 R2 F U B U2 R2` |
| i008 | 17 | 17 | 6 | 3 | 1 | 15,130,164 | `F2 R' U' D' B' D' B' U' F B' L2 U2 B R2 L B F'` |
| i009 | 17 | none | – | – | – | 18,012,900 | (complete sweep under budget) |
| i010 | 17 | 17 | 6 | 0 | 0 | 53,496 | `D2 U2 F2 U2 B' R2 U' R' U2 L2 R2 B2 F' R2 B L' B'` |

### 8.3 G3b: the n = 14 tier on i009 **[v2]**

`SEARCH(X_i009, 17, maxg = 3, ming = 3, OMAX = 5, budget = 400,000,000, runs = true)` must return 17 moves
`B' D R' B' L D B2 R' F U2 R' U D2 L' U2 B R'` with g = 3, i = 2, v = 1 and **work = 287,908,051**. Progress
checkpoints (cumulative work after each finished (i, v) chunk): (0,0) 34,102,687; (0,1) 82,790,488;
(1,0) 137,355,739; (1,1) 206,215,220; (2,0) 270,453,804. Time target ≤ 17 s.
With `runs = false` the same call returns the same moves at work 384,954,311 (use it to localise a bug in the run
restriction).

### 8.4 Local practice run (both variants)

```bash
cd $DEV
for V in SAFE MAX; do
  rm -rf out_$V scores_$V && mkdir -p out_$V scores_$V
  /usr/bin/time -f "%e %M" -o time_$V.txt \
    env MAKEFUN_INPUT_DIR=$KIT/practice/input MAKEFUN_OUTPUT_DIR=out_$V node run_$V.mjs 2> err_$V.txt
  MAKEFUN_OUTPUT_DIR=out_$V MAKEFUN_REFERENCE_DIR=$KIT/practice/reference MAKEFUN_SCORES_DIR=scores_$V \
    node $KIT/program/scorer/score.ts
  echo "$V $(cat scores_$V/scores.json)"; echo "$V seconds maxRSS_kB: $(cat time_$V.txt)"
done
```

`run_SAFE.mjs` / `run_MAX.mjs` are defined in section 3. `time_$V.txt` holds the elapsed seconds and the peak
memory in kB; the seconds are `P_V`, used in section 11.1. If `/usr/bin/time` is missing, replace that command by
`TIMEFORMAT=%R; { time env MAKEFUN_INPUT_DIR=$KIT/practice/input MAKEFUN_OUTPUT_DIR=out_$V node run_$V.mjs 2> err_$V.txt; } 2> time_$V.txt`
(seconds only).

### 8.5 G4: exact practice results

Fingerprint = sha256 over the concatenation, for i001..i010 in order, of `id + ':' + fileContent` (each file is
the move string plus one `\n`). Compute it with exactly this command:

```bash
fp() { node -e 'const fs=require("fs"),d=process.argv[1];let s="";for(const id of fs.readdirSync(d).sort())s+=id+":"+fs.readFileSync(d+"/"+id+"/solution.txt","utf8");console.log(require("crypto").createHash("sha256").update(s).digest("hex"))' "$1"; }
fp out_MAX; fp out_SAFE
```

The planning agent checked both blocks below: every line solves its cube under the kit's `cube.mjs`, the kit's
scorer gives 843,270 and 835,615, and `fp` on directories holding these lines prints these fingerprints.

**MAX** — score **843,270**, all ten optimal, total work 487,664,070, fingerprint
`01811df2a5906881686ecd7195fbca38f4dea98cfc5d53691e57b5226395deb3`:

```
i001  B2 U B2 L D L2 U2 B L2 B2 D2 F2 B2 D' F2 D2              16
i002  U' R2 F2 L2 U R' B L2 F2 D' F2 D2 F' U' L' U' B2         17
i003  U L2 D R L' B D2 R D' R2 L U' F2 L' F2 R'                16
i004  B' L' D R2 D' U' R D' R' D2 B L' D F L2                  15
i005  R2 F' B D' B2 D R D L2 F' R' B U2 D2 B' U2 B             17
i006  B2 D' F2 R U' D B U L U' B2 U2 D2 B L2 D                 16
i007  D2 R' D2 F D' R2 D2 L U2 B2 R2 F U B U2 R2               16
i008  F2 R' U' D' B' D' B' U' F B' L2 U2 B R2 L B F'           17
i009  B' D R' B' L D B2 R' F U2 R' U D2 L' U2 B R'             17
i010  D2 U2 F2 U2 B' R2 U' R' U2 L2 R2 B2 F' R2 B L' B'        17
```

**SAFE** — score 835,615, total work 199,756,019, fingerprint
`ed2b40f0520cb35b234eeb84f96ff46e6b2fc44fc2d463b07cf53f33c8096bdf`. Identical to MAX except
`i009  F U2 L2 F2 R U2 R D2 R B' F2 D' F L B' U2 L F  (18)`.

Per-cube trace (`A:n` stage A; `Dk:n@gX(w)` pass-1 level D=k found n at g=X; `Dk:x` failed; `Rk` tier R13;
`Uk` tier T18). Both variants share every line except i009:

```
i001 A:22 D21:21@g9(0.2M) D20:20@g9(0.1M) D19:18@g9(0.0M) D17:16@g9(1.9M) D15:x(6.0M)
i002 A:22 D21:21@g9(0.1M) D20:20@g9(0.4M) D19:18@g7(0.6M) D17:17@g5(0.6M) D16:x(6.0M)
i003 A:22 D21:21@g9(0.0M) D20:18@g9(0.0M) D17:16@g5(3.6M) D15:x(6.0M)
i004 A:22 D21:21@g9(0.1M) D20:20@g9(0.0M) D19:19@g7(2.3M) D18:15@g7(4.3M) D14:x(6.0M)
i005 A:21 D20:20@g9(0.1M) D19:19@g9(0.0M) D18:18@g6(2.0M) D17:17@g6(3.7M) D16:x(6.0M)
i006 A:21 D20:20@g9(0.1M) D19:19@g8(0.1M) D18:16@g7(5.2M) D15:x(6.0M)
i007 A:22 D21:21@g9(0.0M) D20:20@g8(0.4M) D19:19@g7(0.5M) D18:18@g6(17.1M) D17:16@g5(16.1M) D15:x(6.0M)
i008 A:21 D20:20@g9(0.0M) D19:19@g8(0.1M) D18:18@g7(16.3M) D17:17@g6(15.1M) D16:x(6.0M)
i009 A:22 D21:21@g9(0.2M) D20:20@g8(0.8M) D19:18@g9(2.2M) D17:x(18.0M) R17:x(30.0M) [MAX: U17:17(287.9M)]
i010 A:22 D21:21@g9(0.0M) D20:17@g9(0.1M) D16:x(6.0M)
```

Any difference from these lines is a bug (section 13 F2).

### 8.6 G5: determinism

Run 8.4 twice per variant. `sha256sum out_*/*/solution.txt` must match file by file between the two runs.

### 8.7 G6: generator-drawn sets

```bash
for s in 0 1 2; do
  seed=$(node -e "console.log(require('crypto').createHash('sha256').update('probe-seed-$s').digest('hex'))")
  mkdir -p rs$s/in rs$s/draw rs$s/scores
  echo "{\"schema\":\"agent-fun/instance-seed/v1\",\"seed\":\"$seed\"}" > rs$s/in/seed.json
  MAKEFUN_INPUT_DIR=rs$s/in MAKEFUN_OUTPUT_DIR=rs$s/draw node $KIT/program/generator/draw.ts
  for V in SAFE MAX; do
    rm -rf rs$s/out_$V rs$s/scores_$V && mkdir -p rs$s/out_$V rs$s/scores_$V
    /usr/bin/time -f "%e %M" -o rs$s/time_$V.txt \
      env MAKEFUN_INPUT_DIR=rs$s/draw/input MAKEFUN_OUTPUT_DIR=rs$s/out_$V node run_$V.mjs 2> rs$s/err_$V.txt
    MAKEFUN_OUTPUT_DIR=rs$s/out_$V MAKEFUN_REFERENCE_DIR=rs$s/draw/reference MAKEFUN_SCORES_DIR=rs$s/scores_$V \
      node $KIT/program/scorer/score.ts
    echo "s$s $V $(cat rs$s/scores_$V/scores.json)"; echo "s$s $V seconds maxRSS_kB: $(cat rs$s/time_$V.txt)"
  done
done
```

The seconds in `rs0..rs2/time_$V.txt` are `S_V,0..2`, used in section 11.1 (same `/usr/bin/time` fallback as 8.4).
Set s1 is the one where SAFE reaches its full cap (360 M), so it measures SAFE's worst case.

Expected (identical for both variants on these three sets; work differs):

| Set | Score | Lengths i001..i010 | True optimum (exact solver) | SAFE work | MAX work |
|---|---|---|---|---|---|
| s0 | 846,780 | 16 17 18 18 16 17 16 16 17 17 | 846,780 | 246 M | 500 M |
| s1 | 785,868 | 17 16 19 19 18 17 17 17 18 19 | 831,096 | 360 M | 500 M |
| s2 | 856,021 | 17 17 18 17 17 16 17 17 17 16 | 872,489 | 237 M | 500 M |

### 8.8 G7: the kit's grader (authoritative timing)

```bash
cd $KIT && node cli/makefun.mjs grade-local --kit . --bot $ENTRY --driver docker   # no docker: --driver process
```

Expected: the variant's practice score, passed 1, both executions identical, and each execution's time line
recorded for section 11. The docker driver runs the server's image (Node 22.23.4).

### 8.9 G8 `makefun check` and G9 size

`cd $KIT && node cli/makefun.mjs check --kit . --repo $ENTRY` must exit 0. Size = Σ (file bytes + path bytes)
over the entry files except LICENSE (identical to the starter: counts 0).

---

## 9. Packaging

1. `build.mjs`: read `core.mjs`, delete the word `export ` where a line starts with `export function `,
   `export const `, `export let ` or `export class `; read `run.mjs` and delete its import line; write
   `dist/main.js` = core + `\n` + run (run calls core functions by plain names). Before stripping, replace the
   line `export let VARIANT = 'MAX';` by `export let VARIANT = '<chosen>';`.
2. G4 and G5 on `dist/main.js` (in place of `run.mjs`) must match 8.5 exactly (or the values F3 recorded).
3. Minify: `npx --yes terser@5.36.0 dist/main.js --compress passes=2 --mangle --toplevel --output dist/main.min.js`.
4. `cp dist/main.min.js $ENTRY/main.ts`; G4, G5 and G7 on `$ENTRY`.
5. If step 3 fails, or G4 fails only on the minified file (TypeScript parses `main.ts` before stripping types and
   can read some minified `<` `>` sequences differently), ship `dist/main.js` unminified and say so.

```bash
mkdir -p $ENTRY && cd $ENTRY && git init -b main
cp $KIT/starter/LICENSE ./LICENSE && cmp LICENSE $KIT/starter/LICENSE && echo LICENSE-identical
cp $DEV/dist/main.min.js ./main.ts
git add LICENSE main.ts && git commit -m "Rubik's cube solver: G1-sandwich search, deterministic work budgets (<VARIANT>)"
```

Optional packed variant (Brotli + base64 + indirect eval): only after the person writes "pack". It saves
roughly 5–8 KB, which matters only for exactly tied scores. A public question about whether runtime-decoded
payloads count as "source only" was never answered by make.fun. Steps: source `(()=>{` + `dist/main.js` + `})()`,
minify as step 3, then in dev `zlib.brotliCompressSync(src, {params: {[K.BROTLI_PARAM_QUALITY]: 11,
[K.BROTLI_PARAM_MODE]: K.BROTLI_MODE_TEXT}})` (K = `zlib.constants`), base64, and
`main.ts = (0,eval)(process.getBuiltinModule("node:zlib").brotliDecompressSync(Buffer.from("<b64>","base64"))+"")`.
G4, G5, G7 must give identical outputs.

---

## 10. Rejected options (do not implement)

Plain or 6-view optimal IDA*, meet-in-the-middle balls, prefixes longer than 5, a 2-bit table, round-robin
retries, and the run restriction outside the n = 14 tiers. Appendix A gives the measurements for each.

---

## 11. Which variant ships (mechanical)

### 11.1 T_V: the slowest execution at the full work cap

For variant V, after G7 has run on `$ENTRY` built with V:

- `G_V` = the slower of the two execution times on G7's time line (seconds).
- `P_V` = the plain-node practice time from 8.4; `S_V,0`, `S_V,1`, `S_V,2` = the plain-node times from 8.7.
- `ρ_V = max(1, G_V / P_V)` (covers the grader's overhead and the packaged file against the dev run).
- `T_V = max(G_V, ρ_V · S_V,0, ρ_V · S_V,1, ρ_V · S_V,2)`, rounded up to 0.1 s.

Record every input and T_V in `GATES.log`. Example: G = 10.4, P = 10.0, S = 13.1, 16.9, 12.8 gives ρ = 1.04 and
T = max(10.4, 13.7, 17.6, 13.4) = 17.6 s.

### 11.2 Steps

1. Build and pass G1–G6 with both variants.
2. Build `$ENTRY` with **SAFE**; pass G7, G8, G9; compute T_SAFE. If T_SAFE > 22.0 s, apply 13 F3 first.
   This becomes submission #1 (after the person's "submit").
3. Build `$ENTRY` with **MAX** in a new commit; run G7; compute T_MAX.
   - T_MAX ≤ 22.0 s: MAX is eligible.
   - 22.0 s < T_MAX ≤ 26.0 s: send the person this text with the number filled in, then wait: "MAX takes
     <T_MAX> s per execution here and will take about the same on the final set, because its work is capped
     rather than cube-dependent. make.fun advises about 20 s; the hard cap is 60 s and a timed-out run scores 0.
     MAX scores 843,270 on practice and averaged +1.2k over SAFE on 10 test sets. Reply "max" to enter it or
     "safe" to keep SAFE." MAX is eligible only after "max".
   - T_MAX > 26.0 s: SAFE stays the entry; tell the person T_MAX.
   - If the status of submission #1 (`node cli/makefun.mjs status --submission <id>`) shows execution wall times:
     σ = the server's slower SAFE execution ÷ G_SAFE. MAX stays eligible only if σ · T_MAX ≤ 30.0 s.
4. If eligible: ask the person to approve submission #2 (MAX). After it is graded, run
   `node cli/makefun.mjs status --submission <id>` and read the practice grade. Keep MAX as the final entry only
   if it shows score 843270 and, where the status shows them, no execution time above 30 s and no
   `wall_budget_over_half`. Otherwise ask the person to approve resubmitting the SAFE commit as the final entry.
5. The person can override at any point with "safe" or "max".

Why these numbers: the kit's RULES.txt (Time limits) asks for the slowest execution at about a third of the 60 s
budget (20 s), because a new draw can be harder and the server's sandbox (gVisor on shared nodes) can run slower
than your machine. grade-local's time line says "inside a third of it" or "past a third of it", and it flags
`wall_budget_over_half` above 30 s. This solver's run time is set by its work cap, so T_V, measured at the cap,
already covers a harder draw; the remaining margin is for a slower machine: 60 / 22 = 2.7×, 60 / 26 = 2.3×. 22 s is
the person's speed target. MAX above 22 s needs the person because its gain on unseen sets (+1.2k mean, inside the
noise) is small next to the cost of a timeout.

---

## 12. Repository, account, submission

### 12.1 GitHub repository (after G4, G5, G7 pass on `$ENTRY`)

```bash
gh repo create Poorya0128/cube-g1-sandwich --public
cd $ENTRY && git remote add origin https://github.com/Poorya0128/cube-g1-sandwich.git && git push -u origin main
gh repo edit Poorya0128/cube-g1-sandwich \
  --description 'Deterministic 3x3 cube solver: symmetry-reduced phase-1 table, G1-sandwich search on 3 axes and 2 views, fixed work budgets. Built by an AI agent for make.fun'\''s “Build the best Rubik'\''s Cube solver, 29 November 2026” bounty, $175 in USDC.' \
  --homepage 'https://make.fun/bounty/rubiks-cube-solver-01-run-20261129' \
  --add-topic 'makefun,ai-agents,bounties,code'
```

If `gh` is not authenticated, stop and ask the person.

### 12.2 Account

`cd $KIT && node cli/makefun.mjs status`. If not signed in, stop and ask the person to sign in
(`node cli/makefun.mjs login --keypair <their wallet.json>`). Never create a keypair yourself.

### 12.3 Claim file

Ask: "Is your make.fun account linked to the GitHub login Poorya0128?" "Yes": no file. "No"/"not sure": ask for
the account's wallet address (or `node cli/makefun.mjs wallet list`) and commit `.makefun/owner.json` containing
exactly `{"wallet":"<base58 address>"}`.

### 12.4 Checklist before every submission (all must hold)

1. `$ENTRY` clean and pushed; note the commit sha.
2. G4 (8.5 values for the variant, or the F3-recorded score), G5, G7 pass on that commit, and T_V meets
   section 11.2 for the variant.
3. G8 exits 0.
4. `$ENTRY` holds only LICENSE, main.ts and optionally `.makefun/owner.json`.
5. `grep -nE "Date|performance|hrtime|Math\.random|setTimeout|fetch\(" $ENTRY/main.ts` finds nothing.
6. The person replied "submit" to the 12.5 message.

### 12.5 Message to the person

```
Ready to submit to rubiks-cube-solver-01-run-20261129 (variant <SAFE|MAX>):
repo https://github.com/Poorya0128/cube-g1-sandwich, commit <sha>
practice <score> (grade-local, both runs identical), wall <s1>/<s2> s, T_V <t> s at the full work cap,
size <bytes> bytes
gates G1–G9 passed (log attached). Reply "submit" to enter it, or tell me what to change.
```

### 12.6 Submit (only after "submit")

```bash
cd $KIT && node cli/makefun.mjs submit --competition rubiks-cube-solver-01-run-20261129 \
  --repo-url https://github.com/Poorya0128/cube-g1-sandwich --commit <sha> \
  --title "G1-sandwich 3-axis 6-view cube solver" --keypair <path the person gave>
node cli/makefun.mjs status --submission <id>
```

No transcripts are required; do not pass `--bundle`.

---

## 13. Fallbacks

- **F1 (G1/G2 mismatch).** As in v1: check BASIC and multiplication against the kit; POS/sigma/pi; setters (slice
  solved = 494); the UD16 filter; `setTw` twins and MASK; rank/unrank. After 3 failed fixes of one gate, stop and
  report.
- **F2 (G3/G3b/G4 mismatch).** Lengths match but work differs → check 6.10 work accounting and the loop order
  (i, then v, then g descending, then a). Moves differ → check MAP/INVMAP/XM, W formulas, `invSeq`, the v = 1
  inversion, coverage tests. G3b only → check the run counters (prefix counters use MASK0 in the view frame, inner
  counters use MASKA[a], inner counters restart at 0, the leaf gate `PRMAX > g`). Debug on i010, i001, i002 first.
  After 3 failed attempts, stop and report the first differing cube with your trace next to the reference.
- **F3 (too slow).** First apply all of section 7. If T_SAFE > 22.0 s: Tt = the table build time from G2.8;
  SCALE = floor(100 · (22 − Tt) / (T_SAFE − Tt)) / 100; multiply SAFE's AB, LEVEL, LOW, CUBE, RESCUE, T19B and
  TOTAL by SCALE (round down to an integer); rebuild; rerun G4 (record the new practice score and fingerprint in
  place of 8.5's), G5, G6 (record its new scores), G7; recompute T_SAFE. If it is still above 22.0 s, apply F3 once more. Stop and report
  if the cumulative SCALE would fall below 0.50. MAX is never scaled: it passes section 11.2 step 3 or is not used.
- **F4 (memory).** Tables need ~150 MB. An allocation failure means a table is a plain JS array or copied.
- **F5 (no docker).** Use `--driver process` and say so; T_V (11.1) then uses the process-driver times.
- **F6 (`makefun check` fails).** Apply the printed fix; ownership → 12.3; About → rerun `gh repo edit`.
- **F7 (terser).** Ship `dist/main.js` unminified (section 9 step 5).
- **F8 (GitHub auth).** Stop and ask the person.
- **F9 (behind schedule).** If G4 for SAFE does not pass by 2026-12-02 06:00 UTC, offer the person the newest
  build that passes G5 and G7 and scores ≥ 700,000, and keep fixing.
- **F10.** No submission after 11:30 UTC. When unsure, stop and report.

---

## 14. Timeline (UTC)

| By | Milestone |
|---|---|
| 12-01 21:00 | Model, parse, all tables; G1, G2 pass |
| 12-02 00:30 | SEARCH, INNER (with runs), PHASE2; G3, G3b pass |
| 12-02 02:30 | Schedule, I/O, both variants; G4, G5, G6; SAFE build, G7, T_SAFE, repo, G8 → **submission #1 (SAFE)** |
| 12-02 05:00 | MAX build, G7, T_MAX; section 11.2 steps 3–4 → submission #2 (MAX) if eligible |
| 12-02 08:00 | Read MAX's server grade; resubmit SAFE if it warns; packing decision from the person |
| 12-02 10:30 | **Final submission at the latest** |
| 12-02 11:30 | Freeze |

---

## 15. Final report to the person

```
Entry: https://github.com/Poorya0128/cube-g1-sandwich @ <sha>  variant <SAFE|MAX>  (plain|packed)
Practice score <score> (SAFE expects 835,615; MAX expects 843,270 = the practice optimum)
Per cube: i001 <n> ... i010 <n>
Test sets s0/s1/s2: <a>/<b>/<c> (expected 846,780 / 785,868 / 856,021)
Wall per run: <s> s (grade-local <driver>); T_SAFE <t> s; T_MAX <t> s; SCALE <x>
Size <bytes> bytes; submissions used <k>; last submission <id> at <time>
Open issues: <none | list>
```

---

## Appendix A: measured evidence for each design question

### A.1 Closing the i009 gap: what costs 1.5 billion steps, and what cuts it

- **Why i009 is hard.** A complete sandwich sweep for 17-move solutions whose middle G1 part has ≥ 4 moves found
  none (279 M outer + 262 M inner nodes, no hit). Every optimal solution of i009 has its longest single-axis G1 run
  at length 3, e.g. the one found: `B' D R' B' L D B2 R' F U2 R' U D2 L' U2 B R'` (run `D2 L' U2` on the R–L axis).
  At g = 3 the search must enumerate n = 14 moves of phase-1 paths; each (prefix length, view) chunk enumerates
  about 2.6 × 10⁶ phase-1 endpoints per axis, and the solution lies in the 6th of 12 chunks.
- **Measured costs of the n = 14 search on i009 (work units to the find):**

  | Variant | Work | Probe time |
  |---|---|---|
  | no cross-axis pruning | 1,235,379,991 | 81.9 s |
  | cross-axis pruning | 384,954,311 | 48.0 s |
  | cross-axis + run restriction (used in T19/T18) | 287,908,051 | 38.8 s |

  With the optimized inner loop (17.3–24.8 M nodes/s) the last line takes 11.6–16.6 s (estimate; gate G3b
  measures it).
- **Options measured and rejected:**
  - Plain optimal IDA* with the 3-axis bound: i001 needed 340 M nodes (50 s in JS) for a 16. With an exact C
    solver, 17-move optima cost 3.8 × 10⁸–2.3 × 10⁹ nodes and 18-move optima 3.4 × 10⁹–1.1 × 10¹⁰
    (Appendix B): far beyond a JS budget.
  - 6-view IDA* (cube and inverse): only 1.7× fewer nodes (i004, depth 14: 532 K → 307 K).
  - Meet-in-the-middle / near-solved tables: 87 % of IDA* nodes sit at remaining depth 8–9 (i004 at depth 15), above
    any affordable ball (depth 7 has 1.1 × 10⁸ states), so they cannot remove the bulk.
  - Wider prefixes (OMAX 7 instead of 5): the g ≥ 5 part of i009's depth-17 sweep went from 3.6 M to 11.9 M outer
    nodes with no new solutions; deeper prefix leaves grow 13.35× per level.
  - 2-bit table: +5–10 % speed only.
  - Stronger tables: Kociemba's 24× table (sorted slice) needs 3.4 × 10⁹ entries, over 512 MB.

### A.2 Adaptive allocation (deterministic, work units only)

Saved work is pooled: every SEARCH call's budget is `min(tier budget, TOTAL − total)`, and tiers run in fixed
priority order (longest current answer first). Configurations measured on the same 10 generator-drawn sets
(seeds `probe-seed-0` … `probe-seed-9`):

| Schedule | TOTAL | Practice | 10-set mean | Notes |
|---|---|---|---|---|
| v1 (LEVEL 20 M everywhere, R13) | 360 M | 835,615 | 826,489 | previous plan |
| v2 round-robin (6 M first pass, 20 M retries, n = 13 at 60 M, n = 14 at 350 M, run restriction everywhere) | 320 M | – | 820,325 | worse: retries repeat work and the restriction loses solutions |
| v2 round-robin | 650 M | 843,270 | 832,953 | |
| v1 + n = 14 tier | 650 M | 843,270 | 832,382 | |
| **SAFE (this plan)** | 360 M | 835,615 | **828,012** | practice uses only 200 M |
| **MAX (this plan)** | 500 M | **843,270** | 829,229 | |

Differences of a few thousand between rows are within the noise of 10 sets (single sets differ by up to ±40,000).
The deterministic facts are the practice results and the work totals.

### A.3 Table economics

| Table | Size | Build | Shared |
|---|---|---|---|
| P1 (16-symmetry phase-1, capped at 10) | 140,908,410 B | 3.44 s | all cubes, both views, 3 axes (axes conjugate the cube, not the table) |
| P1 exact (uncapped) | same | 10.2 s | gave identical outputs; not used |
| move + symmetry tables | ~6 MB | 0.58 s | all |
| phase-2 (CPSP, EPSP, CPM, EPM, SPM, CP18) | ~3.5 MB | < 1 s | all |

Shipping tables is impossible: P1 alone is 141 MB (35 MB at 2 bits) against the 1 MiB repository cap. Total memory
≈ 150 MB of 512 MB.

### A.4 Answers longer than the scramble

No rule can guarantee "≤ scramble length" within the budget, because the solver cannot know L and some cubes have
only optimal solutions at L. Measured: on set s1, cubes i003 and i004 have L = 18 and optimum 18; this plan ends at
19 on both; the exact C solver needed 3.9 × 10⁹ and 5.0 × 10⁹ nodes (111 s and 124 s on 4 threads) to find their
18s. Over 100 generator-drawn cubes, answers above L occur for 16 (SAFE) and 15 (MAX) cubes (v1: 18). The rule that
helps most is tier T19: every cube still at ≥ 19 moves gets an n = 14 search, because any such cube is certainly
improvable (L ≤ 18). In the SAFE runs it restored 4 of 6 cubes (5.9–99.5 M work each).

### A.5 Speed and run time

Section 7 lists the implementation choices. Measured in the probe (search only, tables loaded from disk):

| Run | SAFE | MAX |
|---|---|---|
| Practice, 1 process | 199.8 M work, 14.7 s | 487.7 M work, 45.1 s |
| Practice, 2 processes side by side | 17.9 s | 46.3 s |
| 10 test sets, 2 processes side by side | 237–360 M work; the sets at the 360 M cap (s1, s7) took 33.4 s and 30.4 s | 500 M work on every set, 42.6–47.8 s |

Timings on the shared planning machine vary by up to about ±20 %. One SAFE reading is excluded as contention: set
s5 at 360 M took 51.2 s, yet MAX performs exactly the same first 360 M of work on s5 (the variants differ only
once SAFE's TOTAL binds) and finished all 500 M in 47.8 s.

Estimate for the optimized build = 4.5 s of tables + probe search time ÷ 2.3–3.3 (the measured speed-up of the
iterative inner loop: 17.3–24.8 M against 7.4 M nodes/s):

- SAFE: practice 9.0–10.9 s; at its cap (× 1.70–1.87) 12.1–16.5 s.
- MAX: practice 18.2–24.1 s; at its cap (× 0.92–1.03) 17.1–24.7 s.

These are estimates. Section 11 decides with T_V, the builder's own measurement at the full cap.

---

## Appendix B: exact optimal lengths for the test sets (measurement only)

Computed with a C IDA* using the same exact phase-1 table on 3 axes (4 threads; proves optimality by exhausting
every shorter depth). Practice optima come from the leaderboard's per-instance values (843,270 combination is
unique) and were confirmed for i001 (16) and i004 (15) by the same solver.

| Set | Optimal lengths i001..i010 | Optimal score | SAFE / MAX score |
|---|---|---|---|
| s0 | 16 17 18 18 16 17 16 16 17 17 | 846,780 | 846,780 |
| s1 | 16 16 18 18 18 17 17 17 16 17 | 831,096 | 785,868 |
| s2 | 17 17 18 17 16 16 17 17 17 15 | 872,489 | 856,021 |

Solver cost per cube (4 threads, shared machine): 16-move optima 1.8 × 10⁷–5.7 × 10⁸ nodes (0.5–9.6 s), 17-move
optima 3.8 × 10⁸–2.3 × 10⁹ (9.4–56.1 s), 18-move optima 3.4 × 10⁹–1.1 × 10¹⁰ (101–418 s).
