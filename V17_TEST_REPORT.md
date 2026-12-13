# V17 test report — BATCH 00 + 01 (all runs executed in this session, headless Chromium)
| Suite | Result on V17 |
|---|---|
| Node: engine 19, abilities 43, combo 19, economy 25, v14 32, progress, migration, weekly/skill | all pass |
| tests/v17_b01.py (new, 17) | 17/17 (V16: 12/17, fails the 5 pause/background checks) |
| fx_v16.py | 40/40 |
| gameplay_v14.py | 48/48 |
| pause_panel.py | 188/188 |
| combo_ui.py | 76/76 |
| economy_ui.py | 33/33 |
| abilities_ui.py | 121/121 |
| eab_ui.py | 207/207, 1 skipped (supplied PNG absent) |
| home_v3.py (fixed) | 10/10 viewports |
| drag_precision.py --quick | PARTIAL: 2,061 checks, 0 failures; timed out before finishing (not complete) |
Not run / not possible: real Android device, audio output quality, remaining drag_precision chunks.
Performance: see V17_PERFORMANCE_RESULTS.json (3 runs per build). Proven: paused rAF 121 -> 0, background audio suspended. Everything else: no measurable difference.

# BATCH 02 test results (build after B02, all executed)
| Suite | Result |
|---|---|
| Node suites (engine 19, abilities 43, combo 19, economy 25, v14 32, progress, migration, weekly/skill) | all pass |
| tests/v17_b02.py (new) | 14/14 (V16 fails the shake-geometry test; no monitor) |
| tests/v17_b01.py | 17/17 |
| drag_precision.py full, 5 viewports + special cases (mouse and CDP touch; preview == ghost == commit) | 7,987 checks, 0 failures (tall 4544, small 1370, tiny 686, mid 688, tablet 688, special 11) |
| fx_v16 40/40, gameplay_v14 48/48, pause_panel 188/188, combo_ui 76/76, economy_ui 33/33, abilities_ui 121/121, home_v3 10/10 | all pass |
| eab_ui | NOT re-run after B02 (207/207 on B01; code path untouched) |
Not possible: real Android device.

# BATCH 03 test results
| Suite | Result |
|---|---|
| tests/v17_b03.py (new) | 23/23. On V16 the 3 comparable integration checks fail (shake overlap, restart leftovers, banner frozen on pause); the unit checks need the new API |
| Node suites | all pass |
| v17_b01 17/17, v17_b02 14/14, fx_v16 40/40, gameplay_v14 48/48, pause_panel 188/188, combo_ui 76/76, economy_ui 33/33, abilities_ui 121/121, home_v3 10/10 | all pass |
| drag_precision (5 viewports + special) | see final line of this section |
| eab_ui | not re-run after B02/B03 (207/207 on B01) |
Measurement note: the "avg FPS" in scenario B was 77 on V16/B01/B02 because it timestamps every rAF callback and two loops (Fx + Anim) ran interleaved in a 60 Hz headless page; with one loop it reads 60.0. p99 frame time is 16.8 ms in both. This is a measurement artifact, not a speed-up.
drag_precision after B03 (executed, same chunks as B02): phone-tall 4544, phone-small 1370, phone-tiny 686, phone-mid 688, tablet 688, special 11 = 7,987 checks, 0 failures.

# BATCH 04 test results (all executed)
| Suite | Result |
|---|---|
| tests/v17_b04.py (new, SwiftShader WebGL2) | 23/23: GL init + resource counts, one shared 32-tri geometry/1 draw call, per-colour hue from rendered pixels, 6 distinct materials, render-on-demand (0 rAF idle), 0 rAF paused, line clear with 3D on, LOW/MED/HIGH tiers, context loss -> CSS fallback -> restore (cubes re-uploaded), 40 quality switches + 20 restarts with constant GPU resources and one canvas, no-WebGL2 fallback fully playable |
| Node suites | all pass |
| v17_b01 17/17, v17_b02 14/14, v17_b03 23/23, fx_v16 40/40, gameplay_v14 48/48, pause_panel 188/188, combo_ui 76/76, economy_ui 33/33, abilities_ui 121/121, home_v3 10/10 | all pass |
| drag_precision after B04 | phone-small 1370 + phone-mid 688 = 2,058 checks, 0 failures (phone-tall/tiny/tablet not re-run after B04; they passed after B03; B04 does not touch the input path) |
| eab_ui | not re-run (207/207 on B01) |
Failures found and handled during B04: (1) real regression, fixed: idle canvas overflowed 320 px screens (gameplay_v14); (2) test assumption, corrected: the B03 "loop stops" check now waits for the 3D layer's 0.6 s settle window.
Visual check: `reports/screens/b04_3d_board_webgl2.png` (looked at; beveled faceted cubes, visible side walls at the board edges, distinct materials).
Not measured: GPU frame time/battery/thermal on real devices.
