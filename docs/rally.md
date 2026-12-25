# Rally · twelve timed stages

Take a break from touring to drive a timed stage. A paid win earns credits for the garage, bolts for the next cup and up to two service kits. The career keeps earning while you drive. Every cup and car is also attainable through touring.

## Reach your first start

Fit the engine at 12 CR. Claim your distance job and earn Rookie. Collect two distinct prints and finish a recon trip. Save three bolts and 20,000 CR for Club.

The **gold flag** appears at Club and 14 km of exploration. Total distance may be higher if you travelled while a milestone was waiting. At 18 km, the **Pace Setter** contract rewards two paid wins. In World Tour, one paid win cuts remaining cup distance requirements by 20% for the season.

Tap the flag or press **G**. The map traces the bends and marks changes in surface. Start a free practice on Pine Bend. The car rolls off at 65 km/h and settles near 85 km/h without pedal input. The first three stages offer this assist. From Coast Dash onwards, **hold the accelerator at the start**. Lift to coast and brake before the sharp turns. The car can come to a full stop.

## Read the road

- **Arrow and number** show the next bend. A 1 is tight and a 6 is fast. The note shows metres to the apex and a suggested entry speed in km/h. A navigator moves the preview from 3.3 to 4.7 seconds ahead at speed.
- **Red brake strip** warns that your speed is high for the remaining distance. Ease off or brake before turning. A change of surface appears below the note when no brake warning is active.
- **Rev bar and gear** share the automatic transmission with the cockpit. The tyre symbol shows the current surface, a slide or the shoulder. Too much lock at speed scrubs speed and sends the car wide.
- **Two split marks** divide the stage into thirds. The split shows how far ahead of or behind the required pace you are. At each gate, the gold stripe offers a precision target. The small gauge turns green when the middle of the car is over it. You can finish and unlock the next stage without taking either stripe.

Steer with a horizontal drag anywhere on the road, hold the arrows or slide between them. Use a second finger for pedals. On a keyboard use A/D or left/right and W/S or up/down. Space also brakes. **V** switches between chase and cockpit. **P** or Escape pauses.

