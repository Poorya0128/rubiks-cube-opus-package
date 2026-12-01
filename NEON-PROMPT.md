# NEON-PROMPT.md: build and enter the Rubik's Cube solver (make.fun bounty rubiks-cube-solver-01-run-20261129)

You are the builder (Gemini 4 Neon in Antigravity on the person's VM). Execute this document from top to bottom.
Do not redesign anything. The planning agent built and measured a working probe of exactly this algorithm on
2026-12-01 (Node 22.23.4, Intel Xeon 8488C, about the same speed as this VM: ~20 M phase-1 nodes/s). Every
expected number below comes from that probe. Your job is to implement the specification, prove it with the
gates in section 7, package it, and prepare the submission for the person.

Deadline: **2026-12-02T12:00:00Z**. The last submission before it is the final entry. Limits: 10 submissions
per UTC day, 20 in total.

---

## 0. Hard rules

- **R1 Determinism.** The entry never reads the clock (no `Date`, `performance`, `process.hrtime`, timers), never
  calls `Math.random`, never reads environment variables except `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`
  (path overrides for local runs, exactly like the kit's starter), never uses the network, and loads only the
  Node built-ins `node:fs` and `node:path` (plus `node:zlib` in the optional packed variant of section 8.3).
  All effort limits are counted in work units (section 5.9), never in time.
- **R2 Submission needs the person.** Prepare everything, then stop and ask. Submit only after the person writes
  an explicit "submit" in chat. Never create wallets, log in, or approve anything on the person's behalf.
- **R3 Entry repository holds only the entry.** Every byte of every file in it counts toward size, the tie-break.
  Development files, tests and tables never go into it.
- **R4 Gates are binding.** When a gate fails, apply that gate's fix steps. If they do not fix it, stop and report
  the exact command and output. Never guess, never change a constant except by the scale rule in section 11 F3.
- **R5 Own code.** Write the solver yourself from this specification. Import kit files only inside tests. Never
  fetch or copy another entrant's code.
- **R6 No new features.** Do not add techniques that are not in this document, even if they look better.

---

## 1. What you are building, and what result to expect

The final ranking runs every entry once on 10 new cubes drawn after the deadline (drand round 34470012).
Per cube: solved → 200 + 800 × min(1, par/moves)², par = scramble length − 2. Score = 1000 × mean. Exactly
equal scores are ranked by repository size, smaller first.

Facts the plan rests on:

- **843,270 on the practice set is the optimum and cannot be beaten.** It is the score of optimal solutions,
  per cube: i001 16, i002 17, i003 16, i004 15, i005 17, i006 16, i007 16, i008 17, i009 17, i010 17. The
  leaderboard's first entry is a 396-byte hard-coded answer cache with exactly these lengths. 237 accounts are
  tied there; the smallest ones are practice caches that will collapse on the final set.
- **This solver scores 835,615 on practice**: optimal on 9 cubes and 18 moves on i009. Every optimal solution
  of i009 lacks a run of 4 or more moves inside one G1 subgroup; finding one costs ~1.5 × 10⁹ search nodes in the
  probe, far beyond a safe 60-second budget in JavaScript. 160 leaderboard entries sit exactly at 835,615 today.
- The same search with 75 % and 50 % of the budgets gives 828,887 and 823,193, which are the leaderboard's two
  next clusters (429 and 56 entries, with exactly the same per-cube pattern). So this design is what most strong
  entrants run.
- On generator-drawn test sets (seeds in section 7.6) the probe scored 846,780, 785,868 and 864,460 (mean
  832,369). The house baseline scores ~565,000–600,000, so the entry clears the reward bar by a wide margin.
- A paid place depends on how many practice-optimal entries stay optimal on the final set, and on size ties.
  Do not promise the person a win.

---

## 2. Layout on the VM

```
KIT=~/workspace/makefun-cube/kit/rubiks-cube-solver-01-run-20261129-kit   # exists
DEV=~/workspace/makefun-cube/dev                                          # create: source, tests, scratch
ENTRY=~/workspace/makefun-cube/entry                                      # create: becomes the GitHub repo
```

Files you create in `$DEV`:

| File | Content |
|---|---|
| `core.mjs` | All algorithm code: cube model, tables, SEARCH, INNER, PHASE2, schedule. Every top-level function or constant that tests need is written `export function ...` / `export const ...`. No I/O, no top-level side effects except table *declarations*; tables are built by `export function buildTables()`. |
| `run.mjs` | The program. Its first line is the only import: `import { buildTables, solveSet, parse, moveName } from './core.mjs';`. Then it reads input, calls `buildTables()` and `solveSet(...)`, and writes output (section 5.14). |
| `build.mjs` | Builds `$ENTRY/main.ts` (section 8). |
| `test/gates.mjs` | Gates G1–G2 (section 7.1). |
| `test/unit.mjs` | Gate G3 (section 7.2). |
| `test/practice.sh`, `test/random.sh` | Gates G4–G6 (sections 7.3–7.6). |

Files in `$ENTRY` (and nothing else): `LICENSE` (byte-for-byte copy of `$KIT/starter/LICENSE`, which counts
0 bytes), `main.ts` (built), and `.makefun/owner.json` only if section 9.3 says it is needed.

In `run.mjs` (and therefore in the entry) get modules with `process.getBuiltinModule('node:fs')` and
`process.getBuiltinModule('node:path')`, not with `import` statements. That keeps the built file free of
imports so the optional packed variant (section 8.3) can evaluate it unchanged.

---

## 3. The algorithm in one paragraph

Build three kinds of tables at start-up (~4 s): Kociemba's phase-1 coordinate (corner twist, edge flip, UD-slice
position) reduced by the 16 symmetries that keep the U–D axis, with exact distances up to 9 and "10" meaning
≥ 10; two phase-2 pruning tables; small move tables. For each cube, a quick two-phase search gives a first
solution (~21–22 moves). Then a **G1-sandwich search** looks for solutions of length ≤ D for D = best − 1,
best − 2, …: a solution is written as S = A · g · B, where A is a short prefix (0–5 moves, enumerated), B is a
phase-1 path found by an exact-table search on the *inverse* of the cube after A (so B ends the solution), and g
is a short middle part inside G1 = ⟨U, D, R2, F2, L2, B2⟩ checked by a phase-2 search. It runs on 3 axes (the
cube rotated so R–L or F–B becomes U–D) and 2 views (the cube and its inverse), with a 6-view lower bound to
prune prefixes. Every unit of work is counted; each depth level, each cube and the whole set have fixed work
budgets, so two runs write the same bytes and the wall time is bounded.

---

## 4. Conventions (use exactly these)

- **Moves.** m = 3 · face + power. Faces 0..5 = U R F D L B. Power 0 = clockwise quarter turn (`U`), 1 = half turn
  (`U2`), 2 = counter-clockwise quarter turn (`U'`). Name: `'URFDLB'[m/3|0] + ['', '2', "'"][m%3]`.
  `invMove(m) = 3·(m/3|0) + (2 − m%3)`. `invSeq(S)` = reverse S, then `invMove` each element.
- **Canonical successors.** `NEXT[last]` = the moves m = 0..17 in ascending order, leaving out every m whose face f
  satisfies `last < 6 && (f === last || f === last − 3)`. `last = 6` means "no previous move" (nothing excluded).
  So after D no D and no U; after L no L and no R; after B no B and no F. `NN[last]` = list length
  (15 for last 0..2, 12 for last 3..5, 18 for last 6). Store as `Int8Array(7·18)` plus `Int8Array(7)`.
- **G1 moves.** `G1MOVES = [0,1,2,4,7,9,10,11,13,16]` (U U2 U' R2 F2 D D2 D' L2 B2). `ISG1[m]` = 1 for those.
- **Cubie cube.** `cp[8], co[8], ep[12], eo[12]`, numbering as the kit's `cube.mjs` (corners URF UFL ULB UBR DFR
  DLF DBL DRB, edges UR UF UL UB DR DF DL DB FR FL BL BR). Product: `(Y·M).cp[i] = Y.cp[M.cp[i]]`,
  `(Y·M).co[i] = (Y.co[M.cp[i]] + M.co[i]) % 3`, the same for edges with `% 2`. Applying move m to Y = Y·MOVE[m],
  where MOVE[3f+p] is BASIC[f] multiplied (p+1) times. Hard-code BASIC (the six quarter turns) with exactly the
  values of the kit's `cube.mjs` BASIC; they are the standard cubie definitions of the face turns.
