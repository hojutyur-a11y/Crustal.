# Batch 06 (core)
Implemented: combo bonus energy (highest tier only; Perfect +30), 7 missions with capped one-time claim, daily reset by device local date, statistics, 6 achievements, progress storage (localStorage `cq.progress`, v1; seeds best/games from `cq.stats`), AR/EN/FR.
Rules: claiming clears undo history. Claim is disabled at 100 energy and after game over. Moves in a pre-Batch-06 saved game are not back-counted.
Tests: see chat summary; new tests/progress.test.mjs. Old energy assertions in combo/economy/combo_ui tests were updated for the new bonus.
Not done: transaction log, completion notification/reward animation, energy gain/spend feedback, skill missions without Undo/Hint, total time played, daily countdown, performance and IndexedDB tests, separate reports.