The [gamepad guide](../README.md#gamepad) covers touring, tools and Rally. A 16% stick dead zone suppresses drift. After 4% trigger travel, RT controls throttle and LT controls braking. Brake takes priority if you press both. A held wheel cannot move the pause selection to Retire. A held accelerator cannot confirm a finish or purchase another entry. Losing the controlling gamepad stops the race and cancels held controls.

## Choose a challenge

| Stage | Surface | Length | Limit | Pace star | Entry | Win | CR basis |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pine Bend | Tarmac | 1,070 m | 53 s | 41 s | 1 bolt | 4 bolts | 150 s |
| Red Mesa | Dirt | 1,160 m | 55 s | 44 s | 2 | 7 | 240 s |
| Frost Run | Snow | 1,300 m | 59 s | 49 s | 3 | 10 | 360 s |
| Coast Dash | Tarmac | 1,450 m | 58 s | 51 s | 4 | 13 | 450 s |
| Neon Mile | Wet | 1,610 m | 62 s | 58 s | 5 | 16 | 560 s |
| Aurora Pass | Ice | 1,410 m | 60 s | 54 s | 6 | 19 | 680 s |
| Salt Flats | Sand and gravel | 1,730 m | 74 s | 67 s | 7 | 22 | 810 s |
| Silk Ridge | Wet and dry tarmac | 1,810 m | 76 s | 68 s | 8 | 25 | 930 s |
| Rift Valley | Dirt and gravel | 1,960 m | 85 s | 78 s | 9 | 28 | 1,080 s |
| Quarry Cut | Gravel | 2,080 m | 92 s | 84 s | 10 | 31 | 1,270 s |
| Storm Pines | Wet roads and dirt | 2,190 m | 97 s | 88 s | 11 | 34 | 1,470 s |
| White Crown | Snow, ice and tarmac | 2,380 m | 111 s | 101 s | 12 | 37 | 1,800 s |

The six new stages open after Aurora Pass. Salt Flats rewards an early lift after the long desert run. Silk Ridge alternates wet switchbacks and a fast dry stretch. Watch for the crests on Rift Valley and the tight sequence after the straight on Quarry Cut. Storm Pines adds rain and repeated surface changes. White Crown gives you a brief section of dry tarmac before the ice returns.

## Earn stars and spend bolts

Finishing in time opens the next stage. Your first clearance in practice also pays one bolt, enough for a Pine entry. Further practice can improve your personal best or earn missing stars. It never grants another starter bolt for that stage, even after New Game+.

A paid entry spends bolts at the start. A failed save blocks entry. Retiring, reloading or missing the deadline loses the stake. You can retry for free. Crossing a shoulder costs one second, speed and the clean bonus. Move back inside the recovery line to restore full traction.

Each course offers three permanent stars. Earn them in practice or a paid race, in one win or over several attempts. A timeout earns none.

1. **Finish** by the time limit.
2. **Pace** matches or beats the faster time in the middle tile.
3. **Precision** means taking both gold lanes in a single win. The target switches sides. Crossing the line 0.15–2.20 m from centre on the painted side counts.

Each star adds three percentage points to CR from future paid races, up to +108% for 36 stars. The quote locks at the start. Multiply the listed seconds by base earning rate, current service output, job payout multiplier and star multiplier, then round up. A clean paid win adds 25% CR rounded up and one kit. Taking both gold lanes on a paid win adds another kit, even after a shoulder contact.

Old saves keep personal bests, paid wins, stars and unlocks. A saved finish on Aurora Pass unlocks Salt Flats immediately. New Game+ preserves all Rally results. Full progression reset clears them.

## Handling model

The simulation advances in steps no larger than 1/120 s. Each bend has its own approach length and tangent. The same geometry drives the tyres, the map and the road. Elevation changes the effect of gravity and the load on the tyres. A crest reduces available grip. A dip increases it.

Six automatic gears have separate upshift and downshift points, a short power interruption and a rev-dependent torque curve. Beyond the three assisted stages, acceleration also depends on drag, slope and engine braking. Turning and braking share a tyre force limit. Early braking frees grip for turn-in. The steering response depends on speed, the surface and tyre upgrades. Steering stabilisation decreases after the introductory roads and again after Aurora Pass. Releasing the wheel does not pull the car sideways to centre.

The chassis rolls under side load and pitches under acceleration and braking. The cockpit eases changes in the wheel and body angle. The chase camera looks into bends and lets the car rotate under it during a slide. Camera selection does not change tyre, timing or split calculations.

Each second of driving still advances income, service, distance jobs and crew trips. The automatic camera waits for touring. Previous camera, zoom, route and pause preferences return after the run. Losing focus, hiding the page or losing the graphics context freezes the race and releases held inputs. Normal away rules apply to the career. Time away never advances the race clock.

## Reproducible tests

Run `SPRINT_TRIALS=10 npm run playtest:rally` for the table below. CI uses three seeds per policy per course. A fresh save tours at one update per second. It takes one action every three seconds, including engine upgrades, jobs, a dash cam, recon and both cup promotions. It keeps stock tyres, no navigator and no skill upgrades through qualification. Each race uses the production touch controls at 20 updates per second. The save reloads between attempts.

- **Learner** holds gas, decides every 500 ms and reacts after 250 ms with up to 0.85 m lateral error.
- **Steady** lets the car roll, decides every 400 ms and reacts after 200 ms with up to 0.60 m error.
- **Paced** follows the notes, decides every 250 ms and reacts after 100 ms with up to 0.30 m error. **Precision** aims for the painted side from 50 m out, with up to 0.20 m error and the same reaction delay.

The drivers estimate lateral error from the lane geometry, steering angle and visible target. These runs test reachability and sensitivity to mistakes. They cannot predict human pass rates or enjoyment.

| Stage | Learner wins / clean | Steady wins / clean | Paced wins / clean | Precision wins / three stars |
| --- | ---: | ---: | ---: | ---: |
| Pine Bend | 10 / 0 | 10 / 4 | 10 / 10 | 10 / 10 |
| Red Mesa | 10 / 0 | 10 / 6 | 10 / 10 | 10 / 4 |
| Frost Run | 1 / 0 | 3 / 3 | 10 / 10 | 10 / 6 |
| Coast Dash | 0 / 0 | 0 / 0 | 10 / 10 | 10 / 5 |
| Neon Mile | 0 / 0 | 0 / 0 | 10 / 10 | 10 / 4 |
| Aurora Pass | 0 / 0 | 0 / 0 | 10 / 10 | 10 / 1 |
| Salt Flats | 0 / 0 | 0 / 0 | 10 / 10 | 10 / 7 |
| Silk Ridge | 0 / 0 | 0 / 0 | 10 / 8 | 10 / 4 |
| Rift Valley | 0 / 0 | 0 / 0 | 10 / 7 | 10 / 7 |
| Quarry Cut | 0 / 0 | 0 / 0 | 10 / 8 | 10 / 0 |
| Storm Pines | 0 / 0 | 0 / 0 | 10 / 8 | 10 / 4 |
| White Crown | 0 / 0 | 0 / 0 | 10 / 5 | 10 / 0 |

All twelve stages timed out without steering. The two quickest digital drivers could finish every stage. Precision could not take three stars on Quarry Cut or White Crown in these trials. A separate analogue driver in `tests/rally.test.cjs` made corrections every 250 ms with no imposed latency or noise, braked later and earned all 36 stars in twelve clean paid wins on a stock car. The test starts with one practice bolt, reloads after each win and checks double-kit rewards and permanent CR bonuses.

### Two careers from the first engine to Frost Run

Two independent saves earned Rookie in 3 min 27 s and Club and the Rally flag in 21 min 6 s. At 23 min 48 s both reached the first contract with 14 bolts, 3,542 CR on hand, a level 10 engine and a level 1 dash cam. They had driven 35.91 km, of which 18.06 km counted for exploration. These are sample times for this purchasing strategy.

Over the next 371.85 seconds, both made the same stops for parts, repairs, recon and a distance job. The racing driver lost one bolt on Pine by leaving the wheel untouched, earned it back in practice, then won Pine in 46.76 s, Mesa in 38.23 s and Frost in 45.43 s. The second win completed Pace Setter. The other car toured during each race. Both started the comparison with 26,256 CR earned.

| Outcome | Rally and touring | Touring only |
| --- | ---: | ---: |
| Total earned | 74,612 CR | 41,866 CR |
| CR on hand | 50,663 | 17,917 |
| Bolts / spare kits | 38 / 4 | 18 / 0 |
| Distance | 44.79 km | 45.27 km |
| Distinct prints | 5 | 7 |
| Completed contracts | 1 | 0 |

### Human review still needed

Try two unfamiliar players on both phone orientations. Observe whether a player can tap through Pine, recover from an excursion, use a pace note to brake and recognise the change to manual throttle on Coast Dash. Check whether drivers can identify the entry cost, follow a precision stripe, interpret the surface warning and find the repair shortcut. Repeat with sound off and on a low-end Android phone.
