# V17 changelog — BATCH 00 + 01 (Audit, baseline, engine stability)
Game rules, score, combo, rewards, placement math and saved data: UNCHANGED (no edits in src/engine, Session, Progress, Storage).
## Modified
- `src/ui/Fx.js`: (1) while paused the effect loop now STOPS instead of re-queuing requestAnimationFrame every frame (V16 measured 121 rAF calls per 2 s while paused with live effects; V17: 0). Effect state is kept frozen and `Fx.wake()` continues it on resume. (2) `go()` never starts a loop while paused. (3) `Fx.size()` is a no-op when the size is unchanged (no canvas reset/realloc).
- `src/main.js`: `setPz(false)` calls `Fx.wake()` (one added call).
- `src/systems/Audio.js`: when the tab/app goes to background the music timer is cleared and the AudioContext suspended; on return it resumes and exactly one music timer is restored. Sounds are not scheduled while hidden. (V16: music timer + running AudioContext continued in background.)
- `tests/home_v3.py`: was incomplete (printed no verdict and clicked a removed `#pz .hm` element). Now clicks `#pmenu`, counts failing viewports and exits non-zero on failure (10/10 pass).
## Created
- `tests/baseline_v17.py` (repeatable baseline), `tests/v17_b01.py` (17 stability tests; V16 fails 5 of them, V17 passes all), `reports/` (raw JSON of every run, logs), the docs in this package.

# BATCH 02 — Precision touch engine
`Placement.js` is UNCHANGED: a benchmark-free review showed one pure function already shared by preview, ghost and commit (commit uses the last placement the player saw). Its cost measured 0.014 ms avg / 0.1 ms p95 per call, so rewriting it had no evidence behind it.
## Fixed (real bug, found by test)
- **Shake skewed the drag geometry.** The board shake (`#bd` translate, up to 3 px on multi-line clears) was still running when the player grabbed the next piece, and board geometry was measured at that moment. The offset stayed for the whole drag (placement up to ~7 % of a cell off). Test: V16 commits cell [5,4] where the finger is over [5,5]; V17 commits [5,5]. Fix: `cancelShake()` before measuring (shake is cosmetic; the board is at rest during a drag).
## Optimised (measured in the monitor)
- Frames with the same finger position and same geometry skip the placement recompute and the DOM writes (15 of 15 repeated positions skipped in the test).
- Ghost `transform` is written only when the string changes.
- Preview no longer allocates a `Set` and an index array per update (typed array + hoisted array).
## Created
- `src/systems/InputMon.js` Input Performance Monitor (spec 3.4): pointer events received, frames computed, duplicate frames skipped, preview updates, transform writes/skips, event-to-frame latency, placement compute time, preview time, frame gap in continuous movement. Disabled by default (one boolean check); enable with `?perf=1` or `CQInput.enable()`; read with `CQInput.stats()`.
- `tests/v17_b02.py` (14 tests; V16 fails the shake test and has no monitor).
## Not done in B02 (stated, not hidden)
- Pointer capture is already set on the tray slot; pointercancel/blur/visibility/resize/multi-touch were already handled and covered by drag_precision special cases. No additional change was justified.
- Predicted/coalesced pointer events were NOT used: predicted positions would make the preview differ from the drop.
- Hold/release "weight" animation and invalid-drop feedback already exist from V15/V16 and were left as is.

