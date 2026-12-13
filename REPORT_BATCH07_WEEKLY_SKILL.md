# Weekly missions and skill challenges (report, tests, migration, changelog)
## Implemented
6 weekly missions, 8 one-time skill challenges, Daily/Weekly/Skill tabs, weekly summary, claim highlight, dot on the mission button when a reward is ready, AR/EN/FR. Definitions: PG_WEEKLY, PG_SKILL, PG_RUN_SCORE in Progress.js. The 4 earlier permanent missions stay under Daily.
## Rules
- Week: Monday 00:00 to Sunday end, device local time. Missed weeks are skipped; completed unclaimed rewards are kept.
- Clock: day and week only move forward (fixes daily reset on clock rollback). Offline time cannot be verified: moving the clock forward starts new periods early, and they stay until real time catches up.
- Progress is derived from the per-game record (no separate event bus or event IDs); re-processing a game replaces its record. Undo removes that move's progress; claiming a reward ends undo for earlier moves.
- Nothing before this update counts toward weekly or skill progress. A game spanning Monday counts its completion and score in the new week.
- Personal best needs an earlier completed game. Consistency: 3 consecutive games above 300; an abandoned game resets it.
- Claim is disabled after game over (claim in the next game).
## Tests
npm test (includes weekly_skill) passed. UI: economy_ui 33/33, gameplay_v14 48/48, abilities_ui 121/121, pause_panel 188/188, combo_ui 76/76, eab_ui 207/207 (1 skipped); the Arabic reward-label fix was made after these and checked by build and screenshot script only. Other legacy scripts not run.
Headless desktop timing: panel render ~0.4 ms, progress sync ~0.05 ms. No real device, low-end simulation, tablet/desktop layout or IndexedDB test.
## Migration
Same key (cq.progress); new fields are added, existing claims, pending rewards, achievements and totals kept.
## Balance
W02, W06 and W05 are out of reach or rare for beginner/casual players (see MISSION_BALANCE_REPORT_BATCH07.md). Values left as specified.
## Not included
Per-card expiry date and activation date, locked state other than Personal Champion, separate report files.
