# Crystal Quest V14 — Batch 05: Free-first Undo/Hint + Energy economy

Baseline: Batch 04 project (preserved unchanged at the start of this work; diff limited to GameEngine.js, main.js, index.html, locales, tests).

## What changed
**Engine (`GameEngine.js`)**
- `FREE_USES=1`, `UNDO_COST=75`, `HINT_COST=40`; `UNDO_MAX=3`, `HINT_MAX=5` unchanged and include the free use.
- Free-use state is derived from the persisted counters (`undos===0` -> free undo, `hints===0` -> free hint), so there is no separate flag that could drift. Counters live in the session save (`toJSON/restore`), reset by `reset()`, and default to 0 for saves that predate them (V13/Batch 04 saves load with free uses available).
- Energy centralised: `addEnergy` / `spendEnergy` clamp to 0..100 and ignore negative inputs; ability `spend()` and restore() go through them. Earning rules and ability prices untouched (line 15, combo +10, perfect +25, existing streak +5; Blast 100, Shuffle 50, Second Chance 75, Prism 100).
- `canUndo/undo`: checks order over, busy, limit, nothing-to-undo, energy; nothing is charged unless the undo executes.
- `canHint/hint`: charge only after a hint is actually generated (no move available -> no charge, no use consumed).

**Design decision — what a paid undo does to energy.** The 75 is paid from the *current* balance and the restored energy is capped at the pre-move balance: `energy = min(snapshotEnergy, current - 75)`. Effect: the player cannot keep energy the undone move earned (so place/undo/replay can never farm energy) and can never go negative. A free undo restores the exact pre-move energy.

**UI (`main.js`, `index.html`, locales en/ar/fr)**
- Pills show `FREE` (green) or `75 ⚡` / `40 ⚡`, plus remaining uses `n/max`. Pill turns red-tinged when energy is insufficient and shakes on tap; toast states cost and current balance. Activation animation + floating `-75 ⚡` / `FREE` label (transform/opacity only; disabled under reduced motion).
- Rapid-tap guard: one Undo/Hint activation per 350 ms.
- Hint now saves the session immediately (otherwise a refresh right after a free hint could have restored it).
- Board size and layout unchanged from Batch 04 (the strip above the board was already reserved).
- Current balance is shown in the existing energy bar at the top and in each pill's aria-label/title and in the insufficient-energy toast; it is not drawn on the pills themselves (space).

## Test results (all executed on this build)
| Suite | Passed | Failed | Skipped |
|---|---|---|---|
| node: engine, session | pass | 0 | 0 |
| node: abilities | 43 | 0 | 0 |
| node: combo | 19 | 0 | 0 |
| node: v14 (Batch 04; 3 tests adapted to the paid rules) | 32 | 0 | 0 |
| node: economy (new) | 25 | 0 | 0 |
| node: economy_sim (invariants + farming probe) | 2 | 0 | 0 |
| UI: economy_ui (new) | 33 | 0 | 0 |
| UI: gameplay_v14 (1 test rewritten for the economy, 1 label assertion updated) | 48 | 0 | 0 |
| UI: abilities_ui | 121 | 0 | 0 |
| UI: pause_panel | 188 | 0 | 0 |
| UI: combo_ui | 76 | 0 | 0 |
| UI: eab_ui | 207 | 0 | 1 (supplied PNG not present) |
Not run on this build: `tests/gameplay.py` (stale 10x10 test, known to fail on V13 too), `layout.py`, `home*.py`, `typography.py`, `drag.py` (assertion-free smoke script). IndexedDB compatibility was not tested (only the localStorage session path). No physical device testing.

Tests changed because the spec changed (not weakened): Batch 04 tests that assumed unlimited-free undo/hint now fund energy before paid uses; the Arabic aria-label check now expects the longer label that includes FREE.

Covered by the new tests: first free undo/hint at 0 energy; second undo 75 / hint 40; exact-balance boundaries (75, 40 -> 0); insufficient energy (no charge, no state change, no use consumed); use limits 3/5; nothing to undo / no valid hint; rapid tapping (3 taps -> 1 undo, 1 charge); refresh, pause/resume and new-game; no negative energy; no duplicate energy from undo/replay; full state restoration; old saves; ar/fr strings; no overlap/overflow at 5 viewports.

## Economy simulation (`tests/economy_sim.mjs`, 4 synthetic profiles x 300 seeded games)
Assumption: a player asks for help (Hint first, then Undo) when <=6 legal placements remain. Profiles are synthetic (beginner random; casual 40% greedy-clear; experienced 80% hint-quality; advanced always hint-quality).
| Profile | avg moves | energy earned/game | median moves to 40 / 75 | games reaching 75 | paid undos | paid hints |
|---|---|---|---|---|---|---|
| Beginner | 14.7 | 25 | 16 / 19 | 2% | 0.00 | 0.29 |
| Casual | 17.6 | 53 | 14 / 19 | 7% | 0.01 | 0.77 |
| Experienced | 46.4 | 187 | 10 / 16 | 84% | 0.44 | 2.40 |
| Advanced | 74.9 | 222 | 10 / 14 | 95% | 0.68 | 2.72 |
Reading: the free uses are reachable by everyone; the 40-energy hint is reachable by casual players; the 75-energy undo is effectively out of reach for beginners/casual players in this model (games end before 75 energy), while experienced/advanced players can afford it. Prices were left exactly as specified; if wider access is wanted, lowering the undo price (e.g. 50) is the lever, not tested here. Exploit checks: energy stayed within 0..100 in all 1200 games; 2000 place/undo cycles produced 0 net energy gains.

## Performance vs Batch 04 (Chromium headless, CPU x4, 360x640, 150 moves, 5 runs, two alternating rounds, run alone)
| | B4 | B5 |
|---|---|---|
| avg frame ms | 16.9 / 16.9 | 16.9 / 16.9 |
| input->paint latency ms | 9.8 / 9.4 | 9.6 / 9.7 |
| DOM mutations | 576 / 555 | 513 / 558 |
| frames >33 ms | 3.2 / 2.8 | 3.6 / 3.6 |
No measurable difference. (An earlier run executed concurrently with a test suite was discarded as contaminated.) No real-device data.

## Known limitations
- Beginner/casual players rarely reach 75 energy (see simulation).
- A paid undo forfeits the energy gained by the undone move (by design).
- The replayed final move of a hand can deal a different next hand (3 undo cap).
- New audio was not added; existing click/deny sounds are reused.
