# V17 technical architecture (audit of V16, BATCH 00)
Scope: files actually read: main.js (drag, pause, lifecycle, timers), Fx.js, Anim.js, Quality.js, Audio.js, build.mjs, tests. GameEngine/Progress/Session internals were run through their tests but not line-audited.
## Structure
Build = `build.mjs` concatenates src/*.js (non-module, shared globals E, Fx, Quality, Anim, Sound) + 3 locale JSONs + base64 assets into one `dist/index.html` (~10 MB). Verified: rebuilding V16 reproduces the uploaded HTML byte-for-byte.
- Logic: engine/{Board,Piece,PieceGenerator,Placement,Combo,Hint,GameEngine}. Grid is the single truth; effects never read/write it. Placement.js `calculatePlacement` + `commitPlacement` are the only placement math.
- Drag: pointerdown on tray slot -> window pointermove (passive) stores last coords -> ONE rAF per frame computes `calculatePlacement`, updates preview only when the cell key changes, sets ghost transform. Commit uses the last placement the player SAW (`cur`), not a recompute. Cleanup removes all 8 listeners in `end()`; handles pointercancel, blur, visibilitychange, lostpointercapture, resize.
- Effects: Fx.js = one canvas, fixed pools (160 particles/24 rings/24 beams/24 bolts), loop only while something is alive. Anim.js = one rAF scheduler (score counter tweens). Quality.js = tiers high/med/low/off + auto (steps down only). Cheap CSS keyframes remain for banners/shake/snap.
- Audio: WebAudio oscillators, max 16 live tones, per-sound throttle, music = setInterval 600 ms.
- Persistence: localStorage via Storage/Session (schema v2) / Progress; saves on placement, pause, pagehide/visibilitychange.
## Loops / timers (measured, V16)
Idle game: 0 rAF, 1 interval (music). Effects: 1 Fx loop. Drag: 1 loop. Short setTimeouts for ghost cleanup (70/190 ms), pause fade (170 ms), toasts, hints (6 s) — all finish.
## Risks found
1. HIGH (fixed B01): Fx loop spun rAF while paused. 2. MEDIUM (fixed B01): music timer + AudioContext active in background. 3. LOW (fixed): canvas reset on same-size resize. 4. OPEN: single global namespace/no modules makes the planned Three.js layer (B04) need a clean boundary; WebGL must stay optional. 5. OPEN: no real-device data.
