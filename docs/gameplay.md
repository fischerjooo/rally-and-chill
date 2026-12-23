# Rally Rama career design and playtest notes

The car should still be pleasant to watch after twenty minutes without touching the screen. A player with thirty seconds to spare should find something useful to do, see what changed on the car and be able to leave halfway through. The road keeps moving behind the garage. One small marker on the CR display points into the roadbook.

## Decisions at different speeds

| Time available | A decision to make | Immediate feedback | What carries forward |
| --- | --- | --- | --- |
| Seconds | Switch to the cockpit, steer a bend, time a postcard or tap for a burst | The wheel follows input, the car recenters and a well-timed shot fills boost | A print, a star or progress on a job |
| A minute | Spend on engine power, save for the dash cam or repair a worn part | The model, health indicator and income rate change | New earning power or automatic photos |
| Under a minute | Practice or spend 1–3 bolts in [Rally](rally.md) | Split gates, shoulder penalties and a finish time | Course unlocks, personal bests, paid prizes and clean kits |
| Several minutes | Track a stage, dispatch a crew, bank bolts for a cup or improve the workshop | Requirement bars, a crate and a new race plate | Skills, automation and a season bonus |
| An evening | Retire as soon as the car unlocks or push for Legend | A review shows the next car, medals, losses and keepsakes | Permanent tuning, a new model and a harder next season |
| Overnight | Leave a distance stage active, send a long trip and fit Alpine | Return message shows CR and distance, stage and crate stay ready | Spend on the next visit, with no deadline to claim |

### The first drive

An engine costs 12 CR at the initial 1 CR/s. A repair appears after 15 seconds. The driver can keep watching, try the pit, or start a postcard album. At 90 lifetime CR the dash cam becomes available for 65 CR. At 220 lifetime CR the crew accepts a trip. A recon takes two minutes before tuning. Collect its crate before dispatching again, or invest in Relay to repeat trips.

Each unique pairing of a station and route gives one of 160 prints. Manual shots can earn stars and a combo. An automatic camera takes a shot every 24 seconds at level one and every four seconds at level six while driving. Pinned scenery and a fixed station produce duplicates. Change one or use the route tour and Auto DJ. The Jobs shortcut takes a driver short on prints directly to the dash cam when it unlocks.

### What keeps a check-in useful

The wallet pays for upgrades. Lifetime CR gates access to parts, radio and roads even after spending or retirement. Season CR sets the rank, starting at 50 and multiplying thresholds by 2.04. Three completed jobs, five prints or five crew trips also give one skill point each. This leaves an experienced photographer with some points to spend on a fresh build. Jobs pay CR and one bolt. The interesting early trade is spending bolts on the workshop now or keeping enough to buy the next cup.

The charge boost and the short tap burst are separate. A regular boost starts at twice normal income for 15 seconds. Events reward a player who saves a charge or steers on cue. Ignoring events never strands the car. Wear can reduce drive income by at most 40%. Repairs restore output and advance the repair crew. A miss can be retried without losing earlier steps.

### Stages

Track one through **CR → Stages**. Partial progress stays with each stage when switching. Once full, a stage waits for a claim and accrues no overflow. A claim pays one kit plus the rewards below. CR uses the current base rate and job payout multiplier, rounded up. Repetition raises goals every two clears, with counts rounded up and capped.

| Stage | First goal | Maximum goal | Base pay in seconds | Bolts |
| --- | --- | --- | --- | --- |
| Long Road | 4 km driven, including away | 8 km | 55 | 3 |
| Golden Hour | 5 perfect manual shots | 9 | 30 | 2 |
| Pace Setter | 2 road event or paid Rally wins | 4 | 85 | 5 |
| Service Park | 2 completed repair tests | 4 | 65 | 4 |

### Idle and away play

The foreground simulation advances the road, income, wear, station and route mastery, auto photos and learned automation. A return from a hidden or closed game settles elapsed time once. Pause stops credit. A sleep timer can shorten the credited interval.

- Base away income is 35% of drive production including wear. The roof rack, Reserve, logistics, Endurance and Alpine raise it to at most 100%. The time cap starts at eight hours and can reach 24.
- The car covers one third of the selected pace while away. At Relax that is 92 / 3 km per hour, or 245.3 km over eight hours. Distance applies after income so a long absence cannot raise its own payout.
- Distance counts toward the job, selected Long Road stage and season. The crew can finish trips. Away time creates no photographs, perfect shots, wins or repaired parts. The player chooses when to buy cups, claim stages and retire.