- **Facelets.** 54-letter strings in Kociemba order. Write your own `parse(s)` and `toFacelets(c)` with the
  kit's algorithm (CORNER_FACELET, EDGE_FACELET tables; a corner's orientation is the index of its U/D sticker in
  its facelet triple; an edge has orientation 0 if its two stickers match the cubie's colours in order, 1 if
  swapped). `parse` returns null for an impossible string.
- **Inverse.** `r.cp[c.cp[i]] = i; r.co[c.cp[i]] = (3 − c.co[i]) % 3; r.ep[c.ep[i]] = i; r.eo[c.ep[i]] = c.eo[i]`.
- **Binomial.** `Cnk(n, k) = 0` if n < k; precompute `CNK[n][k]` for n < 12, k ≤ 4.

---

## 5. Exact specification

### 5.1 Phase-1 coordinates (U–D axis)

| Name | Definition | Range | Solved |
|---|---|---|---|
| twist | `Σ_{i=0..6} co[i]·3^(6−i)` (co[0] most significant) | 0..2186 | 0 |
| flip | `Σ_{i=0..10} eo[i]·2^(10−i)` | 0..2047 | 0 |
| slice | `v=0,k=0; for j=0..11: if ep[j] ≥ 8 {k++; v += Cnk(j,k)}` | 0..494 | **494** |
| fs (flipslice) | `slice << 11 | flip` | 0..1,013,759 | 494<<11 |

Setters (used to build tables):
- `setTwist(t)`: for i = 6 down to 0: `co[i] = t%3; t = floor(t/3)`; `co[7] = (3 − (Σ co[0..6]) % 3) % 3`.
- `setFlip(f)`: for i = 10 down to 0: `eo[i] = f & 1; f >>= 1`; `eo[11] = (Σ eo[0..10]) & 1`.
- `setSlice(v)`: `k = 4`; for j = 11 down to 0 while k > 0: `x = Cnk(j,k)`; if `v ≥ x`: `v −= x`, mark j, `k−−`.
  Then marked positions get edges 8,9,10,11 in increasing position order; unmarked positions get 0..7 in order.

Move tables (Uint16Array, index `x·18 + m`): `TW` (2187), `FL` (2048), `SL` (495). Entry = coordinate after
applying move m to a solved cube on which only that coordinate was set.

### 5.2 Geometry and symmetries

Facelet positions. For facelet p = 9f + 3r + c (f in U R F D L B; r, c in 0..2) let a = 2(c−1), b = 2(r−1):

```
U: ( a,  3,  b)   R: ( 3, -b, -a)   F: ( a, -b,  3)
D: ( a, -3, -b)   L: (-3, -b,  a)   B: (-a, -b, -3)
```

A symmetry is a 3×3 signed permutation matrix M. `sigma[p]` = the q with `POS[q] = M·POS[p]`.
`pi[f] = floor(sigma[9f+4] / 9)` (where the centre of face f goes).
`conjStr(s, M)`: `out[sigma[p]] = 'URFDLB'[pi[faceIndex(s[p])]]` for p = 0..53.
`conjCube(c, M) = parse(conjStr(toFacelets(c), M))`.

- `ALL48`: for `pr` in `[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]`, for `sg` = 0..7:
  `M[i][pr[i]] = ((sg >> i) & 1) ? −1 : 1`, all other entries 0. Keep this order.
- `UD16` = the members of ALL48 with `M[1][1] ≠ 0`, in ALL48 order (identity first). `INV16[s]` = index in UD16
  of the transpose of `UD16[s]`. Expected: `INV16 = 0,1,2,3,4,5,6,7,8,12,10,14,9,13,11,15`.
- `AXES`: `A0` = identity, `A1 = [[0,0,1],[1,0,0],[0,1,0]]`, `A2 = [[0,1,0],[0,0,1],[1,0,0]]`.
- `MAP[a][m]` = the move k with `conjCube(X·m, A_a) = conjCube(X, A_a)·k` (try all 18 k on any scrambled X).
  Expected: `MAP[0]` = identity; `MAP[1] = 6,7,8,0,1,2,3,4,5,15,16,17,9,10,11,12,13,14`;
  `MAP[2] = 3,4,5,6,7,8,0,1,2,12,13,14,15,16,17,9,10,11`.
  `INVMAP[a]` = inverse permutation of `MAP[a]`. `XM[a][b][m] = MAP[b][INVMAP[a][m]]` (move in frame a → frame b).
- Edge action of `UD16[s]` (fast flipslice conjugation): for edge position i, let
  `(x, y) = (sigma[EDGE_FACELET[i][0]], sigma[EDGE_FACELET[i][1]])`; find j with `EDGE_FACELET[j] = (x, y)`
  (flag 0) or `(y, x)` (flag 1). `EP[s][i] = j`, `EF[s][i] = flag`.
  `conjEdges(ep, eo, s)`: `ep'[EP[i]] = EP[ep[i]]`, `eo'[EP[i]] = eo[i] ^ EF[i] ^ EF[ep[i]]`.

### 5.3 Phase-1 symmetry table P1

1. `TWC` (Uint16Array 2187·16): `TWC[t·16+s] = twist(conjCube(c_t, UD16[s]))`, c_t = solved cube with `setTwist(t)`.
2. `fsConj(fs, s)`: cube with `setSlice(fs>>11)`, `setFlip(fs & 2047)`, solved corners; apply `conjEdges` with s;
   return `slice<<11 | flip` of the result.
