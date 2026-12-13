# Economy simulation, Batch 06 vs Batch 05
Result: no tuning applied. Ability use rises only slightly; limits and prices unchanged.

Assumptions: 4 synthetic profiles (move-picking as in economy_sim.mjs), 500 seeded games each, 5 games per day; help requested when 6 or fewer legal moves remain (Hint, then Undo); only Undo and Hint are used (no Blast, Shuffle, Rescue, Prism, so cap overflow is overstated); missions claimed as soon as enabled. "combo only" equals a player who never claims. Values are per-game averages; 40%/75% = share of games reaching that energy; unclaimedPerDay = claimable rewards left at day end. Not validated with real players.

Run: node tests/economy_sim_b6.mjs <batch05-project>

| profile | cfg | play | mission | spent | 40% | 75% | undo | hint | capPlay | capMission | unclaimedPerDay |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beginner | B05 | 24.85 | 0 | 11.99 | 24 | 2 | 0.91 | 1.21 | 0.01 | 0 | 0 |
| beginner | B06 combo only | 25.81 | 0 | 12.55 | 24 | 4 | 0.91 | 1.22 | 0.1 | 0 | 0 |
| beginner | B06 + missions | 26.08 | 2.31 | 13.66 | 26 | 4 | 0.92 | 1.25 | 0.1 | 0.07 | 0 |
| casual | B05 | 51.72 | 0 | 30.49 | 47 | 8 | 0.92 | 1.64 | 0.54 | 0 | 0 |
| casual | B06 combo only | 54.44 | 0 | 31.92 | 47 | 14 | 0.92 | 1.67 | 1.28 | 0 | 0 |
| casual | B06 + missions | 54.22 | 3.72 | 34.6 | 50 | 17 | 0.93 | 1.72 | 1.47 | 0.12 | 0 |
| experienced | B05 | 182.24 | 0 | 126 | 96 | 84 | 1.34 | 3.34 | 110.93 | 0 | 0 |
| experienced | B06 combo only | 184.52 | 0 | 126.71 | 96 | 87 | 1.35 | 3.36 | 137.39 | 0 | 0 |
| experienced | B06 + missions | 179.42 | 9.88 | 129.17 | 97 | 88 | 1.37 | 3.38 | 143.4 | 0.36 | 0 |
| advanced | B05 | 219.66 | 0 | 156.57 | 99 | 95 | 1.61 | 3.6 | 321.66 | 0 | 0 |
| advanced | B06 combo only | 220.84 | 0 | 157.42 | 99 | 96 | 1.62 | 3.61 | 368.77 | 0 | 0 |
| advanced | B06 + missions | 213.36 | 10.05 | 158.94 | 99 | 96 | 1.64 | 3.62 | 379.31 | 0.29 | 0.01 |
PASS energy always 0..100