## Buying a cup

Distance, distinct prints and trips qualify a driver. Only the listed bolts and wallet CR are spent. Every cup adds 0.25 to the season multiplier, so eight cups give 3× base income before other bonuses.

| Cup | km | Prints | Trips | Bolts | CR |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rookie | 4 | 3 | 0 | 1 | 1,000 |
| Club | 10 | 7 | 1 | 3 | 25,000 |
| Touring | 20 | 14 | 2 | 6 | 180,000 |
| Sport | 36 | 24 | 4 | 9 | 1,000,000 |
| Pro | 60 | 38 | 7 | 16 | 7,500,000 |
| Expert | 95 | 53 | 12 | 24 | 50,000,000 |
| Elite | 145 | 75 | 16 | 36 | 330,000,000 |
| Legend | 210 | 100 | 24 | 60 | 1,500,000,000 |

## New Game+ and the choice to stay

The minimum cup count starts at three and rises by one per reset until it reaches eight. The player can stay in a completed season. The first three retirements unlock different bodywork and a different way to play. Switching unlocked cars is free and keeps wear and installed upgrades.

| Car | Available | Identity | Specialty |
| --- | --- | --- | --- |
| Works | Start | Original rally coupe | 15% extra base income in New Game+ |
| Club | Season 2 | Gold and red, box arches and splitter | 50% extra photo income |
| Alpine | Season 3 | Raised blue hatch, guard and lamps | 20 percentage points of away income |
| Evolution | Season 4 | Teal wide body, diffuser and high wing | Adds 0.8 to the boost multiplier |

A reset gives one medal, one per cup above the minimum, one per three stage clears up to three, and two for Legend. From season four a sponsor offers two more medals for clearing the featured stage twice. The order repeats through Pace Setter, Long Road, Golden Hour and Service Park. A sponsor never blocks retirement.

A first-season driver with three cups and six stages can retire for three medals. Staying to Legend and clearing nine stages earns eleven. Permanent tuning costs one medal per level for the first three levels, then one more per group of three levels.

- **Power** adds 0.15 per level to the career multiplier, up to 20 levels. The multiplier begins at 1 and also adds 0.35 times the square root of completed seasons. Works applies its own factor afterward.
- **Endurance** adds an hour and four percentage points of away rate per level up to eight levels, subject to the time and income caps.
- **Pit crew** reduces trip duration by four percentage points per level up to ten levels. This combines multiplicatively with Scout.

### The reset boundary

The review puts confirmation on the opposite side from the button that opens it. Cancel leaves the season intact. The game writes a new save before switching the active car. If writing fails or another tab owns a newer save, the current season stays in memory. An older tab cannot overwrite the retired season on its next autosave.

| Kept | Restarted |
| --- | --- |
| Lifetime earnings, album and prints, station and route mastery, music and drive preferences | Wallet, season earnings, distance and time, active boosts and charge |
| Repair experience and crew level, permanent tuning, models and medals | Part upgrades, paint, wear, kits, active tasks and road events |
| Retired cup tally, best season time and previous unlocks | Skill builds, bolts, workshop, jobs, cups, stage counters, trips and unclaimed crates |

## Balance experiments for v1.4

Run `npm run playtest` for JSON, or `node scripts/playtest.cjs > artifacts/playtest.json` after building. Set `PLAYTEST_HZ=10` to check sensitivity to update frequency or `PLAYTEST_SEASONS=8` to exercise the full endgame. The Validate workflow archives the default report. The runner loads the actual game scripts with a virtual clock and browser storage. It starts with empty saves and earns resources through game actions. Browser tests separately seed late milestones to check the UI in a reasonable time.

### Policies and limitations

- **Active** allows one successful action every three seconds, including each step of a repair. It attempts a photo every 15 seconds when possible and a repair every two minutes. It prioritizes claims, recon, Relay and affordable parts while reserving bolts for the next cup. It accepts a normal repair completion. It does not aim for perfect timing or manually steer every event.
- **Check-in** uses the last 45 seconds of each five-minute interval, one action every three seconds. It skips manual photos and repairs. **Unattended** takes no actions. Each policy continues the first season for an hour, then closes the game for eight hours and reloads twice to check that the return only pays once.
- **Short visits** uses six three-minute drives, twelve hours apart, interacting only in the first 45 seconds of each visit. One version buys the dash cam as soon as the policy allows. The other follows the standard spending order.
- **Early retirement** follows the active policy, takes New Game+ when eligible, spends on Power and reopens the save each season. All policies use Long Road and the starting pace. Budgets cover individual decisions but exclude menu navigation time and mistakes.