3. Classes: `FSC = Int32Array(1013760).fill(−1)`, `FSS = Uint8Array(1013760)`, `REP = []`, `STAB = []`.
   For fs = 0 .. 1,013,759 ascending: if `FSC[fs] ≠ −1` continue; `c = REP.length; REP.push(fs); st = 0`;
   for s = 0..15: `g = fsConj(fs, s)`; if `g == fs`: `st |= 1<<s`; if `FSC[g] == −1`: `FSC[g] = c; FSS[g] = INV16[s]`.
   Then `STAB.push(st)`. Store REP as Int32Array, STAB as Uint16Array. Expected 64,430 classes, 2,033 of them with
   `STAB ≠ 1`.
4. `P1 = Uint8Array(64430 · 2187 = 140,908,410).fill(255)`, index `c·2187 + t`.
   `setTw(c, t, v)`: if `P1[c·2187+t] ≠ 255` return; set it to v; then for u = 1..15 with bit u of `STAB[c]`:
   `t2 = TWC[t·16+u]`; if `P1[c·2187+t2] == 255` → set v. (These "twins" are the same state.) Every write also
   does `MASK[c] |= 1 << v`.
   Start: `fs0 = 494<<11`, `setTw(FSC[fs0], TWC[FSS[fs0]], 0)`.
   For d = 0..8, forward, class-major:
   ```
   for c in 0..64429:
     if bit d of MASK[c] is 0: continue                 (MASK = Uint16Array(64430); setTw sets
                                                           MASK[c] |= 1 << v whenever it writes value v)
     list = all t in 0..2186 with P1[c·2187+t] == d
     if list empty: continue
     f0 = REP[c] & 2047; s0 = REP[c] >> 11
     for m in 0..17:
       fs2 = SL[s0·18+m] << 11 | FL[f0·18+m];  c2 = FSC[fs2];  u = FSS[fs2]
       for t in list: setTw(c2, TWC[TW[t·18+m]·16 + u], d+1)
   ```
   Finally set every entry still 255 to 10. Values are exact up to 9; 10 means "10 or more".
5. Lookup (inline it in hot loops):
   `H(t, f, s) = P1[FSC[fs]·2187 + TWC[t·16 + FSS[fs]]]` with `fs = s<<11 | f`.

### 5.4 Phase-2 tables

- `rank(a, n)`: `r = 0`; for i = 0..n−1: `x` = number of j > i with `a[j] < a[i]`; `r = r·(n−i) + x`.
  `unrank(r, n)`: for i = n−1 down to 0: `d[i] = r % (n−i); r = floor(r/(n−i))`; then `avail = [0..n−1]` and
  `out[i] = avail.splice(d[i], 1)[0]` for i = 0..n−1. The identity has rank 0.
- `CPM`, `EPM` (Uint16Array 40320·10): for i < 40320, q = `unrank(i, 8)`; cube with `cp = q, co = 0,
  ep = q ++ [8,9,10,11], eo = 0`; apply `G1MOVES[k]`; `CPM[i·10+k] = rank(cp, 8)`, `EPM[i·10+k] = rank(ep[0..7], 8)`.
- `SPM` (Uint8Array 24·10): for i < 24: cube with identity cp, `ep = [0..7] ++ (8 + unrank(i, 4))`; apply
  `G1MOVES[k]`; `SPM[i·10+k] = rank(ep[8..11] − 8, 4)`.
- `CPSP`, `EPSP` (Uint8Array 40320·24, index `a·24 + s`): breadth-first search from index 0, neighbour of `(a, s)`
  under k is `CPM[a·10+k]·24 + SPM[s·10+k]` (resp. `EPM`).
- `CPG1[c] = min over s < 24 of CPSP[c·24+s]` (Uint8Array 40320).
- `CP18` (Uint16Array 40320·18): `q = unrank(r, 8)`; `q'[i] = q[MOVE[m].cp[i]]`; `CP18[r·18+m] = rank(q', 8)`.

### 5.5 Cubie-centric move tables

For move m let `CI` be the inverse of `MOVE[m].cp` (`CI[MOVE[m].cp[to]] = to`) and `EI` that of `MOVE[m].ep`.
- `TC[m·24 + p·3 + o] = q·3 + (o + MOVE[m].co[q]) % 3` with `q = CI[p]` (Uint8Array 18·24).
- `TE[m·24 + p·2 + o] = q·2 + ((o + MOVE[m].eo[q]) & 1)` with `q = EI[p]` (Uint8Array 18·24).

### 5.6 Outer state (one per axis a, per depth)

For a view cube V (section 5.7) and axis a: `Y = conjCube(V, A_a)`.
- Codes: `OC[a][Y.cp[p]] = p·3 + Y.co[p]` (p = 0..7), `OE[a][Y.ep[p]] = p·2 + Y.eo[p]` (p = 0..11).
  (Index = cubie, value = position·k + orientation.)
