# Economy simulation, Batch 07 vs Batch 05
Same assumptions as ECONOMY_SIMULATION_BATCH06.md (synthetic players, 500 games per profile, Undo and Hint only). Pending rewards are collected whenever the wallet has room. sentToPending = reward energy per game that first had to wait. Wallet balance, mission completion rate and time-to-complete were not measured.

| profile | cfg | play | mission | spent | 40% | 75% | undo | hint | capPlay | sentToPending | unclaimedPerDay |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beginner | B05 | 24.85 | 0 | 11.99 | 24 | 2 | 0.91 | 1.21 | 0.01 | 0 | 0 |
| beginner | B07 never claims | 25.81 | 0 | 12.55 | 24 | 4 | 0.91 | 1.22 | 0.1 | 0 | 0 |
| beginner | B07 + missions | 26.08 | 2.38 | 13.81 | 26 | 4 | 0.92 | 1.25 | 0.1 | 0.07 | 0 |
| casual | B05 | 51.72 | 0 | 30.49 | 47 | 8 | 0.92 | 1.64 | 0.54 | 0 | 0 |
| casual | B07 never claims | 54.44 | 0 | 31.92 | 47 | 14 | 0.92 | 1.67 | 1.28 | 0 | 0 |
| casual | B07 + missions | 54.19 | 3.84 | 34.6 | 50 | 17 | 0.93 | 1.72 | 1.47 | 0.25 | 0 |
| experienced | B05 | 182.24 | 0 | 126 | 96 | 84 | 1.34 | 3.34 | 110.93 | 0 | 0 |
| experienced | B07 never claims | 184.52 | 0 | 126.71 | 96 | 87 | 1.35 | 3.36 | 137.39 | 0 | 0 |
| experienced | B07 + missions | 179.28 | 10.24 | 129.25 | 97 | 88 | 1.37 | 3.38 | 143.54 | 5.02 | 0 |
| advanced | B05 | 219.66 | 0 | 156.57 | 99 | 95 | 1.61 | 3.6 | 321.66 | 0 | 0 |
| advanced | B07 never claims | 220.84 | 0 | 157.42 | 99 | 96 | 1.62 | 3.61 | 368.77 | 0 | 0 |
| advanced | B07 + missions | 213.25 | 10.34 | 158.94 | 99 | 96 | 1.64 | 3.62 | 379.48 | 6.49 | 0 |
PASS energy always 0..100
