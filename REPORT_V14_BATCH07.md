# Batch 07 (Phase Zero fixes)
## Changelog
- Rewards over the 100 cap are kept as pending (ID + source) and collected later.
- Combo-bonus energy no longer includes line energy; lines and Perfect Clear counted separately.
- Added abandoned games; average now uses completed games only.
- Combo Master now needs 4 consecutive clearing moves (before: any tier of level 4+, so a Perfect Clear unlocked it). Earlier unlocks are kept.
- npm test now includes economy, v14 and progress tests.
## Tests
npm test and progress/migration tests passed. UI: economy_ui 33/33, gameplay_v14 48/48, abilities_ui 121/121, pause_panel 188/188, combo_ui 76/76, eab_ui 207/207 (1 skipped). Other legacy scripts not run. progress test assertion updated (lost -> pending).
## Migration (localStorage cq.progress)
Claims, achievements and totals kept. The old mixed combo counter restarts at 0. Rewards already lost in Batch 06 were not recorded and cannot be restored. New average starts from new completed games. IndexedDB not tested.
## Not implemented
Full transaction ledger, weekly/skill/special missions, achievement tiers and rewards, notifications, charts, game history, playtime, UI redesign, performance measurements. The Batch 07 brief received was cut off in section 15.