These are deterministic examples. They measure reachability and pacing under specific strategies. They cannot establish how enjoyable a real player finds the game, how fast they learn it or how often they return.

### First season at one simulated update per second

| Milestone | Active | Check-in |
| --- | ---: | ---: |
| First purchase | 0:12 | 4:48 |
| First stage claim | 2:36 | 4:15 |
| Rookie | 2:39 | 14:18 |
| Club | 6:39 | 19:18 |
| Touring, reset available | 12:57 | 29:18 |
| All ten routes | 11:14 | 39:15 |
| All sixteen stations | 11:45 | 41:57 |
| Longest gap between completed milestones | 1:33 | 4:18 |

At one hour the active driver had six cups, 98.2 km, 133 prints, 40 trips, 14 stage claims and 1% wear loss. The check-in driver had five cups, 95.6 km, 100 prints, 37 trips, 12 claims and 40% wear loss. An unattended new car earned 4,354 CR and covered 90.2 km. Starting closed for eight hours gave 6,118 CR and 245.3 km. Neither of the latter two bought cups or made photos.

The short visits exposed a bottleneck. A player prioritizing the dash cam reached four cups and 31 distinct prints in six visits. A player delaying it had over 74 million lifetime CR, five distinct prints and no cups. This drove the Jobs shortcut and the cup hint about route and FM pairs. A player who spends on the wrong thing can change course without resetting.

### Longer runs and control checks

The first three early retirements occurred at **13:00, 35:06 and 1:11:45** cumulative time. The ten-update run reached them at 12:45, 35:03 and 1:11:39. The small differences come from event and camera timing. In the eight-reset run the next five retirements came at 2:09:39, 3:37:45, 5:45:30, 7:53:12 and 10:00:54. The album filled by the fifth. At the eight-cup threshold, 210 km became the main constraint. Seasons took about 128 minutes each. Offline distance, a faster pace and rotating sponsor goals give alternatives to repeating the same foreground routine.

A separate control-driven simulation ran at 20 updates per second on 320×568, 390×844, 844×390 and 1280×720 layouts. It aimed at the first green photo window after each cooldown, used road prompts and steering keys, and allowed roughly three seconds per repair gesture plus the starter hold. Starting each challenge on a fresh save gave the following elapsed times.

| Stage | First claim | Third claim |
| --- | ---: | ---: |
| Golden Hour | 26 s | 1 min 34 s |
| Pace Setter | 1 min 8 s | 9 min 10 s |
| Service Park | 1 min 22 s | 9 min 27 s |

A skilled photographer can earn stage medals quickly by repeating a shot. The album still rewards exploration. Test this trade again if changing the shutter cooldown or automatic star skill.

## Human playtest plan

Use fresh beta saves for the first two sessions and a disposable progressed save for the third. Record actions, time, missed targets, unexpected outcomes and the player's own description of the next goal. Avoid giving directions until they get stuck.

1. **Discovery, five minutes.** Ask the player to try a different camera, improve the car and find the next goal. Look for an unprompted return from cockpit, a purchase in the first minute and a correct explanation of the first cup. Count accidental bursts after steering.
2. **Relaxation, thirty minutes.** Leave the game running and allow 45-second visits every five minutes. Ask what changed after each absence. Check that the player can find the dash cam, recognize wear and get a first cup without doing a repair. Record the longest interval where no useful action seems available.
3. **Commitment, one season boundary.** Ask the player to predict what they would lose, then cancel. Confirm only on the disposable save. Ask them to identify a visible change, explain the new car's advantage and choose a medal upgrade. Any unintended reset or missing keepsake blocks release.
4. **Return, next day.** Compare the driver's expected earnings, mileage and crate with actual values. Check that a second launch pays nothing extra. Ask which car and objective they would choose next and why.

For each session, collect separate 1–5 ratings for calm, control, clarity and desire to play again. Investigate any score below three alongside the recorded action. Report real responses separately from simulated timings. Check physical Android touch feel, battery use and long-run frame pacing on hardware.
