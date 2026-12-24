# Rally · a minute at the wheel

A drive has three rhythms. Touring earns CR, photographs, distance and crew returns. A stop at the pit restores output and earns kits. **Rally** lets a player risk a few bolts on a fast run through the same world, then use the prize in the garage. The car starts in the relaxing drive and always returns there. All eight cups and every car remain attainable without entering a race.

## The first two minutes

Tap the brass flag. The map traces the actual steering line, with the bends exaggerated to fit the panel. Try Pine Bend for free, even on a new save. The car rolls off at 65 km/h and settles near 85 km/h. Focus on the next bend and make small corrections. An arrow calls the turn. A gold warning marks a sharp bend. Red and white kerbs mark the inside and chevrons face the driver across the outside.

Two split gates show seconds gained or lost against an even pace. Green means ahead. Crossing a shoulder costs one second, speed and the clean bonus. Get clear of the edge to restore traction. The first timely finish unlocks the next course and stores a personal best. A first clearance in practice also pays one bolt, enough for a Pine entry. Further practice is free and never pays again, even after New Game+.

Start a paid run when ready. Losing, retiring or reloading spends the entry. A failed run offers a free retry. Beat the clock to collect the posted prize automatically. A clean paid run earns an additional 25% CR and one kit. Use the kit toward a part, bank bolts for a cup or spend some to race again.

| Course | Length | Limit | Entry | Gross win | Net bolts | CR basis |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pine Bend · forest | 1,070 m | 53 s | 1 bolt | 4 bolts | +3 | 150 s |
| Red Mesa · canyon | 1,160 m | 55 s | 2 bolts | 7 bolts | +5 | 240 s |
| Frost Run · snow | 1,300 m | 59 s | 3 bolts | 10 bolts | +7 | 360 s |

Each win quotes CR at the starting line. Multiply the listed seconds by the base earning rate, current service output and job payout multiplier, then round up. Apply the clean bonus to this quote, rounding up again. A new car can win 150 CR at Pine or 188 CR clean. A charged boost affects ordinary income only. The break-even win rates for bolts are 25%, 28.6% and 30%. The player can always earn another bolt from a job.

## What changes behind the wheel

- Turn with a horizontal drag anywhere on the road, hold the arrows or slide between them. The gas and brake work with a second finger. Use A/D or left/right and W/S or up/down. Space brakes. The wheel icon or V switches between the chase and cockpit cameras. P or Escape pauses.
- Letting go straightens the wheel. The car keeps its lateral position on a straight, so approaching a curve takes anticipation. The steering model limits cornering force by surface and speed. At 119 km/h, holding the turn longer can scrub speed and run wide. Lift or brake before a tight turn and add gas on exit. Each step integrates at most 1/120 s. The tyres and scenery read the same road curve.
- The navigator extends the bend preview from 0.86 to 1.22 seconds at the current speed. Each of the first six tyre levels softens the speed loss and raises the recovery speed. Stock cars can earn all three clean wins. Servicing faults increases the next CR quote. Two paid wins can complete the first **Pace Setter** contract when selected.
- Each second of manual driving still advances income, service, distance jobs and crew trips. The automatic camera waits for touring. This gives drivers a reason to return to the open road for new prints. Ordinary road prompts stay off the race HUD. The previous camera, zoom, route and pause preference return after the run. Course access, personal bests and paid win counts survive a season reset.
- The stake is saved before the light sequence starts. A failed write blocks paid entry. A live race and a claimable reward are never stored. Losing focus, hiding the page or losing the graphics context freezes the race and releases held inputs. Normal away rules apply to the career. Returning to the page never advances the race clock in the background.

## Controller play

The [gamepad guide](../README.md#gamepad) covers touring, tools and Rally. A 16% stick dead zone suppresses small offsets. The rest of the travel maps continuously to full steering. Trigger travel after the first 4% blends the target speed from the rolling pace toward 119 km/h on gas or 47 km/h under braking. The brake wins if both are pressed. The display shows current steering and pedal travel on desktop. Touch layouts keep the buttons in reach.

A held wheel on the way into pause cannot move the selection to Retire. A held accelerator cannot confirm a finish or purchase another entry. Losing the controlling gamepad stops the race and cancels unfinished tool gestures.

## Reproducible tests

Run `SPRINT_TRIALS=50 npm run playtest:rally` for the larger sample. CI defaults to three seeds per policy per course. The script runs the shipped game at 20 updates per second, operates the actual controls and reloads the save between attempts. Drivers look 0.6 seconds ahead, estimate their lateral error and choose left, right or release. The simulated drivers have access to the course line. These results measure reachability and sensitivity to errors. They cannot predict human pass rates or enjoyment.

| Driver | Decision interval | Delay | Lateral error | Pine wins / clean | Mesa wins / clean | Frost wins / clean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Learner, full gas | 500 ms | 250 ms | ±0.85 m | 50 / 0 | 50 / 0 | 19 / 0 |
| Steady, default throttle | 400 ms | 200 ms | ±0.60 m | 50 / 38 | 45 / 22 | 25 / 23 |
| Paced, lifts and brakes | 300 ms | 100 ms | ±0.30 m | 50 / 50 | 50 / 50 | 50 / 48 |

Each cell covers 50 runs with the same set of seeds. All three courses also timed out without steering. The learner could reach both early finishes by spending speed on mistakes but never earned a kit. On Frost, 31 of those 50 runs timed out. The policies differ in several ways. A separate physics test holds the input interval and delay constant and checks that lifting and braking beats continuous gas on Frost.

### Two careers over 449.6 seconds

Both fresh saves made the same scheduled stops for jobs, parts, repairs, a recon trip and a cup. The racing driver lost the first job bolt on Pine by leaving the wheel untouched, earned it back in practice, then won Pine in 46.73 s, Mesa in 39.32 s and Frost in 45.20 s. The other car toured during the same time. Neither save received injected currency or progress.

| Outcome | Rally and touring | Touring only |
| --- | ---: | ---: |
| Total earned | 4,436 CR | 1,367 CR |
| Bolts / spare kits | 23 / 4 | 3 / 0 |
| Distance | 10.69 km | 11.23 km |
| Distinct prints | 3 | 4 |
| Cups | 1 | 1 |

The first paid win in World Tour cuts remaining cup distance requirements by 20% for that season. Practice and retirements do not earn the shortcut.

The racing player earned about 3.25 times as much CR in this sequence. The touring player collected an extra print. Both reached Rookie. In later seasons, earning more CR still leaves distance, albums and crew trips to qualify for the next plate.

### Human review still needed

Try two unfamiliar players on both phone orientations. Let them discover practice without coaching. After the first attempt ask what a loss would cost and where the prize goes. Observe whether a player can tap through Pine, intentionally correct an excursion and choose to attempt a paid run. Check how often they hit the wrong pedal, understand the split colour, find the repair shortcut and voluntarily retry. Compare handling in chase and cockpit on the same track. Record times, clean finishes, retries and comfort separately from the simulations. Repeat with sound off and on a low-end Android phone.
