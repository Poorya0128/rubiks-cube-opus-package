# TASK: Shrink a Rubik's Cube solver below 3,000 bytes — lossless, same speed

> **SPEED IS THE TOP PRIORITY.** The bounty deadline is **2026-12-02T12:00:00Z** — hours away,
> not days. Work as fast as physically possible. **Split the work across parallel sub-agents**
> if your harness supports it: e.g. one agent on table-generation/derivation tricks, one on
> encoding/packing, one on speed recovery (short-circuit paths), one running verification
> continuously. Do not serialize what can run in parallel. Deliver the smallest VERIFIED
> version you have at any moment — a verified 4,000 B now beats a theoretical 2,500 B after
> the deadline. Report progress early and often.

You are given a working Rubik's Cube solver entry for the make.fun bounty
`rubiks-cube-solver-01-run-20261129` (deadline **2026-12-02T12:00:00Z** — hard, today).
Your job: make it SMALLER. Target: **size_bytes < 3,000** (currently ~5,368–6,218 B packed).
Be creative: generate instead of store, derive tables from formulas, exploit symmetry,
arithmetic coding, self-reconstructing code — any technique that keeps the three
constraints below. Incremental golfing alone will not reach 3,000; find the structural trick.

## Files you have
- `cand_8_from1.mjs` — the solver source (14,519 B). This is a lossless reimplementation
  of the verified champion algorithm (V4.2n). It is the smallest-source variant.
- `cand_8_packed.mjs` — the same code packed (terser-min → Brotli-11 → base123 wrapper):
  6,218 B as packed here; a binary (b124) encoding reached 5,368 B.
- `pack_from1.mjs` — the packer (needs `terser` on PATH: `npx -y terser`).

## Entry contract (do not break)
- Runs as `node main.ts` (plain JS in a .ts file is fine), Node 22, nothing installed.
- Reads `/input/<id>/cube.txt` (54-letter facelet string, Kociemba order) for each id,
  writes `/output/<id>/solution.txt` (space-separated HTM moves).
  Env overrides: `MAKEFUN_INPUT_DIR`, `MAKEFUN_OUTPUT_DIR`.
- Imports allowed: `node:fs`, `node:path`, `node:zlib` only.
- Deterministic: two executions must be byte-identical. Use work-unit budgets, never the clock.
- No stdout/stderr output. No network.

## The three constraints (all at once, no trading)
1. **Bit-identical outputs** to the current solver on every input. Reference fingerprints
   (SHA-256 over `id + ':' + solution.txt` concatenated in sorted id order):
   - practice set: score **843,270**, solution lengths `16 17 16 15 17 16 16 17 17 17`,
     fp `01811df2a5906881686ecd7195fbca38f4dea98cfc5d53691e57b5226395deb3`
   - 20 held-out sets (s0..s19, 10 cubes each): mean score **834,773.9**
     (s10..s19 mean 827,593.4). Any output change = failure.
2. **Speed:** cold-start wall for a full 10-cube set **≤ 22.0 s** on a modern Xeon
   (bounty hard limit is 60 s; 22 s is the safety gate). cand_8 currently runs ~25 s —
   that is the known weakness to fix while shrinking. The 8,715 B packed champion runs 18.8 s;
   its speed comes from aggressive short-circuiting (exact left-G1 skip, CSR-pull P1 build,
   EV wave schedule). Re-adding fast paths costs bytes — find the balance.
3. **Size:** `size_bytes` = packed file size + 7 (a tiny freshness file; LICENSE is not counted).
   Smaller is better; < 3,000 is the goal.

## Algorithm sketch (so you know what you're shrinking)
Two-phase style exact solver: Phase-1 pattern database (P1, 2-bit packed, CSR-pull build),
corner G1 exact pruning (CG), symmetry BFS table builds (symBFS), wave-scheduled IDA*-like
search with work-unit budgets. Tables are BUILT at startup (that is most of the ~19 s);
the code that builds them is what dominates the byte count.

## How to verify
Run your candidate on the practice set and compare: score must be 843,270, lengths
`16 17 16 15 17 16 16 17 17 17`, fingerprint as above. Run it twice — outputs must be
byte-identical. Time a cold start on a full set — must be ≤ 22 s.

## Deliverable
One packed file (like `cand_8_packed.mjs`) + its exact size_bytes + your verification
evidence (practice score/fingerprint, wall time). If you cannot reach 3,000, deliver the
smallest verified version you have. Do not submit anything anywhere — just produce the file.