# BATCH 03 — Central animation orchestrator
Game rules, score, combo, rewards, placement math, saved data: UNCHANGED.
## `src/ui/Anim.js` rewritten (old API kept: tween / cancel / countTo / finishAll / stats)
ONE rAF loop and ONE clock for DOM timing and the particle canvas. New: `after(ms,fn,o)` pausable cleanup timer; `timeline(key,[[at,fn]],o)` and `seq(key,[[delay,fn]],o)` sequences (every step fires exactly once, even when flushed early); `drive(key,fn)` per-frame driver; cancel tokens = keys (a new item with the same key replaces the old one); groups (`cancelGroup` drops silently, `flush` completes pending cleanup now); priorities (max 64 live items, overflow FINISHES the oldest lowest-priority item, nothing leaks); `setPaused` (whole clock frozen, zero rAF), `setTimeScale`; everything finishes when the tab hides. Loop exists only while something is active and not paused.
## `src/ui/Fx.js`
Particle/ring/beam loop is now a driver on the Anim clock (no private rAF loop). Pause and time scale apply to it automatically; `Fx.stats().running` is false while paused.
## `src/main.js`
- 8 cosmetic `setTimeout` cleanups moved to `Anim.after` (toast, hit debris, record glow, shake, combo banner, score popup, quick-action label, reject flash).
- `setPz` and `show()` drive `Anim.setPaused` (pause AND "pause -> Home" both resume the clock).
- `start()` (new game / restart) flushes cosmetic leftovers: particles, banners, popups, debris.
## Bugs fixed (found by tests, V16 fails them)
1. Overlapping shakes: the first shake's 300 ms timer cut the second shake short.
2. Restart during effects left particles/banners/popups drawn over the new game for up to ~1 s.
3. Banners/popups kept expiring on wall-clock time while the game was paused.
## Deliberately NOT migrated (9 setTimeout left in main.js)
Pause-panel fade-out (170 ms) and ability-panel close: they must run while the clock is paused. `exec` unlock (380 ms) and hand-shuffle classes: game-flow locks, left alone to protect gameplay. Drag ghost cleanup (70/190 ms), orientation re-layout, hint timeout: input path / not conflicting. CSS keyframes stay in CSS as the brief asks.
## Available but unused
`timeline`/`seq`/`setTimeScale` are covered by tests; no gameplay effect uses a timeline yet (B05 VFX sequences will).

# BATCH 04 — Real 3D crystal engine (board cubes)
Game rules, score, combo, rewards, placement math, saved data: UNCHANGED.
## Created: `src/ui/Crystal3D.js` (raw WebGL2, ~190 lines, no library)
- **Geometry** (built once, shared by every cube, one instanced draw call, 32 triangles): chamfered cube with a faceted gem top (4 facets), 4 bevel facets, 4 corner facets and octagonal side walls.
- **Camera**: mild perspective centred on the board, so cubes toward the edges show a sliver of side wall (real depth; visible in `reports/screens/b04_3d_board_webgl2.png`).
- **Lighting**: key + cool fill + rim/fresnel + studio-box environment reflection + controlled specular + polished edge highlight + wall ambient-occlusion (height gradient) + inner glow. No bloom.
- **Materials** (per colour, game palette kept): blue glossy crystal, emerald polished gem, gold precious metal (metallic reflections), violet rich crystal (strong fresnel/glow), ruby dense gem, cyan frosted crystal (grain, softer specular).
- **Settle animation** on placement (drop-in with overshoot + short light flash), driven by the Anim clock; **render on demand**: the GL loop exists only while something changes (~0.6 s) and the preview "about to clear" highlight (`.clr`) is mirrored onto 3D cubes.
- **Safety**: WebGL2 missing / shader error / context lost / LOW or OFF quality => `body.gl3d` is removed and the V16 sprite cubes show again (CSS fallback), game state untouched. Context restore rebuilds resources and re-uploads all cubes.
- **Resources**: 1 program, 2 buffers (geometry + instances), 1 VAO regardless of cube count; `disable()` frees all of it and returns the canvas to a clean state; stats via `Crystal3D.stats()`.
## Modified
- `Quality.js`: tiers carry `gl` (render-resolution cap, 0 = CSS cubes) and `lite`: high = 3D @ DPR<=2, medium = 3D @ DPR<=1.25 with the lighter shader, low/off = CSS cubes. Applying a level (manual or auto step-down) creates/releases the GL layer.
- `main.js`: attach after the 64 cells exist, `Crystal3D.sync(grid)` at the end of `draw()`, `resize()` on window resize.
- `index.html`: canvas layer between cells (z 0) and effects (z 3); filled-cell sprite art hidden only while `body.gl3d`.
## Bug caught by the V16 regression suite
The idle canvas defaulted to 300x150 px and overflowed the board on 320 px phones (`gameplay_v14` 320x568 check). Fixed with explicit 100% sizing and `display:none` while 3D is off.
## Why no Three.js
No network in this build environment and the brief says no heavy dependencies without justification: this scene needs one instanced mesh and one shader, which is smaller and cheaper than a 600 KB library.
