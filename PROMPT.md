# Brain task: plan the winning Rubik's Cube solver (make.fun bounty rubiks-cube-solver-01-run-20261129)

You are the BRAIN only. You will NOT write any entry code. Your deliverable is one precise execution prompt for the builder agent (Gemini 4 Neon in Antigravity/agy on the person's VM), saved as `NEON-PROMPT.md` in this repo (or returned in full if you cannot write to the repo). The builder executes it; the person reviews the final entry before any submission.

## The task (from the kit — read the files in this repo, do not trust this summary alone)
- Bounty: https://make.fun/bounty/rubiks-cube-solver-01-run-20261129 — $175 USDC, 50 paid places, ~14,800 entries so far. Deadline **2026-12-02T12:00:00Z** (entries already open since 2026-11-29). Last submission is final; ≤10/day, 20 total.
- One program `main.ts` at repo root, run as `node /bot/main.ts` (Node 22, plain JS fine, built-ins only, nothing installed). Reads `/input/<id>/cube.txt` (54-letter facelet string, Kociemba order U,R,F,D,L,B), writes `/output/<id>/solution.txt` (moves separated by whitespace, HTM: U, U2, U' each count 1).
- 10 cubes per set, drawn AFTER the deadline (drand round 34470012). Each cube is a random scramble of 16–18 moves, no cancelling neighbours. Score per cube: solved → 200 + 800×min(1, par/moves)² where par = scramble length − 2 (14–16). Total = 1000 × mean (max 1,000,000). Reward requires beating the house baseline (two-phase 1.0.0, in this repo as baseline-*).
- Runtime: 60 s wall for the whole set, 1 CPU, 512 MB, no network, read-only /bot+/input. Two executions must be byte-identical: budget by node counts, never by clock. Repo ≤ 1 MiB total (size_bytes only breaks exact score ties).
- **No transcript gate on this bounty** (verified: every transcripts_* check applies: false). The builder can write code freely, adapt MIT public code (cubejs, min2phase ideas), no authorship floor.
- Practice set (10 cubes with pars) is in the kit on the VM at `~/workspace/makefun-cube/kit/rubiks-cube-solver-01-run-20261129-kit/` — the builder has it. Practice ceiling on the live leaderboard: **843,270** (182 entries tied exactly there — likely one algorithm family with a fixed node budget). That is the number to beat.

## Measured findings from prior experiments (this VM, Node 24, ~23M search nodes/s) — do not re-derive, build on them
See FINDINGS.md in this repo for full numbers. Headlines:
- House baseline two-phase (first solution ≤22): ~570–660 pts/cube.
- Baseline core with deep node-budgeted search: 2M nodes/cube → practice 627,712; 50M/cube → 670,078; 400M on one cube only improves 22→19 moves. Two-phase enumeration saturates ~19–20 moves.
- A sorted-phase1 + 3-axes + inverse variant: 662,198 at 50M/cube, 22.5 s wall in grade-local (process driver). Phase-1 enumeration is ~96% of nodes; phase-2 is cheap.
- Phase-1 meet-in-the-middle table (depth 5): WORSE (618,573, slower per node) — iterative-deepening re-search + weaker pruning ate the gains.
- Optimal IDA* with weak heuristic (dist1 + corner-perm + 4-edge subset PDBs): 200M nodes/cube, no solution found at all. Heuristic far too weak.
- Corner PDB (perm×orient, 88M states) BFS generation at runtime: **51 s** on this VM — too slow alone, and 44 MB nibble-packed cannot ship under 1 MiB. Corner distances for practice cubes: 7–10.
- URtoDF-style subset coordinates are only small (20160) inside G1; as full-cube coords they are 665,280 — move tables too big to generate fast.

## What your plan must resolve (all decision points pre-decided for the builder)
1. **Algorithm choice**, justified by the numbers above and your own probes: e.g. min2phase-style two-phase with its specific search order and symmetry coordinates; or optimal IDA* with runtime-generated PDBs whose generation time you have measured to fit; or a hybrid (two-phase incumbent + optimal improvement stage). State expected practice score and why it beats 843,270 — or say plainly if it cannot and what the realistic target is.
2. **Exact search design**: coordinates, move/pruning tables (sizes, generation method, measured generation time), phase-1/phase-2 structure, move ordering, axes/inverse views, node budgets per cube and across views, early-exit rules.
3. **Time safety**: total node budget such that worst-case wall stays well under 60 s on a possibly 2× slower grader CPU. Determinism: node counts only.
4. **Verification**: practice-set scoring harness (checker points()), solution validity check per cube, grade-local run, determinism double-run.
5. **Submission discipline**: GitHub repo under Poorya0128 with About set per kit rules, commit, `makefun check`, submit only after the person's review. Deadline 2026-12-02T12:00Z — plan milestones backwards from it, first valid submission early.
6. **Fallbacks**: for every risky step, "if X fails do Y; if unsure stop and report, never guess".

You may run experiments and probes (run the baseline, measure node rates, test table generation times) — that is brain work. You may not write entry code (`main.ts` or solver modules meant to ship). If you cannot write `NEON-PROMPT.md` to this repo directly, return its full text.

Keep the execution prompt precise enough that a weaker model executes without creative decisions: exact file paths, exact commands, exact table sizes, exact budgets, a correct-output example, and a verification checklist before every submission.
