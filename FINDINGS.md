# Measured findings (VM experiments, 2026-12-01, Node 24, ~23M two-phase nodes/s)

Kit on VM: `~/workspace/makefun-cube/kit/rubiks-cube-solver-01-run-20261129-kit/` (full kit incl. practice set, checker, generator, CLI). Practice pars (scramble length L, par = L−2): i001 16/14, i002 17/15, i003 16/14, i004 16/14, i005 18/16, i006 16/14, i007 16/14, i008 17/15, i009 18/16, i010 17/15.

## Scores on the practice set (total = 1000 × mean per-cube points)
- House baseline two-phase, first solution ≤22 (as shipped): ~570–660 pts/cube (≈600k total).
- Baseline core, deep search (solve() with node budget, first:false):
  - 2M nodes/cube → **627,712** (moves 16–22)
  - 50M nodes/cube → **670,078** (moves 16–20)
  - Single cube i002: 2M→22 moves, 20M→21, 100M→20, 400M→19 (18 s). Improvement is logarithmic; 17 moves would need ~10^10 nodes.
- Variant A (baseline structure + phase-1 solutions collected per depth, sorted by phase-2 lower bound, + inverse + 2 rotations = 3 axes): 50M nodes/cube shared across views → **662,198**, grade-local wall 22.5 s/60 s, size 26,198 B, deterministic (byte-identical regrade). Per-cube moves: 16,20,20,21,19,20,20,19,20,20.
- Variant B (phase-1 meet-in-the-middle, BFS table depth 5 over flip/twist/slice, ~620k states): **618,573**, slower per node (7 s vs 2.2 s per 50M nodes). Iterative-deepening re-search + pruning loosened by table depth + binary-search lookups ate the gains. Do not repeat as-is.
- Optimal IDA* on coordinates (cornerPerm, twist, flip, slice, three 4-edge subset coords; h = max(dist1, cornerPermDist, subsetDists)): 200M nodes/cube × 10 cubes, **zero solutions found** (never completed the bound iteration to optimal). ~14M nodes/s. Heuristic too weak.
- Corner PDB (corner perm × twist, 88,179,840 states), BFS with move tables: generation **51 s** on this VM (depths: d8 5.9 s, d9 19.4 s, d10 43.7 s, d11 50.7 s). Practice-cube corner distances: 7–10. Shipping compressed impossible (44 MB nibble-packed vs 1 MiB repo cap).

## Structural facts
- Phase-1 enumeration is ~96% of two-phase nodes (19.2M of 20M on i002); phase-2 only ~4%. Phase-2 MITM would not move the needle.
- Baseline initTables ≈ 1.4 s. Node rate ≈ 23M/s on this VM (1.5 shared CPUs); grader is 1 CPU, unknown speed — keep total nodes ≲ 500M for safety (Variant A at 450M total took 22.5 s here).
- Subset coordinates like URtoDF (permutationIndex(false,0,5)) are 20,160 only inside G1; full-cube they are 665,280 (C(12,6)×720). Move-table generation at that size via cubie set/get is too slow.
- Rotations for the other two phase-1 axes work via facelet permutation + colour relabel (centres must be relabelled or fromFacelets rejects). Verified: rotated solve maps back and solves the original.
- Live leaderboard (2026-12-01): 14,759 submissions, practice ceiling 843,270 with 182 entries tied exactly (avg ≈ 16.7 moves vs par ≈ 15). Top entries at 1.8–6.5 KB (from earlier analysis: "3-axis exact Phase-1 + MITM-6/7 + Brotli-11 packing" style) — small size only matters on exact ties; score first.
- No transcript gate: all transcripts_* / thinking_* checks apply:false (verified via requirements API 2026-12-01). MIT code (cubejs baseline) may be adapted freely.
- Deadline 2026-12-02T12:00:00Z; final set from drand round 34470012. Last submission final; ≤10/day, 20 total.
