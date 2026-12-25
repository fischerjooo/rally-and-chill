# Economy playtest

These accelerated game simulations use one-second steps and the actual save, reload, purchase, and promotion logic. They measure three scripted schedules, without predicting player skill, retention or enjoyment. The control is the version at 691ffd9. Arrows connect control and revised figures. A single value means they match at the displayed precision.

- **Active** takes one decision every three seconds for the first hour, including photos and repairs. After that the driver returns for four minutes every four hours on the clock, with the same decision frequency.
- **Occasional** keeps the game open for the first hour and acts every three seconds during the last 45 seconds of each five-minute block. Four-minute visits every twelve hours follow, with one decision every six seconds. This profile skips manual photos and repairs.
- **Unattended** makes no purchases or claims. After an hour of driving the app closes. Each later observation starts from a separate copy of the one-hour save. Intermediate observations cannot renew the offline allowance.
- Both participating drivers use the existing playtest priorities, including affordable upgrades, camera automation, jobs, crew, boost and skills. They wait until after the first hour to ascend, then retire three times and stay in the final season after Legend. The standard runs omit team orders. Each later return is sampled before spending and checked for duplicate progress on immediate reload.

## Lifetime credits

Values include claimed rewards. The wallet can be smaller after purchases and season resets. K, M, B and T denote thousands, millions, billions and trillions. The save limit is 1,000T CR.

| Elapsed | Active | Occasional | Unattended |
| --- | --- | --- | --- |
| 10 s | 10 | 10 | 10 |
| 30 s | 45 | 30 | 30 |
| 1 min | 226 | 60 | 60 |
| 5 min | 8,294 | 554 | 319 |
| 15 min | 1.21M | 17.6K | 1,092 |
| 30 min | 204.37M | 287.01K | 2,541 |
| 1 h | 6.63B | 32.19M | 6,397 |
| 4 h | 10.29B → 10.27B | 119.4M | 15.89K |
| 12 h | 10.52B → 10.49B | 350.07M | 31.7K |
| 24 h | 14.4B → 12.47B | 352.92M → 351.98M | 31.7K |
| 3 days | 26.97T → 4.68T | 469.5M → 400.97M | 31.7K |
| 7 days | 379.08T → 31.19T | 17.95T → 1.42T | 31.7K |
| 30 days | 1000T → 272.81T | 1000T → 63.63T | 31.7K |

## Revised progression

Each entry gives unboosted live CR/s and season / cups. The first season is 1. Rates reflect current wear and fuel. Actual overnight income uses the away fraction and can change as conditions deteriorate.

| Elapsed | Active | Occasional | Unattended |
| --- | --- | --- | --- |
| 10 s | 1 · 1 / 0 | 1 · 1 / 0 | 1 · 1 / 0 |
| 30 s | 2.3 · 1 / 0 | 1 · 1 / 0 | 1 · 1 / 0 |
| 1 min | 4.46 · 1 / 0 | 1.05 · 1 / 0 | 1.05 · 1 / 0 |
| 5 min | 29.93 · 1 / 1 | 9.25 · 1 / 0 | 1.18 · 1 / 0 |
| 15 min | 2,051.74 · 1 / 2 | 39.35 · 1 / 1 | 1.42 · 1 / 0 |
| 30 min | 69.68K · 1 / 2 | 402.21 · 1 / 2 | 1.79 · 1 / 0 |
| 1 h | 528.37K · 1 / 3 | 11.66K · 1 / 3 | 2.51 · 1 / 0 |
| 4 h | 423.09K · 1 / 3 | 18.9K · 1 / 3 | 3.87 · 1 / 0 |
| 12 h | 28.5K · 2 / 3 | 23.69K · 1 / 3 | 5.95 · 1 / 0 |
| 24 h | 162.56K · 3 / 4 | 44.27 · 2 / 1 | 5.95 · 1 / 0 |
| 3 days | 15.08M · 4 / 8 | 530.65 · 4 / 4 | 5.95 · 1 / 0 |
| 7 days | 20.19M · 4 / 8 | 5.21M · 4 / 8 | 5.95 · 1 / 0 |
| 30 days | 37.5M · 4 / 8 | 5.86M · 4 / 8 | 5.95 · 1 / 0 |

## Timing and return on investment

Elapsed times use hours, minutes and seconds. A dash means the milestone did not occur. Payback is price divided by additional unboosted drive income, assuming constant conditions and no resets. Indirect benefits such as fuel, photo income and speed are excluded.

| Milestone | Active | Occasional |
| --- | --- | --- |
| First part | 00:00:12 | 00:04:15 |
| First job | 00:00:42 | 00:04:18 |
| Rookie | 00:04:18 | 00:09:15 |
| First reset | 04:00:06 | 12:00:18 |
| First Legend | 48:00:06 | 84:00:12 |

| Revised active opening | Time | Price in CR |
| --- | --- | --- |
| engine L1 | 00:00:12 | 12 |
| engine L2 | 00:00:24 | 16 |
| engine L3 | 00:00:36 | 28 |
| engine L4 | 00:00:45 | 50 |
| engine L5 | 00:00:51 | 80 |
| navigator L1 | 00:01:12 | 32 |

| At one hour | Part levels | Best next direct return | Cost in CR | Gain in CR/s | Payback in seconds |
| --- | --- | --- | --- | --- | --- |
| active | 167 | navigator | 1,522,364,161 | 12,287.6 | 123,894.36 |
| occasional | 77 | navigator | 16,448 | 647.77 | 25.39 |
| unattended | 0 | engine | 12 | 1.63 | 7.36 |

## Team order comparison

This separate one-hour occasional run accepts a team order when Journey recommends it. Preview and confirmation use two decision slots and pay normal part prices. Ratios compare lifetime credits against the corresponding active profile.

| One-hour measure | Control | Revised |
| --- | --- | --- |
| Ordinary earnings gap | 206.0× | 206.0× |
| Team orders accepted | 0 | 12 |
| Levels from orders | 0 | 52 |
| Occasional CR with orders | 32,189,303 | 143,535,827 |
| Gap with orders | 206.0× | 46.2× |
| Cups with orders | 3 | 3 |

## Day 30

The schedules continue after Legend to expose runaway rewards and exhausted upgrade choices. These late figures describe continued play in one season. Further resets would change them.

| Profile | Wallet CR | Part levels | Crew trips | Credits at limit | Away cap |
| --- | --- | --- | --- | --- | --- |
| active | 272,320,969,678,468 | 186 | 64,842 | no | 24 h |
| occasional | 62,919,192,082,761 | 186 | 59,997 | no | 24 h |
| unattended | 31,698 | 0 | 0 | no | 8 h |

To repeat the revised simulation, run `node scripts/economy.cjs > economy.json` from the repository root. Rendering and physical input require separate browser or device tests.