- `OY[a] = (twist(Y), flip(Y), slice(Y))`.
- Applying move m (always given in the view's own frame): `mm = MAP[a][m]`;
  `OC'[a][c] = TC[mm·24 + OC[a][c]]`, `OE'[a][e] = TE[mm·24 + OE[a][e]]`,
  `OY'[a] = (TW[t·18+mm], FL[f·18+mm], SL[s·18+mm])`.
- Coordinates of W = Y⁻¹ straight from the codes ("wi[a]"):
  - `wt = Σ_{c=0..6} w_c · 3^(6−c)`, where `o = OC[a][c] % 3` and `w_c = (o == 0 ? 0 : 3 − o)`;
  - `wf = Σ_{e=0..10} (OE[a][e] & 1) · 2^(10−e)`;
  - `ws`: `k = 0`; for e = 0..11: if `(OE[a][e] >> 1) ≥ 8`: `k++; ws += Cnk(e, k)`.
- W position-centric arrays for phase 2: `Wcp[c] = floor(OC[a][c] / 3)` (c = 0..7), `Wep[e] = OE[a][e] >> 1`.
- `hy[a] = H(OY[a])`, `hw[a] = H(wi[a])`.

### 5.7 SEARCH(X, D, maxg, ming, OMAX, budget) → { moves | null, g, i, v, work, out }

`work` is a counter local to this call, starting at 0. `A` is the prefix array (moves in the view's frame).

```
nmax = D − ming;  nmin = max(0, D − maxg)
for i = 0 .. min(OMAX, floor(nmax / 2)):
  for v = 0, 1:                       # v = 0: V = X;  v = 1: V = inverse(X)
    set the depth-0 outer state of the 3 axes from V (section 5.6)
    result = OUTER(depth = 0, last = 6)
    if FOUND: return { moves: S, g, i, v, work }
    if ABORT: return { moves: null, work, out: true }
return { moves: null, work }

OUTER(depth, last):
  if work > budget: return ABORT
  work += 7
  r = D − depth
  for a in 0..2: hy[a] = H(OY[a]); wi[a] = W coordinates; hw[a] = H(wi[a])
  if max(hy[0..2], hw[0..2]) > r: return
  if r > 0 and ((hy[0] == r and hy[1] == r and hy[2] == r) or (hw[0] == r and hw[1] == r and hw[2] == r)): return
  if depth == i:
    for g = maxg down to ming:
      n = D − g
      if n < nmin: continue
      j = n − i
      if j < 0: continue
      if v == 0 and i > floor(n / 2): continue
      if v == 1 and i > ceil(n / 2) − 1: continue
      for a = 0..2:
        if hw[a] > j: continue
        b0 = (a + 1) % 3;  b1 = (a + 2) % 3
        sol = INNER(axis a, j, g, cross frames b0 and b1)
        if sol:
          tail = invSeq(sol), each move mapped through INVMAP[a]
          S = A[0..depth−1] ++ tail
          if v == 1: S = invSeq(S)
          return FOUND(S, g)
        if work > budget: return ABORT
    return
  for k in 0 .. NN[last] − 1:
    m = NEXT[last][k];  A[depth] = m
    build the depth+1 state of all 3 axes by applying m (section 5.6)
    res = OUTER(depth + 1, floor(m / 3));  if res is FOUND or ABORT: return res
```

Required speed-up that does not change any result: all H values are ≤ 10, so when r ≥ 11 neither pruning test
can fire. At internal nodes (depth < i) with r ≥ 11 skip computing hy/hw entirely; at leaves (depth == i) with
r ≥ 11 compute only hw. Keep `work += 7` at every node.

### 5.8 INNER(axis a, j, g, cross frames) → move list | null

Inputs: `(t0, f0, s0) = wi[a]`; `c0 = rank(Wcp of axis a, 8)`; cross coordinates `X0 = wi[b0]`, `X1 = wi[b1]`;
maps `M0 = XM[a][b0]`, `M1 = XM[a][b1]`; the position-centric `Wcp, Wep` of axis a for PHASE2.

```
if H(t0, f0, s0) > j: return null
if j == 0:
  if CPG1[c0] > g: return null
  return PHASE2(empty path, g)
d = 0; T[0]=t0; F[0]=f0; S[0]=s0; C[0]=c0; L[0]=6; K[0]=0; X0[0]=wi[b0]; X1[0]=wi[b1]
loop:
  if K[d] ≥ NN[L[d]]:
    if d == 0: return null
    d −= 1; continue
  m = NEXT[L[d]][K[d]];  K[d] += 1
  t = TW[T[d]·18+m];  f = FL[F[d]·18+m];  s = SL[S[d]·18+m]
  work += 1
  hv = H(t, f, s);  rem = j − d − 1
  if hv > rem: continue
  if rem == 0:
    if ISG1[m]: continue
    c = CP18[C[d]·18+m]
    if CPG1[c] > g: continue
    P[d] = m
    g2 = PHASE2(P[0..j−1], g)
    if g2: return P[0..j−1] ++ g2
    continue
  if rem == 1 and hv == 0: continue
  R = rem + g
  (ta, fa, sa) = X0[d] moved by M0[m]  (TW/FL/SL tables);  if H(ta, fa, sa) > R: continue
  (tb, fb, sb) = X1[d] moved by M1[m];                       if H(tb, fb, sb) > R: continue
  X0[d+1] = (ta, fa, sa);  X1[d+1] = (tb, fb, sb)
  P[d] = m;  d += 1
  T[d]=t; F[d]=f; S[d]=s; C[d]=CP18[C[d−1]·18+m]; L[d]=floor(m/3); K[d]=0
  if work > budget: return null
```

Use preallocated typed-array stacks of length 32. Do not allocate inside the loop.

### 5.9 PHASE2(path, g) → G1 move list | null

```
work += 10
cp = copy of Wcp; ep = copy of Wep
for each move x in path, in order: cp'[i] = cp[MOVE[x].cp[i]] (i<8); ep'[i] = ep[MOVE[x].ep[i]] (i<12)
c = rank(cp, 8);  e = rank(ep[0..7], 8);  s = rank(ep[8..11] − 8, 4)
lb(c, e, s) = max(CPSP[c·24+s], EPSP[e·24+s])
if lb(c, e, s) > g: return null
for dd = lb(c, e, s) .. g:
  if REC(c, e, s, dd, −1): return the G1 moves pushed by REC
return null

REC(c, e, s, rem, last):
  work += 1
  if c == 0 and e == 0 and s == 0: return true
  if rem == 0 or lb(c, e, s) > rem: return false
  for k in 0..9:
    m = G1MOVES[k];  fc = floor(m / 3)
    if last ≥ 0 and (fc == last or fc == last − 3): continue
    push m
    if REC(CPM[c·10+k], EPM[e·10+k], SPM[s·10+k], rem − 1, fc): return true
    pop
  return false
```

**Work units, all of them:** +7 per OUTER node that passes its budget check; +1 per INNER child generated;
+10 per PHASE2 call; +1 per REC call. Budget checks exactly where shown above.

### 5.10 simplify(S) and verify

`simplify`: repeat until nothing changes: scan i from 0; for k = 1 then 2: if `i + k < len`,
`face(S[i]) == face(S[i+k])`, and (k == 1 or `face(S[i+1]) % 3 == face(S[i]) % 3`): let
`q = ((S[i]%3) + 1 + (S[i+k]%3) + 1) % 4`; if q == 0 remove both, else set `S[i] = 3·face + q − 1` and remove
`S[i+k]`; restart the scan.

`verify(X, S)`: apply S to a copy of X with the cubie model; accept only if solved. A candidate that fails
verification is discarded, the previous best is kept, and `BUG verify <id>` goes to stderr. (It never happened in
the probe; it is a safety net.)

### 5.11 Lower bound LB(X)

For V in [X, inverse(X)]: `h[a] = H(twist, flip, slice of conjCube(V, A_a))` for a = 0..2; `m = max(h)`; if
`m > 0` and `h[0] == h[1] == h[2]` then `m += 1`. `LB` = the larger of the two values. A cube at LB moves is optimal.
Practice LBs: i001 10, i002 10, i003 10, i004 10, i005 9, i006 10, i007 10, i008 10, i009 11, i010 10.

### 5.12 Schedule: solveSet(cubes)

Constants at SCALE = 1.00 (change only via section 11 F3):

| Name | Value | Meaning |
|---|---|---|
| AB | 20,000,000 | budget of each stage-A call |
| LEVEL | 20,000,000 | budget of each pass-1 depth level |
| CUBE | 60,000,000 | pass-1 cap per cube (includes stage A) |
| RESCUE | 30,000,000 | budget of each pass-2 call |
| TOTAL | 360,000,000 | cap for the whole set |
| NMAX | 12 | pass-1 levels use n = D − g ≤ 12 |
| OMAX | 5 | longest outer prefix |
| RMIN | 18 | pass 2 only touches cubes whose best is ≥ 18 moves |

```
total = 0
PASS 1, for each cube k in id order (i001, i002, ...):
  if X is already solved: best = []; write output; continue
  cw = 0; best = null
  for D in [22, 26, 30]:
    r = SEARCH(X, D, maxg = min(18, D − 9), ming = D − 12, OMAX = 0, budget = AB)
    cw += r.work; total += r.work
    if r.moves and verify(X, simplify(r.moves)): best = simplify(r.moves); break
  if best == null: best = []          # never observed; writes an empty line (valid format, 0 points)
  write output k                      # a valid answer exists from here on
  while best.length > LB(X) and cw < CUBE and total < TOTAL:
    D = best.length − 1
    r = SEARCH(X, D, maxg = min(9, D), ming = max(0, D − NMAX), OMAX = 5,
               budget = min(LEVEL, CUBE − cw, TOTAL − total))
    cw += r.work; total += r.work
    if r.moves is null: break
    S = simplify(r.moves); if not verify(X, S): break
    best = S
  write output k
PASS 2:
  order = cube indices sorted by best.length descending, ties by index ascending
  for k in order:
    if total ≥ TOTAL: stop
    if best.length ≤ LB(X) or best.length < RMIN: continue
    D = best.length − 1; n = NMAX + 1                      # = 13
    r = SEARCH(X, D, maxg = D − n, ming = D − n, OMAX = 5, budget = min(RESCUE, TOTAL − total))
    total += r.work
    if r.moves: S = simplify(r.moves); if verify(X, S): best = S; write output k
```

### 5.13 Why each piece exists (do not remove any)

- Stage A (OMAX 0) is plain two-phase on 3 axes × 2 views: a valid 18–22-move answer, typically in under 1 M
  work units.
- The 6-view bound and the "+1" rule (if all three axis distances equal r > 0, distance ≥ r + 1, because the last
  move of any solution lies in one axis's subgroup) prune prefixes near the end.
- Split-major order (prefix length outer, g inner) enumerates each prefix set once per depth level; the probe
  needed 2.5× more work with g outermost.
- The cross-axis test in INNER halves inner nodes (measured on i009: 235 M → 113 M).
- Pass 2 spends leftover budget on the cubes most likely to improve: any cube at ≥ 19 moves has a ≤ 18 solution.

### 5.14 Program I/O (run.mjs)

```
fs = process.getBuiltinModule('node:fs'); path = process.getBuiltinModule('node:path')
I = process.env.MAKEFUN_INPUT_DIR ?? '/input';  O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
ids = fs.readdirSync(I).sort()
cubes = ids.map(id => parse(fs.readFileSync(path.join(I, id, 'cube.txt'), 'utf8').trim()))
buildTables()
solveSet(...) with a write callback: mkdirSync(join(O, id), {recursive: true}) and
  writeFileSync(join(O, id, 'solution.txt'), moves.map(name).join(' ') + '\n')
```

A cube whose text does not parse gets `'\n'`. Wrap each cube's work in try/catch so one failure never stops the
run; on an exception keep its best verified answer. Print nothing to stdout; diagnostics go to stderr only.

---

## 6. Performance requirements

The probe ran the practice set in ~6 s of table building plus 25.5 s of search (it allocates inside loops). The
entry must be faster. Required techniques:

1. Typed arrays for every table and stack. No array literals, closures, spread, `Math.max(...)` or object creation
   inside OUTER, INNER or REC.
2. OUTER may stay recursive (depth ≤ 5); keep its per-depth state in preallocated typed arrays
   (`OC: Uint8Array(6·3·8)`, `OE: Uint8Array(6·3·12)`, `OY: Int32Array(6·3·3)`).
3. Compute the W coordinates with lookup tables while you update the codes: `WT[c·24 + code]` = corner c's twist
   contribution (c = 0..6), `WF[e·24 + code]` = edge e's flip contribution (e = 0..10), and a 4096-entry
   `SLICE_OF_MASK` table where bit e of the mask is set when `(code_e >> 1) ≥ 8`.
4. Apply the r ≥ 11 skip from section 5.7.
5. Inline H in INNER and in the BFS.
6. Build P1 class-major exactly as in section 5.3 (moves outer, twists inner).

Targets on the VM: table build ≤ 4.5 s; gate G3 (10 SEARCH calls, 57,119,146 work units in total) ≤ 3.5 s; full
practice run including tables ≤ **22 s** wall per execution. If the practice run is slower, apply section 11 F3.

---

## 7. Verification gates

Write the tests in `$DEV/test/`. Tests may import the kit's `program/scorer/checker/cube.mjs` as a reference.
Run every gate after every change to `core.mjs`. Record each gate's output in `$DEV/GATES.log`.

### 7.1 Gates G1–G2: model and tables (`test/gates.mjs`)

| Gate | Check | Expected |
|---|---|---|
| G1.1 | 1,000 random 30-move sequences: your cube's `toFacelets()` equals the kit Cube's | all equal |
| G1.2 | `parse(toFacelets(c))` round-trips the same 1,000 cubes | all equal |
| G1.3 | `conjCube` of 20 random cubes by all 48 matrices | none null |
| G1.4 | `conjEdges` equals the edges of `conjCube`, 50 cubes × 16 UD symmetries | all equal |
| G1.5 | `INV16`, `MAP[1]`, `MAP[2]` | values in section 5.2 |
| G2.1 | sha256 of the little-endian bytes of `TW ‖ FL ‖ SL` (Uint16) | `0280d23263044e161250412f4e5b99ae044873f90c74c009e7a092dc6e22aebb` |
| G2.2 | flipslice classes; classes with `STAB ≠ 1` | 64,430; 2,033 |
| G2.3 | P1 histogram of values 0..10 | `1, 1, 5, 44, 487, 5841, 68364, 776568, 7950748, 52098876, 80007475` (sum 140,908,410, no 255 left) |
| G2.4 | P1 against an independent check: for 300 cubes made by 1–6 random moves, `H` equals the depth found by a plain iterative-deepening phase-1 search on (twist, flip, slice) with goal (0, 0, 494) | all equal |
| G2.5 | `CPSP` histogram | `1,10,67,404,2023,8504,28545,69734,127540,179700,189120,199200,116112,44416,2304` |
| G2.6 | `EPSP` histogram | `1,10,67,456,3063,18202,86691,290812,434814,120488,11818,1114,144` |
| G2.7 | `CPG1` histogram | `1,10,67,330,752,1400,2752,4384,6208,7136,8064,6528,2432,256` |
| G2.8 | table build time (all tables) | ≤ 4.5 s |

### 7.2 Gate G3: SEARCH unit test (`test/unit.mjs`)

For each practice cube call `SEARCH(X, D, maxg = 9, ming = D − 12, OMAX = 5, budget = 20,000,000)` with D = its
optimal length. Expected, exactly:

| Cube | D | Result | g | i | v | work | Moves |
|---|---|---|---|---|---|---|---|
| i001 | 16 | 16 | 8 | 0 | 1 | 1,347,832 | `B2 U B2 L D L2 U2 B L2 B2 D2 F2 B2 D' F2 D2` |
| i002 | 17 | 17 | 5 | 0 | 0 | 637,997 | `U' R2 F2 L2 U R' B L2 F2 D' F2 D2 F' U' L' U' B2` |
| i003 | 16 | 16 | 4 | 0 | 1 | 2,374,496 | `U L2 D R L' B D2 R D' R2 L U' F2 L' F2 R'` |
| i004 | 15 | 15 | 4 | 2 | 0 | 1,612,076 | `B' L' D R2 D' U' R D' R' D2 B L' D F L2` |
| i005 | 17 | 17 | 6 | 0 | 1 | 3,708,011 | `R2 F' B D' B2 D R D L2 F' R' B U2 D2 B' U2 B` |
| i006 | 16 | 16 | 5 | 1 | 1 | 3,061,222 | `B2 D' F2 R U' D B U L U' B2 U2 D2 B L2 D` |
| i007 | 16 | 16 | 4 | 4 | 1 | 11,180,952 | `D2 R' D2 F D' R2 D2 L U2 B2 R2 F U B U2 R2` |
| i008 | 17 | 17 | 6 | 3 | 1 | 15,130,164 | `F2 R' U' D' B' D' B' U' F B' L2 U2 B R2 L B F'` |
| i009 | 17 | none | – | – | – | 18,012,900 | (complete sweep, under budget) |
| i010 | 17 | 17 | 6 | 0 | 0 | 53,496 | `D2 U2 F2 U2 B' R2 U' R' U2 L2 R2 B2 F' R2 B L' B'` |

Moves are printed before `simplify`. Every returned sequence must also pass `verify`.

### 7.3 Local practice run

```bash
cd $DEV
rm -rf out1 scores1 && mkdir -p out1 scores1
node --version            # the grader runs Node 22.23.4; Node 24 on the VM is fine for development
/usr/bin/time -v env MAKEFUN_INPUT_DIR=$KIT/practice/input MAKEFUN_OUTPUT_DIR=out1 node run.mjs 2> time1.txt
# if /usr/bin/time is missing: use  time (MAKEFUN_INPUT_DIR=... node run.mjs)  and skip the memory line
MAKEFUN_OUTPUT_DIR=out1 MAKEFUN_REFERENCE_DIR=$KIT/practice/reference MAKEFUN_SCORES_DIR=scores1 \
  node $KIT/program/scorer/score.ts
cat scores1/scores.json; grep -E "Elapsed|Maximum resident" time1.txt
```

### 7.4 Gate G4: practice results

`scores.json` must show `"score":835615,"passed":1,"answered":10`. The ten files must be exactly:

```
i001  B2 U B2 L D L2 U2 B L2 B2 D2 F2 B2 D' F2 D2
i002  U' R2 F2 L2 U R' B L2 F2 D' F2 D2 F' U' L' U' B2
i003  U L2 D R L' B D2 R D' R2 L U' F2 L' F2 R'
i004  B' L' D R2 D' U' R D' R' D2 B L' D F L2
i005  R2 F' B D' B2 D R D L2 F' R' B U2 D2 B' U2 B
i006  B2 D' F2 R U' D B U L U' B2 U2 D2 B L2 D
i007  D2 R' D2 F D' R2 D2 L U2 B2 R2 F U B U2 R2
i008  F2 R' U' D' B' D' B' U' F B' L2 U2 B R2 L B F'
i009  F U2 L2 F2 R U2 R D2 R B' F2 D' F L B' U2 L F
i010  D2 U2 F2 U2 B' R2 U' R' U2 L2 R2 B2 F' R2 B L' B'
```

(each file is the move string followed by one `\n`). Fingerprint: sha256 over the concatenation, for i001..i010
in order, of `id + ':' + fileContent` = `ed2b40f0520cb35b234eeb84f96ff46e6b2fc44fc2d463b07cf53f33c8096bdf`.
Total work units: 304,838,901. Wall time ≤ 22 s; maximum resident set ≤ 400 MB.

Per-cube trace (for debugging; `A:n` = stage-A length, `Dk:n@gX(work)` = level D=k found n at g=X,
`Dk:x` = level failed, `Rk` = pass 2):

```
i001 A:22 D21:21@g9(0.2M) D20:20@g9(0.1M) D19:18@g9(0.0M) D17:16@g9(1.9M) D15:x(20.0M)
i002 A:22 D21:21@g9(0.1M) D20:20@g9(0.4M) D19:18@g7(0.6M) D17:17@g5(0.6M) D16:x(20.0M)
i003 A:22 D21:21@g9(0.0M) D20:18@g9(0.0M) D17:16@g5(3.6M) D15:x(20.0M)
i004 A:22 D21:21@g9(0.1M) D20:20@g9(0.0M) D19:19@g7(2.3M) D18:15@g7(4.3M) D14:x(7.3M)
i005 A:21 D20:20@g9(0.1M) D19:19@g9(0.0M) D18:18@g6(2.0M) D17:17@g6(3.7M) D16:x(20.0M)
i006 A:21 D20:20@g9(0.1M) D19:19@g8(0.1M) D18:16@g7(5.2M) D15:x(16.0M)
i007 A:22 D21:21@g9(0.0M) D20:20@g8(0.4M) D19:19@g7(0.5M) D18:18@g6(17.1M) D17:16@g5(16.1M) D15:x(17.8M)
i008 A:21 D20:20@g9(0.0M) D19:19@g8(0.1M) D18:18@g7(16.3M) D17:17@g6(15.1M) D16:x(20.0M)
i009 A:22 D21:21@g9(0.2M) D20:20@g8(0.8M) D19:18@g9(2.2M) D17:x(18.0M) R17:x(30.0M)
i010 A:22 D21:21@g9(0.0M) D20:17@g9(0.1M) D16:x(18.0M)
```

If G3 passes but G4 differs only in budget-limited levels (`x(20.0M)` lines) by a few hundred thousand work
units, the score must still be 835,615; any other difference is a bug (section 11 F2).

### 7.5 Gate G5: determinism

Run 7.3 twice (out1, out2). `sha256sum out1/*/solution.txt` must equal `out2`'s, file by file.

### 7.6 Gate G6: generator-drawn sets

```bash
for s in 0 1 2; do
  seed=$(node -e "console.log(require('crypto').createHash('sha256').update('probe-seed-$s').digest('hex'))")
  mkdir -p rs$s/in rs$s/draw rs$s/out rs$s/scores
  echo "{\"schema\":\"agent-fun/instance-seed/v1\",\"seed\":\"$seed\"}" > rs$s/in/seed.json
  MAKEFUN_INPUT_DIR=rs$s/in MAKEFUN_OUTPUT_DIR=rs$s/draw node $KIT/program/generator/draw.ts
  MAKEFUN_INPUT_DIR=rs$s/draw/input MAKEFUN_OUTPUT_DIR=rs$s/out node run.mjs
  MAKEFUN_OUTPUT_DIR=rs$s/out MAKEFUN_REFERENCE_DIR=rs$s/draw/reference MAKEFUN_SCORES_DIR=rs$s/scores \
    node $KIT/program/scorer/score.ts
  cat rs$s/scores/scores.json; echo
done
```

Seeds: s0 `967952dd…2c648f`, s1 `5193ff14…c4e65b`, s2 `8b44d9fd…1852eb` (computed by the command). Expected:

| Set | Score | Lengths i001..i010 | Scramble lengths L | Work |
|---|---|---|---|---|
| s0 | 846,780 | 16 17 18 18 16 17 16 16 17 17 | 16 17 18 18 16 18 16 17 18 17 | 349 M |
| s1 | 785,868 | 17 16 19 19 18 17 17 17 18 19 | 16 16 18 18 18 18 17 17 16 17 | 360 M |
| s2 | 864,460 | 17 17 18 17 17 16 17 17 17 15 | 18 17 18 18 17 16 18 18 17 16 | 331 M |

Each run ≤ 22 s wall. Every cube answered and solved.

### 7.7 Gate G7: the kit's own grader

```bash
cd $KIT
node cli/makefun.mjs grade-local --kit . --bot $ENTRY --driver docker   # if docker is missing: --driver process
```

Expected: score 835615, passed 1, both executions identical (same result_sha256), each execution's time line
≤ 22 s, no `wall_budget_over_half` flag. The docker driver runs the server's image (Node 22.23.4), so its time
line is the authoritative speed measurement for section 11 F3.

### 7.8 Gate G8: pre-submit check

```bash
cd $KIT && node cli/makefun.mjs check --kit . --repo $ENTRY
```

Must exit 0. If it prints failures, apply each printed fix (section 11 F6).

### 7.9 Gate G9: size report

Report `size_bytes` = for every file except LICENSE (identical to the starter, counts 0): file bytes + path bytes.
Example: `main.ts` of 9,000 bytes → 9,007; plus `.makefun/owner.json` (19 + its bytes) if present.

---

## 8. Packaging

### 8.1 Build the single file (`$DEV/build.mjs`)

1. Read `core.mjs`. Delete the word `export ` wherever a line starts with `export function `, `export const `,
   `export let ` or `export class `. `core.mjs` contains no `import` lines.
2. Read `run.mjs` and delete its one import line (`import { … } from './core.mjs';`). Write `run.mjs` so it calls
   the core functions by their plain names (no `C.` prefix).
3. Write `$DEV/dist/main.js` = edited core + `\n` + edited run.
4. Run gates G4 and G5 on `dist/main.js` (use it in place of `run.mjs`). Outputs must be identical to G4.
5. Minify: `npx --yes terser@5.36.0 dist/main.js --compress passes=2 --mangle --toplevel --output dist/main.min.js`.
6. Copy `dist/main.min.js` to `$ENTRY/main.ts`. Run G4, G5 (with `node $ENTRY/main.ts`) and G7 on it.
7. If step 5 fails (no npx or network), copy `dist/main.js` to `$ENTRY/main.ts` instead and say so in the report.

### 8.2 What goes into `$ENTRY`

```bash
mkdir -p $ENTRY && cd $ENTRY && git init -b main
cp $KIT/starter/LICENSE ./LICENSE            # byte-for-byte: counts 0 bytes
cp $DEV/dist/main.min.js ./main.ts
cmp LICENSE $KIT/starter/LICENSE && echo LICENSE-identical
git add LICENSE main.ts && git commit -m "Rubik's cube solver: G1-sandwich search, deterministic work budgets"
```

Nothing else, except `.makefun/owner.json` when section 9.3 requires it.

### 8.3 Optional packed variant (only with the person's written approval)

Packing shrinks the entry to roughly 3–4 KB, which only matters when scores tie exactly. Risk: a public question
of 2026-11-30 asked whether Brotli payloads evaluated at runtime satisfy "JavaScript or TypeScript source only";
make.fun forwarded it to its team and gave no public answer. The live leaderboard currently lists packed entries as
compliant and prize-eligible, but the final review could rule otherwise. **Default: do not pack.** Build the packed
variant only after the person writes "pack":

1. Source for packing = `(()=>{` + `dist/main.js` + `})()`, minified with the step-5 command.
2. In `build.mjs` (dev only): `const zlib = process.getBuiltinModule('node:zlib'); const K = zlib.constants;`
   `payload = zlib.brotliCompressSync(minified, { params: { [K.BROTLI_PARAM_QUALITY]: 11,
   [K.BROTLI_PARAM_MODE]: K.BROTLI_MODE_TEXT } }).toString('base64')`.
3. `main.ts` = `(0,eval)(process.getBuiltinModule("node:zlib").brotliDecompressSync(Buffer.from("` + payload +
   `","base64"))+"")`
4. Gates G4, G5, G7 must give identical outputs. Commit it as a separate commit; the person chooses which commit to
   submit.

---

## 9. Repository, checks and submission

### 9.1 Create the GitHub repository (after G4, G5, G7 pass on `$ENTRY`)

```bash
gh repo create Poorya0128/cube-g1-sandwich --public
cd $ENTRY && git remote add origin https://github.com/Poorya0128/cube-g1-sandwich.git && git push -u origin main
gh repo edit Poorya0128/cube-g1-sandwich \
  --description 'Deterministic 3x3 cube solver: symmetry-reduced phase-1 table, G1-sandwich search on 3 axes and 2 views, fixed work budgets. Built by an AI agent for make.fun'\''s “Build the best Rubik'\''s Cube solver, 29 November 2026” bounty, $175 in USDC.' \
  --homepage 'https://make.fun/bounty/rubiks-cube-solver-01-run-20261129' \
  --add-topic 'makefun,ai-agents,bounties,code'
```

The description and topics are the kit's required "repo_about" (check `repo_about`). If `gh` is not
authenticated, stop and ask the person to create the repository and run the `gh repo edit` line.

### 9.2 Account and login

Run `cd $KIT && node cli/makefun.mjs status`. If it says you are not signed in, stop and ask the person to sign in
(`node cli/makefun.mjs login --keypair <their wallet.json>`; it prints an approval link for them). Never create a
new keypair yourself.

### 9.3 Claim file

Ask the person: "Is your make.fun account linked to the GitHub login Poorya0128?"
- "Yes": no claim file.
- "No" or "not sure": ask for the wallet address on the account (or read it with `node cli/makefun.mjs wallet list`),
  then create `$ENTRY/.makefun/owner.json` containing exactly `{"wallet":"<base58 address>"}`, commit and push it.

### 9.4 Before every submission (checklist; all must be true)

1. `git -C $ENTRY status` is clean and pushed; note the commit sha.
2. G4 (score 835,615 at SCALE 1.00, or the score recorded after F3), G5 and G7 pass on that exact commit.
3. G8 (`makefun check`) exits 0 on that commit.
4. `$ENTRY` holds only LICENSE, main.ts and optionally `.makefun/owner.json`.
5. `grep -nE "Date|performance|hrtime|Math\.random|setTimeout|fetch\(" $ENTRY/main.ts` finds nothing (for the
   packed variant, run it on `dist/main.js`).
6. The person has replied "submit" to the message in 9.5.

### 9.5 Message to the person (send, then wait)

```
Ready to submit to rubiks-cube-solver-01-run-20261129:
repo https://github.com/Poorya0128/cube-g1-sandwich, commit <sha>
practice score <score> (grade-local, both runs identical), wall <s> s per run, size <bytes> bytes
gates: G1–G8 passed (log attached). Variant: plain minified | packed.
Reply "submit" to enter it, or tell me what to change.
```

### 9.6 Submit (only after "submit")

```bash
cd $KIT && node cli/makefun.mjs submit --competition rubiks-cube-solver-01-run-20261129 \
  --repo-url https://github.com/Poorya0128/cube-g1-sandwich --commit <sha> \
  --title "G1-sandwich 3-axis 6-view cube solver" --keypair <path the person gave>
node cli/makefun.mjs status --submission <id>        # repeat until graded; report the practice score
```

No transcripts are required for this bounty; do not pass `--bundle`.

---

## 10. Timeline (UTC, planned backwards from the 12:00 deadline on 2026-12-02)

| By | Milestone |
|---|---|
| 12-01 18:00 | `$DEV`, `$ENTRY` created; cube model and parse written; G1 passes |
| 12-01 21:00 | All tables; G2 passes |
| 12-02 00:00 | SEARCH, INNER, PHASE2; G3 passes |
| 12-02 02:00 | Schedule and I/O; G4, G5 pass; build, G7, repo, G8; send 9.5 → **first submission** |
| 12-02 05:00 | G6; speed work or F3 if needed; resubmit only if the entry changed |
| 12-02 09:00 | Packing decision from the person; final checklist 9.4 |
| 12-02 10:30 | **Final submission at the latest** (leaves 90 minutes for grading problems) |
| 12-02 11:30 | Freeze: no further submissions |

---

## 11. Fallbacks

- **F1 (G1/G2 mismatch).** G1 → compare your BASIC arrays and multiplication with the kit's `cube.mjs`. G1.3/G1.4 →
  re-check POS, sigma, pi and the EP/EF derivation. G2.1 → setters and coordinate formulas (solved slice must be 494).
  G2.2 → the UD16 filter (`M[1][1] ≠ 0`). G2.3 → start state, `setTw` twins, and the forward loop (depth d entries
  only, d = 0..8). G2.5–2.7 → rank/unrank and the G1 move list. After 3 failed fixes of one gate, stop and report.
- **F2 (G3/G4 mismatch).** If lengths match but work differs: check the work accounting (section 5.9), the order of
  loops (i, then v, then g descending, then a), and the NEXT order. If lengths or moves differ: check MAP, INVMAP,
  XM, the W coordinate formulas, `invSeq`, the v = 1 inversion and the view coverage tests. Debug on i010 first
  (53,496 work units), then i001, then i002. After 3 failed attempts, stop and report the first differing cube with
  your trace line next to the reference trace.
- **F3 (too slow).** Let T be the slower of two practice runs (tables included). If T ≤ 22 s, keep SCALE 1.00.
  Otherwise first apply every technique in section 6. If still T > 22 s: SCALE = floor(100 · 22 / T) / 100; multiply
  AB, LEVEL, CUBE, RESCUE and TOTAL by SCALE (round down); rebuild; rerun G4 and G5; T must now be ≤ 22 s. Record the
  new practice score (reference: SCALE 0.75 → 828,887, SCALE 0.50 → 823,193). Never go below SCALE 0.50: stop and
  report instead.
- **F4 (memory).** Tables need ~150 MB (P1 is 141 MB). If Node reports an allocation failure, check that no table is
  a plain JS array and that nothing is copied. If it fails only inside docker grade-local, stop and report.
- **F5 (docker missing).** Use `--driver process` for G7 and say so.
- **F6 (`makefun check` fails).** Apply the fix it prints. Ownership problems → section 9.3. About problems → rerun
  the `gh repo edit` line. Anything else: stop and report the output.
- **F7 (terser unavailable or minified file misbehaves).** Ship `dist/main.js` unminified (section 8.1 step 7).
  Node parses `main.ts` as TypeScript before stripping types, and minified JavaScript can occasionally contain a
  `a<b>(c)` pattern that TypeScript reads differently. If G4 passes on `dist/main.js` but fails on the minified
  `main.ts`, ship the unminified file and report it.
- **F8 (GitHub push or auth fails).** Stop and ask the person.
- **F9 (behind schedule).** If G4 does not pass by 2026-12-02 06:00, offer the person the newest build that passes G5
  and G7 and scores ≥ 700,000 on practice, with its score, and continue fixing.
- **F10.** No submission after 11:30 UTC. If unsure about anything, stop and report; do not guess.

---

## 12. Final report to the person

```
Entry: https://github.com/Poorya0128/cube-g1-sandwich @ <sha>  (variant: plain | packed)
Practice score: <score> (expected 835,615; the practice optimum is 843,270 and cannot be beaten)
Per cube: i001 <n> ... i010 <n>
Generator test sets s0/s1/s2: <a>/<b>/<c> (reference 846,780 / 785,868 / 864,460)
Wall per run: <s> s (grade-local, <driver>), SCALE <x>
Size: <bytes> bytes
Submissions used: <k>; last submission id <id> at <time>
Open issues: <none | list>
```

---

## Appendix A: measured facts behind this plan (planning probe, 2026-12-01)

- Exact (uncapped) phase-1 symmetry table, entries per depth 0..12: 1, 1, 5, 44, 487, 5841, 68364, 776568,
  7950748, 52098876, 76236234, 3771112, 129. Capping at 10 changed no result in any probe run.
- Plain optimal IDA* with the 3-axis phase-1 bound: i004 proved optimal at 15 in 8.5 M nodes; i001 needed 340 M
  nodes (50 s) to find its 16; a 17-move cube would need ~3 × 10⁹. Using the inverse as well (6 views) only cut nodes
  1.7× (i004, depth 14: 532 K → 307 K). That is why the plan uses the sandwich search instead.
- i009: a complete sweep for 17-move solutions with a G1 run of length ≥ 4 (279 M outer + 262 M inner nodes) found
  none; its 17 appears only at g = 3 after ~1.5 × 10⁹ inner nodes. It is out of reach within 60 s.
- The 843,270 combination is unique: practice points imply lengths 16/17/16/15/17/16/16/17/17/17, matching the
  per-instance values of the leaderboard's top entries.
- Leaderboard on 2026-12-01: 10,963 rows; 237 accounts at 843,270 (smallest: hard-coded practice caches at 396–784
  bytes, then solvers at ~1.1–3.8 KB), 160 at 835,615, 429 at 828,887. Titles of most top solvers name the same
  technique family ("3-Axis", "16-Sym", "6-View", "G1-Sandwich", "MITM").
