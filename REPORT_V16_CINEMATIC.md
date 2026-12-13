# CRYSTAL QUEST V16 — Gameplay & Cinematic Upgrade (built on V15 Precision Control)

## Reference video (1000041008.mp4) — what was taken from it
Gold/colour bevelled blocks, gold sparks streaming along a cleared line, a glowing line that is about to complete, floating "+180" text, "Great +1560" praise with pink glow, a glowing heart around big scores, rising green motes. Used as feel reference, not copied.

## Audit findings (V15, verified in code)
- Strengths: single placement source (Placement.js), pointer events, canvas FX already capped, grid is the truth (effects never touch it).
- Weaknesses found: FX used per-frame `filter()` allocations and per-beam gradients; no quality tiers; score changed instantly; no record effect; no pickup/reject sounds; Audio had no polyphony limit; cleared-cell debris (DOM) was unconditional.
- Measured hitches in headless Chromium come mostly from the DOM debris of a big clear (up to 64 animated nodes) — now thinned on Medium/Low.

## What V16 adds
- `src/systems/Quality.js`: High / Medium / Low / Off + Auto (device hints, then steps DOWN only if effect frames average > 27 ms). Settings has an EFFECTS row (persisted in `cq.cfg.fx`). Controls are identical on every tier.
- `src/ui/Anim.js`: one central rAF scheduler; keyed tweens (a new tween replaces the old one on the same element), finishes instantly when the tab is hidden or Reduce Motion is on; used for the animated score counter (always ends exactly on the engine score).
- `src/ui/Fx.js` rewritten: fixed object pools (160 particles / 24 rings / 24 beams / 24 bolts), no per-frame allocations, quality-scaled caps (140/70/24/0), loop runs only while something is alive, cleared on tab hide. New effects: placement shockwave + sparks, gold sparks along cleared lines, green/gold rising motes on combos (gold at x5+), record burst.
- Gameplay feel: pickup lift on the tray piece, gloss highlight on every block (static pseudo-element, no cost per frame), valid/invalid ghost tint (V15), reject sound + shake, praise text (Great / Excellent / Amazing at 150 / 300 / 600+ points, same score rules), screen flash on 3+ lines and combo x4+, NEW RECORD effect once per game when the best score is passed, short shake (off on Low/Off and Reduce Motion).
- Audio: new pick / reject / great / record sounds; per-sound throttle and max 16 simultaneous tones.
- Score rules, combo rules, grid logic and placement math are untouched.

## Test results (all executed)
- Node suites: engine, placement (19), session, abilities (43), combo (19), economy (25), v14 (32), progress, weekly/skill — all pass.
- Drag precision in Chromium (mouse + CDP touch, 5 viewports, 19 shapes, preview == ghost == commit): all chunks 0 failures; special cases (cancel, multi-touch, outside, flick, resize, double pointerup) 11/11.
- New `tests/fx_v16.py`: 40/40 — caps per tier, effects finish and loop stops, no leaked DOM/tweens, grid cleared identically with effects Off, score identical with effects Off, flash on 3-line move, record fires once, Reduce Motion, settings button persists.
- Legacy UI suites: gameplay_v14 48/48, combo_ui 76/76, economy_ui, eab_ui, abilities_ui, pause_panel pass. (When 3 browser suites were run in parallel on this 1-core container, one run showed 74/76 and one a 70 px screenshot diff; both passed when re-run alone — load flakiness, not a code change.)
- Fix found by testing: intro timer now starts when the ghost is created (was measured from before DOM work, which showed under load).

## Performance, V15 vs V16 (headless Chromium, 10 clears, 1-core container, software rendering)
| build | CPU | avg FPS | min FPS | p95 frame | drops >33ms | input med / p95 | max particles | heap delta |
|---|---|---|---|---|---|---|---|---|
| V15 | x1 | 53.6 | 10.0 | 33.3 ms | 23 | 6.1 / 36.2 ms | 76 | 719 KB |
| V16 High | x1 | 54.4 | 6.0 | 33.3 ms | 18 | 4.5 / 34.9 ms | 91 | 879 KB |
| V16 Medium | x1 | 55.8 | 8.6 | 16.8 ms | 15 | 4.5 / 40.1 ms | 51 | 815 KB |
| V16 Auto (picked Low here) | x1 | 57.0 | 15.0 | 16.8 ms | 7 | 5.1 / 54.9 ms | 20 | 875 KB |
| V15 | x4 | 27.9 | 2.1 | 83.4 ms | 173 | 9.1 / 88.2 ms | 76 | 782 KB |
| V16 High | x4 | 30.0 | 2.9 | 83.4 ms | 160 | 9.5 / 91.4 ms | 91 | 852 KB |
| V16 Medium | x4 | 26.2 | 1.6 | 116.6 ms | 177 | 9.3 / 92.7 ms | 51 | 852 KB |
| V16 Auto (Low) | x4 | 31.5 | 4.3 | 83.3 ms | 154 | 8.2 / 62.3 ms | 19 | 785 KB |
Reading: V16 High draws more effects than V15 (91 vs 76 particles) at about the same frame rate; Low is the smoothest. Numbers are noisy (shared single-core software renderer) and are NOT phone numbers. Heap growth is similar in both and not a leak signature (measured after GC over 10 clears).

## Not done / limits
- No physical Android phone was available; touch was tested with Chromium emulation only.
- "3D" blocks are CSS depth (gloss, lift, glow), not WebGL — chosen for performance.
- No zoom camera effect (the brief says avoid zoom while dragging; it was left out). The glowing heart was replaced by a gold/pink glow on the score + NEW RECORD banner.
- Animation engine covers the score counter and keyed tweens; existing CSS keyframe animations (combo banner, shake, snap) were kept as they are cheap transform/opacity effects.
- `home_v3.py` still prints no summary.
