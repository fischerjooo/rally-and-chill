# Rally & Chill · Studio playthroughs

Thirty focused passes, starting with v1.12.0 at 54ae25c. Each entry describes a browser playtest before and after the change. The release record is in the corresponding merged pull request and GitHub Actions run. Checklist marks refer to verified implementation. Publication is checked separately against the exact release commit.

All personas are critical perspectives simulated by software agents. Screenshots use Chromium and WebGL with software graphics. Tests combine real pointer, keyboard and touch events with controlled saves, animation frames and time jumps. Hardware performance, human enjoyment and real-world accessibility outcomes remain unverified. Scores are editorial assessments out of ten, not participant ratings. Unchanged scores carry forward the latest evidence. U indicates insufficient evidence. Overall polish is a separate judgement, with 9.5 reserved for exceptional release quality.

## Score key

FI First impressions · VB Visual beauty · AD Art direction · UI UI consistency · UX UX clarity · CG Core gameplay · FF Fun factor · GF Game feel · AN Animation quality · RS Reward satisfaction · ID Idle experience · PR Progression · EC Economy balance · LT Long-term motivation · MO Mobile experience · DE Desktop experience · AC Accessibility · PE Performance · ST Stability · OP Overall polish

**Baseline**  FI 6.7 · VB 7.8 · AD 8 · UI 7.1 · UX 6.1 · CG 7 · FF 6.8 · GF 7 · AN 7 · RS 6.7 · ID 7 · PR 7.1 · EC 6.5 · LT 5.9 · MO 6.6 · DE 7.3 · AC 5.8 · PE U · ST 7.4 · OP 6.9

## Checklist

- [x] 01 Baseline audit
- [x] 02 Opening ten seconds
- [x] 03 Onboarding
- [x] 04 Core loop
- [x] 05 Navigation
- [x] 06 Art direction
- [x] 07 Colour and contrast
- [x] 08 Type and numbers
- [x] 09 Controls and components
- [x] 10 World and depth
- [x] 11 Input feel
- [x] 12 Motion and timing
- [x] 13 Rewards
- [x] 14 Upgrade feedback
- [x] 15 Audio
- [x] 16 Early economy
- [x] 17 Mid-game choices
- [x] 18 Long-term play
- [x] 19 Offline and automation
- [x] 20 Goals and prestige
- [x] 21 Phone ergonomics
- [x] 22 Desktop
- [x] 23 Accessibility
- [x] 24 Anticipation
- [x] 25 Reducing friction
- [x] 26 Performance
- [x] 27 Save recovery
- [x] 28 Pixel inspection
- [x] 29 Independent playthrough
- [x] 30 Release review

## ITERATION 01/30

- **Primary focus**  Baseline audit
- **Playtest performed**  Played a clean install through the first fit. Reviewed an advanced save, inspected the renderer, PWA, roadbook, save and test architecture, and compared findings with an independent newcomer review.
- **Problems discovered**  After the first purchase, the only prominent action asked for 20 CR with less than 2 CR left. Its white hover state suggested it would work.
- **Severity**  High
- **Player impact**  A new player loses the next objective immediately after the first success.
- **Changes implemented**  Split the first fitted card between driving and upgrades. A live kilometre bar leads into the actual job. Unaffordable buys stay subdued on hover. Kept manual purchases available instead of forcing the player back to the road.
- **Verification performed**  Retried the first purchase, returned to driving, reopened the garage and claimed one bolt. The second claim failed as intended. All 23 targeted tests passed. Chromium at 1280×720, 320×568. 4 captures. No page, console or WebGL errors in the recorded checks.
- **Before and after comparison**  The next action stays visible beside the rising price. The previously blank part of the button now shows progress to 1 km.
- **Quality scores**  FI 6.9 · VB 7.8 · AD 8 · UI 7.1 · UX 6.6 · CG 7.1 · FF 6.8 · GF 7 · AN 7 · RS 6.7 · ID 7 · PR 7.1 · EC 6.5 · LT 5.9 · MO 6.8 · DE 7.3 · AC 5.8 · PE U · ST 7.4 · OP 7
- **Remaining issues**  The opening slides can outlast the first unlock. Late-game actions are crowded and guidance can recommend the wrong fund.
- **Next priority**  Shorten the time to a meaningful first choice.

## ITERATION 02/30

- **Primary focus** Opening ten seconds
- **Playtest performed** Fresh Chromium runs at 320×568 and 1280×720 with controlled time. Inspected both splash screens and opened the garage with touch and mouse.
- **Problems discovered** The default tour covered the first engine unlock. The splash said only “first drive”.
- **Severity** High
- **Player impact** An impatient driver waits through advice before seeing the credit counter.
- **Changes implemented** Start driving after three seconds. Keep the full guided route behind Show me. State the 12 CR goal immediately and give each route its own progress indicator.
- **Verification performed** The new timeout test failed before and passed after. All 190 Node tests passed. Replaced an unsupported separator after screenshot review. Replayed both layouts, advanced to 12 CR, bought the engine and inspected the 1 km action. Independent agent reviewed the diff and ran six guide tests.
- **Before and after comparison** At four seconds the mandatory Cruise slide gave way to a live HUD. Automatic opening length fell from 16.6 to 3 seconds.
- **Quality scores** FI 7.4 · VB 7.8 · AD 8 · UI 7.1 · UX 7 · CG 7.1 · FF 6.8 · GF 7 · AN 7 · RS 6.7 · ID 7 · PR 7.1 · EC 6.5 · LT 5.9 · MO 6.9 · DE 7.3 · AC 5.8 · PE U · ST 7.4 · OP 7.1
- **Remaining issues** Three seconds is short for slow readers. Physical devices untested.
- **Next priority** Keep the first goal legible once the splash fades.

## ITERATION 03/30

- **Primary focus** Onboarding
- **Playtest performed** Bought the engine, drove to the first job and opened Journey in Chromium at 320×568 and 1280×720 using accelerated driving.
- **Problems discovered** 12 CR and 1 km had no explanation after the splash.
- **Severity** Medium
- **Player impact** The player sees a threshold without knowing the reward.
- **Changes implemented** Named both rewards, separated the car from the finish icon and replaced the lightning glyph with the currency nut.
- **Verification performed** Replayed both sizes with touch and mouse, inspected the road and job card. Independent agent inspected mobile captures and code.
- **Before and after comparison** The meter now names the engine and bolt before they unlock.
- **Quality scores** FI 7.5 · VB 7.8 · AD 8 · UI 7.2 · UX 7.3 · CG 7.1 · FF 6.8 · GF 7 · AN 7 · RS 6.8 · ID 7 · PR 7.1 · EC 6.5 · LT 5.9 · MO 7 · DE 7.3 · AC 5.8 · PE U · ST 7.4 · OP 7.2
- **Remaining issues** Small pixel text remains dense.
- **Next priority** Active driving feedback.

## ITERATION 04/30

- **Primary focus** Active driving
- **Playtest performed** Tapped the car twice at 2.8 km on a controlled save with touch at 320×568 and mouse at 1280×720.
- **Problems discovered** A short speed kick barely affected progress.
- **Severity** Medium
- **Player impact** The active loop lacked a visible payoff.
- **Changes implemented** Give up to four charge points over 2.4 seconds of burst. Display charge during cooldown. Independent review caught the reload risk in an instant grant, so only elapsed driving time pays.
- **Verification performed** 32 drive and cockpit tests passed. Replayed both inputs and checked the HUD. A second tap awarded nothing.
- **Before and after comparison** 10.625% reached 13.25% after 0.7 seconds versus 12.08% at the usual rate. No immediate credit on tap.
- **Quality scores** FI 7.5 · VB 7.8 · AD 8 · UI 7.2 · UX 7.3 · CG 7.4 · FF 7 · GF 7.3 · AN 7 · RS 7 · ID 7 · PR 7.1 · EC 6.5 · LT 5.9 · MO 7 · DE 7.3 · AC 5.8 · PE U · ST 7.4 · OP 7.3
- **Remaining issues** Optimal tapping frequency needs longer testing.
- **Next priority** Make the eight roadbook tabs easier to identify.

## ITERATION 05/30

- **Primary focus** Roadbook navigation
- **Playtest performed** Used a controlled 55 km save to open Journey and change routes on 320×568 and 1280×720.
- **Problems discovered** Eight unlabeled glyphs offered little help with destinations.
- **Severity** High
- **Player impact** Finding a route depended on guessing the map icon.
- **Changes implemented** Added responsive captions, selected-page semantics and brighter icons. Used Log to avoid a duplicate Tour label after independent review.
- **Verification performed** 190 Node tests passed before the final caption change. Replayed both layouts, inspected captures and asserted the active route page.
- **Before and after comparison** Each glyph has a caption and the selected tab exposes aria-current.
- **Quality scores** FI 7.5 · VB 7.8 · AD 8 · UI 7.4 · UX 7.5 · CG 7.4 · FF 7 · GF 7.3 · AN 7 · RS 7 · ID 7 · PR 7.1 · EC 6.5 · LT 5.9 · MO 7.1 · DE 7.5 · AC 6 · PE U · ST 7.4 · OP 7.4
- **Remaining issues** Narrow screens still use abbreviations.
- **Next priority** Give the roadbook a stronger rally identity.

## ITERATION 06/30

- **Primary focus** Route art direction
- **Playtest performed** Selected Pine Forest and opened the album in a 55 km save on 320×568 and 1280×720.
- **Problems discovered** Every landscape used the same hill and sun. Large album cells showed only a camera.
- **Severity** Medium
- **Player impact** Destinations felt interchangeable.
- **Changes implemented** Drew ten route-specific pixel stamps and reused them in the album. Moved the camera beside the art after independent contrast review.
- **Verification performed** Compared both sets of captures and reran route selection. Eight scenes visible in this save. Reviewer checked ten pattern grids.
- **Before and after comparison** Pines, cactus, skyline and pass now have distinct silhouettes. Camera marks no longer cover the artwork.
- **Quality scores** FI 7.5 · VB 8 · AD 8.2 · UI 7.5 · UX 7.5 · CG 7.4 · FF 7 · GF 7.3 · AN 7 · RS 7 · ID 7 · PR 7.1 · EC 6.5 · LT 6 · MO 7.2 · DE 7.6 · AC 6 · PE U · ST 7.4 · OP 7.5
- **Remaining issues** Final two stamps need a later save.
- **Next priority** Roadbook contrast and selected state.

## ITERATION 07/30

- **Primary focus** Colour and contrast
- **Playtest performed** Compared ten unlocked routes and the album on a 105 km save at 320×568 and 1280×720. Selected Pine Forest and switched tabs.
- **Problems discovered** Selection was a thin side strip. At ten routes all phone album stamps disappeared.
- **Severity** High
- **Player impact** A completionist lost visual cues as the collection grew.
- **Changes implemented** Used a closed highlight for selection, a single stripe for hover, brighter tab text and a vertical stamp layout for narrow cells.
- **Verification performed** Inspected phone and desktop results and verified selected-page semantics. Independent reviewer confirmed icon separation.
- **Before and after comparison** Ten identifiable thumbnails replace ten identical camera icons.
- **Quality scores** FI 7.5 · VB 8.1 · AD 8.2 · UI 7.6 · UX 7.6 · CG 7.4 · FF 7 · GF 7.3 · AN 7 · RS 7 · ID 7 · PR 7.1 · EC 6.5 · LT 6 · MO 7.3 · DE 7.6 · AC 6.3 · PE U · ST 7.4 · OP 7.5
- **Remaining issues** Unfilled mastery stars are faint.
- **Next priority** Large numbers and HUD spacing.

## ITERATION 08/30

- **Primary focus** Numbers and spacing
- **Playtest performed** Opened Journey at the 1 quadrillion cap in Chromium at 320×568 and 1280×720. Also injected out-of-range values.
- **Problems discovered** Logarithmic suffix selection rounds 999999999999999 to the wrong unit. Trailing zeroes consumed space.
- **Severity** Medium
- **Player impact** Wallet labels could overstate progress.
- **Changes implemented** Compare exact units and truncate to three significant digits, enlarge small balances and totals, lighten empty stars and guard zero-width highlights.
- **Verification performed** 191 Node tests passed before the final shine guard suggested by independent review. Inspected both sizes at cap and below. Added boundary and nonfinite tests.
- **Before and after comparison** 1.0q becomes 1q. One credit below the cap displays 999t. Wallet cap unchanged.
- **Quality scores** FI 7.5 · VB 8.1 · AD 8.2 · UI 7.7 · UX 7.7 · CG 7.4 · FF 7 · GF 7.3 · AN 7 · RS 7 · ID 7 · PR 7.1 · EC 6.5 · LT 6 · MO 7.4 · DE 7.6 · AC 6.5 · PE U · ST 7.5 · OP 7.6
- **Remaining issues** Compact prices still hide exact units.
- **Next priority** Clarify the garage controls.

## ITERATION 09/30

- **Primary focus** Garage components
- **Playtest performed** Opened a ten-part garage with 600m CR on 320×568 and 1280×720. Selected and hired a navigator.
- **Problems discovered** Nine identical plus signs concealed prices. The buy control looked like an inventory tile.
- **Severity** Medium
- **Player impact** Comparison required opening every part.
- **Changes implemented** Show prices where space permits, give active controls stepped corners and a raised face and spell out upgrade when wide enough.
- **Verification performed** Asserted navigator level one after touch and mouse purchases and inspected before and after frames. Independent review checked prices.
- **Before and after comparison** 32 CR is visible before hiring. L1 replaces the price on purchase and the next cost becomes 53 CR.
- **Quality scores** FI 7.5 · VB 8.2 · AD 8.2 · UI 7.9 · UX 7.9 · CG 7.4 · FF 7 · GF 7.4 · AN 7 · RS 7.1 · ID 7 · PR 7.1 · EC 6.5 · LT 6 · MO 7.5 · DE 7.7 · AC 6.5 · PE U · ST 7.5 · OP 7.7
- **Remaining issues** Screen reader price context is pending.
- **Next priority** Add life to the distant valley.

## ITERATION 10/30

- **Primary focus** Scene composition
- **Playtest performed** Watched the valley and dragged over the opening view at 320×568 and 1280×720.
- **Problems discovered** The distant sky was static even as the foreground moved.
- **Severity** Low
- **Player impact** Unattended viewing had little secondary motion.
- **Changes implemented** Added five swifts with phased wings in the valley depth buffer. Motion stops with reduced motion.
- **Verification performed** Compared fresh drive captures on both layouts. The independent reviewer checked framing, ten added quads and restored opacity.
- **Before and after comparison** The flock crosses the sunset behind the trees without obscuring controls.
- **Quality scores** FI 7.7 · VB 8.3 · AD 8.4 · UI 7.9 · UX 7.9 · CG 7.4 · FF 7.1 · GF 7.4 · AN 7.3 · RS 7.1 · ID 7.2 · PR 7.1 · EC 6.5 · LT 6 · MO 7.5 · DE 7.8 · AC 6.5 · PE U · ST 7.5 · OP 7.8
- **Remaining issues** Hardware frame pacing unverified.
- **Next priority** Resolve the gap between tap and drag thresholds.

## ITERATION 11/30

- **Primary focus** Tap responsiveness
- **Playtest performed** Sent a 4 by 3 pixel wobble with Chromium touch events on 320×568 and mouse input on 1280×720.
- **Problems discovered** A five-pixel diagonal move cancelled a burst despite falling inside the eight-pixel release radius.
- **Severity** High
- **Player impact** Light taps became accidental steering.
- **Changes implemented** Use a circular eight-pixel car threshold for move and release. Keep a five-pixel radius for camera gestures.
- **Verification performed** The regression test failed before and all 33 drive and cockpit tests passed after. Independent review checked drag return and cancellation. Inspected both speed indicators.
- **Before and after comparison** Burst changed from zero to 2.4 seconds on both layouts.
- **Quality scores** FI 7.7 · VB 8.3 · AD 8.4 · UI 7.9 · UX 7.9 · CG 7.6 · FF 7.3 · GF 7.8 · AN 7.3 · RS 7.2 · ID 7.2 · PR 7.1 · EC 6.5 · LT 6 · MO 7.8 · DE 7.9 · AC 6.6 · PE U · ST 7.6 · OP 7.9
- **Remaining issues** Physical thumb jitter unverified.
- **Next priority** Improve tab motion without moving hit targets.

## ITERATION 12/30

- **Primary focus** Tab motion
- **Playtest performed** Switched Journey to Routes at 320×568 and 1280×720. Captured the change at short controlled intervals.
- **Problems discovered** The previous 330 ms glint had a redraw interval of 76 ms and gave no direction.
- **Severity** Medium
- **Player impact** The accent jumped and competed with the next selection.
- **Changes implemented** Ease the underline from the old to new tab over 220 ms. Allow 16 ms refresh only while moving and keep hit areas fixed.
- **Verification performed** Checked intermediate and settled captures plus aria-current. Independent review confirmed reduced-motion bypass.
- **Before and after comparison** The underline travels with the selection. Content is immediately actionable.
- **Quality scores** FI 7.7 · VB 8.3 · AD 8.4 · UI 8 · UX 7.9 · CG 7.6 · FF 7.3 · GF 7.9 · AN 7.6 · RS 7.2 · ID 7.2 · PR 7.1 · EC 6.5 · LT 6 · MO 7.8 · DE 7.9 · AC 6.6 · PE U · ST 7.6 · OP 7.9
- **Remaining issues** Rapid changes can restart from the previous tab. Real hardware FPS unknown.
- **Next priority** Show the value of a collected reward.

## ITERATION 13/30

- **Primary focus** Resource collection
- **Playtest performed** Claimed the first distance job at 1.02 km on 320×568 and 1280×720 using a controlled save.
- **Problems discovered** A single-colour text line and generic confetti made two payouts hard to distinguish.
- **Severity** Medium
- **Player impact** The player could miss the bolt or the next goal.
- **Changes implemented** Show separate coin and nut icons, colour and totals. Give the receipt a short rise and shorten the gold particles after review. Keep green skill feedback.
- **Verification performed** 23 career and economy tests passed. Replayed both views. Confirmed one job and one bolt. Inspected the next hint after moving particles off it.
- **Before and after comparison** The 45 CR and one bolt now have separate visual cues.
- **Quality scores** FI 7.7 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8 · CG 7.6 · FF 7.4 · GF 8 · AN 7.7 · RS 7.6 · ID 7.2 · PR 7.1 · EC 6.5 · LT 6 · MO 7.8 · DE 7.9 · AC 6.6 · PE U · ST 7.6 · OP 7.9
- **Remaining issues** Small landscape panels still suppress some notices.
- **Next priority** Distinguish a part evolution from an ordinary level.

## ITERATION 14/30

- **Primary focus** Upgrade milestones
- **Playtest performed** Bought the L12 engine with credits, then repeated with kits on 320×568 and 1280×720.
- **Problems discovered** A visual change to the car received the same fitted message as an ordinary level.
- **Severity** Medium
- **Player impact** The player missed the intake upgrade.
- **Changes implemented** Name the evolved component, mark mastery and show a star in tight layouts. Independent review identified the kit path, which now shares the message.
- **Verification performed** 23 economy and career tests passed. Both browsers reported intake upgraded L12 through both paths and showed the new detail.
- **Before and after comparison** A generic level now identifies the changing component.
- **Quality scores** FI 7.7 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8 · CG 7.7 · FF 7.5 · GF 8 · AN 7.7 · RS 7.8 · ID 7.2 · PR 7.2 · EC 6.5 · LT 6.1 · MO 7.8 · DE 7.9 · AC 6.6 · PE U · ST 7.6 · OP 7.9
- **Remaining issues** No dedicated purchase sound yet.
- **Next priority** Add restrained mechanical feedback.

## ITERATION 15/30

- **Primary focus** Audio feedback
- **Playtest performed** Instrumented Web Audio during the engine milestone at 320×568 and 1280×720. Inspected both purchases.
- **Problems discovered** The motor was the only oscillator on a successful fit.
- **Severity** Medium
- **Player impact** The player missed confirmation when watching the car.
- **Changes implemented** Added an original 70 ms mechanical impulse for fits and a lighter sound for bolt or cup gains. Reuse limiter and mute, disconnect nodes and rate limit to 95 ms.
- **Verification performed** Both purchases started an additional oscillator ending at 92 Hz. Paused and muted calls created none. Independent review ran 15 radio tests.
- **Before and after comparison** Purchases now trigger a distinct sound event. No soundtrack changes.
- **Quality scores** FI 7.7 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8 · CG 7.7 · FF 7.5 · GF 8.1 · AN 7.7 · RS 7.9 · ID 7.2 · PR 7.2 · EC 6.5 · LT 6.1 · MO 7.8 · DE 7.9 · AC 6.6 · PE U · ST 7.6 · OP 7.9
- **Remaining issues** Perceived loudness and device vibration unverified. Haptics omitted.
- **Next priority** Measure the second purchase interval.

## ITERATION 16/30

- **Primary focus** Early pricing
- **Playtest performed** Replayed two engine purchases on 320×568 and 1280×720. Advanced in 100 ms increments to affordability.
- **Problems discovered** The second fit required another 12.1 seconds from zero and competed poorly with waiting.
- **Severity** Medium
- **Player impact** The first repeat reward felt slow.
- **Changes implemented** Set the second and third prices to 16 and 28 CR. Preserved the opening price and later curve. Added 10 and 30 second simulation checkpoints.
- **Verification performed** Independent review ran 28 targeted tests. Both browsers fell from 111 to 87 simulated ticks after the existing balance. The campaign simulator passed.
- **Before and after comparison** From an empty wallet L2 takes 9.7 seconds. Simulated active first cup at 4m18s.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8 · CG 7.8 · FF 7.6 · GF 8.1 · AN 7.7 · RS 8 · ID 7.3 · PR 7.4 · EC 6.9 · LT 6.1 · MO 7.8 · DE 7.9 · AC 6.6 · PE U · ST 7.6 · OP 8
- **Remaining issues** A scripted optimizer is not a retention study.
- **Next priority** Communicate investment payback.

## ITERATION 17/30

- **Primary focus** Investment choices
- **Playtest performed** Compared an L9 engine and first navigator in a controlled 12 km save on both 320×568 and 1280×720. Hired the navigator.
- **Problems discovered** Raw production and prices concealed large differences in return.
- **Severity** Medium
- **Player impact** Saving or buying required mental arithmetic.
- **Changes implemented** Show estimated payback on full-width income purchases at current wear without temporary boost. Use a short label on phones and include the estimate in the accessible description.
- **Verification performed** 13 economy tests passed including boost and non-income cases. Independent review identified a missing narrow estimate. Inspected both after shortening.
- **Before and after comparison** The 786 CR engine shows 14 minutes versus 17 seconds for the navigator.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8.1 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8 · ID 7.3 · PR 7.6 · EC 7.2 · LT 6.3 · MO 7.8 · DE 7.9 · AC 6.7 · PE U · ST 7.6 · OP 8
- **Remaining issues** Changing wear or later purchases alter realized payback.
- **Next priority** Offer an optional objective after Legend.

## ITERATION 18/30

- **Primary focus** Champion goals
- **Playtest performed** Opened the World Champion finish on a controlled fifth season using touch and mouse at 320×568 and 1280×720.
- **Problems discovered** The finish offered a replay but buried the rotating sponsor challenge.
- **Severity** Medium
- **Player impact** A returning completionist lacked a reason to keep the current car.
- **Changes implemented** Show sponsor progress and a Track action when eligible. Preserve NG+ and driving. Clarify that medals pay at NG+.
- **Verification performed** Tracked Long Road on both layouts and asserted no medals were granted. Eight season tests passed. Independent review confirmed banked progress is retained.
- **Before and after comparison** One tap now tracks the sponsor from the finish screen.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8.1 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8 · ID 7.3 · PR 7.8 · EC 7.2 · LT 6.8 · MO 7.8 · DE 7.9 · AC 6.7 · PE U · ST 7.6 · OP 8
- **Remaining issues** Repeat season appeal remains simulated.
- **Next priority** Explain credited offline time.

## ITERATION 19/30

- **Primary focus** Returning drivers
- **Playtest performed** Simulated a 12-hour absence by toggling document visibility and advancing Chromium time on 320×568 and 1280×720. Repeated resume and opened the garage.
- **Problems discovered** The payout omitted how much time counted.
- **Severity** High
- **Player impact** A player could interpret the cap as lost progress.
- **Changes implemented** Split time and earnings into two lines, identify caps and timers and keep capped summaries up longer. Clarified credited time after independent review.
- **Verification performed** 13 economy tests passed. Both browsers showed 8h credited, 92.2k CR and 245 km. Repeated visibility events left the balance unchanged.
- **Before and after comparison** The same award now explains why only eight hours counted.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8.2 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 7.8 · EC 7.2 · LT 6.8 · MO 7.9 · DE 8 · AC 6.7 · PE U · ST 7.8 · OP 8
- **Remaining issues** Browser events were simulated, not OS suspension.
- **Next priority** Clarify skill allocation and reassignment.

## ITERATION 20/30

- **Primary focus** Skill progression and build experimentation
- **Playtest performed** Opened skills on a controlled 5k CR save, selected Focus and Torque by touch at 320×568 and mouse at 1280×720. Inspected both renders.
- **Problems discovered** Moving a point required a full reset. Independent AI review also caught moving button positions during rapid input.
- **Severity** Medium
- **Player impact** Players risk losing an automation setup when trying another skill.
- **Changes implemented** Added individual refunds with prerequisite hints and fixed Learn and Refund positions. Kept confirmed set reset.
- **Verification performed** Replayed both views. Refunded Torque and Overrun and learned Reserve. Both ended at 1 Torque, 1 Reserve. 198 tests passed including reload, spare points, alternate sets and mechanic targeting. Replayed after fixing button positions. Separate full gallery run interrupted by rebuilding its live fixture, rerunning in isolation.
- **Before and after comparison** Reassigned points without clearing Torque or switching sets.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8.2 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 7.9 · EC 7.2 · LT 6.8 · MO 7.9 · DE 8 · AC 6.7 · PE U · ST 7.8 · OP 8
- **Remaining issues** Small phone action row is shallow. Physical devices untested.
- **Next priority** Improve phone touch targets.

## ITERATION 21/30

- **Primary focus** Phone ergonomics
- **Playtest performed** Selected Focus and Torque via touch on the six requested phones and two tablets and mouse at 1280×720. Compared normal and advanced builds.
- **Problems discovered** 36px actions, 37px tabs and a 39px build strip on the smallest phone invite mistaps.
- **Severity** Medium
- **Player impact** Players can hit reset while switching sets.
- **Changes implemented** Give portrait skills room for four rows, a three-line explanation and a 46px footer. Retain the compact layout in short windows following independent AI review.
- **Verification performed** 198 tests passed. Checked button bounds and the rendered 320px dependency warning. Replayed selection with four rows. Desktop uses existing sizing.
- **Before and after comparison** Actions grew from 36 to 46px, tabs from 37 to 48px at 320×568. All four skill rows fit with 47px tiles.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.1 · UX 8.2 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 7.9 · EC 7.2 · LT 6.8 · MO 8 · DE 8 · AC 6.8 · PE U · ST 7.8 · OP 8
- **Remaining issues** Fully unlocked navigation has narrow tabs. See docs/idle-checkpoints.md for simulated earnings and offline limits.
- **Next priority** Simplify settings.

## ITERATION 22/30

- **Primary focus** Desktop and mobile settings
- **Playtest performed** Paused and resumed a controlled advanced drive in Chromium at 1280×720 and 320×568 using mouse and touch. Reduced 3D sampling for panel checks.
- **Problems discovered** Pace and audio crowded the first row. The 14 km tutorial would point to a removed control.
- **Severity** Medium
- **Player impact** Players had to scan five controls to pause or switch cameras.
- **Changes implemented** Removed pace and audio tiles and their reserved space. Explained the existing FM aerial gate instead. Preserved saved speeds and FM controls after independent AI review.
- **Verification performed** Replayed pause and resume, inspected screenshots and button names. 198 tests passed including reset and radio persistence.
- **Before and after comparison** Three rows became two. The phone panel now starts 52px lower.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.2 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 7.9 · EC 7.2 · LT 6.8 · MO 8 · DE 8 · AC 6.5 · PE U · ST 7.8 · OP 8
- **Remaining issues** Touch users must wait for FM to mute in game. Keyboard M still works. Existing speeds affect mileage.
- **Next priority** Accessible actions and early audio access.

## ITERATION 23/30

- **Primary focus** Accessibility
- **Playtest performed** Learned Overrun and attempted a blocked Torque refund at 320×568 and 1280×720. Controlled frame timing and reduced 3D sampling.
- **Problems discovered** Enter on a focused button opened the garage after mouse input. Screen readers lacked rank and availability.
- **Severity** High
- **Player impact** Changing input method could exit the active task.
- **Changes implemented** Prioritized focused buttons. Exposed levels, selected sets, requirements, available points and unavailable actions following independent AI review.
- **Verification performed** Replayed with touch, mouse and Enter. Checked both renders and DOM attributes. 198 tests and new accessibility regression passed.
- **Before and after comparison** Enter stayed on the blocked action. Torque remained level one and five points remained.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.2 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 7.9 · EC 7.2 · LT 6.8 · MO 8 · DE 8 · AC 7 · PE U · ST 7.8 · OP 8
- **Remaining issues** No physical screen reader test. Early audio access still limited.
- **Next priority** Show progress to the next skill point.

## ITERATION 24/30

- **Primary focus** Reward anticipation
- **Playtest performed** Spent the last point on Overrun and inspected Focus at 150 season CR. Chromium touch at 320×568 and mouse at 1280×720, controlled frames.
- **Problems discovered** A total threshold required mental subtraction. Wallet spending makes the comparison ambiguous.
- **Severity** Medium
- **Player impact** Drivers cannot judge when to return for another point.
- **Changes implemented** Show remaining season earnings and a progress strip. Used fractional boundaries after independent AI review. Retained dependency warnings.
- **Verification performed** 15 economy tests passed including rank resets, fractional values and extreme totals. Replayed both views and inspected the disabled action and description.
- **Before and after comparison** At 150 CR, the hint changed from 209 CR to 59 CR remaining with a partially filled bar.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.2 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 6.9 · MO 8 · DE 8 · AC 7 · PE U · ST 7.8 · OP 8
- **Remaining issues** Other sources can award a point sooner. The isolated gallery run from iteration 20 restored a repair offline but failed its navigator.onLine assertion.
- **Next priority** Reduce repetitive actions.

## ITERATION 25/30

- **Primary focus** Reduce browsing friction
- **Playtest performed** At 7 km opened Songs and advanced a page on 320×568 and 1280×720. Inspected overlays with controlled rendering.
- **Problems discovered** Only one song on page two was playable.
- **Severity** Medium
- **Player impact** Finding earned records required browsing locked entries.
- **Changes implemented** Added All, Mine and FM modes. Independent AI review recommended explicit modes and retaining source IDs.
- **Verification performed** 11 reveal tests passed. Replayed both views, checked the five playable titles and absence of pagination in Mine. Tested track 8 and return to catalog.
- **Before and after comparison** Five available songs from two pages fit one view.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.3 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 6.9 · MO 8 · DE 8 · AC 7 · PE U · ST 7.8 · OP 8
- **Remaining issues** The harness reduced background sampling. Audio fidelity unverified.
- **Next priority** Profile repeated ownership checks.

## ITERATION 26/30

- **Primary focus** Performance
- **Playtest performed** Paged into Mine and profiled 120 synchronous Book.draw calls per Chromium viewport at 320×568 and 1280×720.
- **Problems discovered** Each view repeated 6,840 ownership checks and rebuilt lists.
- **Severity** Low
- **Player impact** Avoidable work during extended listening.
- **Changes implemented** Cached IDs and signature by whole km, FM, unlock state and purchased filenames. Independent AI review identified equal-size save swaps.
- **Verification performed** 12 reveal tests passed including equal-size swaps and distance unlocks. Checked both renders and 20 controls.
- **Before and after comparison** Repeated ownership checks fell to zero. Draw batches went from 66 to 80 ms on mobile and 47 to 45 ms desktop. No demonstrated frame-time win.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.3 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 6.9 · MO 8 · DE 8 · AC 7 · PE U · ST 7.8 · OP 8
- **Remaining issues** Software rendering and single batches cannot establish hardware performance.
- **Next priority** Failed saves and paused offline credit.

## ITERATION 27/30

- **Primary focus** Save reliability
- **Playtest performed** Forced storage failure, paused and simulated a one-hour absence and duplicate pageshow at 320×568 and 1280×720.
- **Problems discovered** Independent AI review identified a stale pause flag. Both runs credited a paused hour.
- **Severity** High
- **Player impact** Pause or unpause could yield incorrect offline income.
- **Changes implemented** Retained the latest in-memory snapshot on write failure with the committed revision for conflict checks.
- **Verification performed** 24 economy and season tests passed including timer bounds, revision retry and reload. Replayed both browser scenarios and inspected the balances.
- **Before and after comparison** Paused gain fell from 1260 CR and 30.67 km to zero. Saving succeeded after storage recovered.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.3 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.7 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 6.9 · MO 8 · DE 8 · AC 7 · PE U · ST 8 · OP 8
- **Remaining issues** Persistent storage denial still prevents saving to disk.
- **Next priority** Prevent particles crossing skill hints.

## ITERATION 28/30

- **Primary focus** Visual refinement
- **Playtest performed** Spent a point and immediately selected Focus in controlled Chromium views at 320×568 and 1280×720.
- **Problems discovered** Particles from the previous action crossed the new hint.
- **Severity** Medium
- **Player impact** A rapidly changing skill selection obscured instructions.
- **Changes implemented** Independent AI review favored a local marker flash. Added a 300ms flash, cleared on navigation, skipped with reduced motion. Kept job rewards separate.
- **Verification performed** Caught and fixed a naming collision during replay. 18 reveal and guide tests passed. Inspected both renders after switching skills.
- **Before and after comparison** The 59 CR hint stayed clear after switching.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.3 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.9 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 6.9 · MO 8 · DE 8 · AC 7 · PE U · ST 8 · OP 8
- **Remaining issues** Timing on physical phones unverified.
- **Next priority** Fresh and advanced saves.

## ITERATION 29/30

- **Primary focus** Fresh and advanced saves
- **Playtest performed** In new Chromium profiles credited 12 CR and bought an engine, then loaded controlled 100 trillion CR progression and switched builds on 320×568 and 1280×720.
- **Problems discovered** Fully invested sets advertised nine unusable points. Engine particles persisted into other tabs.
- **Severity** Medium
- **Player impact** Completionists chase impossible purchases.
- **Changes implemented** Separated veteran and usable totals, removed false dots and empty reset actions, and cleared garage particles outside the garage. Independent AI review verified engine math.
- **Verification performed** 29 tests passed. Replayed both views. Fresh engine rate was 1.65 CR/s. Checked maximum rank text, accessible state and screenshots.
- **Before and after comparison** Nine points became all max, zero available, +18% income.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.3 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.9 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 7 · MO 8 · DE 8 · AC 7 · PE U · ST 8 · OP 8.1
- **Remaining issues** The advanced state was injected. No human long-term study.
- **Next priority** Check exact capacity, offline verification and release regressions.

## ITERATION 30/30

- **Primary focus** Release audit
- **Playtest performed** Replayed the engine purchase and a controlled exactly 31-point build on touch 320×568 and mouse 1280×720. Inspected both renders. Tested uncached network failure and cached restart.
- **Problems discovered** At exact capacity the panel read zero points. The active career runner expected the removed pace selector. The gallery relied on navigator.onLine.
- **Severity** High
- **Player impact** The completion reward was unclear and the old scenario no longer described a playable career.
- **Changes implemented** Show completion and explain the next 2% bonus. Updated career simulation and timings. Independent AI review recommended a dedicated network probe isolated from game console checks.
- **Verification performed** 205 tests, check, build, budget, career and rally simulations passed. Focused Chromium test blocked an uncached request, loaded the shell from the worker and restored engine level one. Checked all 12 requested sizes in the skills sweep.
- **Before and after comparison** Exact capacity now reads all max. Active scheduled finish moved from 32 to 48 hours at default speed. First engine at 12 seconds.
- **Quality scores** FI 7.8 · VB 8.3 · AD 8.4 · UI 8.2 · UX 8.3 · CG 7.9 · FF 7.7 · GF 8.1 · AN 7.9 · RS 8.1 · ID 7.8 · PR 8 · EC 7.2 · LT 7 · MO 8 · DE 8 · AC 7 · PE U · ST 8 · OP 8.1
- **Remaining issues** Full local gallery reached 60 captures before the old connectivity assertion. Focused replay passed. Hardware profiling, long memory soaks, screen readers and human retention remain unverified. Entries 1–19 are inherited records. Entries 20–30 are this continuation.
- **Next priority** Review CI and physical device testing before release.

# Touring, fuel and guidance · second series

Independent AI review and controlled Chromium play. Each pass uses a fresh page before and after the edit, touch emulation at 320×568 and mouse at 1280×720. Screenshots use controlled frames and reduced 3D sampling for interface inspection. Accelerated time and seeded balances are simulations. Scores use the original key, U means unverified. UX is reassessed for late-game complexity.

- [x] T01 A slower first car
- [x] T02 Tyres and aero
- [x] T03 Garage speed estimates
- [x] T04 Upgrade receipts
- [x] T05 A working tank and pit pump
- [x] T06 Engine economy
- [x] T07 Long absences
- [x] T08 Low fuel warnings
- [x] T09 Fuel on the road
- [x] T10 Pit priorities
- [x] T11 Welcome
- [x] T12 Interactive guide
- [x] T13 First engine
- [x] T14 First kilometre
- [x] T15 Job collection
- [x] T16 Next action
- [x] T17 Pit introduction
- [x] T18 Service overview
- [x] T19 Upgrade choices
- [x] T20 Attention cues
- [x] T21 Repair guidance
- [x] T22 Return summary
- [x] T23 Offline timer
- [x] T24 Save migration
- [x] T25 Rapid inputs
- [x] T26 Reduced motion
- [x] T27 Small screens
- [x] T28 Late-game focus
- [x] T29 Pacing simulations
- [x] T30 Release audit

## TOURING ITERATION 01/30

- **Primary focus** A slower first car
- **Playtest performed** Make the first engine fit raise touring speed · Chromium phone and desktop, before and after.
- **Problems discovered** Starting and fitted cars both cruised at 92
- **Severity** Medium
- **Player impact** Engine felt like a currency button
- **Changes implemented** Start at 86 and reach 92 on the first fit. Use the same cruise model for parked mileage
- **Verification performed** Bought the engine in both views. 31 drive, guide, touring and season tests passed including 93 km/h at level four
- **Before and after comparison** Starting and fitted cars both cruised at 92 → Start at 86 and reach 92 on the first fit. Use the same cruise model for parked mileage
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.5 CG 7.9 FF 7.7 GF 8.1 AN 7.9 RS 8.1 ID 7.8 PR 8 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Other parts still lack speed effects
- **Next priority** Tyres and aero

## TOURING ITERATION 02/30

- **Primary focus** Tyres and aero
- **Playtest performed** Give tyres and aero their own touring gains · Chromium phone and desktop, before and after.
- **Problems discovered** Two fitted parts left cruise at 86
- **Severity** Medium
- **Player impact** Speed builds had one choice
- **Changes implemented** Odd tyre and wing levels each raise cruise by one
- **Verification performed** Bought both on each layout and measured 88. Two tests cover ceilings and parked distance
- **Before and after comparison** Two fitted parts left cruise at 86 → Odd tyre and wing levels each raise cruise by one
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.5 CG 8 FF 7.7 GF 8.1 AN 7.9 RS 8.1 ID 7.8 PR 8 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** No speed previews yet
- **Next priority** Garage speed estimates

## TOURING ITERATION 03/30

- **Primary focus** Garage speed estimates
- **Playtest performed** Preview the next speed gain in the garage · Chromium phone and desktop, before and after.
- **Problems discovered** Only income or boost was shown
- **Severity** Medium
- **Player impact** Flat levels concealed the next speed reward
- **Changes implemented** Quote the next speed-changing level from the same model
- **Verification performed** Fitted the engine in both views. Three tests cover quotes and mutation safety
- **Before and after comparison** Only income or boost was shown → Quote the next speed-changing level from the same model
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.6 CG 8 FF 7.7 GF 8.1 AN 7.9 RS 8.1 ID 7.8 PR 8 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Fitted message still hides speed
- **Next priority** Upgrade receipts

## TOURING ITERATION 04/30

- **Primary focus** Upgrade receipts
- **Playtest performed** Confirm speed gains on installation · Chromium phone and desktop, before and after.
- **Problems discovered** Receipts only stated fitted level
- **Severity** Medium
- **Player impact** The actual speed gain was easy to miss
- **Changes implemented** Measure the difference at installation and display it in both the receipt and compact detail
- **Verification performed** Tyre and wing purchases rendered plus one. Four tests include the no-gain case
- **Before and after comparison** Receipts only stated fitted level → Measure the difference at installation and display it in both the receipt and compact detail
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.6 CG 8 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 7.8 PR 8 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** The pit has no fuel service
- **Next priority** A working tank and pit pump

## TOURING ITERATION 05/30

- **Primary focus** A working tank and pit pump
- **Playtest performed** Integrate a free pit pump with touring and parked income · Chromium phone and desktop, before and after.
- **Problems discovered** Wear was the only service cost
- **Severity** Medium
- **Player impact** Driving distance had no fuel consequence
- **Changes implemented** Unlock a 48 L tank at pit access. Integrate fuel across reserve and empty with wear, boost and capped offline time. Free fill always works
- **Verification performed** At 3 L the observed rate was 1.35. After Refuel it returned to 1.50 and 48 L on both screens. Five tests include reload and repeated fill
- **Before and after comparison** Wear was the only service cost → Unlock a 48 L tank at pit access. Integrate fuel across reserve and empty with wear, boost and capped offline time. Free fill always works
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.6 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 7.9 PR 8 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Range and efficiency need explanation
- **Next priority** Engine economy

## TOURING ITERATION 06/30

- **Primary focus** Engine economy
- **Playtest performed** Tune economy every five engine levels · Chromium phone and desktop, before and after.
- **Problems discovered** Engine level five still used 9.6 L/100 km
- **Severity** Medium
- **Player impact** Upgrades lacked an efficiency payoff
- **Changes implemented** Reduce consumption 0.2 per five levels down to 7.6. Show range and next tune
- **Verification performed** Bought level five. Both displays showed 9.4 and 212 km for 20 L. Six tests include all 51 engine states
- **Before and after comparison** Engine level five still used 9.6 L/100 km → Reduce consumption 0.2 per five levels down to 7.6. Show range and next tune
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.6 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 7.9 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Return report omits fuel
- **Next priority** Long absences

## TOURING ITERATION 07/30

- **Primary focus** Long absences
- **Playtest performed** Report fuel use alongside parked rewards · Chromium phone and desktop, before and after.
- **Problems discovered** An empty return showed only earnings and distance
- **Severity** Medium
- **Player impact** A lower income rate looked unexplained
- **Changes implemented** Add fuel spent and remaining range or a pit prompt for low fuel
- **Verification performed** Simulated four hours at 8 L. Both screens credited 4073 CR and showed the refill prompt. Seven tests cover one-time settlement
- **Before and after comparison** An empty return showed only earnings and distance → Add fuel spent and remaining range or a pit prompt for low fuel
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.6 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** The pump should better explain thresholds
- **Next priority** Low fuel warnings

## TOURING ITERATION 08/30

- **Primary focus** Low fuel warnings
- **Playtest performed** Explain reserve penalties and show refill income · Chromium phone and desktop, before and after.
- **Problems discovered** The tank showed only a negative percentage
- **Severity** Medium
- **Player impact** Players could mistake low fuel for an imminent stop
- **Changes implemented** Segment the gauge, mark reserve and quote the rate a fill will restore
- **Verification performed** At 4 L both panels showed 41 km range, 10% loss and 1.5 CR/s restored. Seven tests passed
- **Before and after comparison** The tank showed only a negative percentage → Segment the gauge, mark reserve and quote the rate a fill will restore
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.7 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Road view lacks fuel state
- **Next priority** Fuel on the road

## TOURING ITERATION 09/30

- **Primary focus** Fuel on the road
- **Playtest performed** Point low-fuel drivers to the pit from the road · Chromium phone and desktop, before and after.
- **Problems discovered** A low tank had no road cue
- **Severity** Medium
- **Player impact** Reduced production was hard to diagnose
- **Changes implemented** Added a pixel pump and subtle pit cue on reserve, a compact gauge otherwise and the compounded loss
- **Verification performed** Returned from Fuel at 4 L and checked both HUDs. Eight tests cover compound rates
- **Before and after comparison** A low tank had no road cue → Added a pixel pump and subtle pit cue on reserve, a compact gauge otherwise and the compounded loss
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.8 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Pit still defaults to plugs
- **Next priority** Pit priorities

## TOURING ITERATION 10/30

- **Primary focus** Pit priorities
- **Playtest performed** Open the pump first when fuel is low · Chromium phone and desktop, before and after.
- **Problems discovered** Pit opened healthy spark plugs despite reserve
- **Severity** Medium
- **Player impact** A warning led to the wrong service
- **Changes implemented** Direct unqualified pit visits to Fuel, keep explicit repairs and offer pending work after a fill
- **Verification performed** At 4 L both pit entries exposed Refuel immediately. Nine tests include explicit job selection
- **Before and after comparison** Pit opened healthy spark plugs despite reserve → Direct unqualified pit visits to Fuel, keep explicit repairs and offer pending work after a fill
- **Quality scores** FI 7.8 VB 8.3 AD 8.4 UI 8.2 UX 7.9 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** The opening still skips quickly
- **Next priority** Welcome

## TOURING ITERATION 11/30

- **Primary focus** Welcome
- **Playtest performed** Give new drivers time to choose a tour · Chromium phone and desktop, before and after.
- **Problems discovered** Three seconds to parse two actions and a price
- **Severity** Medium
- **Player impact** Players can miss the tour
- **Changes implemented** 6.5 second welcome explaining auto driving and first purchase
- **Verification performed** Both controls present on both sizes and all six guide tests passed
- **Before and after comparison** Three seconds to parse two actions and a price → 6.5 second welcome explaining auto driving and first purchase
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 7.9 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Reading time varies
- **Next priority** Interactive guide

## TOURING ITERATION 12/30

- **Primary focus** Interactive guide
- **Playtest performed** Track live goals during the tour · Chromium phone and desktop, before and after.
- **Problems discovered** Static hints repeat the welcome
- **Severity** Medium
- **Player impact** No sense of distance to the first reward
- **Changes implemented** Live credit and metre counters plus offline and speed guidance
- **Verification performed** Advanced through all three cards at both sizes and passed six guide tests
- **Before and after comparison** Static hints repeat the welcome → Live credit and metre counters plus offline and speed guidance
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8 CG 8.1 FF 7.7 GF 8.1 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Timed cards may pass too quickly
- **Next priority** First engine

## TOURING ITERATION 13/30

- **Primary focus** First engine
- **Playtest performed** Spot the first engine purchase · Chromium phone and desktop, before and after.
- **Problems discovered** Grey first purchase resembled a disabled button
- **Severity** Medium
- **Player impact** New players may wait after reaching 12 CR
- **Changes implemented** Show remaining credits until ready then gold and gently moving chevrons
- **Verification performed** Opened at 12 and purchased in follow-up play, income reached 1.65
- **Before and after comparison** Grey first purchase resembled a disabled button → Show remaining credits until ready then gold and gently moving chevrons
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8 CG 8.1 FF 7.7 GF 8.2 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** Focus on distance next
- **Next priority** First kilometre

## TOURING ITERATION 14/30

- **Primary focus** First kilometre
- **Playtest performed** Count down the first kilometre · Chromium phone and desktop, before and after.
- **Problems discovered** Static goal gave no precise distance remaining
- **Severity** Medium
- **Player impact** Hard to predict first reward
- **Changes implemented** Metre and credit countdowns with a green finish cue
- **Verification performed** Bought engine, drove simulated 620 m and read 380 m remaining at both widths
- **Before and after comparison** Static goal gave no precise distance remaining → Metre and credit countdowns with a green finish cue
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8.1 CG 8.1 FF 7.7 GF 8.2 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** First credit countdown needs an explicit destination
- **Next priority** Job collection

## TOURING ITERATION 15/30

- **Primary focus** Job collection
- **Playtest performed** Point to the first bolt · Chromium phone and desktop, before and after.
- **Problems discovered** Generic job label and small earnings target
- **Severity** Medium
- **Player impact** Hard to find where to collect
- **Changes implemented** Pulsing contrast marker and explicit Claim bolt plus jobs page guidance
- **Verification performed** Both screens switched to the green claim cue after crossing 1 km
- **Before and after comparison** Generic job label and small earnings target → Pulsing contrast marker and explicit Claim bolt plus jobs page guidance
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8.2 CG 8.1 FF 7.7 GF 8.2 AN 7.9 RS 8.2 ID 8 PR 8.1 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** The earnings shortcut first opens Journey, requiring a second tap
- **Next priority** Next action

## TOURING ITERATION 16/30

- **Primary focus** Next action
- **Playtest performed** Make the post-claim objective concrete · Chromium phone and desktop, before and after.
- **Problems discovered** Keep driving gave no estimate or reason to keep the bolt
- **Severity** Medium
- **Player impact** First claim led to an unclear chapter
- **Changes implemented** Show remaining metres and explain saving for Rookie
- **Verification performed** One claim paid 45 CR and one bolt, then showed 750 m remaining on both screens
- **Before and after comparison** Keep driving gave no estimate or reason to keep the bolt → Show remaining metres and explain saving for Rookie
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8.2 CG 8.1 FF 7.7 GF 8.2 AN 7.9 RS 8.2 ID 8 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8 OP 8
- **Remaining issues** More advanced tasks still compete
- **Next priority** Pit introduction

## TOURING ITERATION 17/30

- **Primary focus** Pit introduction
- **Playtest performed** Route a reserve crossing to the pump · Chromium phone and desktop, before and after.
- **Problems discovered** Garage action retained the fuel level at entry
- **Severity** High
- **Player impact** A fuel warning opened spark plugs
- **Changes implemented** Read fuel on tap and explain the free pump at unlock
- **Verification performed** At 7.21 L drove 200 m with Garage open. Both layouts now open the 7.19 L fuel view
- **Before and after comparison** Garage action retained the fuel level at entry → Read fuel on tap and explain the free pump at unlock
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8.2 CG 8.1 FF 7.7 GF 8.2 AN 7.9 RS 8.2 ID 8 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.1 OP 8
- **Remaining issues** Pump needs feedback
- **Next priority** Service overview

## TOURING ITERATION 18/30

- **Primary focus** Service overview
- **Playtest performed** Animate a pump receipt · Chromium phone and desktop, before and after.
- **Problems discovered** Filling silently changed the status back to OK
- **Severity** Medium
- **Player impact** Hard to tell what was restored
- **Changes implemented** Animate the gauge and show litres added with new income for 2.4 seconds
- **Verification performed** 3 to 48 L showed +45 L and 1.50 CR/s without spending credits
- **Before and after comparison** Filling silently changed the status back to OK → Animate the gauge and show litres added with new income for 2.4 seconds
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8.2 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.1 OP 8
- **Remaining issues** Repair shortcut still transient
- **Next priority** Upgrade choices

## TOURING ITERATION 19/30

- **Primary focus** Upgrade choices
- **Playtest performed** Preview engine economy before committing · Chromium phone and desktop, before and after.
- **Problems discovered** L4 advertised a distant speed bump instead of the next efficiency gain
- **Severity** Medium
- **Player impact** Unclear reason to invest in fuel economy
- **Changes implemented** Prioritise the next consumption value on efficiency levels in the full garage
- **Verification performed** L4 showed 9.4 L/100km against current 9.6 on both widths. Nine touring tests passed
- **Before and after comparison** L4 advertised a distant speed bump instead of the next efficiency gain → Prioritise the next consumption value on efficiency levels in the full garage
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.2 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.1 OP 8
- **Remaining issues** Dual milestones still share one preview
- **Next priority** Attention cues

## TOURING ITERATION 20/30

- **Primary focus** Attention cues
- **Playtest performed** Give lessons priority over track banners · Chromium phone and desktop, before and after.
- **Problems discovered** Song titles appeared alongside first objectives and receipts
- **Severity** Medium
- **Player impact** Simultaneous messages draw attention away from driving goals
- **Changes implemented** Defer radio cards through first bolt, road events, receipts and visible lessons
- **Verification performed** Forced the same track while driving toward first bolt and saw only the goal and engine receipt
- **Before and after comparison** Song titles appeared alongside first objectives and receipts → Defer radio cards through first bolt, road events, receipts and visible lessons
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.1 OP 8
- **Remaining issues** Unverified physical audio timing
- **Next priority** Repair guidance

## TOURING ITERATION 21/30

- **Primary focus** Repair guidance
- **Playtest performed** Keep repairs reachable after a refill · Chromium phone and desktop, before and after.
- **Problems discovered** A fraction of a litre burned removed Next repair
- **Severity** High
- **Player impact** The next tap could close the pit unexpectedly
- **Changes implemented** Keep repairs available above reserve when work is due
- **Verification performed** Drove 24 m after refilling and retained Next repair. Regression clicked through successfully, ten tests passed
- **Before and after comparison** A fraction of a litre burned removed Next repair → Keep repairs available above reserve when work is due
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.2 OP 8
- **Remaining issues** Full button still accepts tiny top ups
- **Next priority** Return summary

## TOURING ITERATION 22/30

- **Primary focus** Return summary
- **Playtest performed** Explain the cost of returning empty · Chromium phone and desktop, before and after.
- **Problems discovered** Generic low fuel text and a desktop notice at the bottom edge
- **Severity** Medium
- **Player impact** Hard to distinguish fuel loss from wear
- **Changes implemented** Move away report up and quantify penalty with free Pit direction. Keep career repair shortcut explicit
- **Verification performed** Four-hour simulated return showed 4073 CR, 114 km and a 22% penalty on both layouts
- **Before and after comparison** Generic low fuel text and a desktop notice at the bottom edge → Move away report up and quantify penalty with free Pit direction. Keep career repair shortcut explicit
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 7.7 OP 8
- **Remaining issues** Malformed timer overpays separately
- **Next priority** Offline timer

## TOURING ITERATION 23/30

- **Primary focus** Offline timer
- **Playtest performed** Cap saved timer payouts at the timer length · Chromium phone and desktop, before and after.
- **Problems discovered** 60 second timer with 3600 remaining paid one hour
- **Severity** High
- **Player impact** Invalid saves could grant unearned distance and credits
- **Changes implemented** Clamp remaining and use one timer for pause and payout
- **Verification performed** Four hour absence now paid 31 CR for 60 s and paused at 0.478 km. Reload regression passed
- **Before and after comparison** 60 second timer with 3600 remaining paid one hour → Clamp remaining and use one timer for pause and payout
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.3 OP 8
- **Remaining issues** Old saves still charged for fuel
- **Next priority** Save migration

## TOURING ITERATION 24/30

- **Primary focus** Save migration
- **Playtest performed** Start legacy drivers on a full tank · Chromium phone and desktop, before and after.
- **Problems discovered** Saves predating fuel lost 11 litres before seeing the pump
- **Severity** Medium
- **Player impact** Unexplained penalty on updating
- **Changes implemented** Skip fuel accounting for the absence preceding migration
- **Verification performed** Both restored 48 L with 114 km intact. Next absence consumed fuel in regression test
- **Before and after comparison** Saves predating fuel lost 11 litres before seeing the pump → Skip fuel accounting for the absence preceding migration
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.4 OP 8
- **Remaining issues** Hardware persistence untested
- **Next priority** Rapid inputs

## TOURING ITERATION 25/30

- **Primary focus** Rapid inputs
- **Playtest performed** Reject repeated top ups on a full display · Chromium phone and desktop, before and after.
- **Problems discovered** A 3 metre drive allowed another save and pump sound
- **Severity** Medium
- **Player impact** Rapid taps waste storage writes
- **Changes implemented** Require 0.01 L of space before allowing another fill in model and view
- **Verification performed** Browser second fill changed from true to false and 100 repeated attempts held the saved revision steady
- **Before and after comparison** A 3 metre drive allowed another save and pump sound → Require 0.01 L of space before allowing another fill in model and view
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7 PE U ST 8.5 OP 8
- **Remaining issues** Display rounds fractional litres
- **Next priority** Reduced motion

## TOURING ITERATION 26/30

- **Primary focus** Reduced motion
- **Playtest performed** Let reduced motion users pace their tour · Chromium phone and desktop, before and after.
- **Problems discovered** Requested cards advanced while still being read
- **Severity** Medium
- **Player impact** Slow readers could miss the explanation
- **Changes implemented** Keep opted-in cards until Next or Skip with reduced motion and drop shrinking lesson underline
- **Verification performed** After eight simulated seconds both displays stayed on Cruise. Seven guide tests passed including 30 second holds
- **Before and after comparison** Requested cards advanced while still being read → Keep opted-in cards until Next or Skip with reduced motion and drop shrinking lesson underline
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8 DE 8 AC 7.6 PE U ST 8.5 OP 8
- **Remaining issues** Welcome itself still times out
- **Next priority** Small screens

## TOURING ITERATION 27/30

- **Primary focus** Small screens
- **Playtest performed** Separate viewing tools from driving on small phones · Chromium phone and desktop, before and after.
- **Problems discovered** Seven icons shared one row beside speed
- **Severity** Medium
- **Player impact** Tiny shutter and cockpit targets
- **Changes implemented** Group two 44 unit view controls above speed on narrow advanced layouts
- **Verification performed** Compared both layouts and passed 17 cockpit tests including shutter width and separation
- **Before and after comparison** Seven icons shared one row beside speed → Group two 44 unit view controls above speed on narrow advanced layouts
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.3 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8.3 DE 8 AC 7.6 PE U ST 8.5 OP 8
- **Remaining issues** Touch emulation only
- **Next priority** Late-game focus

## TOURING ITERATION 28/30

- **Primary focus** Late-game focus
- **Playtest performed** Route Journey to a free recovery · Chromium phone and desktop, before and after.
- **Problems discovered** At 4 L Journey suggested spending on a dash cam
- **Severity** Medium
- **Player impact** Missed a free income restoration
- **Changes implemented** Prioritise the pump ahead of optional purchases while keeping earned cups first
- **Verification performed** Both views offered Open pump and the test restored the previous objective after filling
- **Before and after comparison** At 4 L Journey suggested spending on a dash cam → Prioritise the pump ahead of optional purchases while keeping earned cups first
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.4 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.2 EC 7.2 LT 7 MO 8.3 DE 8 AC 7.6 PE U ST 8.5 OP 8
- **Remaining issues** Fuel can temporarily displace other goals
- **Next priority** Pacing simulations

## TOURING ITERATION 29/30

- **Primary focus** Pacing simulations
- **Playtest performed** Tune late speed and forecast unattended reserve · Chromium phone and desktop, before and after.
- **Problems discovered** Final route came at 47m35s, before the 48 minute guard, and the pump gave no time estimate
- **Severity** Medium
- **Player impact** Late upgrades shortened discovery and long returns were hard to plan
- **Changes implemented** After L12 add speed every six levels. Forecast parked minutes to reserve. Simulate refills and follow the pump action in guided careers
- **Verification performed** L5 showed 263 min to reserve. Rerun opened final route at 48m07s and all four policies finished. Guided three-day regression and 14 touring tests passed
- **Before and after comparison** Final route came at 47m35s, before the 48 minute guard, and the pump gave no time estimate → After L12 add speed every six levels. Forecast parked minutes to reserve. Simulate refills and follow the pump action in guided careers
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.4 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.3 EC 7.4 LT 7.3 MO 8.3 DE 8 AC 7.6 PE U ST 8.5 OP 8
- **Remaining issues** 206x one-hour active to occasional earnings gap despite equal cups
- **Next priority** Release audit

## TOURING ITERATION 30/30

- **Primary focus** Release audit
- **Playtest performed** Finish touring stats and restore the release size budget · Chromium phone and desktop, before and after.
- **Problems discovered** Max engine hid economy. Phone event receipts risked covering view tools. Gzipped scripts exceeded budget by 1209 bytes
- **Severity** High
- **Player impact** Drivers could lose track of results and builds failed the release guard
- **Changes implemented** Show maximum cruise and consumption, lift notices, refine sub-minute estimates and bundle adjacent scripts with isolated beta checks
- **Verification performed** 220 tests, check, production build, fixture, career and rally simulations passed. Compressed code 199372 of 204800 bytes. Ten minute fixture 969 ms, day away 14 ms. Retested bundled intro, pump and L50 in Chromium. All 12 viewport probes toggled cockpit and filled, no offscreen HUD controls
- **Before and after comparison** Max engine hid economy. Phone event receipts risked covering view tools. Gzipped scripts exceeded budget by 1209 bytes → Show maximum cruise and consumption, lift notices, refine sub-minute estimates and bundle adjacent scripts with isolated beta checks
- **Quality scores** FI 8.1 VB 8.3 AD 8.4 UI 8.3 UX 8.4 CG 8.1 FF 7.7 GF 8.2 AN 8.1 RS 8.3 ID 8.2 PR 8.3 EC 7.4 LT 7.3 MO 8.3 DE 8.1 AC 7.6 PE U ST 8.5 OP 8.2
- **Remaining issues** Narrowest HUD width 34 px at 320. No physical devices or human panels. Simulation times are CPU checks, not frame rates. Remote CI tracked separately
- **Next priority** Physical device and player validation.


# Sunset drive · 30 new rounds following PR #78

All review and player perspectives here are AI assessments. Browser passes use Chromium touch and mouse emulation, real canvas drawing and the CPU renderer with controlled frames unless noted. MP3 requests are intercepted locally. See GitHub Actions for packaged audio and WebGL checks. Scenarios use fresh profiles or prepared local saves. Scores are provisional judgements out of ten. U means unverified. OP is a holistic judgement.

FI = first impressions · VB = visual beauty · AD = art direction · UI = UI consistency · UX = UX clarity · CG = core gameplay · FF = fun · GF = game feel · AN = animation · RS = rewards · ID = idle · PR = progression · EC = economy · LT = long-term motivation · MO = mobile · DE = desktop · AC = accessibility · PE = performance · ST = stability · OP = overall polish

Baseline FI 7.4 · VB 8.3 · AD 8.6 · UI 7.6 · UX 6.6 · CG 7.5 · FF 7.2 · GF 7.6 · AN 7.5 · RS 7.3 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.6 · AC 6.6 · PE U · ST 7.9 · OP 7.4

- [x] S01 First drive audit
- [x] S02 Opening seconds
- [x] S03 Onboarding
- [x] S04 Driving loop
- [x] S05 Navigation
- [x] S06 Identity
- [x] S07 Lighting and contrast
- [x] S08 Numbers
- [x] S09 Components
- [x] S10 Scenery
- [x] S11 Press feedback
- [x] S12 Motion
- [x] S13 Collection
- [x] S14 Milestones
- [x] S15 Sound
- [x] S16 Early spending
- [x] S17 Midgame choice
- [x] S18 Late scaling
- [x] S19 Returning drivers
- [x] S20 Career goals
- [x] S21 Thumb reach
- [x] S22 Desktop
- [x] S23 Accessibility
- [x] S24 Anticipation
- [x] S25 Friction
- [x] S26 Performance
- [x] S27 Save recovery
- [x] S28 Pixel inspection
- [x] S29 Independent replay
- [x] S30 Release audit

## SUNSET ITERATION 01/30

- **Primary focus** First drive audit
- **Playtest performed** fresh · 390×844,1280×720 · skip → title → setting5 → close
- **Problems discovered** Pause still promised income and showed a charge meter
- **Severity** High
- **Player impact** New players could mistake a stopped car for passive play
- **Changes implemented** #1 Replace the frozen rate with paused. #2 Give Resume its own play control
- **Verification performed** Captured the stopped HUD at zero credits, ran the resume test and removed the paused event hitbox after review. Independent AI review — PASS Resume is distinct at both widths and the paused-wallet test passes. Hide any inert road-event button from tab order while paused.
- **Before and after comparison** Show paused earnings accurately and make Resume a distinct action
- **Quality scores** FI 7.4 · VB 8.3 · AD 8.6 · UI 7.7 · UX 6.9 · CG 7.5 · FF 7.2 · GF 7.6 · AN 7.5 · RS 7.3 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.6 · AC 6.6 · PE U · ST 7.9 · OP 7.4
- **Remaining issues** Two welcome timers imply two rewards
- **Next priority** Opening seconds

## SUNSET ITERATION 02/30

- **Primary focus** Opening seconds
- **Playtest performed** fresh · 320×568,1366×768 · road
- **Problems discovered** Two timers filled independently of the wallet
- **Severity** Medium
- **Player impact** The first apparent finish line was meaningless
- **Changes implemented** #3 Tie the miniature car to the engine price. #4 Show live credits and speed benefit on the opening screen
- **Verification performed** Compared a three-second advance at both widths and reran seven guide cases. Independent AI review — PASS Wallet and progress bar now agree. The engine goal and both controls fit at 320px and 1366px.
- **Before and after comparison** Replace the welcome stopwatch with real engine progress and a live price
- **Quality scores** FI 7.9 · VB 8.3 · AD 8.6 · UI 7.7 · UX 7.2 · CG 7.5 · FF 7.2 · GF 7.6 · AN 7.5 · RS 7.5 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.6 · AC 6.6 · PE U · ST 7.9 · OP 7.5
- **Remaining issues** The bolt lesson omits a prerequisite
- **Next priority** Onboarding

## SUNSET ITERATION 03/30

- **Primary focus** Onboarding
- **Playtest performed** freshR · 360×800,1280×720 · learn → learn → learn
- **Problems discovered** Distance alone did not open the first job and tips only moved forward
- **Severity** Medium
- **Player impact** Readers who missed a step had no way back
- **Changes implemented** #5 Allow revisiting earlier lessons. #6 Explain both first-job gates
- **Verification performed** Went back and forward on the reduced motion tour, checked the spoken engine requirement and guide suite. Independent AI review — PASS The final tip names both requirements and Back returns to the preceding live slide. No control overlap in either screenshot.
- **Before and after comparison** Teach the engine prerequisite and add a way back through the tour
- **Quality scores** FI 8 · VB 8.3 · AD 8.6 · UI 7.7 · UX 7.5 · CG 7.5 · FF 7.2 · GF 7.6 · AN 7.5 · RS 7.5 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.6 · AC 7.1 · PE U · ST 7.9 · OP 7.5
- **Remaining issues** Skip floats above the tips on short layouts
- **Next priority** Driving loop

## SUNSET ITERATION 04/30

- **Primary focus** Driving loop
- **Playtest performed** engine · 375×812,1440×900 · garage → buy
- **Problems discovered** First fitting immediately advertised level four and repeated a static kilometre
- **Severity** Medium
- **Player impact** An impatient player could miss the effect of spending 12 CR
- **Changes implemented** #7 Display the new cruise speed. #8 Count down actual metres toward the first job
- **Verification performed** Bought the engine in both profiles and read 92 km/h and the decreasing distance-job counter. Independent AI review — PASS First fit displays the actual 92 km/h and a distinct distance countdown on phone and desktop. Full progress is capped before drawing.
- **Before and after comparison** Give the first engine a speed receipt and a live distance to the first bolt
- **Quality scores** FI 8 · VB 8.3 · AD 8.6 · UI 7.7 · UX 7.5 · CG 7.8 · FF 7.4 · GF 7.6 · AN 7.5 · RS 7.8 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.6 · AC 7.1 · PE U · ST 7.9 · OP 7.6
- **Remaining issues** Advanced panels still compete for attention
- **Next priority** Navigation

## SUNSET ITERATION 05/30

- **Primary focus** Navigation
- **Playtest performed** late · 390×844,1280×720 · cash
- **Problems discovered** Two rows of multicolour tabs competed with the next action
- **Severity** Medium
- **Player impact** A returning player had to scan every highlight
- **Changes implemented** #9 Use a single selection colour for Journey subtabs. #10 Standardise compact tab identities on both platforms
- **Verification performed** Compared Journey screens and reran 18 guide and controller tests after correcting an invalid colour reference. Independent AI review — PASS Distinct gold selection separates Journey tasks from tabs. The p in Trip meets its underline at desktop size, worth spacing out in typography review.
- **Before and after comparison** Keep tab names stable and separate Journey tasks from the main navigation
- **Quality scores** FI 8 · VB 8.3 · AD 8.6 · UI 8 · UX 7.7 · CG 7.8 · FF 7.4 · GF 7.6 · AN 7.5 · RS 7.8 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.8 · AC 7.1 · PE U · ST 7.9 · OP 7.7
- **Remaining issues** Unlabelled parts still require trial taps
- **Next priority** Identity

## SUNSET ITERATION 06/30

- **Primary focus** Identity
- **Playtest performed** mid · 412×915,1366×768 · garage
- **Problems discovered** Silent symbols made the garage a guessing game
- **Severity** Medium
- **Player impact** Casual drivers could not tell which parts to compare
- **Changes implemented** #11 Add part names sized to the grid. #12 Repeat the welcome livery on workshop panels
- **Verification performed** Checked six labels and prices at 412 and 1366 pixels. Independent AI review — PASS Labels, levels and prices remain distinct in both captures. Width and height thresholds preserve compact tiles when space is limited.
- **Before and after comparison** Turn anonymous garage tiles into labelled rally parts with matching team stripes
- **Quality scores** FI 8 · VB 8.5 · AD 8.8 · UI 8.1 · UX 7.8 · CG 7.8 · FF 7.4 · GF 7.6 · AN 7.5 · RS 7.8 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.2 · DE 7.8 · AC 7.1 · PE U · ST 7.9 · OP 7.7
- **Remaining issues** Road light makes the bottom controls uneven
- **Next priority** Lighting and contrast

## SUNSET ITERATION 07/30

- **Primary focus** Lighting and contrast
- **Playtest performed** late · 360×800,1440×900 · cockpit → cockpit
- **Problems discovered** Vignette darkened scenery while bright road markings showed through controls
- **Severity** Medium
- **Player impact** The eye lost the icons during camera changes
- **Changes implemented** #13 Recover shadow detail at the edges. #14 Give the controls a local contrast layer
- **Verification performed** Toggled cockpit twice and compared the controls over the road on both screens. Independent AI review — PASS Road detail survives the vignette and the portrait camera pair stays readable above the strip. Hidden HUD and cinema bypass added shading.
- **Before and after comparison** Lighten the road and put contrast behind the driving controls
- **Quality scores** FI 8 · VB 8.6 · AD 8.8 · UI 8.1 · UX 7.8 · CG 7.8 · FF 7.4 · GF 7.6 · AN 7.5 · RS 7.8 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.6 · DE 8 · AC 7.1 · PE U · ST 7.9 · OP 7.8
- **Remaining issues** Trip descender touches the selection rule
- **Next priority** Numbers

## SUNSET ITERATION 08/30

- **Primary focus** Numbers
- **Playtest performed** rich · 320×568,1280×720 · title → close → cash
- **Problems discovered** The Trip label met its underline and TOTAL resembled spendable funds
- **Severity** Medium
- **Player impact** A completionist comparing large balances could misread progress
- **Changes implemented** #15 Separate tab icons and descenders. #16 Label the secondary total as earned and soften its colour
- **Verification performed** Loaded an extreme wallet and checked 999k, 999t, 1q and invalid values with assertions. Independent AI review — PASS Both screenshots distinguish spendable and earned CR at the 1q cap. The phone tabs clear their underline, though their icons still nearly touch the names.
- **Before and after comparison** Clear the tab underline and distinguish lifetime earnings from the wallet
- **Quality scores** FI 8 · VB 8.6 · AD 8.8 · UI 8.3 · UX 7.8 · CG 7.8 · FF 7.4 · GF 7.6 · AN 7.5 · RS 7.8 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.8 · DE 8 · AC 7.3 · PE U · ST 7.9 · OP 7.8
- **Remaining issues** Reset looks like a routine action
- **Next priority** Components

## SUNSET ITERATION 09/30

- **Primary focus** Components
- **Playtest performed** late · 390×844,1366×768 · title
- **Problems discovered** Reset competed with normal settings and camera mode was ambiguous
- **Severity** Medium
- **Player impact** A stray tap opened a destructive flow
- **Changes implemented** #17 Render a tour switch with accessible state. #18 Move reset to a quiet review link with confirmation intact
- **Verification performed** Toggled the tour twice and cancelled a reset, verified the pressed state and controller cases. Independent AI review — PASS Settings rebuild refreshes aria-pressed on tour selection and the lighter reset link still opens the existing confirmation path.
- **Before and after comparison** Show camera tour state and demote reset to a quiet review link
- **Quality scores** FI 8 · VB 8.6 · AD 8.8 · UI 8.4 · UX 8 · CG 7.8 · FF 7.4 · GF 7.6 · AN 7.5 · RS 7.8 · ID 7.3 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.8 · DE 8 · AC 7.5 · PE U · ST 8 · OP 7.9
- **Remaining issues** The valley sky changes little with career progress
- **Next priority** Scenery

## SUNSET ITERATION 10/30

- **Primary focus** Scenery
- **Playtest performed** early · 430×932,1440×900 · cockpit → cockpit
- **Problems discovered** The original sunset had little visible career change
- **Severity** Medium
- **Player impact** Idle players had no distant landmark for their first cup
- **Changes implemented** #19 Build a striped low-poly balloon with slow wind and lift. #20 Add a chase balloon after Rookie, still in reduced motion
- **Verification performed** Compared the valley at both widths after a camera switch, checked the silhouette and ran drive tests. Independent AI review — PASS The balloon reads clearly against the sunset on both screens. Its drift stops with reduced motion, and the renderer restores the previous layer opacity.
- **Before and after comparison** Bring the valley to life with drifting rally balloons that mark career progress
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.4 · UX 8 · CG 7.8 · FF 7.4 · GF 7.6 · AN 8 · RS 7.8 · ID 7.6 · PR 7.6 · EC 6.3 · LT 6.9 · MO 7.8 · DE 8 · AC 7.5 · PE U · ST 8 · OP 8
- **Remaining issues** The car preview can pass behind signs
- **Next priority** Press feedback

## SUNSET ITERATION 11/30

- **Primary focus** Press feedback
- **Playtest performed** mid · 390×844,1280×720 · garage → part1
- **Problems discovered** Touch had no visible state before release
- **Severity** Medium
- **Player impact** Repeated taps felt uncertain on slower frames
- **Changes implemented** #21 Give touch a recessed highlight. #22 Clear the highlight on cancellation, leave and focus loss
- **Verification performed** Selected navigator then dispatched press, cancellation and another press without purchasing. Verified cleared and held states. Independent AI review — PASS The press styling is visual only, leaves click as the sole purchase event, and releases on cancellation, blur and pointer loss.
- **Before and after comparison** Make touch presses visible immediately and clear them on cancellation
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.4 · UX 8 · CG 7.8 · FF 7.6 · GF 8 · AN 8 · RS 7.8 · ID 7.6 · PR 7.6 · EC 6.3 · LT 6.9 · MO 8 · DE 8 · AC 7.5 · PE U · ST 8 · OP 8
- **Remaining issues** Fast tab hops restart the accent from the wrong location
- **Next priority** Motion

## SUNSET ITERATION 12/30

- **Primary focus** Motion
- **Playtest performed** mid · 375×812,1366×768 · garage → tab4 → tab1
- **Problems discovered** A second tap during a tab sweep restarted at the previous target
- **Severity** Medium
- **Player impact** The moving accent could jump ahead of the finger
- **Changes implemented** #23 Carry the active underline through interruptions. #24 Shorten easing and discard obsolete panel coordinates
- **Verification performed** Switched Garage to Map to Skills and asserted the next sweep started at the displayed intermediate coordinate. Independent AI review — PASS Each new tab transition starts from the painted position and leaves hit targets fixed. Both captures end on Skills. Resetting the origin on resize would also avoid stale horizontal coordinates.
- **Before and after comparison** Let fast tab changes continue from the last visible frame
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 7.8 · FF 7.6 · GF 8.2 · AN 8.3 · RS 7.8 · ID 7.6 · PR 7.6 · EC 6.3 · LT 6.9 · MO 8 · DE 8 · AC 7.5 · PE U · ST 8 · OP 8
- **Remaining issues** Reward strips can get cramped on the smallest screen
- **Next priority** Collection

## SUNSET ITERATION 13/30

- **Primary focus** Collection
- **Playtest performed** bolt · 320×568,1280×720 · cash → goal
- **Problems discovered** A static payout could be overlooked after the goal changed
- **Severity** Medium
- **Player impact** There was no spoken receipt for the job
- **Changes implemented** #25 Count up the receipt without delaying income. #26 Announce final CR and bolts once for assistive technology
- **Verification performed** Claimed the first bolt, read the live announcement and asserted that a repeated claim paid nothing. Independent AI review — PASS The 320 ms count only affects drawing, the existing coach receives the full amount, and an immediate second claim leaves the balance unchanged.
- **Before and after comparison** Animate job credits into a clear receipt and announce each payout once
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 7.8 · FF 7.6 · GF 8.3 · AN 8.3 · RS 8.1 · ID 7.6 · PR 7.6 · EC 6.3 · LT 6.9 · MO 8 · DE 8 · AC 7.7 · PE U · ST 8 · OP 8.1
- **Remaining issues** Cup announcements are visually small
- **Next priority** Milestones

## SUNSET ITERATION 14/30

- **Primary focus** Milestones
- **Playtest performed** early · 390×844,1280×720 · cash → goal
- **Problems discovered** The Rookie toast mentioned postcards alone
- **Severity** Medium
- **Player impact** The first cup hid its value to an optimizer
- **Changes implemented** #27 Stamp the cup receipt with a finish flag. #28 Show and speak the cumulative cup bonus
- **Verification performed** Paid the Rookie fee, confirmed one plate, checked 25 percent and the next dash cam objective. Independent AI review — PASS Rookie ribbon clears the Journey panel in both captures. The announced cumulative bonus matches the current season income formula.
- **Before and after comparison** Celebrate a new plate with a chequered ribbon and its lasting income bonus
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 7.8 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.4 · ID 7.6 · PR 7.9 · EC 6.3 · LT 7.1 · MO 8 · DE 8 · AC 7.7 · PE U · ST 8 · OP 8.1
- **Remaining issues** Cups share the ordinary claim sound
- **Next priority** Sound

## SUNSET ITERATION 15/30

- **Primary focus** Sound
- **Playtest performed** engine · 360×800,1366×768 · garage → buy
- **Problems discovered** Winning a plate sounded identical in code to picking up a bolt
- **Severity** Medium
- **Player impact** Rare milestones lacked distinct audio feedback
- **Changes implemented** #29 Use a longer damped impulse for a plate. #30 Prioritise the win over the click cooldown
- **Verification performed** Played engine and cup flows, ran 18 scheduling tests including pause and repeat suppression. Removed an unreachable volume check after review. No listening test. Independent AI review — PASS Cup and part durations are distinct and pause plus repeat guards pass. Zero volume is unreachable because setVolume clamps to 5%, so avoid claiming a mute change.
- **Before and after comparison** Distinguish cup wins from routine mechanical clicks and test rapid sound effects
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 7.8 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.4 · ID 7.6 · PR 7.9 · EC 6.3 · LT 7.1 · MO 8 · DE 8 · AC 7.7 · PE U · ST 8 · OP 8.1
- **Remaining issues** Needs listening on speakers, early advice may waste savings
- **Next priority** Early spending

## SUNSET ITERATION 16/30

- **Primary focus** Early spending
- **Playtest performed** early · 390×844,1280×720 · cash
- **Problems discovered** An 80 CR engine would pay back after the first fee was already affordable
- **Severity** High
- **Player impact** Following the suggestion could delay Rookie
- **Changes implemented** #31 Compare spend against unboosted time to fee. #32 Show an estimated saving time near the target
- **Verification performed** Replayed a 610 CR wallet. The previous part0 goal became a roughly 67 second wait that stayed stable under boost. Independent AI review — PASS Swept Rookie balances from 0 to 999 CR with and without boost. Advice stayed consistent, recommending the engine at 400 and saving at 650.
- **Before and after comparison** Use unboosted payback to protect the next cup and show the wait to save
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 8 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.4 · ID 7.6 · PR 8 · EC 7.1 · LT 7.1 · MO 8 · DE 8 · AC 7.7 · PE U · ST 8 · OP 8.2
- **Remaining issues** An automatic order can still consume an earned fee
- **Next priority** Midgame choice

## SUNSET ITERATION 17/30

- **Primary focus** Midgame choice
- **Playtest performed** late · 390×844,1280×720 · cash
- **Problems discovered** Automated purchases could revoke eligibility and useful packs came late
- **Severity** High
- **Player impact** Infrequent players lost time to individual upgrades
- **Changes implemented** #33 Offer team orders from the first unlocked tour with a protected surplus. #34 Reserve an affordable fee during automatic upgrades
- **Verification performed** Opened a 39 km order with 150k credits then cancelled. Ran auto-spend checks at the fee and with surplus. Independent AI review — PASS A 25% build leaves the full fee at the 4/3 threshold. The automatic mechanic test keeps eligibility and resumes buying once surplus accrues.
- **Before and after comparison** Offer optional team orders earlier and reserve earned cup fees from automation
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.4 · ID 7.9 · PR 8.2 · EC 7.6 · LT 7.1 · MO 8 · DE 8 · AC 7.7 · PE U · ST 8 · OP 8.2
- **Remaining issues** A month of veteran earnings can hit the wallet cap
- **Next priority** Late scaling

## SUNSET ITERATION 18/30

- **Primary focus** Late scaling
- **Playtest performed** rich · 390×844,1280×720 · garage → tab1
- **Problems discovered** Veteran scaling filled both wallets to the hard cap during the month simulation
- **Severity** High
- **Player impact** Extra crew trips stopped having value
- **Changes implemented** #35 Keep the first fifty excess ranks and taper subsequent income using square root growth. #36 Show the actual bonus on screen and to assistive technology
- **Verification performed** Checked rank thresholds, Skills on a capped save and the 30 day rerun. Active and occasional wallets finished at 272.32T and 62.92T. Independent AI review — PASS Checked 2,000 overflow ranks for strictly rising rates. Large saves retain all points but earn a smaller multiplier, so disclose the rebalance to veteran players.
- **Before and after comparison** Taper veteran income beyond 50 overflow points without deleting ranks
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.4 · ID 8 · PR 8.3 · EC 7.9 · LT 7.4 · MO 8 · DE 8 · AC 7.7 · PE U · ST 8 · OP 8.3
- **Remaining issues** Existing veterans above 50 will earn at the lower rate. All 186 levels still finish
- **Next priority** Returning drivers

## SUNSET ITERATION 19/30

- **Primary focus** Returning drivers
- **Playtest performed** late · 375×812,1366×768 · title → close → away
- **Problems discovered** The return report omitted completed crew orders
- **Severity** Medium
- **Player impact** Returning players could miss their unclaimed cargo
- **Changes implemented** #37 Itemise new bolts and haul separately. #38 Give longer reports eight seconds and announce them
- **Verification performed** A four-hour return showed 240 new bolts. Fixed a review blocker by reserving the full receipt height, then opened Journey while the report was visible. The one-hour test confirmed a single collection across reload. Independent AI review — PASS Revised portrait offset leaves 13px clearance above the panel for the full crew and fuel receipt. Crate delta and single collection test pass.
- **Before and after comparison** Separate new crew cargo from spendable income after a long absence
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.4 · PR 8.3 · EC 7.9 · LT 7.4 · MO 8 · DE 8 · AC 7.9 · PE U · ST 8.2 · OP 8.3
- **Remaining issues** Path progress still requires interpreting several gates
- **Next priority** Career goals

## SUNSET ITERATION 20/30

- **Primary focus** Career goals
- **Playtest performed** mid · 320×568,1366×768 · cash → path → later → earlier
- **Problems discovered** The path only showed a list index
- **Severity** Medium
- **Player impact** Completionists could not distinguish a preview from earned progress
- **Changes implemented** #39 Track actual path completion in Journey. #40 Show remaining metres or the selected prerequisite in Path and publish the 13 checkpoint simulation
- **Verification performed** Browsed both directions at 320 and 1366. A guide regression exposed shared announcements, now split into receipt and tutorial regions. Reran guide and payout tests. Independent AI review — PASS The 320px and desktop path views show remaining metres and the same gate. A distinct receipt live region avoids overwriting guide announcements. The simulation explicitly separates independent offline samples.
- **Before and after comparison** Track career discoveries and show what each selected milestone still needs
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.5 · UX 8 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.4 · PR 8.5 · EC 7.9 · LT 7.7 · MO 8 · DE 8 · AC 8 · PE U · ST 8.1 · OP 8.3
- **Remaining issues** Landscape intro has an awkward floating skip target
- **Next priority** Thumb reach

## SUNSET ITERATION 21/30

- **Primary focus** Thumb reach
- **Playtest performed** freshR · 320×568,844×390,1366×768 · learn → learn
- **Problems discovered** Skip floated across the car in landscape
- **Severity** Medium
- **Player impact** Reading a tip required reaching between two rows
- **Changes implemented** #41 Consolidate Back, Skip and Next into one thumb row
- **Verification performed** Moved forward and back at 320 portrait, 844 landscape and desktop. Checked a shared centreline and at least 44 CSS pixels of height. Independent AI review — PASS At 320px Back and Skip retain 83px width and 9px gaps. All three actions fit one unobstructed row in both orientations.
- **Before and after comparison** Keep tour actions in one reachable row across phone rotations
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.6 · UX 8.3 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.4 · PR 8.5 · EC 7.9 · LT 7.7 · MO 8.4 · DE 8 · AC 8 · PE U · ST 8.1 · OP 8.4
- **Remaining issues** Desktop icons still hide their shortcuts
- **Next priority** Desktop

## SUNSET ITERATION 22/30

- **Primary focus** Desktop
- **Playtest performed** late · 390×844,1920×1080 · garage → close
- **Problems discovered** The desktop icon row offered no keyboard discovery
- **Severity** Medium
- **Player impact** Mouse players had to experiment or consult the manual
- **Changes implemented** #42 Reveal key and action on desktop hover or focus without adding a permanent toolbar
- **Verification performed** Hovered Garage with a real mouse event in 1920 emulation and checked the shortcut attribute on both profiles. Independent AI review — PASS All seven shortcut labels match the keyboard switch. The B hint clears the desktop toolbar and is absent on touch.
- **Before and after comparison** Reveal desktop driving shortcuts on hover and keyboard focus
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.6 · UX 8.4 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.4 · PR 8.5 · EC 7.9 · LT 7.7 · MO 8.4 · DE 8.6 · AC 8.1 · PE U · ST 8.1 · OP 8.4
- **Remaining issues** Compact panels need improved keyboard feedback
- **Next priority** Accessibility

## SUNSET ITERATION 23/30

- **Primary focus** Accessibility
- **Playtest performed** engineR · 390×844,1280×720 · garage → :Tab
- **Problems discovered** The first price was only painted and the faint focus ring escaped the panel
- **Severity** Medium
- **Player impact** Keyboard users could spend without hearing the cost
- **Changes implemented** #43 Expose the price and selected part to assistive technology with a high contrast inset focus indicator
- **Verification performed** Tabbed to Buy in reduced motion and checked the description before and after purchase in the regression test. Independent AI review — PASS The focus ring stays inside both engine buttons and the first-purchase test confirms the price description updates from 12 to 16 credits.
- **Before and after comparison** Make garage prices and focus clear before a keyboard purchase
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.4 · CG 8.2 · FF 7.8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.4 · PR 8.5 · EC 7.9 · LT 7.7 · MO 8.4 · DE 8.7 · AC 8.4 · PE U · ST 8.1 · OP 8.4
- **Remaining issues** Postcard goal hides its destination
- **Next priority** Anticipation

## SUNSET ITERATION 24/30

- **Primary focus** Anticipation
- **Playtest performed** late · 360×800,1440×900 · cash
- **Problems discovered** The next postcard was called a new pair without naming either half
- **Severity** Medium
- **Player impact** A collector had no way to anticipate the destination
- **Changes implemented** #44 Name the route, station and capture method before driving
- **Verification performed** Read Sunset Valley and Night Ride FM, then tested that a missing Pine Forest print pins the matching route and station. Independent AI review — PASS In 32 controlled Legend goals the displayed route and station matched the actual pin and tuning. The description stays legible at 360px.
- **Before and after comparison** Preview the actual route and radio pairing for the next missing postcard
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.5 · CG 8.2 · FF 8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.4 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.4 · DE 8.7 · AC 8.4 · PE U · ST 8.1 · OP 8.4
- **Remaining issues** The idle crew action appears tappable but does nothing
- **Next priority** Friction

## SUNSET ITERATION 25/30

- **Primary focus** Friction
- **Playtest performed** mid · 390×844,1280×720 · garage → tab3 → collect
- **Problems discovered** The bottom action said tap to send but called collect on an empty crate
- **Severity** Medium
- **Player impact** Players repeatedly pressed a dead control
- **Changes implemented** #45 Dispatch recon from the idle action and explicitly distinguish busy and collect states
- **Verification performed** Started recon from the bottom button, simulated completion and collected once. Removed the busy hover highlight and repeated the browser pass. Independent AI review — PASS Idle, busy and collect are distinct in the fixture, with recall still available. Desktop hover still lights the disabled on-tour action.
- **Before and after comparison** Replace the idle crew button with a working recon dispatch
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.6 · CG 8.4 · FF 8.1 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.4 · DE 8.7 · AC 8.4 · PE U · ST 8.1 · OP 8.4
- **Remaining issues** The balloon mesh allocates ring arrays every frame
- **Next priority** Performance

## SUNSET ITERATION 26/30

- **Primary focus** Performance
- **Playtest performed** late · 360×800,1280×720 · garage → close
- **Problems discovered** The festival mesh remade ten ring arrays per frame
- **Severity** Medium
- **Player impact** Idle viewing incurred avoidable allocation and geometry cost
- **Changes implemented** #46 Precompute the balloon shape and reuse transformed vertices across both meshes
- **Verification performed** Compared renders, 3960 vertex values and aggregate output. In three 3000-frame isolated samples the median fell from 267 to 83 ms and counted ring allocations from 30000 to zero. Gzip 201203 bytes. Independent AI review — PASS Mesh.vertex copies all coordinates immediately into the vertex buffer, so shared points cannot alias prior draws. Both balloon silhouettes survived on phone and desktop.
- **Before and after comparison** Reuse the valley mesh between frames and eliminate repeated trigonometry
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.6 · CG 8.4 · FF 8.1 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.4 · DE 8.7 · AC 8.4 · PE 7.6 · ST 8.3 · OP 8.4
- **Remaining issues** The microbenchmark cannot establish device frame rate
- **Next priority** Save recovery

## SUNSET ITERATION 27/30

- **Primary focus** Save recovery
- **Playtest performed** mid · 390×844,1280×720 · garage → buy → close
- **Problems discovered** A competing tab with the same revision could lose its wallet
- **Severity** High
- **Player impact** Progress could silently roll back when a background tab woke up
- **Changes implemented** #47 Detect diverging equal revisions and load the winning payload when the tab resumes
- **Verification performed** Reproduced the overwrite in both browsers. The corrected write refused to replace 9000 CR. A hide, resume and reopen test adopted the winning save. All 143 local cases passed. Independent AI review — PASS A changed payload at equal revision prevents overwrite and the resume test adopts its wallet. Storage remains a read then write, without atomic cross-tab locking.
- **Before and after comparison** Preserve the other tab's save when two writers share a revision
- **Quality scores** FI 8 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.6 · CG 8.4 · FF 8.1 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.4 · DE 8.7 · AC 8.4 · PE 7.6 · ST 8.7 · OP 8.4
- **Remaining issues** Local storage still has no atomic cross-tab transaction
- **Next priority** Pixel inspection

## SUNSET ITERATION 28/30

- **Primary focus** Pixel inspection
- **Playtest performed** late · 320×568,768×1024,1280×720 · garage → tab1 → tab0
- **Problems discovered** Dense phone tabs nearly joined icons to labels and touched readiness dots
- **Severity** Medium
- **Player impact** Visual grouping was hard to follow at 320 pixels
- **Changes implemented** #48 Increase compact portrait tab height and separate captions, icons and dots
- **Verification performed** Inspected the full 320 capture and compared tablet and desktop. Replayed Garage to Skills to Garage and reran navigation tests. Independent AI review — PASS Clear space now separates captions, icons and underlines at 320, 768 and 1280px. The new Spec abbreviation for Skills is less intuitive than its full label.
- **Before and after comparison** Separate icons, labels and readiness dots on narrow garage tabs
- **Quality scores** FI 8 · VB 8.7 · AD 8.9 · UI 8.7 · UX 8.6 · CG 8.4 · FF 8.1 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.5 · DE 8.7 · AC 8.4 · PE 7.6 · ST 8.7 · OP 8.4
- **Remaining issues** Smallest tabs remain under 44 pixels wide
- **Next priority** Independent replay

## SUNSET ITERATION 29/30

- **Primary focus** Independent replay
- **Playtest performed** late · 320×568,1366×768 · cash
- **Problems discovered** An independent AI playthrough found 0.92 L reported as empty in Journey
- **Severity** Medium
- **Player impact** The wrong fuel reading obscured why income was down ten percent
- **Changes implemented** #49 Share an accurate low-fuel formatter across Journey and the pump
- **Verification performed** Independent normal-time fresh run earned the first bolt and reloaded. Advanced runs refuelled, opened Rally and reloaded. Reproduced the fraction in both browsers and tested 0.92, 0.001 and empty. Independent AI review — PASS Both panels use the same litre formatter, the less-than glyph exists and near-zero and empty fuel remain distinct in tested income factors.
- **Before and after comparison** Match Journey fuel readings to the pump down to the last fraction of a litre
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.2 · CG 8.4 · FF 8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.5 · DE 8.7 · AC 8.4 · PE 7.6 · ST 8.8 · OP 8.3
- **Remaining issues** Independent rating 8.3. Small tabs and high late-game density still limit clarity
- **Next priority** Release audit

## Maintenance review · cached builds and newer roadbooks

This review does not advance the numbered playthrough or improvement count.

- **Risk and impact** High severity. When an older installed game reads a save from a future format, its next autosave can discard fields it cannot represent. Format 3 is a simulated migration scenario.
- **Before** The startup test lost the extra garage field. Clearing the cached payload in an initial fix also let 42 credits overwrite a replacement containing 100 at the same revision.
- **Change** Keep the original payload for conflict detection. Prevent writes from an unsupported restore and check the format of incoming writes from other tabs. Show an update prompt once and leave subsequent notices readable.
- **Verification** Three regression tests cover restore, background and reopen, a live external write, and a supported replacement at the same revision. Chromium at 320×568 and 1280×720 preserved the simulated newer payload byte for byte after reload and autosave. Independent review confirmed adoption of the 100-credit replacement on resume. Local verification on the code based on #107 passed 236 unit tests, build, budgets, simulations and the WebGL gallery including offline reload.
- **Release check** On public v1.13.94 the travel job paid 45 CR and one bolt in both sizes without replacing coach text. The browser loaded public files through curl with service workers and music disabled for this check.
- **Remaining work** Storage lacks atomic cross-tab transactions. No physical device, future production save or screen reader was tested. Scores unchanged. Resume the numbered release audit on the latest validated main.

## SUNSET ITERATION 30/30

- **Primary focus** Release audit of the welcome tour, first engine and a restored season-four garage.
- **Playtest performed** On fresh Chromium profiles at 320×568 with touch and 1280×720 with mouse and keyboard, open Show me, advance, go Back, wait, exit, buy the first engine and reload. Then load a disposable advanced save with 8 trillion CR, open Garage, inspect rally tyres and return to the drive. Repeated before and after. The desktop reviewer separately tested keyboard focus.
- **Problems discovered** Tab focused Show me but the splash dismissed after 6.5 seconds. Going Back restarted the short timer. Left did nothing, and the first implementation dropped focus when Previous tip disappeared.
- **Severity** High for keyboard and slower readers. Medium for touch.
- **Player impact** A player could lose the control they were about to activate or be pushed past instructions they specifically requested.
- **Changes implemented** #50 Give players control of reading time on Back or keyboard navigation. Left and Right traverse tips. Focus moves to Show me when Back disappears. Unattended opening and touch autoplay still work. No save change.
- **Verification performed** Independent AI reviewer reproduced both problems, caught the focus regression and passed the corrected build after 7.3 and 5.2 second pauses. Two regression tests failed before the repair. All 238 unit tests passed after it. On the touch layout pass all three controls stayed separate, in bounds and at least 44 CSS pixels on each side across 320×568, 360×800, 375×812, 390×844, 412×915, 430×932, 768×1024, 1024×1366, 1280×720, 1366×768, 1440×900, 1920×1080 and rotated 568×320. Engine level 1 survived reload and the advanced garage returned home. No browser errors in the two playthroughs.
- **Before and after comparison** Cruise advanced to Upgrade or First job while rereading. With the repair Cruise stayed visible until input. The release simulations used active, occasional and unattended policies at 10s, 30s, 1m, 5m, 15m, 30m, 1h, 4h, 12h, 24h, 3d, 7d and 30d. Unattended gross earnings plateaued at 31,698 CR from 12h through 30d. These are simulated outcomes, not live retention data.
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.4 · CG 8.4 · FF 8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.5 · DE 8.7 · AC 8.6 · PE U · ST 8.8 · OP 8.4. Editorial estimates carry forward unaffected categories. Physical performance unverified.
- **Remaining issues** No physical phone, screen reader or human testing. The compact second-engine offer shows the cost without the expected income gain.
- **Next priority** Compare the value of a second engine with driving to the first bolt. Check the first garage on short screens.

**Sunset checkpoint** 30 logged passes and 50 numbered changes in this series. Items 1–49 come from S01–S29. Earlier series and maintenance PR #108 are excluded. Release status is tracked separately in Actions and the deployed version file. Confirm those before starting the next published pass.

## SUNSET ITERATION 31 · First engine follow-up

- **Primary focus** Help a new driver choose between another engine purchase and the first job. This continues after the closed 30/50 milestone.
- **Playtest performed** Fresh Chromium touch at 320×568 and desktop mouse at 1280×720. Wait for 12 CR, fit the engine, wait for the second purchase, buy again and reload. Inspect the displayed terms and the accessible description before each purchase. Repeat with an isolated level-one save, reduced motion and viewport changes.
- **Problems discovered** “+1 16 CR” left the unit unclear and the accessible offer described the current level. A player expecting another speed increase could easily mistake the offer. The purchase and first-job buttons measured only 36 px high and Close measured 38 px.
- **Severity and player impact** Medium. The player has just learned that an engine increases speed. The very next purchase changes income alone, and small targets make this early choice harder on phones.
- **Changes implemented** #51 Pair the price with the target level and show the normal CR/s gain separately from current speed and the next speed milestone. Include the same facts in the accessible description. #52 Enlarge the compact garage controls while retaining the first-job shortcut and the gap between the actions.
- **Before and after comparison** The 16 CR offer now quotes L2 and +0.65 CR/s. Actual income rose from 1.65 to 2.30 CR/s, with speed unchanged at 92 km/h. The next speed increase is at L4. A temporary boost does not inflate the quote. All three targets now measure at least 44×44 CSS pixels on the 13 layouts from S30.
- **Verification performed** Both live local purchase paths restored L2 without browser errors. Independent AI review checked the quote through L4 and tapped all three targets in both phone orientations. 241 unit tests passed. Active, occasional and unattended simulations matched the previous release byte for byte at all 13 horizons. Compressed scripts measured 202,004 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.7 · UX 8.5 · CG 8.4 · FF 8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.5 · EC 7.9 · LT 7.9 · MO 8.6 · DE 8.7 · AC 8.7 · PE U · ST 8.8 · OP 8.4. Editorial estimates carry forward unaltered categories.
- **Remaining issues** Real thumb reach and speech output need device testing. The L2 receipt says “intake” while the shop says “engine”. Check whether the part name clarifies the visual change before revising it.
- **Next priority** Confirm release on Pages, then follow the first earned bolt into the expanded garage and inspect how the new controls are introduced.

**Checkpoint** S01–S30 account for 50 items. S31 adds two. Maintenance #108 remains separate. Verify publication against the merged SHA before advancing.

## SUNSET ITERATION 32 · First bolt and the road ahead

- **Primary focus** Help players return to the road and see how far they are from the next discovery.
- **Playtest performed** Chromium touch at 320×568 and mouse at 1280×720 with a prepared 1 km save. Claim the first travel job, try both destinations, inspect settings and return to the drive. Repeat in reduced motion with the drive paused across the 13 S30 sizes and orientations.
- **Problems discovered** Two visible “drive” buttons had the same accessible name. The tab opened settings while the action closed Journey. The thin progress line gave distance the same appearance as a generic purchase meter. Returning to a paused road left keyboard focus behind.
- **Severity and player impact** Medium. New players looking for the cockpit could end up in settings. Keyboard users then had to search for Resume.
- **Changes implemented** #53 Distinguish Settings from Keep driving. When paused, View road preserves pause and keyboard focus moves to Resume drive. #54 Turn the discovery meter into a short road using the existing pixel car and a finish flag. Distance controls car position. Pause and reduced motion stop the moving road marks. Shallow layouts retain the compact meter.
- **Before and after comparison** Seven unique names for eight controls became eight distinct names. Both browser paths returned home with one job and one bolt. The driver can now see the car approach the next unlock alongside the exact remaining distance.
- **Verification performed** Independent AI review confirmed both destinations, the route graphic, and the paused keyboard handoff. After 1.3 seconds the car remained at 1.34549 km until Enter. All 13 paused layouts had distinct names and controls within bounds. 243 unit tests passed. The 39 simulated economy snapshots matched S31 exactly. Compressed code measured 202,220 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.8 · UX 8.6 · CG 8.4 · FF 8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.6 · EC 7.9 · LT 7.9 · MO 8.6 · DE 8.7 · AC 8.8 · PE U · ST 8.8 · OP 8.5. Estimates carry forward unaffected categories. No physical-device or screen-reader verification.
- **Remaining issues** The smallest Journey sub-tabs measured 34 CSS pixels high. The roadmap needs a return-player check when several rewards coincide.
- **Next priority** Inspect a long absence with completed crew work and an earned unlock. Verify the receipt remains readable and claims cannot repeat.

**Checkpoint** 32 logged passes, 54 improvements. The initial 30/50 series and the two follow-up passes are distinct. Check Actions and the deployed revision before the next pass.

## SUNSET ITERATION 33 · Collect without dispatching

- **Focus and playtest** Simulated a 12-hour absence in season two with four bolts in cargo and six in inventory. Chromium touch at 320×568 and mouse at 1280×720, with an eight-hour earnings cap. Opened Garage and Crew, collected at the same coordinates repeatedly and reloaded.
- **Problem and severity** High for returning players. A second tap on Collect trip started a two-minute Recon and saved it. The payout happened once, but choosing Service or Enduro now required recall.
- **Change #55** Keep a noninteractive receipt in the footer after collection. All three route tiles remain immediately usable. Reopening Crew restores the shortcut. No new saved fields or economy changes.
- **Before and after** Two activations previously left 490 bolts and an unwanted trip. Four now leave 490 bolts and an idle crew after reload. Deliberately sending Recon then reloading preserves the chosen trip.
- **Verification** All 13 receipt layouts had distinct names and controls inside the viewport. Independent AI replay checked repeated Enter, deliberate Service and collection during a running trip. Review caught a misleading direction in landscape, now removed. Regression coverage includes stale actions and immediate dispatch. All 39 simulated economy samples matched S32. Compressed code measured 202,295 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.8 · UX 8.7 · CG 8.4 · FF 8 · GF 8.3 · AN 8.3 · RS 8.5 · ID 8.5 · PR 8.6 · EC 7.9 · LT 7.9 · MO 8.6 · DE 8.7 · AC 8.8 · PE U · ST 8.8 · OP 8.5. Unaffected estimates carried forward. Physical hardware and screen readers unverified.
- **Remaining issues and next priority** The compact return receipt mixes banked credits, pending cargo and fuel costs in four dense lines. Test whether a returning driver can distinguish spendable earnings from unclaimed cargo before changing the presentation.

**Checkpoint** 33 logged passes, 55 improvements including the initial 30/50 series. Verify PR, main and Pages on their exact revisions before continuing.

## SUNSET ITERATION 34 · What can I spend now?

- **Playtest and severity** Medium confusion on a simulated 12-hour return at 320×568 and 1280×720. The gold balance included 254k CR of earnings. Another 351k CR was still in Crew. The receipt showed 480 new bolts, but the payout included four older bolts. High severity when the same panel obscured a live steering target at 568×320.
- **Changes implemented** #56 Separate Banked and Crew using aligned rows, coin and bolt icons and the full collectible amount. The accessible announcement distinguishes new cargo from the total ready to collect, including previously stored cargo. #57 Position the return panel below compact road events so the player can still see where to steer.
- **Before and after** The new receipt shows 484 bolts before collection. The driver starts with six, ends with 490 and stays idle after repeated input. With the dust event simulated in landscape, the entire steering bar and the return panel are both visible.
- **Verification** Checked controls at 13 sizes, extended the receipt display during the layout sweep and inspected a seeded simultaneous event. Tested a one-hour return with 60 new bolts, 64 pending, none in inventory. Independent AI feedback prompted explicit new and total wording. The 39 economy simulation snapshots matched S33. Compressed code measured 202,497 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.8 · UX 8.7 · CG 8.4 · FF 8 · GF 8.3 · AN 8.3 · RS 8.6 · ID 8.6 · PR 8.6 · EC 7.9 · LT 7.9 · MO 8.6 · DE 8.7 · AC 8.8 · PE U · ST 8.8 · OP 8.5. Unaffected estimates carry forward. Physical phones, spoken output and human comprehension remain unverified.
- **Remaining issues and next priority** Inspect the Pit and Rally touch areas on the smallest advanced layout. Check input accuracy beside adjacent actions, including landscape, before changing the toolbar.

**Checkpoint** 34 logged passes, 57 improvements including the initial series. Verify exact PR revision, main and deployed game before the next pass.

## SUNSET ITERATION 35 · Compact driving controls

- **Playtest and severity** On an advanced 320×568 save, Rally measured 34×46 and Pit 39×46 beside 46×46 controls. Moderate targeting risk. Independent Chromium touch testing also reproduced a higher-impact error twice. A tap one pixel inside Cockpit entered fullscreen.
- **Changes implemented** #58 Reserve space for each driving action before widening Rally and Pit. Use the existing gap before Boost and keep the artwork and hit areas together. #59 Separate the stacked Cockpit and Full screen controls by eight pixels.
- **Before and after** Both short targets now measure 44×46 at 320. Desktop Rally remains 110×54 and Pit 74×54. Two-pixel inset taps reached the correct panels. A one-pixel inset on Cockpit switched cameras without entering fullscreen in both independent and primary replays.
- **Verification** Added target size and non-overlap checks across ten widths. Inspected rendered mobile and desktop views and swept 13 responsive layouts. Independent AI review tested camera steering, cancellation and fullscreen exit. All 39 economy snapshots matched S34. Compressed code measured 202,551 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.8 · AD 8.9 · UI 8.8 · UX 8.7 · CG 8.4 · FF 8 · GF 8.4 · AN 8.3 · RS 8.6 · ID 8.6 · PR 8.6 · EC 7.9 · LT 7.9 · MO 8.7 · DE 8.7 · AC 8.8 · PE U · ST 8.8 · OP 8.5. Unaffected estimates carried forward. Physical phone accuracy and real notch insets remain unverified.
- **Remaining issues and next priority** Review the sunset river under multiple camera angles. The existing coast lighting and waterfall reflections need to remain distinct. Check shoreline masking, reduced motion and rendering cost.

**Checkpoint** 35 logged passes, 59 improvements including the initial series. Check PR, main and Pages on their exact revisions before continuing.

## SUNSET ITERATION 36 · River at sunset

- **Focus and severity** Moderate art-direction issue. In the original valley artwork, a gold path crosses the river below the sun. The rendered water stayed dark teal beside the same sunset. Compared the front, oblique and side views at 390×844 and 1280×720 after entering the game and visiting Garage.
- **Change #60** Project the light bearing through the camera onto the existing river surface in WebGL and the CPU fallback. Use a broken, fading highlight. It stays within the shoreline and uses no extra geometry, texture reads or independent animation. Skip crest calculations outside its maximum width.
- **Before and after** Rejected an early pass with repetitive stripes. The revised reflection breaks up behind the car, tracks the sunset when orbiting and moves out of the side view. Independent AI critique found it more noticeable on desktop. Compared twelve fixed road positions with the prior build after explicitly pinning both tests to the valley.
- **Verification** Added a test for camera-relative reflection coordinates and stationary banks. 245 tests passed. Replayed the CPU fallback with reduced motion, checked controls at 13 sizes and replayed collection, reload and dispatch. All 39 economy samples matched S35. Compressed code measured 202,900 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.7 · CG 8.4 · FF 8 · GF 8.4 · AN 8.3 · RS 8.6 · ID 8.6 · PR 8.6 · EC 7.9 · LT 7.9 · MO 8.7 · DE 8.7 · AC 8.8 · PE U · ST 8.8 · OP 8.5. Visual estimates based on rendered comparisons. Device GPU timing and real phones unverified.
- **Remaining issues and next priority** A rectangular amber patch in one distant bank view did not recur in the fixed sample. Its origin remains unresolved. Inspect the first successful boost, how clearly the car communicates acceleration and whether feedback is still legible in reduced motion.

**Checkpoint** 36 logged passes, 60 improvements including the initial series. Check PR, main and Pages on their exact revisions.

## SUNSET ITERATION 37 · Feel the boost and see the bonus

- **Playtest and severity** Medium feedback problem. At the first Boost gate, income doubled but the speedometer showed a draining bar with no multiplier, time remaining or payout summary. Replayed touch at 320×568 and mouse at 1280×720 with WebGL and the reduced-motion software fallback. Seeded unlocked profiles and simulated the middle of each timed Boost.
- **Changes implemented** #61 Show the active income multiplier and countdown beside the speedometer. Ease the exterior view wider by up to 2.2% for manual Boost only, without stacking it on a stronger tap kick. Reduced motion leaves the lens unchanged. #62 Report extra driving income once after a manual Boost, including accessible start and end feedback. Keep pace-note gifts separate. Automatic Boost does not announce repeated receipts.
- **Before and after** The 2× run now reports +251 CR and the upgraded 2.36× run +451 CR. This describes existing income. It does not credit the wallet again. The finish receipt expires after 2.8 seconds.
- **Verification** Independent AI testing caught a lost receipt on immediate resume and an overwritten live announcement. The longer away summary now includes the already credited bonus. Regression tests now cover same-tab absences of zero, two and twelve seconds, reduced away rates, duplicate prevention, partial ticks, separate gifts, camera bounds and reduced motion. Checked controls at 13 sizes. All 39 progression snapshots matched S36. Compressed code measured 203,269 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.7 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.6 · EC 7.9 · LT 7.9 · MO 8.7 · DE 8.7 · AC 8.8 · PE U · ST 8.8 · OP 8.6. Estimates only. Physical phones, spoken output and GPU timings unverified.
- **Remaining issues** A full reload preserves saved gameplay but intentionally clears temporary receipt tracking. The isolated S36 amber patch remains unconfirmed.
- **Next priority** The active and occasional policies reached World Champion at 172,806 and 302,412 simulated seconds. Both still reported the finish goal at day 30. Examine optional replay choices without erasing the achievement or implying a required grind.

**Checkpoint** 37 logged passes, 62 improvements including the initial series. Check PR, main and deployed version before continuing.

## SUNSET ITERATION 38 · Choices after the podium

- **Playtest and impact** Medium replay issue. Ran the economic model with its existing active, occasional and unattended policies through all 13 horizons. Saved actual model states and entered Journey with the occasional day-seven save on 320×568 and active day-30 save on 1280×720. Both returned to a completed 8/8 objective. A player had to open the finish again to discover a sponsor, then open seasons to see Proto.
- **Changes implemented** #63 Give returning champions direct access to the next car preview, sponsor progress and Keep driving alongside their podium and path. Retain the season review and explicit confirmation. Once sponsorship is complete, the optional Rally choice opens the course browser without purchasing entry. #64 Preserve keyboard focus through the preview, cancellation and sponsor selection. Keep the stage indicator lit for banked claims on other stages.
- **Before and after** Both careers already had a completed Long Road claim. Tracking Pace Setter preserved it. The first championship celebration still opens on the final cup. Later visits show the payouts and optional paths directly. The preview does not spend medals, unlock Proto or retire the season.
- **Verification** Replayed preview, review, cancellation, tracking and reload. Both profiles kept eight cups, Evo GT, their medal balances and original finish times of 302,412 and 172,806 seconds respectively. Inspected mobile, short landscape and desktop views and swept 13 sizes. Independent AI critique identified the focus and hidden-claim problems. 203,597 of 204,800 compressed code bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.8 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. These estimates concern clarity and optional replay. The simulations do not measure human retention, physical touch accuracy or actual screen-reader output.
- **Remaining issues and next priority** The active policy collected 1,274 crates and claimed 1,062 jobs over 30 simulated days. Check how often actual return sessions require repeated claims before proposing a shortcut. Preserve voluntary collection and individual payout rules. The isolated distant S36 amber patch remains unconfirmed.

**Checkpoint** 38 logged passes, 64 improvements including the initial series. Verify PR, main and deployed version on exact revisions.

## SUNSET ITERATION 39 · Collect a full return in one visit

- **Playtest and problem** On day seven occasional and day 30 active simulated careers, collecting a job, a stage and crew cargo took seven taps across three screens. High friction for returning players. Fresh careers still benefit from learning each reward separately.
- **Improvement 65** Jobs offers optional grouped collection after stages unlock. It reuses individual payouts, saves once and rolls back on failure. Individual claims remain available. Emptying the queue leaves a disabled control in place. Independent AI review caught a short landscape label issue and a masked save warning. The revised flow keeps the specific warning accessible.
- **Before and after** Three taps including opening Jobs. Matched paused saves at 320×568 touch and 1280×720 mouse paid identical balances via both routes, adding 2,137 and 739 bolts respectively and one kit each. Rapid triple activation paid once. Reload retained balances, tracked stage and Recon choice.
- **Verification** Inspected rendered views and swept 13 layouts. Fresh careers through two engine purchases and the first job earned one bolt without the shortcut. Tests cover multiple jobs, untracked stages, crew, single revision and failed writes. All 39 economic snapshots from 10 seconds to 30 days matched S38.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Browser emulation and design estimates only. Physical touch and screen-reader output unverified.
- **Remaining issues and next priority** Compressed code reached 204,112 of 204,800 bytes. Measure startup requests and build grouping while preserving offline startup. The distant S36 amber patch remains unconfirmed.

**Checkpoint** 39 logged passes, 65 improvements including the initial series. Verify PR, main and deployed version on exact revisions.

## SUNSET ITERATION 40 · Get the road on screen sooner

- **Problem and impact** Medium severity on cold starts. Fifteen classic scripts occupied multiple request waves. The largest required image, the 508 KiB panorama, started around 447 ms, after the scripts. The renderer waits for all three images.
- **Improvements 66–67** Preload the panorama with the other two images. Package adjacent engine and world scripts into two ordered bundles using the existing builder. Keep editable sources and the separate PWA entry. Check the preloads and seven-request ceiling in main and preview builds.
- **Before and after** Chromium with SwiftShader, 100 ms simulated latency, uncapped throughput, local HTTP fixture. Three fresh contexts per layout per build, each followed by a worker-controlled navigation. Median milliseconds from navigation to first animation frame observing loaded and lastView. At 390×844 cold 1580 → 1343 and warm 1157 → 1038. At 1280×720 cold 1629 → 1553 and warm 1364 → 1321. Cold panorama completion 576 → 321 and 553 → 318 respectively. All seven warm scripts used the worker. Compressed code 204,112 → 200,600 of 204,800 bytes.
- **Verification** Opened the tutorial with touch and mouse and compared rendered views. Inspected fallback garage and orbit replays. Upgraded installed S39 builds with paused day-seven and day-30 saves at 320 and 1280, then reloaded offline. Wallet, bolts, levels, season and distance matched. An initial separate browser polling step saw Install instead of Update. Checking worker readiness and applying in the page succeeded. No worker or save code changed.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Small synthetic sample, physical performance and real CDN timing unverified.
- **Remaining issues and next priority** Most startup time remains after network completion. Profile rendering separately. Inspect long-drive scenery repetition and the unconfirmed distant amber patch before changing world art.

**Checkpoint** 40 logged passes and 67 improvements including the initial series. Verify exact PR, main and deployed revision.

## SUNSET ITERATION 41 · A landmark on the lake

- **Problem and impact** Medium visual repetition. At 16 positions spaced 100 scene units apart in a locked Sunset Valley orbit, the waterfall and skyline held their positions while the near shore offered little sense of passing a place. The isolated S36 amber rectangle did not recur.
- **Improvement 68** A timber landing with a lit cabin now passes on the lake side of the cruise road. Posts, planks, window frames and overhanging eaves share one rigid anchor. It fades with distance and the valley, and stays out of timed rallies.
- **Before and after** Compared open water with an initial flat facade and then the framed windows, siding and roof trim. Independent critique confirmed the first detailed version exceeded the geometry test. Drawing only exposed plank and siding faces reduced 868 triangles to 688 without raising the limit.
- **Verification** Entered Garage, returned to the road and ran moving orbit passes on 390×844 touch and 1280×720 mouse. Inspected fixed approach, side and departure samples across WebGL and reduced-motion software rendering. Clear lane and no browser errors. All 19 drive tests passed including clearance, fade, restored coverage and geometry checks. All 39 economy snapshots matched S39. Compressed code 201,339 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Browser emulation only. Scripted positions are scene coordinates, not career kilometres.
- **Remaining issues and next priority** Profile sustained frame cost on dense stretches, especially fallback and constrained layouts. Check steering and camera response under load before adding further detail. The amber rectangle remains unconfirmed.

**Checkpoint** 41 logged passes and 68 improvements including the initial series. Verify PR, main and deployment on exact revisions.

## SUNSET ITERATION 42 · Responsive software rendering

- **Problem and impact** High for players without WebGL. At 1280×720 the display shrank three times but the software rasterizer still shaded 230,400 pixels. Most frame time went into software drawing. The first quality step at 390×844 also did little.
- **Improvement 69** Apply the current adaptive scale to the independent software pixel cap. Keep full quality when fast and avoid scaling smaller canvases twice. No changes to WebGL, simulation clocks, saves or HUD.
- **Before and after** Two alternating baseline and candidate runs each in Chromium with WebGL disabled and reduced motion, 16.5 seconds per layout, valley orbit from scene coordinate 60. At desktop scale 0.65, 640×360 became 416×234. Throughput at this step rose from 14.3–14.5 to 24.5–24.7 fps. Median software draw time fell from 60–60.5 to 33 ms. At mobile scale 0.855, 23.1–23.8 became 29.4–29.6 fps. Mobile stayed at that step instead of reducing again. These are per-step observations, not whole-session or hardware benchmarks.
- **Verification** Drove with touch at 390 and mouse at 1280. Held steering through a forced scale change, released, checked recentering and opened Garage. Inspected the moving road and controls. New buffer test reproduces the old fixed cap and covers recovery, reuse and small displays. All 20 drive tests passed. Compressed code 201,346 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Physical performance unverified. Finer bodywork is visibly coarser under sustained load.
- **Remaining issues and next priority** Look at the returning-driver receipt over the mobile Garage. Verify whether it actually conceals actionable content. The S36 amber rectangle remains unconfirmed.

**Checkpoint** 42 passes and 69 improvements including the initial series. Verify PR, main and deployed revision.

## SUNSET ITERATION 43 · A full tank still needs a mechanic

- **Problem and impact** High for returning drivers. A simulated 12-hour absence with five pending jobs produced 112 CR/s. Refuelling restored 143 CR/s but left a 40% wear loss. The pump then showed “no penalty” and highlighted a free refill after burning just 0.01 L. The Garage receipt cleared actions across 13 layouts, so its placement stays unchanged.
- **Improvement 70** The pump distinguishes fuel and wear losses. It highlights a needed fill, marks a full tank disabled and keeps optional top-ups available. The repair action names the recommended part and exposes its full name in the accessible description. No change to costs, rates or repair rules.
- **Before and after** At 320×568 the driver sees “wear -40% CR” and “fix plugs” after the refill receipt. Choosing it goes directly to the spark plug bench. A free top-up remains available without competing for attention.
- **Verification** From Garage opened Pit, filled, waited for the receipt, chose the repair and reloaded. Touch at 320 and keyboard at 1280 passed on both WebGL and software rendering, plus 390 touch on reduced-motion fallback. Fuel stayed above 47 L and all five unfinished jobs remained. All 15 touring tests passed, including full-tank repeated activation and next repair selection. Compressed code 201,538 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Physical touch and spoken output unverified.
- **Remaining issues and next priority** Follow a complete manual repair through the bench and test run on small screens. Look for missed input, ambiguous repair targets or repeat work. The isolated amber patch is still unconfirmed.

**Checkpoint** 43 passes and 70 improvements including the initial series. Verify PR, main and deployed revision.

## SUNSET ITERATION 44 · Keep the kit after a test run

- **Problem and impact** High. On 320×568 touch, releasing the starter after a successful spark plug repair spent the new kit on rally tyres. The browser sent a compatibility click to the replacement purchase button. In a second reproduction on a fresh full-access career the same gesture bought an engine. Keyboard retained the kit.
- **Improvement 71** Suppress the synthetic click only on the touch starter. Pointer release still checks timing, awards the repair and opens the same choice. A new tap can fit the part immediately.
- **Before and after** After a simulated 12-hour absence, opened Garage, refuelled and followed the recommended plugs. Completed all twelve gestures, released too early, retried successfully and checked the kit balance before fitting. Touch now retains one kit just like keyboard. The separate purchase spends one and the installed result screen appears.
- **Verification** Ran the complete sequence at 320×568 touch and 1280×720 mouse with Enter on both WebGL and software rendering. Reload preserved kits, bolts and repair level. The added Chromium test failed on the old code. It sets up the bench and controls starter timing, then uses real touch dispatch, checks unchanged upgrade levels and verifies a deliberate fit. Focused checks also passed at 390 px. Compressed code 201,565 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Chromium touch emulation only. Physical Safari and Android unverified.
- **Remaining issues and next priority** Check the exact 47.99 L top-up boundary reported during S43 review and the consistency of displayed fuel, range and eligibility around reserve. The isolated amber patch remains unconfirmed.

**Checkpoint** 44 passes and 71 improvements including the initial series. Verify PR, main and deployed revision.

## SUNSET ITERATION 45 · Consistent fuel and sprint boundaries

- **Problem and impact** Medium. After reload the 48 L tank treated 7.2 L as above 15% reserve and 47.99 L as full. Correcting the thresholds exposed an expired sprint with 3.64 × 10⁻¹² seconds remaining after an offline return. It blocked auto boost for an extra simulation tick.
- **Improvements 72–73** Calculate the two thresholds in centilitres, keep unrounded tank contents and mark values that round down onto a threshold. End events with the same tolerance used for incident timing. Active sprints still reserve manual boost.
- **Before and after** Exact reserve now opens the pump with 10% fuel loss. At 7.201 L the car has full fuel output. A 0.01 L top-up works once. At 47.991 L the control stays disabled. The printed values distinguish all four states.
- **Verification** Reopened saved careers, entered Pit and tested refuelling and reload on 320×568 touch and 1280×720 mouse in WebGL and software rendering. Traced 2,540 occasional-player decisions after the first candidate changed 30-day income by 0.000092%. The sprint timing fix restored exact agreement at all 39 snapshots from 10 seconds through 30 days. 33 focused tests passed including one millisecond still active, expired sprint and no extra saves. Compressed code 201,625 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.7 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Simulations and browser emulation only.
- **Remaining issues and next priority** Review live sprint opportunities on compact screens. Test whether prompt placement and time remaining make the manual action discoverable during normal driving. The S36 amber rectangle remains unconfirmed.

**Checkpoint** 45 passes and 73 improvements including the initial series. Verify PR, main and deployed revision.

## SUNSET ITERATION 46 · A sprint you can actually win

- **Problem and impact** High. During an existing boost, the sprint prompt still requested another boost. Tapping only said “boost active” although a quick car burst could earn the prize. The independent reviewer reproduced that dead end in portrait and landscape. A win with 0.05 seconds left could disappear on the next tick.
- **Improvements 74–75** The sprint strip now shows remaining seconds, offers a charged boost or the existing quick burst, and counts down if both are unavailable. Its target grew from 38 to 44 pixels. A late result stays visible for the remainder of the 3.6-second receipt, defers unlock tips and announces the prize without extending the event or persisting another claim.
- **Before and after** A tap during boost now earned one bolt without spending charge or stacking multipliers. A second sprint using charged boost earned one more. Both survived reload. The initial candidate let a queued guide cover a late prize. Replayed after correcting the overlap.
- **Verification** Rendered WebGL at 320×568, 568×320, 390×844 and 1280×720. Used live touch and keyboard on the timed prompt with scripted incident setup. Tested final 0.05 seconds with a controlled button click and advanced the event clock past expiry. Confirmed receipt, dismissal, and reload. 45 focused tests passed. Compressed code 202,072 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Browser emulation only. Human reaction times and screen-reader output unverified.
- **Remaining issues and next priority** Inspect other road challenges for inaccessible timing, then compare scenic transitions and landmarks outside Sunset Valley. S36 amber patch remains unconfirmed.

**Checkpoint** 46 passes and 75 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 47 · Wind over High Desert

- **Problem and impact** Medium. Compared all nine roads beyond Sunset Valley at a matched bend on portrait and desktop. High Desert and Red Canyon shared similar silhouettes and cactus-lined shoulders, especially on the narrow screen.
- **Improvement 76** A spaced group of three tapered wind turbines marks the dunes in High Desert cruises. The blades turn slowly at independent phases and remain stationary with reduced motion. The cluster fades with the scene and distance. No new assets, saved fields or timed rally obstacles.
- **Before and after** The first towers crowded the car and their rotors left the wide frame too quickly. Moved them farther back and lowered the hubs. Independent critique preferred the revised skyline and requested testing the actual placement.
- **Verification** Opened Garage, returned to the road and compared scripted approach, pass and departure views. Drove WebGL at 390×844 and 1280×720, then inspected reduced-motion software rendering. Tests cover motion, fade and the real three-tower placement at scene coordinate 185. All sampled vertices cleared the road centre by 20 units or more. Each turbine adds 58 triangles. Compressed code 202,446 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. One 16.5-second software run per build per layout showed mixed frame times across scales. No reliable speed conclusion or physical-device test.
- **Remaining issues and next priority** Follow an unattended return with a crew reward pending. Check whether the receipt helps the driver distinguish what was credited from what still needs collecting. S36 amber rectangle remains unconfirmed.

**Checkpoint** 47 passes and 76 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 48 · Reliable individual payouts

- **Problem and impact** High. After a simulated 12-hour absence, a newer save arrived while Crew was open. Collect showed 490 spendable bolts and announced a payout even as the save warning appeared. Reload restored 13 bolts with 484 still pending. Individual jobs and stages shared the failure.
- **Improvement 77** Single claims now use the grouped reward save and rollback path. A failed write leaves the cargo, progress, credits, bolts and kits intact. The live receipt gives recovery instructions. Successful stages also announce the kit.
- **Before and after** Replayed Garage → Crew → Collect at 320×568 touch and 1280×720 mouse. The stale tab now keeps 6 bolts and the pending cargo. After reloading the newer 13-bolt save, a rapid double activation banked 484 bolts once in one revision. Reload confirmed 497 and no cargo in WebGL and software rendering.
- **Verification** Six regression tests failed before and passed after, covering quota and retry, newer saves and future formats. All 38 season and cruise tests passed. Economy simulation matched the previous baseline byte for byte. Compressed code 202,537 of 204,800 bytes. Save format unchanged.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Held prior assessments outside this replay. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** The return summary names Crew without a path to inspect the cargo. Test a direct review action without automatic collection. S36 amber rectangle remains unconfirmed.

**Checkpoint** 48 passes and 77 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 49 · Review cargo on return

- **Problem and impact** Medium. A simulated 12-hour return showed crew cargo below banked earnings with no direct route to inspect it. On desktop the save warning appeared across the screen from Collect.
- **Improvements 78 and 79** Review crew cargo opens Crew directly and leaves collection to the driver. A repeated click at the same spot cannot close the panel or dispatch a route during the transition. Failed save instructions now appear beside the pending payout as well as in the live receipt.
- **Before and after** Garage → Crew took two actions. Review takes one. The first desktop prototype closed on a double click. The revised touch and mouse replays kept Crew open with 6 bolts and 484 pending. A stale claim left the payout intact. Reload and rapid collection yielded 497 from the newer balance of 13 exactly once.
- **Verification** Replayed 320×568 and 1280×720 in Chromium with fallback pointer and WebGL keyboard entry. Checked position with and without a simulated sprint across the 12 target sizes. Minimum height 44 CSS pixels. At 568×320 the static receipt and Garage path remain to protect driving controls. All 271 unit tests passed. Compressed code 202,990 of 204,800 bytes. No save or economy changes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Prior estimates held. Physical hardware and screen reader speech unverified.
- **Remaining issues and next priority** Fresh independent review of driving, road variety, art and progression for pass 50. Check the previously inconclusive amber patch if visible.

**Checkpoint** 49 passes and 79 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 50 · One skill tree

- **Independent audit** The car and retro scenery read clearly on a narrow screen, but nine environments shared a bend at the same distance. Both active and occasional simulations unlock the map early, limiting later discovery. A 360×800 replay also showed the song title crossing a fuel warning. Player feedback put the confusing Skills screen first.
- **Problem and impact** High. Three numbered sets looked like separate skill systems. Each draws on the same earned points. Switching without a preview made an invested tree appear to vanish. Reset gave little indication of what would be returned.
- **Improvement 80** The main view shows one live tree and the unspent balance. Drivers can move points individually. Refund all names the amount before committing and a repeat press lands on Keep. There is no empty reset action.
- **Improvement 81** Existing alternative allocations are available under Presets after the original unlock. Inspecting a preset leaves the active tree intact until explicitly applied. The preview shows points used, leading skills and the number of additional skills. Accessible descriptions list every invested skill. Save format, active index, point rules and unlock gates are unchanged.
- **Before and after** Four competing controls above a developed tree became two secondary controls and the point count. First unlock has no preset controls. At 320×568 and 1280×720, moved a point from torque to focus in WebGL. In fallback, opened with the second preset active, previewed and cancelled, moved a point, switched to the third, refunded it and reloaded. All three allocations matched expectations. Earnings were paused for exact balance comparisons.
- **Verification** 274 unit tests passed including legacy third-preset saves, fresh unlock, gamepad navigation, dependencies and repeated refund taps. All 39 economy snapshots matched S48 byte for byte. Compressed code 203,429 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Held overall pending broader road and progression work. Physical phones and screen reader speech unverified.
- **Remaining issues and next priority** Reproduce the fuel and music collision, simplify driving overlays, then differentiate cruise roads while measuring pace-note frequency and preserving rally geometry.

**Checkpoint** 50 passes and 81 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 51 · Clear the lower driving view

- **Problem and impact** Medium. The low-fuel Pit prompt printed over Velocity Drift at 360×800. Reproduced with the longest title at 320×568 and 1280×720. A desktop shortcut hint could cover the same warning.
- **Improvement 82** A single music icon and title replace the two-line announcement and moving equalizer. The chip fits beside stacked camera controls and above the fuel reminder. Desktop shortcuts take precedence over the title and clear the reminder.
- **Before and after** Compared the toolbar with low fuel and controlled track metadata after returning from Garage. Mobile banner height dropped from 42 to 27 pixels. All titles and the Pit prompt were readable together on the sampled layouts. On desktop the Garage shortcut replaced the title during hover.
- **Verification** Drove and opened Pit at all three sizes in WebGL and reduced-motion fallback. The geometry regression test also covers 390×844, 568×320 and 768×1024. 275 unit tests passed. Compressed code fell from 203,429 to 203,386 of 204,800 bytes. Audio assets, economy and saves unchanged.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Estimates outside the tested interaction held. Physical devices unverified.
- **Remaining issues and next priority** Compare cruise road silhouettes at matched distances. Measure bend prompts before changing geometry and leave timed stages alone.

**Checkpoint** 51 passes and 82 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 52 · Cruise road variety

- **Problem and impact** Medium. Comparing nine unlocked environments at the same camera angle and distance revealed identical bends. The landscape changed but the road repeated, particularly noticeable on long auto tours.
- **Improvement 83** Biomes share a broad sweep with individual amplitudes and secondary curves. Pine Forest and Night City have straighter approaches, with longer sweeps in High Desert. The lane, steering tangent and cockpit use the same blended geometry. Timed rally courses retain their original functions.
- **Before and after** Compared nine environments at 120 metres in 390×844 and 1280×720 WebGL. Independent critique found meaningful but subtle differences. Canyon and Desert still look similar at that point. Pinned Pine Forest from Garage, switched to cockpit and watched a controlled three-second transition into Canyon in WebGL and reduced-motion fallback. No page errors or nonfinite samples. Largest sampled yaw change was 0.0032 radians.
- **Verification** All 25 drive tests passed including numerical slope, lane blending and fixed-road pace-note counts over a full repeating cycle. Ten one-hour auto-tour simulations at constant speeds from 86 to 320 with both motion scales differed by at most one note per hour from baseline. This measures prompts, not player collections. All 39 economy snapshots matched. Compressed code 203,555 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. No claim of higher frame rates or hardware testing.
- **Remaining issues and next priority** Check whether players can tell what to do during a drag challenge without shifting attention away from the road, especially with reduced motion and in the cockpit.

**Checkpoint** 52 passes and 83 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 53 · Steering cues and late wins

- **Problem and impact** Medium. The cockpit reversed the target direction and the strip just said drag. A controlled Dust Cloud win at 0.05 seconds remaining paid a bolt but left neither a visible reward nor an announcement after expiry.
- **Improvement 84** The strip points toward the target in screen coordinates. It changes to green Hold in the band and retains Release for the heat challenge. Accessible instructions follow the same state.
- **Improvement 85** All road challenges use the existing sprint receipt, retaining late results for the balance of 3.6 seconds and announcing the actual payout. No extra live challenge time, second award or stored receipt.
- **Before and after** At 320×568 touch and 1280×720 mouse, held the target and controlled the last 0.05 seconds. The empty result became +12 CR and +1 bolt. Reload preserved one bolt. WebGL cockpit pointed left and the reduced-motion fallback front view pointed right.
- **Verification** 278 unit tests passed, including late wins for rain, dust, gravel, heat and photo, the third-win kit, expiration, repeated attempts and reload. Compressed code 203,676 of 204,800 bytes. Save layout and award values unchanged.
- **Quality scores** FI 8.6 · VB 8.9 · AD 9 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.6 · AN 8.4 · RS 8.8 · ID 8.6 · PR 8.7 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.6. Device and screen-reader speech checks remain unverified.
- **Remaining issues and next priority** Review the active drive to upgrade loop for duplicated prompts and hidden actions. Preserve relaxed unattended play.

**Checkpoint** 53 passes and 85 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 54 · First engine on the road

- **Independent critique** At 320×568 and 1280×720, Fit engine opened another Fit engine button. The player saw the next price and a distance button while the car accelerated behind the panel. The critic rated this opening 8/10 overall, art 8.5, feel 7.5, return clarity and progression 7. The idle assessment used prior simulation evidence.
- **Improvement 86** One priced road action previews +0.65 CR/s and +6 km/h. Removed the duplicate visual unlock card while retaining its announcement. The fitted hood, speed and next distance goal stay in view. The same tap cannot pass through to Garage. B still opens the detailed preview.
- **Improvement 87** A return summary temporarily takes priority over the next spending suggestion. The balance and existing navigation remain available.
- **Improvement 88** Failed part purchases restore the balance, level, paint, automation target and fitting feedback. Drivers who started without storage retain session-only play. The save format is unchanged.
- **Before and after** Garage → Buy engine → Back to drive became one explicit 12 CR purchase. Replayed fresh touch and mouse starts through an intentional repeat at the same coordinates. Reopened Garage, then simulated a 30-minute absence in a developed career. Bought L5 and checked it after reload. Both WebGL layouts passed without page errors.
- **Verification** Tested keyboard preview, disabled storage, quota retry, stale paint purchase, repeat activation and the first-job path. All 39 economy snapshots matched S52. Stripped standalone comments and indentation from the two bundled GLSL sources, preserving source line counts. Compressed code fell from 203,676 to 203,399 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 8.5 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.1 · AN 8.4 · RS 8.8 · ID 8.2 · PR 8.3 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.4. Revised after independent critique. Physical phones and screen-reader output unverified.
- **Remaining issues and next priority** Inspect unattended progression and the explanation of credited time, cap and fuel recovery. Check desktop valley lighting and the competing tunnel, skyline and waterfall focal points.

**Checkpoint** 54 passes and 88 improvements including the initial series. Verify exact PR, main and deployment.

## SUNSET ITERATION 55 · A clearer return from a long drive

- **Problem and impact** High. After three days away, the summary only said 8h credited - cap. Refuelling required leaving the road and the live receipt could still describe a 22% fuel penalty after filling. Slow WebGL startup also consumed the time available to act.
- **Improvement 89** The summary compares elapsed whole hours with the actual credit limit. Timer-limited and paused careers retain their separate rules. Start the display window when the interface is ready, with ten seconds for actionable returns.
- **Improvement 90** A free refill now sits beside pending cargo. It becomes a full-tank receipt showing current production and renews the time to review Crew. It never collects cargo or spends credits. Rejected writes restore the tank. The regular Pit and Garage paths remain available.
- **Before and after** Simulated 72 hours away with new and advanced saves. At 320×568 touch and 1280×720 mouse, one action replaced opening Pit, filling and closing. The advanced case went from 113 to 145 CR/s, retaining 484 pending bolts. A repeat tap left the driver on the road. Deliberate collection and reload yielded 490 bolts from 6 and no duplicate cargo.
- **Verification** Early desktop replay timed out. After moving the countdown past renderer setup and renewing it on fill, desktop WebGL had 7.3 seconds left after the first screenshot and 6.8 after filling. Verified fallback layouts with and without sprint prompts across all 12 target sizes. Short landscape with a sprint keeps the static summary. Quota, expiry, timer, offline and no-double-credit tests retained. Economy matched 39 snapshots. Compressed code 203,816 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 8.5 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.1 · AN 8.4 · RS 8.8 · ID 8.2 · PR 8.3 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.4. Physical phones and screen reader speech unverified.
- **Remaining issues and next priority** Inspect the Sunset Valley vista in motion and simplify competing landmarks without obscuring the road.

**Checkpoint** 55 passes and 90 improvements including the initial series. Verify exact PR, main and deployment.

## Sunset S56 · A quieter valley shoreline

- **Problem and impact** Medium. The independent desktop critique flagged competing landmarks. A glowing bore on a detached bank suggested a second route behind the bend. Desert plants and bright sand interrupted the forest between the falls and the cabin.
- **Improvement 91** Removed the decorative bore and its atlas copy. Grouped firs on cooler slopes around an open inlet. Kept the skyline, water reflections, balloon, cabin, chevrons and playable Violet Tunnel.
- **Playtest and comparison** Compared matched WebGL views at 0, 100, 350, 650, 950 and 1250 m in a saved career at 390×844 and 1280×720. The cabin now stands out against a continuous dark bank. Portrait mostly benefits from the calmer central shore. Fresh 320×568 touch and 1280×720 mouse runs used simulated income to reach 12 CR, bought the engine while moving, opened Garage, returned and reloaded with L1 intact. Repeated with reduced motion and WebGL disabled. No page errors.
- **Verification** 39 unchanged economy snapshots. Compressed code 203,111 of 204,800 bytes, down 705. No save changes. No frame-rate claim.
- **Quality scores** FI 8.6 · VB 8.9 · AD 8.6 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.1 · AN 8.4 · RS 8.8 · ID 8.2 · PR 8.3 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.4. Physical phones and screen reader speech unverified.
- **Remaining issues and next priority** S57 replay first-fit repeat input under slow frames. Timestamp the second press before deciding whether the reported Garage opening needs a fix. Distant amber speck remains unconfirmed.

**Checkpoint** 56 passes and 91 improvements including the initial series. Verify exact PR, main and deployment.

## Sunset S57 · Keep driving after a queued repeat tap

- **Problem and impact** Medium. A fast second press after buying the first engine opened Garage when a busy frame delayed delivery. It displaced the road and exposed another purchase. No second charge was observed.
- **Improvement 92** Compare browser event timestamps in the existing 480 ms, 28 px repeat guard shared with cargo. Keep the fallback clock, keyboard activation, deliberate later presses and save path.
- **Playtest and comparison** In fresh Chromium careers, simulated income to 12 CR, then stalled the first click handler for 850 ms. Before, 320×568 touch and 1280×720 mouse clicks separated by 153 and 164 ms opened Garage. After, 156 and 159 ms repeats stayed on the road even though handlers ran 1,021 and 967 ms apart. A later press opened Garage, Back returned to driving and reload retained L1 on both.
- **Verification** New regression failed before and passed after, including 60 → 48 CR, saved L1 and a deliberate press 500 ms after purchase. All 39 economy samples unchanged. Compressed code 203,128 of 204,800 bytes.
- **Quality scores** FI 8.6 · VB 8.9 · AD 8.6 · UI 8.8 · UX 8.9 · CG 8.4 · FF 8.1 · GF 8.1 · AN 8.4 · RS 8.8 · ID 8.2 · PR 8.3 · EC 7.9 · LT 8 · MO 8.7 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.4. Synthetic stall, no physical devices or screen reader speech.
- **Remaining issues and next priority** S58 inspect the first engine to first job interval. Measure the wait and compare road feedback against the crowded advanced drive before changing pacing.

**Checkpoint** 57 passes and 92 improvements including the initial series. Verify exact PR, main and deployment.

## Sunset S58 · First kilometre payout on the road

- **Problem and impact** High for new drivers. The first distance meter vanished at 1 km. The wallet said Claim bolt while the guide said Tap CR. Collecting and returning took three presses. Independent critique ranked this above shortening the wait.
- **Improvement 93** Replace the finished meter with a single priced reward action beside Garage. Suppress competing wallet instructions and the duplicate visual lesson, keep its announcement, and leave the detailed Jobs route available. Use the existing saved claim, receipt and repeat guard. Later jobs are unchanged.
- **Playtest and comparison** Unaccelerated Chromium drives at 320×568 touch and 1280×720 mouse. Ready after 38.6/37.8 seconds before and 38.9/38.3 after. One press paid 45 CR and one bolt without leaving the road. Both reloaded with one completed job and one bolt. The first draft overlapped the speed digits on compact screens. Reserved 101 logical pixels and checked the corrected screenshots.
- **Verification** Reduced-motion fallback across 12 target sizes plus 568×320. Rapid double taps on phones and Enter on larger layouts paid once. 320 px target about 155×46. Quota rejection, retry, stale click, long absence and regular Jobs path covered. Economy matched all 39 samples. Compressed code 203,215 of 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.6 · UI 8.9 · UX 9 · CG 8.4 · FF 8.1 · GF 8.1 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.3 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** S59 inspect first engine acceleration and receipt against actual speed variation. Also review the passive distance indicator that resembles a second purchase in Garage.

**Checkpoint** 58 passes and 93 improvements including the initial series. Verify exact PR, main and deployment.

## Sunset S59 · Feel the first engine and read the Garage

- **Problem and impact** Medium. The first engine receipt showed a speed delta while the variable live speed could still read below 86. In Garage the green distance tile looked like a second purchase.
- **Improvement 94** For 0.8 seconds after a successful manual first fit, ease faster toward the actual driving target. Keep ordinary variation and the same 92 km/h cruise setting. The receipt identifies the new cruise speed. No camera or motion effects added.
- **Improvement 95** Separate the Drive link and progress meter from the filled price control. Keep the thumb target, job-ready action and part comparison. Updated the first-drive instructions alongside the change.
- **Playtest and comparison** Fresh 320×568 touch and 1280×720 mouse WebGL runs bought L1, inspected speed and Garage, used Drive and reloaded L1. At 60 Hz simulated purchases after 12, 17, 23, 30, 36, 45 and 60 seconds showed 2.7–3.7 km/h live gain after half a second before and 4.5–6.4 after (rounded samples). Browser screenshot timings varied and are not frame measurements.
- **Verification** Regression failed before and passed after. All 39 economy snapshots unchanged. An existing receipt test caught a missing speed delta. Kept both target and gain. Compressed code 203,308 of 204,800 bytes. Save format unchanged.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.6 · UI 8.9 · UX 9 · CG 8.4 · FF 8.1 · GF 8.3 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.3 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** Test an opt-in service worker update between real releases, a second tab and offline restart at one isolated origin. A coverage gap alone does not establish a bug.

**Checkpoint** 59 passes and 95 improvements including the initial series. Verify exact PR, main and deployment.

## Maintenance · Cross-release offline update rehearsal

- **Gap** The previous update tests isolated the activation logic or restarted one build offline. They did not demonstrate that a real waiting worker could transfer control across versions without restarting a second game.
- **Replay** Built stable v1.13.124 from 20fec1e in a temporary Git worktree and v1.13.125 from e863fde. Used one disposable localhost scope with no request interception. Paused a second 1280×720 game, bought L1 and claimed the first job with touch at 390×844. Used simulated driving time to reach both thresholds. Confirmed persisted progress before replacing the server files.
- **Verification** The real worker waited for Drive settings → Update. The requesting document reloaded once. The other tab received a new controller while staying paused on its original version. Closed both tabs, stopped the server and opened a new offline page. Verified the new cache, service worker response, title, live and saved engine, completed job and bolt. Opened Garage and returned to the road. Inspected screenshots in artifacts/update. The regression runs against the current checkout as the destination.
- **Release evidence** S59 PR #138 passed corrected head validation 51933944177, main 51934722023 and Pages 51935786046. Public 320 and 1280 runs confirmed the cruise receipt and Garage route through reload.
- **Limits** Chromium, emulated touch and a new page in the same offline browser context. No physical device, OS process restart or screen reader test. No production failure inferred. Scores and counts unchanged at S59, 95 improvements, overall 8.5. Next inspect the early post-bolt progression and the first useful choice.

## Sunset S60 · A first choice with a visible passenger

- **Problem and impact** High. The first two Garage tiles compared an engine level with a bare navigator price. Finding each income gain required switching selections, and the navigator preview said navigator L1. Independent design review ranked the hidden passenger and bend calls above economy changes.
- **Improvement 96** Compare both prices and normal income gains side by side, excluding temporary boost. Keep payback on the purchase control. The selected row explains cruise speed or bend calls at 2.6 km. The cockpit introduction points to hiring without opening a new panel.
- **Improvement 97** Frame the passenger seat when inspecting the navigator and show the hired reader in the live car. Leave the driving camera untouched. Reduced motion uses an immediate cut. Flat layouts retain the explicit View action after hiring.
- **Playtest and comparison** Fresh unaccelerated 320×568 touch and 1280×720 mouse drives bought L1 and claimed the bolt. Navigator appeared at 69.6/68.9 seconds before and 69.9/68.9 after. Both compared the two offers, hired and reloaded with one navigator, job and bolt. Inspected empty and occupied seat screenshots. Rechecked 12 target sizes plus 568×320 with reduced motion and fallback rendering. Removed the competing arrow in the tight bend-call row.
- **Controlled simulation** At 10 Hz with no other purchases, choice at 70.8 s with 142.85 CR. Engine 16 CR for +0.68/s, navigator 32 CR for +0.35/s and later calls. At 180 s, wallets holding, upgrading engine, hiring, or doing both were 332, 391, 338 and 411 CR. These are complementary purchases. No balance change. All 39 economy samples matched. Compressed code 203,654 of 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.7 · UI 8.9 · UX 9 · CG 8.4 · FF 8.2 · GF 8.3 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.5. Physical devices and speech unverified.
- **Remaining issues and next priority** S61 test whether the first bend call is legible and rewarding on the road after hiring. Review route identity in motion. No long-term score increase from early-career work.

**Checkpoint** 60 passes and 97 improvements including the initial series. Verify exact PR, main and deployment.

## Sunset S61 · Make navigator calls playable

- **Problem and impact** Medium. A hired navigator changed the small lightning bolt to a green turn arrow for five seconds. The control still said Boost and the receipt reported only CR. A desktop screenshot consumed the first call window. Calls remain optional with no penalty.
- **Improvement 98** Reuse the speed control for a timed, directly tappable charge cue. Keep the same focused element while its accessible name describes the vehicle-relative bend. Use existing steering geometry. Suppress the extra strip for stacked controls, active boost, bonus receipts and road events. Reduced motion omits the countdown animation.
- **Improvement 99** Show and announce credits and actual charge together, capped at 100%. A 94% boost meter gains six points. A consumed call cannot pay twice.
- **Playtest and comparison** Simulated opening progression through the navigator and boost unlock. Live 320×568 touch and 1280×720 mouse drives showed the original ambiguous arrow, then paid +10 CR and +18% charge from the new cue. Desktop waited for another bend after capturing the first. An initial browser run caught use of the bonus state before initialization. Fixed and added a rendered regression.
- **Verification** Checked both turn directions at 12 target sizes plus 568×320 in reduced-motion fallback. Cue hit testing, focus retention, capped receipt and restoration to Boost passed. Unit regression covers save and repeated activation. All 39 economy samples unchanged. Independent review caught a clipped first letter on keyboard focus. Inset the text and rechecked at 320 px. Compressed code about 203,960 of 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.7 · UI 8.9 · UX 9 · CG 8.5 · FF 8.3 · GF 8.4 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** S62 compare the first route transitions and inspect whether each place feels distinct on the road. Keep enough compressed headroom for maintenance.

**Checkpoint** 61 passes and 99 improvements including the initial series. Verify exact PR, main and deployment.

### S62 · Touring roads and scenic transitions

- **Problem and impact** Medium. Early routes shared the same asphalt to the verge, even when the roadside changed dramatically. Two suns or moons appeared during the Coast → Frost → Sakura → Aurora transitions.
- **Changes** #100 Blend canyon dust, desert sand and frost into touring road edges while keeping the racing line, markings and physics. #101 Align scenic lights during crossfades while preserving their final positions. Trim whitespace in eligible scripts to recover space.
- **Playtest and verification** Chromium 320×568 touch and 1280×720 desktop, advanced career. Garage → Routes → pin five locations while driving, reload on Sakura. Compared controlled midpoint and endpoint captures across ten routes in WebGL and checked reduced-motion fallback. Distinct dry and snowy shoulders and a single moving light replaced the uniform edges and doubled discs. Regression tests cover road tint and projection. All 39 economy samples unchanged. Compressed code about 203,539 of 204,800 bytes, down 420. Up to four additional triangles per affected touring band. Frame cost unmeasured.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.5 · FF 8.3 · GF 8.4 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 8.9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** Road rhythms still repeat. S63 address the independent review finding that Garage opens with focus on the document and eight 36 px wide tabs at 320 px. Check every destination, keyboard return and landscape.

**Checkpoint** 62 passes and 101 improvements including the original series. Verify exact PR, main and Pages before publishing the result.

### S63 · Garage hierarchy and keyboard return

- **Problem and impact** High for keyboard users. Enter from Garage could strand focus on the document. At 320×568 eight adjacent tabs were only 36.25 px wide, giving album browsing and tuning equal prominence.
- **Changes** #102 Separate the five career destinations from three header shortcuts for radio, album and settings. One activation per destination, no new panels. The current page replaces repeated lifetime earnings in the expanded header. Lifetime totals remain on the road. #103 Focus the selected page on keyboard entry and restore the opener on exit. Keep confirmation and pause behavior. A stationary mouse over rebuilt controls no longer overrides keyboard mode.
- **Playtest and verification** Advanced Chromium careers, touch and keyboard, before and after. All eight destinations reachable at 320×568, 568×320 and 1280×720. Main row 58×46 on compact Garage, header shortcuts 44×44. Landscape Garage row grew from 37 to 44 high at 568. Checked center hit targets across 12 viewport sizes and two landscapes during development. Scaling at 844×390 yielded 43.3 px controls. Enter → selected Car → Escape → Garage now has a browser regression. First attempt stole Resume focus, corrected and reran 27 reset and reveal tests. No save or simulation changes. Compressed code about 203,767 / 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.5 · FF 8.3 · GF 8.4 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Header shortcuts sit farther from the bottom. Physical thumb reach, screen reader speech and hardware performance unverified.
- **Remaining issues and next priority** S64 reproduce the fuel versus total income penalty on return and measure recovery at the repair action. Compact Pit and Buy targets still merit attention.

**Checkpoint** 63 passes and 103 improvements including the original series. Gate on exact PR review, main and Pages.

### S64 · Show what a free refill restores

- **Problem and impact** Medium. The independent one-hour return showed 230 CR/s, 46% combined loss and “Fill to restore 256 CR/s”. That was the new total. The roughly 26 CR/s gain and persistent wear were hard to distinguish.
- **Change** #104 Show current and projected CR/s together with wear, then briefly confirm the actual rates captured around a successful fill. Keep the accessible description current as conditions change. Reserve 44 logical pixels or more for pump actions. No new screen or economy change.
- **Playtest and verification** Controlled worn career in Chromium at 320×568, 568×320 and 1280×720. Pit → Refuel → Next repair → road → reload. Before, only the 2.59 CR/s total was forecast. After, 2.33 to 2.59 CR/s matched the measured change with 40% wear loss remaining. At 321×400 in fallback, an empty tank with boost showed 4.04 to 5.18, then 2.02 to 2.59 when boost ended. Checked the compact receipt and next repair. Added a failing-before regression for predicted and actual rates and remaining wear. All 20 touring tests passed including duplicate and failed fills. Compressed code about 203,968 / 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.5 · FF 8.3 · GF 8.4 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices, speech and hardware performance unverified.
- **Remaining issues and next priority** Compact layouts prioritize recovery over range during the preview. S65 compare driving rhythm and sightlines across routes and assess whether scenery repetition is more distracting than tree dithering.

**Checkpoint** 64 passes and 104 improvements including the original series. Verify PR, main and Pages.

### S65 · Trustworthy navigator calls and roadside chevrons

- **Problem and impact** High. In the forward cockpit the valley bends left at 141 m but the navigator called right. At 431 m the road bends right but roadside signs still pointed left. Fixed left arrows also marked nearly straight approaches. Contradictory guidance made driving by sight unreliable.
- **Changes** #105 Correct the navigator's horizontal direction for forward travel while keeping the same 34 m lookahead, trigger thresholds, timing and payouts. #106 Sample that geometry around each touring sign, put it outside the bend and point it into the curve. Fade out below useful curvature. Leave timed rally geometry alone.
- **Playtest and verification** Garage → road → cockpit in Chromium 320×568 and 1280×720. Matched controlled frames at 70, 141, 431 and 438 m. Left and right markers now agree with projected lane positions. Checked reduced-motion fallback. Followed live calls by touch and mouse after simulated opening purchases, both awarded 10 CR and 18% charge. Added a failing-before direction check and sign placement and orientation regression. All 30 drive tests passed. All 39 economy samples matched through 30 simulated days. Compressed code about 204,010 / 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical controls, speech and hardware performance unverified.
- **Remaining issues and next priority** Directions are vehicle-relative even from front-facing exterior views. S66 inspect whether invitations remain visible after a car passes a bend at high speed, and assess the compact upgrade and Pit targets.

**Checkpoint** 65 passes and 106 improvements including the original series. Verify exact PR, main and Pages.

### S66 · Keep the reward after the corner

- **Problem and impact** Medium. A continuous valley drive at 90 km/h showed a right arrow 80 m in, after the turn had ended. The independent S65 review reproduced 1.8 seconds left on the claim.
- **Change** #107 Clear the directional cue once the road straightens or reverses. Retain the same green charge control and accessible claim action for the remainder of the five-second window. The next bend can call normally.
- **Playtest and verification** Replayed 100 ms steps in mobile and desktop cockpit views at 320×568 and 1280×720. At 80 m the stale arrow became a bolt. Holding that frame for touch and Enter paid 20 CR and 18% charge once per profile, with a second claim rejected. New continuous regression failed on the prior code, now covers neutral at 80 m, the next left by 100 m and expiry. All 18 cruise tests passed. Checked both directions and neutral in reduced-motion fallback across 12 target viewports plus 568×320, including hit tests, focus, capped 6% gain and return to Boost. Compressed code about 204,042 / 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.8 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical controls, screen reader speech and hardware performance unverified.
- **Remaining issues and next priority** Small advanced Garage Pit and Buy controls, especially in portrait. S67 measure compact action space and improve usability without sacrificing the road or upgrade comparison.

**Checkpoint** 66 passes and 107 improvements including the original series. Gate on independent review, exact PR, main and Pages.

### S67 · Compact Garage service and purchase targets

- **Problem and impact** Medium. At 320×568 the Pit strip was 31 px high and Buy was 36 px. Both were harder to tap precisely than the surrounding inventory.
- **Change** #108 Allocate at least 44 CSS pixels to both actions at the tested scales. Rebalance the grid inside the same Garage footprint and retain the ten part names and prices or levels. No extra navigation or change to purchases.
- **Playtest and verification** Chromium WebGL advanced career, 320×568 and 568×320 touch, 1280×720 mouse. Compared rendered layouts. Opened Pit 3 px from the lower edge, returned and bought engine L5 near the upper edge. Reload confirmed one level each. The desktop baseline capture succeeded but the first baseline click harness lost a replaced button. Measured live rectangles in one frame for the grid check. Reduced-motion fallback at 12 target sizes plus 568×320 and 844×390 verified both edge hits and at least 44×44 for Pit, Buy and ten part tiles. Compact grid tile height changed from 84 to 77.5 px. The new failing-before regression and all 19 reveal tests passed. Compressed code about 204,054 / 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.5 · EC 7.9 · LT 8 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical thumb reach, speech and hardware performance unverified.
- **Remaining issues and next priority** S68 compare active and passive progression, identify the largest wait or repeated decision, and prototype an improvement without new currencies or menus.

**Checkpoint** 67 passes and 108 improvements including the original series. Verify independent review, PR, main and deployment.

### S68 · Give champions a useful next goal

- **Problem and impact** High for established careers. The road pulsed “champion” at 8/8 even with banked stage rewards. Independent economy review found 177 active and 58 occasional stage clears through simulated day 30, all Long Road. Both previews stayed at six medals from day 7. Those policies intentionally stop resetting after three retirements and never change contracts. This measures a default path, not human retention.
- **Changes** #109 Prioritize ready stages and allow direct collection from the champion Journey card, including banked clears from other contracts. Use the existing durable payout and preserve partial progress. #110 Show optional sponsor clears, tracked task progress and the final NG+ preview in the existing road goal. Only a ready reward pulses. Keep championship recognition, finish, optional tracking and retirement review. No new currency, save field, mandatory action or automatic switch.
- **Playtest** Fresh WebGL 320×568 and 1280×720, first engine, bolt and reload reached cockpit discovery. Advanced 320×568, 568×320 and 1280×720 WebGL and reduced-motion fallback. Replaced a static finish cue with claim stage → sponsor → wins 1/2 → claim → NG+ 8 medals. Collected Long Road from Journey, tracked Pace Setter, reloaded partial progress, simulated the remaining win, claimed and previewed Proto. Four held medals and the current car were preserved. Final button wording makes tracking explicit.
- **Simulation and verification** In a controlled 15-minute season-four comparison the same active event wins on Long Road left six projected medals. Opting into Pace Setter cleared it at 64 and 214 seconds, bringing the preview to eight. Switched back manually. Passive cruising still earned Long Road rewards. These are scripted wins, not predicted player times. Reloaded every five minutes. All 39 standard economy samples matched through day 30. Two new regressions failed before and passed after, covering stale claims, reload, sponsor progress and later seasons. Compressed code about 204,310 / 204,800 bytes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices, speech and hardware performance unverified.
- **Remaining issues and next priority** The endgame wallet still outgrows purchases. No evidence of changed long-term behavior yet. S69 recover code headroom and investigate repeated return decisions before adding any mechanic.

**Checkpoint** 68 passes and 110 improvements including the original series. Verify independent review, PR, main and deployment.

### S69 · Startup requests and compressed headroom

- **Problem and impact** Medium. Seven script requests competed with early image loads, with only 491 compressed bytes of code budget left.
- **Change** #111 Group adjacent font, renderer, world and career code in execution order. Preserve strict mode and the separate radio, PWA and interface entries. Tighten the script ceiling to four in both release channels. No new dependencies.
- **Playtest and verification** Local nested Pages origin, Chromium SwiftShader, simulated 100 ms latency and uncapped throughput. Three new contexts per layout and build, each followed by a worker-controlled load. Compared Show me by touch and mouse with screenshots. All four warm scripts used the worker. Median cold script completion 344 → 237 ms at 390×844 and 329 → 224 ms at 1280×720. First animation frame observing loaded and lastView, cold 2044 → 1662 and 2141 → 1874 ms, warm 1807 → 1326 and 2067 → 1931 ms respectively. Desktop warm script completion regressed 294 → 355 ms. Small sequential samples with variable rendering load. No real-device or CDN speed claim. Compressed code about 203,448 / 204,800 bytes, down 861.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical performance and screen reader speech unverified.
- **Remaining issues and next priority** S70 inspect the champion return loop after a sponsor clear, especially repeated stage tracking and collection decisions. Avoid adding forced goals.

**Checkpoint** 69 passes and 111 improvements including the original series. Gate on migration replay, independent approval, PR, main and Pages.

### S70 · After the sponsor
- **Problem and impact** Medium. A champion tracking wins could come back to no distance progress. Once all 186 upgrades were bought, extra earnings had little purpose. Simulated day-seven and day-30 wallets held about 718 billion and 272 trillion CR.
- **Changes** #112 Completing eight World Tour cups with 250 billion season CR adds one medal at retirement, even if you spent the credits. The target is close to the last navigation upgrade cost. #113 Journey offers Long Road after sponsor completion when tracking another stage. Switching is optional and preserves banked work.
- **Playtest** Chromium WebGL at 320×568 touch and 1280×720 mouse. Used simulated careers with sponsor cleared, a partial win and banked distance. Claimed a stage, previewed retirement and cancelled. Preview rose from eight to nine with zero paid before confirmation. Switched to distance and reloaded with the win intact. Confirmed retirement separately and reloaded season four with nine medals.
- **Simulation and verification** Compared 1/4/12/24 hours and 3/7/30 days away. Equal passive credits and preserved win in both paths. At one hour Long Road reached 8/8 versus 0/8 when tracking wins. Standard 39 snapshots unchanged. 28 season tests passed, including failed save rollback.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** Wallets can still grow after the single milestone. Long-term motivation remains unproven. S71 compare wall-clock frame gaps and adaptive resolution during steady driving and scenery changes, with touch timing separate.

**Checkpoint** 70 passes and 113 improvements including the original series pending independent review, PR validation, main and Pages replay.

### S71 · Forward visibility
- **Problem and impact** High. A diagnostic cockpit replay averaged 64–75 ms between draws and 19 ms with the opaque draw suppressed. The Coast mesh submitted 71,604 opaque vertices, including terrain behind the driver. Most touch delay preceded pointer dispatch.
- **Change** #114 Skip road bands, waterside terrain, paint and rail posts wholly behind the eye when the full view faces forward. Keep manual stages and overlapping or sideways views intact. Discarded a per-triangle prototype with inconsistent transition performance. No changes to sampling, eco settings or gameplay.
- **Verification** Seed 34176, 390×844 DPR 1 Chromium SwiftShader cockpit, Coast from 120 m at 95, 30 seconds steady or Frost change at 10 s over 5.4 s. Compared the same build with the limit disabled and enabled, reversing order. Steady median/p95 ms 34.4/59.7 → 31.6/55.6 and 35.2/76.9 → 31.9/64.2. Gaps over 100 ms 6 → 3 and 15 → 10. Transition 32.5/64.3 → 32.8/59.2 and 39.1/79 → 37.4/65.5. Gaps over 100 ms 8 → 4 and 18 → 8. Minimum and end scale 0.65 except second optimized steady run at 0.71. No consistent clarity gain.
- **Visual and input checks** Coast cockpit 55,908 vertices after. Identical canvas pixels across ten scenes each in mobile cockpit and desktop exterior WebGL and both cockpit sizes with WebGL disabled. 31 drive tests passed. Alternating Garage and Back, 40 taps per condition, pointer timestamp to animation callback after click median 149 → 137 ms and p95 330 → 365 ms. Variable software host, no physical display latency inference.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** S72 isolate pre-dispatch latency and visual acknowledgement with the GPU under load. Preserve deliberate release, cancellation, keyboard activation and save safety.

**Checkpoint** 71 passes and 114 improvements including original series pending independent review, PR, main and Pages replay.

### S72 · Quick touch feedback
- **Problem and impact** Medium. All 16 fast Garage and Back taps lost the highlight before the first animation callback. The browser delivered down and up within one frame, then click a median 32 ms after that callback. Players had no visible acknowledgement during the wait.
- **Profiling** 390×844 Chromium SwiftShader. Suppressing 3D draws for diagnosis alone reduced median pointer dispatch from 131 to 13 ms while drawing controls cost about 1 ms. A separate controls layer did not help. Explicit graphics flush improved p95 in 40 taps but regressed on a reversed 96-tap replay. Discarded both.
- **Change** #115 Preserve the existing highlight for one frame when touch release precedes a delayed click. Clear on click, blur or cancellation and expire independently if no click arrives. A later press supersedes pending cleanup. Only click activates the button.
- **Verification** 16/16 touch samples had a connected, highlighted button at the first callback, a median 39 ms ahead of click. This measures style availability, not display latency. Captured the intermediate frame with controlled animation callbacks. Touch, mouse, Enter, Space and return navigation worked in 320×568 and 1280×720 reduced-motion replays. Regression failed before the change, all 15 first-drive tests passed after.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** Graphics queue latency persists. S73 investigate the advanced return banner that groups 15 features behind a credit tap and a second navigation step. Check discovery without adding prompts.

**Checkpoint** 72 passes and 115 improvements including original series pending independent review, PR, main and Pages replay.

### S73 · Find new unlocks after time away
- **Problem and impact** Medium. After a simulated hour away at 8 km with one cup, job and engine level, six features unlocked. Following the return hint landed on a locked NG+ preview, six Previous presses away from the first new lesson.
- **Change** #116 Show the first unlock and the remaining count. Opening Path during the grouped hint selects that lesson and clears the hint. Later visits use the next career goal. No extra overlay, save field or automatic navigation.
- **Verification** Played the return on 320×568 touch and 1280×720 mouse. CR then Path now explains Crew in two actions instead of eight. Continued to Pit, returned to Journey and reopened Path at NG+ preview. Reload did not repeat the banner. The regression failed before and all ten guide tests passed after. Reviewing the path left simulated career data unchanged.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** The hint still expires after 5.1 seconds on the road. S74 inspect the view and timing of high-value rewards during a moving drive and whether compact feedback obscures the route.

**Checkpoint** 73 passes and 116 improvements including original series pending independent review, PR, main and Pages replay.

### S74 · Road reward visibility
- **Problem and impact** High. A repair at sprint start replaced the return summary with a hidden Pit message. A stage-winning sprint could independently remove the fuel and cargo shortcuts. Even after a 3.6-second receipt cleared, the invisible won event blocked guidance for the rest of its 20 seconds.
- **Changes** #117 Keep the active return report through incidental Pit alerts and sprint stage completion. The stage remains ready in Journey. #118 Use visible road prompts to position return controls and schedule guidance, leaving weather, event timing and payouts intact.
- **Playtest** Simulated one hour away, then triggered a sprint half a second into play with two previous wins. Actual touch and mouse on 320×568 and 1280×720. Before, the report vanished and guidance stayed blank. After, the report remained alongside the sprint while its timer ran. One bolt and one kit awarded. Mobile Crew guidance returned with about 13 seconds of weather left. A 568×320 replay with a low tank and cargo preserved the banked totals. Short landscape still looks crowded.
- **Verification** Regression tests reproduced lost reports before fixes, including a simultaneous 20% route shortcut found during independent review. The shortcut still applies while its toast yields to the report. 64 targeted tests passed including early, late and missed events, paused guidance, stage readiness, collecting once and reload. No new save fields. Explicit errors and purchase messages retain priority. Other milestones such as a new song can still replace a report.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** S75 reduce short landscape obstruction during overlapping returns and driving events. Keep targets aligned through rotation, and investigate longer-term reward pacing after the layout work.

**Checkpoint** 74 passes and 118 improvements including original series pending independent review, PR, main and Pages replay.

### S75 · One fixed skill tree
- **Player priority and impact** High. Alternative presets and free refunds conflicted with the requested permanent choices. The previous Skills view offered three secondary controls around the tree and hid useful progress behind refund instructions.
- **Changes** #119 Remove preset selection and switching, single refunds, full refunds and their gameplay handlers. Keep legacy allocations on disk with the previously active slot as the sole playable tree. State the commitment above the tree, in accessible Learn descriptions and in guidance. Keep the independent team purchase for car parts. #120 Roll back a failed skill write including its legacy snapshot, so a failed spend cannot consume a point. A successful retry replaces the stale retry instruction with the earned rank and announces the remaining points.
- **Playtest** In Chromium at 320×568, 568×320 and 1280×720, opened Garage and Skills with a third slot active. Compared the tree before and after, bought Focus and reloaded. Four spent ranks became five, 14 unspent became 13 and inactive allocations remained intact. Also played an empty first-unlock tree and used confirmed full reset on mobile and ascension on desktop in disposable careers. Both reloaded with zero spent ranks. One Learn press remains one purchase.
- **Verification** Eight focused tests initially failed on the prior behavior. All 60 career, economy, gamepad and reveal tests passed after implementation. Covered old first, second and third allocations, prerequisite enforcement, rank caps, automation, quota rollback, permanent spending, direct handler absence and both resets.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** Permanent choices increase the cost of mistakes. Assess skill balance over longer careers. S76 resume the deferred short landscape return layout and rotation checks.

**Checkpoint** 75 passes and 120 improvements including original series pending independent review, PR, main and Pages replay.

### S76 · Short landscape returns
- **Problem and impact** High. At 568×320 the sprint forced a low-fuel cargo report down over the car. Refuel and Review crew cargo both disappeared. At 844×390 the stack obscured the centre of the road.
- **Change** #121 Place driving prompts on the left and returns on the right in short landscape layouts. Keep each position stable when the other expires. Share report geometry with the buttons and account for scaling to retain 44 CSS pixel sprint and return targets.
- **Playtest** Paired Chromium replays on 568×320, 844×390, 320×568 and 1280×720 using a simulated hour away and a triggered sprint. At 568×320 the obstruction ended around y=180 instead of 230. Both actions stayed available. No changes to production or save data.
- **Verification** Regression failed before. All 65 drive, guide and touring tests passed after. Extended the test report timer for a rotation replay through portrait, 568×320, 667×375, 844×390 with simulated 32 px side and 12 px bottom insets, and back. All three button centres hit the intended controls. Refueled, won one bolt and reviewed 64 still unclaimed. Collected once and reloaded with zero cargo and 65 bolts.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.2 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Physical device ergonomics and screen reader speech unverified.
- **Remaining issues and next priority** S77 reproduce independent evidence of Auto DJ reducing offline rewards based on departure timing. Check station ownership and print gains before adjusting permanent skill benefits.

**Checkpoint** 76 passes and 121 improvements including original series pending independent review, PR, main and Pages replay.

### S77 · Auto DJ and offline income

- **Focus and severity** High. Independent review found a permanent skill could cost 36% of overnight CR when the DJ switched stations immediately before departure.
- **Change #122** Snapshot the highest unlocked FM tier for away driving and crew rewards. Show that benefit before spending. Keep live tuning, rotation, print rules, save format and permanent allocations unchanged.
- **Before and after** In Chromium at 320×568 and 844×390 touch and 1280×720 mouse, opened Skills on an advanced save, learned Auto DJ, accelerated the rotation clock and waited for the station change. Simulated eight hours away on reload. The return report went from 2.51–2.55m to 3.93–3.99m CR with 16 new prints. No physical device or overnight wait.
- **Verification** Matched 45-second drives then simulated 14 intervals from 10 seconds to 30 days. At eight hours DJ rose from 2,580,367 to the manual 4,035,191 CR with 18 total prints. Regression failed before and passed after for income and cargo, limited and advanced unlocks, unchanged station and repeat reload. Across 39 economy snapshots, active and occasional first finishes stayed at 172806 and 302412 seconds. Day-30 wallets grew 39% and 23% respectively. Unattended balance stayed flat.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.3 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Unaffected scores carried forward. Screen reader and physical device unverified.
- **Remaining issues and next priority** S78 check whether capped Reserve ranks explain their actual benefit before permanent spending while retaining Scout access. Reassess surplus CR after completion.

**Checkpoint** 77 passes and 122 improvements including original series pending independent review, PR, main and Pages replay.

### S78 · Permanent Reserve purchases

- **Problem and impact** High. Advanced saves with full Endurance and level 12 away equipment were offered +7% and +1h on every Reserve rank despite already earning 100% over 24h. A permanent point could buy nothing.
- **Change #123** Show current and next effective values, including partial gains. At both caps explain that rank one opens Scout. Disable subsequent capped spending in the panel and handler until a car change restores a benefit or every other skill is complete. Label remaining optional ranks as completion only. No saved ranks, costs or Veteran thresholds changed.
- **Playtest and comparison** Played Garage → Skills → Reserve → Scout → road and reload in Chromium at 320×568 and 844×390 touch and 1280×720 mouse. On the same capped fixture the false promise became a Scout-only explanation followed by a disabled purchase. Both purchased ranks persisted. Replaced an unsupported separator after inspecting the rendered result.
- **Verification** Added regressions for 99% to 100% at 24h, blocked repeat UI and direct spends, Scout persistence and optional completion. All 22 reveal tests passed. No economy coefficients changed.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.3 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Unaffected scores carried forward. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** S79 evaluate discoverability of permanent songs before ascension clears CR. Day-30 simulations cap all 186 upgrades and never buy songs by design. Investigate real navigation before drawing conclusions about players. The eight songs alone cannot absorb the surplus.

**Checkpoint** 78 passes and 123 improvements including original series pending independent review, PR, main and Pages replay.

### S79 · Wallet choices before ascension

- **Problem and severity** Medium. The New Game+ review named FM but left players to discover that purchased songs survive. A listener on page one needed to leave the review, find Radio and page ahead three times. The simulated day-30 active and occasional drivers had all 186 upgrade levels and no purchased songs. Their policies never shop for music, so this is a discovery risk rather than evidence of human preference.
- **Change #124** When an unowned song is affordable, the existing keep row opens the first relevant page in one tap. No new screen or mandatory step. Keep explicit confirmation, cancellation, prices, audio assets, permanent skills and save rules unchanged. Clarify song ownership even when the shortcut is absent.
- **Before and after** Inspected review and cancellation at 320×568, 844×390 and 1280×720. Played the new route on those layouts plus 568×320. Targets measured 50–76 CSS pixels tall. Each opened page four, bought the 100 CR song with confirmation, reloaded and ascended to season four with ownership intact.
- **Verification** 45 controller, reset and reveal tests passed. Covered no autoplay on entry, cancellation, single debit, missing funds, all owned, page five, failed writes, reload and ascension.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.3 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Unaffected scores carried forward. No physical devices or human retention measurements.
- **Remaining issues and next priority** Eight records total 125,200 CR, far below day-30 balances. S80 inspect post-completion road guidance when all parts and songs are owned. Look for stale spending prompts and compare meaningful optional activities against uninterrupted driving.

**Checkpoint** 79 passes and 124 improvements including original series pending independent review, PR, main and Pages replay.

### S80 · Finished Garage and optional play

- **Problem and impact** Medium. In a season-three fixture with 378 trillion CR, all eight paid records and 186 fitted levels, the road and Journey offered optional racing and driving. Garage still exposed Buy engine at 50/50. MAX was clickable and all ten completed icons looked red even at 100% car health.
- **Change #125** Replace that exhausted purchase with a disabled, focus-preserving status and a ten-part mastery meter. Mark completed parts in gold with green checks while retaining the tier ladder. Preserve navigator and paint access, including a capped livery with an obsolete auto target. No new currency, goals, prices or rewards.
- **Before and after** Replayed road → Journey → Garage at 320×568, 844×390 and 1280×720. Compared the original red grid and MAX purchase to the finished collection. Also played 9/10 → final engine purchase → all parts mastered → paint → reload on those sizes plus 568×320. The finished engine control was disabled and both paint and level 50 persisted.
- **Verification** 23 reveal tests passed including the new final-fit regression. Compared rendered states with isolated simulated careers. Large postgame CR balances remain possible. No forced spending added.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.3 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Unaffected scores carried forward. Physical devices and assistive speech unverified.
- **Remaining issues and next priority** S81 independently review the road after the championship, especially the cadence and visual priority of automatic photo earnings versus active decisions. Check whether repeated small receipts distract from driving before changing feedback.

**Checkpoint** 80 passes and 125 improvements including original series pending independent review, PR, main and Pages replay.

### S81 · Protect return actions from automatic photos

- **Problem and severity** High. Independent review reproduced both return actions disappearing within 0.5 seconds on a near-ready camera. A new postcard or a 159/160 album completion replaced the ten-second report. A full album stayed quiet.
- **Change #126** Quiet automatic photo notices while the return report is live. Still capture, pay and save the shot. Manual feedback and the original report deadline remain unchanged. An automatic set or credit unlock during the report earns its reward without a separate popup.
- **Before and after** Loaded a simulated one-minute absence with low fuel and four bolts at 320×568, 568×320, 844×390 and 1280×720. Before, a new +20 CR message displaced both actions. After, the album gained its first print and both actions stayed available. Opened Crew through the report on all four layouts.
- **Verification** Regression failed on the old behavior. All 24 touring tests now pass including incoming CR, crew inventory, unchanged deadline, empty and full albums, 159→160 completion, expiry and manual feedback.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.3 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Unaffected scores carried forward. No physical-device or assistive speech measurements.
- **Remaining issues and next priority** S82 check whether passive part purchases and new earnings milestones can also displace return actions. Avoid suppressing intentional player feedback. Then reassess visual road quality and interaction pacing.

**Checkpoint** 81 passes and 126 improvements including original series pending independent review, PR, main and Pages replay.

### S82 · Passive milestones during return

- **Problem and impact** High. A Mechanic engine fit three seconds after returning removed both report actions. Passive CR unlocks, song discoveries and distance-stage readiness also wrote into the same notification area.
- **Change #127** Keep the report and its deadline. After natural expiry show at most the most recent automatic fit, song or earnings unlock. Entering Crew or receiving explicit feedback drops the pending message. Distance stages continue to bank without a competing popup during the report. No purchase, reward or storage logic changed.
- **Playtest and comparison** Before, intake L2 displaced a one-minute return report. After, Refuel and Review crew cargo remained available through automatic fitting at 320×568, 568×320, 844×390 and 1280×720. Opened Crew at each size. Initial expiry replay showed stale L2 at L4. Updated the pending fit on each purchase and repeated a real ten-second expiry in portrait. Engine L4 matched the car.
- **Verification** Regression failed before and passed after. All 26 touring tests passed covering consecutive fits, dismissal, newest unlock, manual priority, automatic photos, sprint and fuel. Simulated absence, real browser interactions.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.9 · UX 9 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.4 · RS 8.9 · ID 8.3 · PR 8.6 · EC 7.9 · LT 8.1 · MO 8.9 · DE 8.7 · AC 9 · PE U · ST 8.8 · OP 8.5. Unaffected scores carried forward. No physical-device or assistive speech measurements.
- **Remaining issues and next priority** S83 return to the road itself. Compare representative camera views and scenery transitions with an independent visual critic, check legibility and frame pacing, and prioritize a visible improvement without another overlay.

**Checkpoint** 82 passes and 127 improvements including original series pending independent review, PR, main and Pages replay.

### S83 · A readable Crew delivery

- **Direct feedback and severity** High. The player could not tell what Collect would pay. In the supplied Android capture, 2 bolts, 102 trips and the incoming 36.3m CR and 224 bolts sat beneath seven competing cards. Independent critique confirmed that dispatch was unavailable but spending was still possible. The old overall score understated this confusion.
- **Change #128** Lead with the two incoming amounts and their uses. Label available bolts and trips separately. Replace disabled routes and the immediate investment grid with one optional upgrades control during delivery. Keep Recall, clear amounts on the primary action where space permits, and the repeat-tap guard. Confirm the transfer with a readable receipt and two brief balance highlights. Skip motion when requested. See [the resource audit](docs/resources.md).
- **Before and after** Played the supplied quantities in an isolated Chromium career at 350×759 with DPR 2.7 (945×2049, one pixel taller than the reference), 320×568, 568×320, 844×390 reduced motion and 1280×720. Browsing upgrades spent nothing. Collection took 37.7m CR to about 74m plus driving income, 2 bolts to 226 and left 102 trips. Workshop took 4 bolts. Reload retained 222 bolts, workshop level two and the deliberately dispatched recon.
- **Verification** New regression covers the accessible payout, browsing, repeated claim and spending. All 68 targeted tests passed. The active, occasional and unattended simulations matched the post-S77 baseline byte for byte at 13 checkpoints each from 10 seconds to 30 days. No changes to payouts, costs, saves, skills or timing. Comprehension judged by screen inspection and interaction, without claiming a human study.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Other views still compete for attention. Physical devices and screen reader speech unverified.
- **Remaining issues and next priority** S84 separate dispatch and investment decisions after collection, explain effects and stop wasting bolts on capped Logistics. Then review Car, Skills, Trip, Map, FM, Pics, Settings, HUD and modals as one progression journey. Preserve the relaxing drive.

**Checkpoint** 83 passes and 128 improvements including original series pending independent review, PR, main and Pages replay.

### S84 · Crew decisions after collection

- **Problem and severity** High. Seven equal cards mixed positive trip rewards with upgrade costs. The old Logistics purchase accepted bolts at 100% away income, and a failed write could leave a deducted balance in memory.
- **Change #129** Show three duration and payout choices by default. A stable switch exposes four investments instead. Show each effect, bolt cost, updated rank and spend receipt. Keep Recall available. The tradeoff is one intentional tap to see spending choices.
- **Change #130** Show effective away rate including half points. Prevent capped Logistics spending at the handler and control, retaining existing ranks and recalculating after model changes. Roll back spending and rank on failed persistence.
- **Playtest and comparison** Before, the post-claim grid required inferring which numbers were costs. After, the player example showed +2 bolts and CR for Recon versus Spend 4 bolts for Workshop. Played collection, browsing, investment, intentional dispatch and reload at 350×759 DPR 2.7, 320×568, 568×320, 844×390 reduced motion and 1280×720. All five returned with Workshop L2, 222 bolts and active Recon.
- **Verification** Independent review found a stale accessible countdown. Now announce time remaining on focus. Added regressions for a ten-second refocus, route and investment separation, capped and partial gains, rollback and persistence. The 39 deterministic snapshots through 30 days matched S83 byte for byte. These policies buy Workshop, so direct tests cover Logistics. See [resource roles](docs/resources.md).
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. No physical-device, human comprehension or screen reader measurements.
- **Remaining issues and next priority** S85 audit Car and the first CR purchase through a fresh and advanced career. Reduce competing controls, distinguish fit cost and actual benefit, and reclaim compressed headroom. Then Skills, Trip, Map, FM, Pics, Settings, HUD and modals.

**Checkpoint** 84 passes and 130 improvements including original series pending independent review, PR, main and Pages replay.

### S85 · Car purchase clarity

- **Problem and severity** High. Independent inspection found a temporary boost doubled the advanced Garage income quote while payback used normal income. Seven secondary prices, availability badges and a time estimate competed with the cost.
- **Change #131** Normalize every Garage gain to cruise conditions. Preserve the boosted live rate. **Change #132** Focus the advanced grid on part selection and affordability. Give the action and CR charge a consistent gold purchase button. Keep the two-part comparison, show payback in a secondary hint when space permits and retain it in the accessible purchase description. Comparing uninstalled costs beyond the first pair now takes a selection.
- **Playtest** At 320×568, 568×320, 350×759 DPR 2.7 and 1280×720, compared an advanced 80 CR engine purchase with boost, without boost and after fitting. Before, the offer fell from +4.04 to +2.02 CR/s when boost ended. After, both quotes were +2.02 CR/s. Actual cruise rose from 11.1888 to 13.209. Engine L5 persisted. Real-time fresh 320 and 1280 drives earned 12 CR, fitted the first engine and reloaded into L1 with +0.65 CR/s and +6 km/h.
- **Verification** New three-layout regression failed on the old quote. All 72 targeted tests passed including the exact debit, boost expiry and next fit. Pricing, payouts, unlocks and saves are unchanged.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Unaffected scores carried forward. No physical devices, assistive speech or human comprehension tests.
- **Remaining issues and next priority** S86 inspect Skills at the first point and with an advanced tree. Clarify where points come from and what spending does without weakening permanent choices. Then Trip requirements versus costs, Map, FM, Pics, Settings, HUD and modals. Reclaim compressed headroom.

**Checkpoint** 85 passes and 132 improvements including original series pending independent review, PR, main and Pages replay.

### S86 · Earning and spending a skill point
- **Problem / high** A 2.2m CR target obscured a point available from one job. Players could mistake lifetime earnings for a price.
- **Change** One contextual source beside the selected skill, an explicit one-point spend and a fixed-choice warning. No new panel or award changes.
- **Playtest** Compared 320×568, 568×320, 350×759 DPR 2.7 and 1280×720. Claiming the third job moved 15 points to 16 and revealed the Crew opportunity. Spending returned the balance to 15 with Torque L1 after reload. At 320 and 1280, spending the only point left zero with 42 CR to earn despite a 1 CR wallet. All 25 reveal tests passed including new source and capacity coverage.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward pending broader evidence. Browser emulation only, no physical phone, assistive speech or human comprehension study.
- **Remaining / next** Suggested actions need navigation and may require finishing work. S87 distinguish Trip cup prices from retained eligibility milestones. Recover compressed headroom, then inspect Map, FM, Pics, Settings, HUD and modals.

**Checkpoint** 86 passes and 133 improvements including original series pending independent review, PR, main and Pages replay.

### S87 · Cup entry
- **Problem / high** Five identical progress bars and checkmarks made balances look like milestones. A separate repair target competed with a fully qualified purchase.
- **Change** Keep up to three qualifying rows. Group the two charges separately and show a shortage or what stays. Keep shortcut guidance for outstanding distance when funded. Existing award, purchase and save logic preserved.
- **Playtest** Paired 320×568, 568×320, 350×759 DPR 2.7 and 1280×720. Club purchase moved 5 bolts to 2, kept two prints, four trips and 300+ km through reload, then pointed to Jobs for the next four bolts. Fresh 320 and 1280 drives bought and reloaded engine L1 at 1.65 CR/s.
- **Regression** All 26 reveal tests passed. The new test caught the missing accessible price before the change, checked an underfunded attempt and the exact 25,000 to 5,000 CR debit without live income.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. No physical device, human comprehension or assistive speech tests.
- **Remaining / next** Exact bolt balance stays in Jobs. Only 283 compressed bytes of local headroom. Recover space before Map, utilities, HUD and modal work.

**Checkpoint** 87 passes and 134 improvements including original series pending independent review, PR, main and Pages replay.

### Cup accessibility follow-up to S87
- **Issue** Independent review found that a locked Cup was still exposed as an available purchase. The accessible description omitted the shortage.
- **Correction** Expose disabled state, refresh the first missing requirement on focus, and guide funded players toward photos or Crew trips when those milestones are missing. Retain visible distance shortcut guidance.
- **Evidence** The new regression failed on missing disabled state. All 26 reveal tests now pass, including an automatic transition to eligible and each of five shortfalls. At 320×568, 568×320, 350×759 DPR 2.7 and 1280×720, the next Cup exposed the 80k CR and six-bolt price plus a four-bolt shortage. Enter left two bolts and Club ownership intact on reload. Chromium DOM inspection only. Assistive speech and physical devices unverified.
- **Checkpoint** Scope is completion of S87. Counts stay at 87/134 and scores unchanged including OP 8.2. Investigate build-time engine artwork and verify startup, pixel equality, installed updates and offline behavior before adopting it. Then Map.

### S88 · Pit rendering and compressed headroom
- **Problem / high** Only 208 bytes of compressed code remained. The Pit also painted and uploaded many individual sprites at first use.
- **Change** The original artist-authored painter remains the development source. Release builds prepare its 74 layers as one indexed PNG, including installed and single-file offline editions. Repairs, saves and awards are unchanged. Independent review caught a missing pulley frame when resize precedes rev start. A failing browser test reproduced the crash and now checks that negative time selects frame zero.
- **Playtest** At 320×568 and 1280×720, compared the first spark plug before and after a real swipe or drag. Progress persisted on reload in both builds and the standalone file. Fresh drives fitted the first engine and resumed at 1.65 CR/s. No visible difference in paired Pit screenshots. All 21 composite frame hashes matched v1.13.155. Offline browser regression compares the painter and release output across paint, spin, fluid and eight loose-part states.
- **Measurements** Local build 204,592 → 200,295 gzip code bytes. Total nonmusic footprint 1,550,619 → 1,570,189 bytes including a 29,134 byte image. Four alternating 350×759 Chromium runs per build with cold and worker-controlled loads. First board draw including readback median 14.8 → 3.6 ms across eight runs. Cold ready 1,264 → 1,234 ms and warm 1,245 → 1,307 ms. No established startup gain. One additional image request and ~2.35 MiB decoded pixels up front are real costs. Slow networks and phone GPU memory remain unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward, no physical phone or human testing.
- **Next** S89 Map. Separate visited scenery, current route, locked conditions and deliberate travel. Continue FM, Pics, Settings, HUD and modals.

**Checkpoint** 88 passes and 135 improvements including original series pending independent review, PR, main and Pages replay.

### S89 · Map, travel and the next star
- **Problem / high** The current and selected routes looked alike. An apparent status reset automatic touring, an active pin could be pinned again, and 4/5 min obscured the last second before a reward.
- **Changes** A flag marks the active destination separately from preview selection. Stay here, Pin and Resume auto tour replace redundant actions. Route feedback leaves active rewards on screen. Show time to the next star and explain its shared benefit. After a star, preview one discovery condition on the current route using existing eligibility rules. No new costs or rewards.
- **Playtest** Compared 320×568, 568×320, 350×759 DPR 2.7 and 1280×720. Previewing Red Canyon at 299 seconds left the drive unchanged and showed 00:01 remaining. Pinning survived reload, reached two stars and offered Resume auto tour. Resuming persisted. At 6.1 km with one star, Red Canyon showed 3.9 km remaining. Fresh 320 and 1280 drives fitted engine L1 and reloaded.
- **Verification** New regression tests first failed on missing active semantics and discovery hint. All 28 reveal tests passed after correcting a 640×360 overlap. Independent focus testing held selection across automatic travel and an unlock. Matched visible and accessible action names. Physical voice control and human comprehension remain untested.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward.
- **Remaining / next** Extra height on fully unlocked phones trades some scenery for larger route controls. FM next. Assess listening versus ownership, purchase clarity and which information matters while driving. Then Pics, Settings, HUD and modals.

**Checkpoint** 89 passes and 137 improvements including original series pending independent review, PR, main and Pages replay.

### S90 · Listening, exploration and permanent records
- **Problem / high** An early player saw locked titles beside playable songs and six equally bright Buy prompts with only 30 CR. Three page changes were needed to reach a price. The same tile accepted purchase and confirmation.
- **Changes** Open on Play with owned tracks only. Get shows one free goal, or the Club gate, and four fixed prices per page. A separate review shows the shortfall or permanent ownership, cancel and explicit confirmation. On success show the debit and return to the player. FM distinguishes the featured track and next star. No track, unlock, price or save changes.
- **Playtest** Compared early and advanced careers at 320×568 and 1280×720, plus advanced 568×320 and 350×759 DPR 2.7. Five early playable songs, one next free title at 10 km and muted unaffordable prices. Keep It Up reached in one Get tap, two taps on the tile spent nothing. A 100 CR confirmation persisted through reload. Fresh drives fitted L1 on desktop and compact mobile.
- **Verification** Independent critique reproduced a second tap skipping the purchase. Applied the existing 480 ms same-position guard. The regression failed before the fix, then passed with later deliberate skip. One untimed 350px replay under load skipped after the fix. A separate instrumented replay at 246 ms stayed on track 18 and allowed a later skip. The cause of the untimed outlier is unverified. All 61 targeted checks passed, including failed-write retry, retained record after ascension, eligibility changes and original track IDs.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** Get prioritizes the next free song over the full list of future unlocks. S91 Pics should clarify the route and station pairing, first prints, better shots and rewards. Then Settings, HUD and modals.

**Checkpoint** 90 passes and 139 improvements including original series pending independent review, PR, main and Pages replay.

## S91 · Pics to camera

- **Problem and impact** High. At 6–7 km selecting Pine Forest and driving returned to Sunset Valley on 320 and 1280 because Map was available before FM. During a transition an immediate shutter could also record the previous road. Medium. Compact portrait omitted the enlarged photo and generic Drive pair gave the same instruction for empty slots and completed stars.
- **Changes** (140) A contextual album distinguishes missing prints, earned stamps and saved photos. It brings the selected picture back into compact portrait and explains the next reward. (141) Album and career target the road with the available dial, preserve the song and briefly highlight the ready shutter with a static reduced-motion alternative. The outgoing road cannot consume the shot even if the cue expires. No new reward, price or save field.
- **Playtest** Chromium fresh first Engine on mobile and desktop. Advanced album before/after at 320×568, 568×320, 350×759 and 1280 desktop. Two stamps, one star, selected missing Red Canyon, drove, took a photo and reopened Pics with three stamps. Pine Forest persisted as the chosen road before FM. Checked station change with song retained, shutter during transition, reload and missing image states in regression tests.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** Short landscape prioritizes the selected goal over album totals. S92 inspect Drive settings, pause, camera versus road tours, update visibility and reset safeguards, then HUD and modals.

**Checkpoint** 91 passes and 141 improvements including inherited work pending independent review, green PR, main and Pages replay.

## S92 · Drive settings and safe resume

- **Problem and impact** High. Independent review reproduced a rapid Resume repeat spending a full 100 charge on Boost. A second Pause tap reversed the decision. The previous settings panel emphasized Ascension, called automatic camera movement tour just like route selection and gave no hint that pause stops offline income. Cancelling final erase could drop keyboard focus.
- **Changes** (142) Guard same-position repeat taps on Pause and Resume using input timestamps. Keyboard and deliberate later Boost remain available. (143) Give driving the top row with the offline consequence. Pair Auto camera with Change view, lower Ascension emphasis and reserve the highlighted app action for Update. (144) Match Review reset to its accessible name and return keyboard focus to Back to drive after cancellation. Preserve both confirmation gates.
- **Verification** Failed the original rapid pointer test, then passed all 57 focused checks including gamepad, separate reset gates and keyboard cancellation across four layouts. Chromium fresh and advanced careers, portrait and desktop, with short landscape on advanced. Compared Pause, Resume, camera, pinned road and reset review using disposable saves. No economy or save format changes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** The pointer guard is local to the tap position and lasts 480 ms. S93 inspect competing road HUD guidance with earned resources and overlapping prompts, then modals and the whole player journey.

**Checkpoint** 92 passes and 144 improvements including inherited work pending independent review, PR, main and public verification.

## S93 · Return income and live cargo

- **Problem and impact** High. The receipt mixed wallet, lifetime earnings, banked drive rewards and a stale cargo snapshot. In independent 568×320 testing, 4 bolts and 120 CR remained visible after the actual claim grew to 6 bolts and 169 CR. The first arriving trip could have no shortcut. A healthy fuel line displaced Crew at 875×320. A return receipt also competed with the pause warning.
- **Changes** (145) Separate historical Added gains from live Crew ready amounts. Reserve room beside Fill when a trip is due and include current cargo in the accessible description. (146) Keep the wallet and rate, drop lifetime earnings and the duplicate Pit warning while filling is offered, prioritize actionable cargo over healthy tank details and keep the return receipt on the road. Match camera control names to their visible labels.
- **Verification** Original regression returned an empty string instead of 2 bolts and 49 CR. 83 focused checks now pass including existing and first cargo, stable Fill, one collection, reload and 44 CSS px cargo height at 875×320, 960×360 and 1024×375. Paired Chromium saved careers on 320, 568 and 1280 widths, one simulated hour away, Fill then Crew then Collect and reload. In a separate live countdown on 568, 22 CR already added stayed fixed while 2 bolts and 317 CR arrived and paid once. No reward formulas, save fields or permanent allocations changed.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** A returning player who leaves immediately can still review cargo in Crew. S94 inspect modal priorities, cancellations and focus during overlapping prompts, then fresh-to-advanced journeys.

**Checkpoint** 93 passes and 146 improvements including inherited work pending independent review and release checks.

## S94 · Safe cancellation and Crew recall

- **Problem and impact** High. The same two taps on Recall then sure? cancelled an Enduro at 320×568, 568×320, 350×759 and 1280×720. Independent Chromium review reproduced the persisted loss with about 30 seconds left. Saving could also fail silently. Keyboard cancellation could leave focus on the page body and Escape abandoned the book entirely.
- **Changes** (147) Replace the route grid during recall with the active trip, time left and reward at stake. Put Cancel on the original target with default focus and move Recall away. Reject a stale confirmation after completion, guard a repeated confirmation from dispatching Recon and roll back the timer on storage failure. Already earned cargo stays intact. (148) Escape and controller B cancel the current book review before exiting. FM returns keyboard focus to the selected offer. Keep a safe close target when the previous control disappears.
- **Verification** Paired Chromium captures on all four layouts kept Enduro running on the second tap after the change. Fresh Engine flow checked separately. The three initial regressions failed on main. 63 focused checks passed after implementation, including a replacement automatic Enduro, failed write then retry, reload, reset gates, controller B, repeated Escape, price review and deliberate later dispatch.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** S95 trace the whole journey from first earnings and first bolt to upgrades, cup gates and returning advanced play. Recheck FM repeat timing under load before attributing a cause.

**Checkpoint** 94 passes and 148 improvements including inherited work pending independent review and green release verification.

## S95 · From the first bolt to the champion screen

- **Problem and impact** Medium. The first bolt left players with a wallet, lifetime earnings, an unlabeled segmented meter and a cockpit goal while its use was explained inside Journey. A champion saw NG+ medals but Journey highlighted Drive on. The accessible road shortcut said Jobs and earnings regardless of destination.
- **Changes** (149) Retain wallet and CR/s, connect the visible progress line and accessible Journey name to the same goal and put the Rookie use on the first bolt receipt. Lifetime earnings still count. (150) Match the champion highlight to the outstanding stage, sponsor or next season preview. Keep driving remains available. No automatic spending or retirement.
- **Evidence** Chromium at 320×568 and 1280×720, fresh Engine, first kilometre, Claim bolt, Journey, Garage, reload and a separate controlled completed career. The middle and long term were simulated. The accessible label and reward regressions failed before implementation. The first desktop FM timing probe lost its element box during redraw. Retrying the measurement gave a 223 ms repeat on desktop and a 355 ms repeat on mobile in the first run. Both kept record 18, later intentional Next worked. The earlier untimed skip remains unexplained.
- **Economy** Byte-identical scripts/economy.cjs results before and after across 13 checkpoints from 10 seconds through 30 days. Active and occasional policies first finished at 172806 and 302412 simulated seconds. Day 7 to day 30 wallets grew from 42.9 to 377.8 trillion CR and 1.07 to 77.6 trillion respectively, both at 186 fitted levels. Unattended stopped at 31,698 CR before the first purchase. These are policy simulations, not human retention data.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** S96 evaluate whether post-championship recommendations still point to useful choices after all upgrades, without devaluing accumulated income or creating compulsory chores.

**Checkpoint** 95 passes and 150 improvements including inherited work pending independent review and release checks.

## S96 · Optional champion goals

- **Problem and impact** Medium. A championship driver could have 186 fitted levels and 377.8 trillion CR by day 30. The 250 billion CR medal was the only earnings target. Independent review also found one more stage could increase the retirement payout at two, five and eight clears while Journey repeated sponsor completion.
- **Changes** (151) Show the tracked stage and remaining clears after sponsorship. Keep pending claims first. Stop suggesting stage medals at nine clears. (152) Extend the same eight-cup World Tour bonus to one medal each at 250 billion, 2.5 trillion and 25 trillion season CR. Show remaining earnings or included medals in the preview. Spending still counts. Only a confirmed retirement pays. Preserve optional extra cup awards from legacy saves.
- **Alternatives** A new purchase would consume value and compete with existing choices. Stage guidance alone would leave passive players with no further earnings goal. Two additional optional milestones keep the payout finite, with no new claim, mandatory wait, currency or save field. Surplus CR can still accumulate beyond the final bonus.
- **Playtest** Chromium using disposable champion careers, before and after at 320×568 touch, 568×320 touch and 1280×720 mouse. With five stages and sponsor complete, the forecast rose from seven to nine. Cancel kept the wallet, season and zero medals. Confirm and reload produced season four, nine medals and all eight permanent records. Separate fresh first Engine sessions. 58 focused checks passed including boundaries, old retirement rights, failed writes, single retry and stage priority.
- **Simulation** Compared 13 checkpoints from 10 seconds through 30 days across active, occasional and unattended policies. The two new thresholds were first observed on sampled active returns at 60 and 124 hours and occasional returns at 180 and 372 hours. Only projected medal awards changed. All wallet, distance, purchase, first finish and other measured fields matched. These profiles retire three times and stop before spending the additional medals. Subsequent season pacing after reinvestment remains unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** S97 examine the spend side of retirement. Simulate reinvestment and compare actual tuning gains with advertised percentages and caps. Verify the handoff after ascension and preserve the right to keep driving.

**Checkpoint** 96 passes and 152 improvements including inherited work pending independent review, green validation and public replay.

### S97 · What does another medal buy?

- **Problem / impact** High for returning champions. The same irreversible Endurance offer promised +1h and +4% even at 24h and 100%. Power advertised +15% at level 18 when drive income rose 3.41%. Pit crew advertised 4% when level 9 → 10 shortened future trips by 6.25%. A running trip kept its remaining time.
- **153** Calculate marginal benefits from the current build. Show the remaining offline gain, including partial percentage points, or explain that a capped level helps after NG+. Keep the choice to invest or save. No changes to prices, balances, skill allocations, caps or save format.
- **154** Connect the NG+ medal balance to a review action with cost, permanent consequence and benefit in the controls' accessible descriptions. Indicate unavailable and completed purchases. Cancel returns to the selected option. Confirmation remains the only spend.
- **Playtest** Disposable season-four career, 11 medals, tuning 5/5/4. Compared Chromium touch at 320×568 and 568×320 and mouse at 1280×720. Reviewed all three, canceled, then bought Power and checked level 6 and nine medals on reload. At 320 the first revision ran level 5 into 24h. Added a column gap. The new offer shows +6.12% drive, capped away earnings and 4.76% shorter next trips. Separate first Engine and reload sessions. 36 season tests including capped purchase through ascension, partial cap and active timer.
- **Simulation** Standard 10s–30d economy output matched S95 byte for byte. Separate season-three retirements with nine vs eleven medals bought six levels in one specialty either way. Two medals remained in the latter. Spending one on Endurance beside Power 6 raised the simulated 24-hour return wallet from 15,909 to 19,918 CR. Pit crew beside Endurance 6 cut the next long trip from 3,600 to 3,456 seconds. These are examples, not forecasts for all builds.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Remaining / next** Wallet still grows beyond the final goal. Human understanding of the new comparisons remains unverified. S98 inspect the driving view with fresh and veteran builds in both renderers. Compare visible acceleration, steering feedback and road readability before proposing changes.

**Checkpoint** 97 passes and 154 improvements including inherited work pending independent review, green validation and public replay.

### S98 · Steering through the road challenges

- **Problem / impact** High during manual challenges. Dust said drag farther when input was already in the target lane. Lifting inside it still said hold while progress drained. Heat requested release even after release. An independent simulation reproduced the mismatch.
- **155** The steering strip now marks the driver's requested position above the white car pin. Direction follows that request, including reversed cameras. Release, re-engage and coast cues also update accessible descriptions. Progress still needs the actual car and appropriate input.
- **156** Broadened the existing road chevron strokes along the road from roughly 0.19 to 0.34 world units. This preserves gate width and makes the thin broken tips more visible through dust without extra geometry, motion or HUD panels. Steering physics, payout rules, acceleration and saves unchanged.
- **Playtest** Fresh start and controlled advanced cockpit Dust event, 320×568 touch and 1280×720 mouse, Chromium WebGL and forced fallback. Compared paired captures. In all four revised runs, aiming at ~2.46 gave hold before progress began. Touch cancellation or mouse release inside gave press. Separate tests cover both Gravel phases, Heat, reversed input, keyboard and scoring. The thinner distant chevrons can still break up.
- **Performance** Matched seeded 390×844 Chromium cockpit, two 30s profiles per build, uncapped wall-clock draw intervals. Steady median/p95 31.5/63.7 → 29.8/53.8 ms, gaps over 100 ms 9 → 4, minimum/end scale 0.71/0.71 both. Fixed transition 37.4/67.6 → 33.9/66.4 ms, gaps 5 → 8, scale 0.65/0.65 → 0.71/0.71. Separate ten Garage/back touch events to animation frame median/p95 240/383 → 153/323 ms. These traces measure general load and menu input. Run variance and increased transition stalls preclude a speed claim.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S99 measure tap-to-burst response and visible acceleration across camera views, including reduced motion. Retain the open 25T endgame issue and unverified human comprehension.

**Checkpoint** 98 passes and 156 improvements including inherited work pending independent review, green validation and public replay.

### S99 · Car tap response

- **Problem / impact** Medium. A free burst could show Ready during its own cooldown because the caption described charged Boost. Reduced motion omits lens movement and spray. In one 320px reduced-motion trial the HUD also skipped the first acceleration update, adding 58 ms.
- **157** Draw the HUD once on accepted burst input before the next scene pass. No redraw on rejected repeats. Existing gesture checks, acceleration, charged Boost, steering and scoring stay intact.
- **158** Use the same caption space for Burst then Tap in 2s / 1s. Retain the independent charge meter and higher priority bend, bonus and active multiplier displays. The exact charge percentage no longer appears in that temporary caption. An accessible description distinguishes the car tap from Boost and clears with recovery.
- **Playtest** Chromium fresh launch then controlled unlocked drive at 320×568 touch and 1280×720 mouse. Paired exterior and cockpit captures with and without reduced motion. Eight taps per build. Release timestamp to first HUD draw median 181 → 174.5 ms, maximum 244 → 430 ms. All eight revised taps drew on acceptance. A repeat instrumented separately measured 101–199 ms before event delivery and 1–3 ms from delivery through HUD drawing. This does not explain the earlier outlier conclusively. Speed reached 107–121 km/h in revised samples around half a second after tapping. No physical presentation timing or proven acceleration gain.
- **Profiles** Same seeded 30s 390×844 cockpit runs. Uncapped steady median/p95 37.2/85.6 → 44.4/79.5 ms, gaps over 100 ms 19 → 15. Transition 34.5/75.9 → 41.4/76.7 ms, gaps 9 → 11. All minimum/end scales 0.65/0.65. Separate ten Garage/back touch events to animation frame median/p95 200/270 → 194/303 ms. Mixed software-renderer results. These profiles do not trigger the new burst draw.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S100 independently reassess the complete first drive to veteran journey. Prioritize the most consequential remaining source of player overload or unclear payoff. Keep pre-dispatch delay, the 430 ms outlier and late wealth beyond 25T open. Human comprehension remains unverified.

**Checkpoint** 99 passes and 158 improvements including inherited work pending independent review, green validation and public replay.

### S100 · Can I tell what to do next?

- **Audit** Chromium 320×568, 568×320 and 1280×720. Fresh sessions through engine, first kilometre, bolt claim, Journey, Garage and reload. Separate disposable advanced careers through Crew claim, Workshop, Recon and reload. Champion saves on portrait and desktop. These are sampled journeys, not continuous play to championship. Independent reviewer separately played fresh and advanced portrait.
- **Comparison** The earlier Android image put seven equally weighted Crew cards above an unlabeled claim. Now the 36.3m CR and 224 bolts sit together above a separate two-bolt balance and 102 completed trips. Claim produced 226 bolts. Workshop left 222 and Recon survived reload. Route cards still say +CR and upgrading can eat into a cup fee. The first engine felt immediate. Scenic driving and sunset art read well. The post-bolt wait offered less direction than the first upgrade.
- **Ranked gaps** 1. High. Sport was locked at 74m CR, 226 bolts and one of eight prints. NG+ competed with an unexplained need for new shots. 2. A 16 CR engine upgrade was easy to miss after the first bolt despite a wallet near 100 CR. 3. Ten advanced Garage tiles compete with five tabs, utilities and service. 4. Late wealth beyond 25T has little purpose. Resource comprehension is still uneven. Skill choices remain permanent until ascension or new game.
- **159** Cups now offers an action for the unmet requirement. Jobs, cargo and Crew open for review. Distance and CR point back to driving. NG+ remains optional. Rapid taps cannot buy a second cup or immediately commit a suggested route.
- **160** Find print previews an available, unearned combination in Pics with preference for the current station. Drive for print remains a separate choice. Automatic photo progress refreshes the suggestion. No changes to costs, earnings or saves.
- **Verification** Paired captures across all three viewports. Preview preserved the station, route, cup and bolts. After choosing Pine Forest, taking or earning the postcard and reloading, Sport moved from 1/8 to 2/8 with 226 bolts intact. 43 focused tests passed, including repeat taps and passive refresh. No new timing claim. The S99 430 ms input outlier and earlier FM repeat timing remain unresolved.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S101 examine the quiet post-bolt stretch and whether the existing Garage cue can guide a useful purchase without more prompts. Preserve the road view and the option to save. Human comprehension unverified.

**Checkpoint** 100 passes and 160 improvements including inherited work pending independent review, green validation and public replay.

**S100 release correction** PR #181 passed review and Validate 52063706703. Main 367690c failed 52064664036 at the second desktop promotion. The scripted back-to-back clicks could fall inside the intentional 480 ms repeat guard. Pages skipped release and v1.13.167 remained public. Wait for that guard to expire before deliberate consecutive purchases with a bounded timeout. Keep every purchase assertion and also require a 100 ms repeat to preserve balances and a 500 ms follow-up to buy exactly once. No gameplay change or additional pass counted.

### S101 · The first affordable upgrade after a job

- **Problem / impact** Medium. After the first kilometre the independent S100 playtest had roughly 99 CR and a small wrench. Waiting for cockpit access was clear. The 16 CR upgrade from 1.65 to 2.30 CR/s was easy to miss and the receipt called the engine an intake.
- **161** Temporarily expand the existing Garage target with the actual engine price and rate gain. Only after the first distance job with a single affordable level-one engine, before cockpit access. Keep Garage shortcuts and the drive goal. Review costs nothing. A repeat at the old claim or review position cannot cause a purchase.
- **162** The early manual level-two receipt now names the engine and shows actual income. At +0.65 CR/s the 16 CR cost pays back in about 25 seconds at an unchanged rate. No bonus, new prompt, new currency or forced investment.
- **Evidence** Paired Chromium 320×568, 568×320 and 1280×720 from a controlled 1.05 km save. Claimed, waited, reviewed, bought, returned and reloaded. Garage expanded from 46 to 214 CSS pixels wide on touch and from 54 to 214 on desktop. The wrench returned after purchase. One bolt persisted and the engine reached level two. 23 focused tests, including rapid repeats, insufficient funds and older careers. Human response unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S102 assess the ten-tile Garage, navigation and tradeoffs between buying and saving for the next cup. Restore compressed headroom before adding complexity. Input timing, FM repeat uncertainty and late accumulation remain open.

**Checkpoint** 101 passes and 162 improvements including inherited work pending independent review, green validation and public replay.

### S102 · Picking the next Garage upgrade

- **Problem and impact** High information load on a veteran save. Independent critique and paired captures showed eight competing levels, two unlock symbols, full condition and an unexplained running clock. It was hard to distinguish the current purchase from a future speed gain or tell whether tapping kits spent them.
- **163** All ten parts stay directly selectable with names, relative progress and corner marks. Exact levels remain in selected details and accessible descriptions. Healthy Pit stops stay quiet. Warnings keep the action and earnings loss separate, including at 320px. The tradeoff is selecting a part to compare exact levels. Early two-part comparisons remain.
- **164** Separate immediate income from a future speed milestone and distinguish earning missing kits from using available kits. Prices, rewards, skills and saves unchanged.
- **Replay** Fresh first engine on 320 and 1280. Advanced disposable career on 320×568 and 568×320 touch and 1280×720 mouse. Compared Rack and Motor, bought engine 22 to 23, reloaded and opened Pit with empty fuel. Fixed a crowded warning after inspecting the first revision. Local artifacts pre102 and final102. Added control, description and kit transaction regressions. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S103 recover compressed headroom. Check asset transfer and offline integrity before accepting any build change. Revisit late wealth, FM timing and the unresolved 430 ms input sample.

**Checkpoint** 102 passes and 164 improvements including inherited work pending independent review, green validation and public replay.

### S103 · Release size and startup

- **Risk** Only 692 compressed bytes remained for improvements. Rejected baking wheel art after individually deflated RGBA buffers totalled about 128 KB before atlas packing.
- **165** Join script lines at delimiters while retaining statement boundaries, line comments, service worker inventory and shader handling. No extra dependencies, assets, requests, save or gameplay changes. Generated lines can be longer to debug. Added packaging regressions for automatic semicolon insertion, comments and literals.
- **Measured** Same v1.13.171 metadata, application 1,582,302 → 1,571,674 bytes. Gzipped code 204,108 → 202,042 of 204,800. Four interleaved new Chromium contexts each on localhost at 360×800 with workers blocked. Navigation to observed loaded view median 1,279 → 1,167 ms, ranges 1,195–1,504 and 1,101–1,405 ms. Overlap and small sample preclude a speed claim.
- **Replay** Compared pre103 and post103 fresh first engine and veteran Rack, engine 22→23, reload, fuel warning and Pit on 320×568 and 1280×720, also veteran 568×320. No visible layout or art regression. Live counters and camera timing vary. No physical phone, human comprehension or assistive speech verification.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S104 investigate FM repeat input with controlled timing and separate intentional presses from accidental repeats. Keep the 430 ms input sample and late wealth open.

**Checkpoint** 103 passes and 165 improvements including inherited work pending independent review, green validation and public replay.

### S104 · Cup purchase integrity

- **High severity, reproduced in disposable saves** A quota exception during Club or World Tour promotion still charged CR and bolts in memory and awarded a plate. Final promotion even showed Champion and recorded a finish before persistence. No actual player loss reported.
- **166** Use the existing transactional save path. On rejection restore exact balances, Cup, win flag and finish time. Fit the car, present the plate and announce success only on acceptance. Keep session-only guest play. No change to prices, progression or save format.
- **Evidence** Before and after on 320×568 touch and 1280×720 mouse. Entered Garage → Journey → Rally cups with two and 32 prints. Blocked writes during Buy cup, then restored writes, retried and reloaded. Failed purchases now stay on Cups with retry guidance, Club stays at five bolts and Legend at 62. Both retries leave two bolts. Paired pre104 and post104 captures. Fresh engine purchase and reload passed at both widths.
- **Regression** Both failure tests returned true before the fix. Check fractional CR, previous durable state, repeat rejection, finish time, guest play and stale-tab protection. Live earnings vary while browsing, exact prices checked in controlled runtime. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S105 measure FM repeat timing and compare deliberate and repeated gestures. Keep late wealth and input latency under review.

**Checkpoint** 104 passes and 166 improvements including inherited work pending independent review, green validation and public replay.

### S105 · Delayed repeat presses

- **Problem** A new FM purchase replaces Confirm with Next in the same spot. In a 350×759 touch replay, a second press started 426 ms after purchase but clicked at 1,390 ms. The game immediately skipped record 18 to 0. Another press began at 579 ms, outside the guard. These are separate cases. The original untimed outlier remains unattributed.
- **167** Remember a repeat at pointer down on replacement buttons until the matching click or cancellation. Preserve the 480 ms and 28 px thresholds, keyboard activation and the click-only fallback. A deliberate same-position press inside that interval is still treated as a repeat even if held.
- **Replay** Paired mobile and 1280×720 mouse captures. With the change, mobile down/click at 462/802 and 305/1,097 ms kept 18. Desktop 177/902 ms also kept 18. Later Next reached 0 in all three. Desktop baseline held press began at 499 ms, so it was outside the window. Controlled tests cover release, later touch, mouse, keyboard and cancellation. 47 focused checks passed. Fresh first engine and reload passed on 320 and 1280. No claim of faster input, physical-device behavior or human comprehension.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S106 revisit the 430 ms burst outlier, separating input queueing, action time and the next rendered response. Endgame wealth remains open.

**Checkpoint** 105 passes and 167 improvements including inherited work pending independent review, green validation and public replay.

### S106 · Saving kit purchases

- **High impact, reproduced on disposable saves** Garage spent all 52 kits and showed engine L23 fitted after a quota failure. CR purchases already rolled back. No actual player loss reported.
- **168** Share the save and refit step for credits and kits. Rejecting a write restores kits and repair assignment alongside level, paint, auto target and the previous upgrade preview. Fit the model and announce only after acceptance. No pricing or save format change.
- **169** First retry capture showed compact Garage hid the error. Surface it temporarily in the existing preview row and in the paid Pit repair detail. Keep retry controls accessible. A passive print replaced one desktop success notice, so competing notices remain open.
- **Verification** Failed engine and livery tests before fix. 67 focused checks passed after. Fresh engine and reload, advanced 320×568 touch and 1280×720 mouse. Before and after Garage, then a staged completed repair in Pit. Both revised surfaces retained 52 kits and L22 during failed writes. Retry reached L23 with zero kits after reload. Captures pre106 and final106. Human comprehension unverified.
- **Timing follow-up** Eight local Chromium burst taps, exterior and cockpit, 320 and 1280 with reduced motion on and off. Release to dispatch 136–351 ms, dispatch to HUD drawing 1–2 ms. No physical presentation timing or explanation of the earlier 430 ms sample. No timing changes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S107 reproduce passive rewards obscuring purchase or save feedback. Preserve passive earnings and avoid piling up notices. Revisit long-term goals.

**Checkpoint** 106 passes and 169 improvements including inherited work pending independent review, green validation and public replay.

### S107 · Receipt priority during automatic photos

- **Medium impact** A controlled automatic shot just after buying engine L23 replaced the confirmation with new print +719 CR. Desktop showed the wrong payoff. Compact Garage independently retained its inline level, but the shared notice changed on both.
- **170** Keep the current notice and its deadline while crediting and saving the automatic print immediately. Skip overlapping automatic photo and related threshold popups without queuing duplicates. Manual shots stay responsive. An overlapping automatic discovery is visible in the album and balance but has no separate announcement.
- **Evidence** On 320×568 reduced motion touch and 1280×720 mouse before and after, the same purchase gained one print and 719 CR. Revised receipt deadline changed by 0 ms and the engine and print survived reload. Fresh first-engine purchases also persisted. Three regressions failed before the fix. All 31 focused checks passed including a failed fit, Cup, photo job progress, expiry and manual action. No physical device or human comprehension verification.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S108 audit an actual return after championship and the handoff from optional tour goals to continued driving. Revisit surplus balances and preserve player choice. Earlier 430 ms sample unresolved.

**Checkpoint** 107 passes and 170 improvements including inherited work pending independent review, green validation and public replay.

### S108 · Champion retirement preview

- **High impact on an irreversible choice** On a season-four save with Power 5 the preview and confirmation said +78% career CR. That was the rounded cumulative season term. The permanent drive factor including tuning actually rose from 2.45× to 2.53×, before model and part effects. The tally showed the award alone.
- **171** Calculate the permanent career factor in one place for production and preview. Display current and next factors after the unique car gifts. Keep model traits separate. The multiplier is not a prediction of post-reset CR/s.
- **172** Confirmation shows owned medals plus award and resulting balance. Accessible review and confirmation give the projection, reset warning and current award even when a season milestone changes with the view open. No extra panel or changed payouts.
- **Replay** Fresh first engine and reload at 320 and 1280. Compared veteran Journey and NG+ at 320×568 reduced motion touch, 568×320 and 1280×720 mouse. Tightened the equation after the first capture crowded the car. Simulated 1.1T income on a 24T season while reviewing. Projected medals rose from 13 to 14 without spending. Cancel retained season and three medals. Confirm and reload yielded season five, 14 medals, Power 5 and 2.53×. All 37 season tests passed including Works and Proto comparisons. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S109 audit post-championship guidance when all medal thresholds are met. Keep banked rewards and free driving obvious. Wealth beyond 25T and the historical input spike remain open.

**Checkpoint** 108 passes and 172 improvements including inherited work pending independent review, green validation and public replay.

### S109 · Champion stage rewards

- **Problem** At all three sizes a repeat 100–148 ms after Claim landed on Keep driving and left Journey. On Stages, even one failed write returned to the road because the handler treated a rejected claim as a drive request. Short landscape had no toast space.
- **173** Protect the replacement controls with the existing repeat guard. Separate Drive from Claim so rejected payments stay available on the same page. Later deliberate driving still works.
- **174** Reuse short-landscape detail rows for a temporary collected or retained status with the actual reward or error. No extra panels. Portrait and desktop keep their existing receipt.
- **Replay** Controlled season-four save at 370T CR with all medal goals met. Paired 320×568 reduced motion and 568×320 touch plus 1280×720 mouse. Same-position repeats now stayed in Journey. Blocked writes kept the stage and ten bolts. Retry and reload produced 16 bolts and one additional finish. Fresh engine reloads passed. Independent review also caught a non-champion claim immediately spending all three new bolts and 20k CR on Club. Reproduced at all three sizes. Guarded ordinary Journey goals and retained the fee alongside the short-landscape receipt. Deliberate later purchase and reload passed. All four regressions failed before the fix and all 41 season checks passed after. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S110 check the team build purchase after a failed write and make any retained funds clear without adding confirmation steps. Surplus CR, earlier untimed FM case and historical input latency remain open.

**Checkpoint** 109 passes and 174 improvements including inherited work pending independent review, green validation and public replay.

### S110 · Team build integrity

- **High impact** Simulated quota errors still deducted 723 CR, installed eight levels and returned to Journey with success. Reproduced in disposable saves. No actual loss reported.
- **175** Validate the existing quote, apply all levels together and persist before fitting the model or announcing success. Restore exact wallet, levels, auto target and fitted preview on failure. Stay on the same review with retry guidance and the quoted price. A changed car still invalidates the quote.
- **Evidence** Controlled runtime failed first with 3,777.5 instead of 4,500.5 CR. After correction a further 50,000 CR of income during review did not change the retry price. Reuse rejected and reload preserved the bought levels. 18 career checks passed. Compared disposable advanced purchases at 320×568 reduced motion, 568×320 touch and 1280×720 mouse. Failed saves kept engine 2, navigator 1 and tyres 0. Retry reached 6, 4 and 1 and persisted after reload. Fresh first engine and reload at both widths. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S111 assess road feel, world variety and navigation with a fresh independent critique. Surplus CR, untimed FM case and historical input latency remain open.

**Checkpoint** 110 passes and 175 improvements including inherited work pending independent review, green validation and public replay.

### S111 · Feel the first engine

- **Problem** Independent fresh 320px review found 595 m (about 23 s) of passive driving after fitting L1. The first bolt already explained Rookie and the 16 CR upgrade. Medium impact on early agency.
- **176** Enable the existing free acceleration with L1 and teach it once in the cruise receipt. Repeating a tap shows remaining time beside speed without restarting acceleration. No new button, charge, early challenge reward or currency multiplier. Keep charged Boost at its existing gate. A shorter road would also shorten the relaxing passive option.
- **Replay** Before, the receipt only quoted speed. Fresh 320×568 reduced motion touch and 1280×720 mouse now showed a car tap reaching about 116 km/h from 92, zero charge, no Boost. Advanced cockpit and exterior retained 100 charge after a repeat. Simulated 60 Hz from a 12 s purchase, tapping every 4.1 s moved first claim readiness from 27.9 to 24.6 s after purchase. Earlier arrival leaves 40.59 instead of 46.04 CR at unchanged income, enough for L2. No change to saved fields. The earlier 430 ms outlier remains unresolved.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S112 review the first decision after L2, especially hiring versus continuing to upgrade, and check the compact opening credit repetitions.

**Checkpoint** 111 passes and 176 improvements including inherited work pending independent review, green validation and public replay.

### S112 · Engine or Navigator

- **Problem** Independent opening review found the first hire looked strictly worse on income. At 2 km, Engine L3 offered +0.65 CR/s for 28 CR against +0.46 for 32 CR. Only selecting Navigator revealed the gate, without the reward. Medium risk of missing an active driving choice.
- **177** Align both names with their icons. Compare the next speed level with the bend call gate above price and income. When selected, Navigator explains tapping calls for CR and charge. Mirror the reward in the accessible description. No extra panel, default change, pricing or reward edits.
- **Replay** Paired 320×568 reduced-motion touch and 1280×720 mouse Chromium runs with a disposable L2 career. Selection stayed free, deliberate hire persisted on reload. Rejected an asymmetric draft that emphasized Navigator. The comparison is visible one interaction earlier. Player enjoyment and comprehension remain unmeasured.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S113 follow the first real bend prompt from hire through payout and full charge. Check for competing actions or missing feedback.

**Checkpoint** 112 passes and 177 improvements including inherited work pending independent review, green validation and public replay.

### S113 · First bend after hiring

- **Problem** Medium impact. On 320×568 the first live +18% call coincided with a Boost lesson directing attention to the car, away from the speed control. The hire led to a generic Boost goal. Desktop also showed the delay. A 2 km fixture with manual Garage navigation reached the call 18.5 s and 16.8 s after returning on mobile and desktop respectively.
- **178** Use the existing goal for the 2.6 km call gate after hiring, with the optional car burst explained in Journey. At unlock explain how calls earn CR and charge. Without Navigator explain full charge. No added toast, shortcut, forced purchase, altered curve or early payout.
- **Replay** 320×568 reduced touch and 1280×720 mouse. Returned at 2.11 and 2.32 km after hiring, natural calls after 18.8 and 14.2 s at 2.60 and 2.68 km. Both paid 13 CR and 18% once. Different starting positions preclude a speed comparison. Matched 30 Hz simulation from 1.8 km found 36 s passive and 31.6 s with existing bursts every 4.1 s to the same 2.73 km curve. From 2 km, 26 vs 22.9 s. Unattended driving unchanged. Regressions cover no early claim, no early charge and repeat protection.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **179** Independent review reproduced a second same-position tap spending a newly filled Boost after 229 ms. Guard the pointer transition from a live call with the existing 480 ms, 28 px repeat filter. A later deliberate tap remains available. Keyboard inputs remain separate.
- **Next** S114 review the first Cup transition and the choice between scenic discovery and additional upgrades.

**Checkpoint** 113 passes and 179 improvements including inherited work pending independent review, green validation and public replay.

### S114 · Rookie to first postcard

- **Problem** High impact on discovery. Journey promised postcards for 1,000 CR and one bolt, then immediately sent drivers to buy a 65 CR dash cam. A player with the exact fee had a free camera and no clear route to use it.
- **180** Lead first-season Rookie drivers without prints or automation back to the live camera. Show the green timing opportunity and reuse the existing camera brackets without pinning a road, changing the dial, buying equipment or awarding anything. Hold competing guidance during the 12 s highlight. The player still takes the shot. Show automation as the next option even if they skip the shot.
- **Replay** Fresh 320×568 reduced touch and 1280×720 mouse Chromium. Real engine, job, Cup and camera actions with accelerated driving intervals of 32, 89 and 540 s. Compared dash-cam-first screens with the free action, uncluttered road and actual print receipt. Reload preserved one Cup, one print and no purchased camera on both. Advanced cockpit and exterior taps retained full charge. Controlled exact-fee checks at 4 and 7 km. First draft stalled the three-day suggested-action simulation for players skipping the photo. Revised optional handoff passes the unchanged test.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S115 review first Map discovery, automatic touring versus pinning, and how a second unique view advances Club.

**Checkpoint** 114 passes and 180 improvements including inherited work pending independent review, green validation and public replay.

### S115 · A second view for Club

- **Problem** First Routes unlock still pointed to a dash cam. Pine Forest only explained stars. The next photo paid CR without explaining it completed the Club print requirement. High impact on connecting discovery to progression.
- **181** Between Routes and Crew, guide a first-season Rookie with one print to a missing view on the current station. Journey shows 1/2 and previews the actual destination. The driver can keep touring or deliberately pin. Pinning cues the existing camera. A fresh second print adds Club progress to the same receipt when available. No new panel, spend, compulsory stop or automatic claim.
- **Playtest** Fresh browser runs at 320×568 reduced-motion touch and 1280×720 mouse, real input with accelerated road time through Rookie and 80 s toward Routes. Paired previews and receipts. Opening the preview kept auto tour and one print. Manual Pine Forest shot after pin persisted as two on reload with no dash cam purchased. Veteran cockpit and exterior repeat input retained full charge. Both first-view orders and automatic touring covered by tests. At 50 simulated seconds the dash cam had two prints, manual play still needed the shot. Existing three-day goal-following simulation passed.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S116 evaluate what happens after a route is pinned, including discovering how to resume a relaxing tour, and inspect late auto-tour view variety.

**Checkpoint** 115 passes and 181 improvements including inherited work pending independent review, green validation and public replay.

### S116 · Leave the pinned road

- **Problem** Medium. Resume reset the timer, leaving High Desert for another 24 seconds or Pine Forest for 26 seconds before the first visible change. The receipt disappeared long before that.
- **182** Preview the next unlocked scene in the existing pinned route detail, retaining the Club photo hint when relevant. Explicit resume now starts the regular 5.4 s blend (4.25 s at tunnels) and names the destination. Keep the original order and subsequent dwell times, pin and camera choices, visual assets and effects.
- **Replay** 320×568 reduced touch and 1280×720 mouse. At the six-second capture both veteran baselines still showed desert, both candidates showed Violet Tunnel, then Night City after accelerated driving. Fresh accelerated Rookie runs through two real photographs and a restored pin reached Sunset Valley from Pine Forest. Mobile baseline remained in the forest. Excluded fresh desktop baseline because its reload overlapped the rebuild. Auto mode survived reload in all candidate runs. Simulated six-minute coverage, interrupted blend, repeated resume, gated scenes, tunnel and wraparound tested. Leaving sooner changes which road earns visit time. No automatic skip for drivers staying pinned.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S117 inspect visual continuity during the tunnel exit and dense forest blends in both renderers, especially near the horizon and car silhouette.

**Checkpoint** 116 passes and 182 improvements including inherited work pending independent review, green validation and public replay.

### S117 · Forest silhouettes

- **Problem** Medium. The entire stand became a dotted veil at once on the Pine Forest to Red Canyon blend, especially against a bright horizon. Inspected five fixed frames each on this and Violet Tunnel to Night City, 320×568 reduced motion and 1280×720, cockpit and exterior, WebGL and fallback. No change to tunnel geometry warranted by these samples.
- **183** Stagger the existing coverage fade by stable plant seed in both renderers. Same route times, camera, assets and settled vegetation. Individual trees fade over a shorter interval. At a fixed midpoint (m=123) partially covered vegetation vertices fell from 19,257 to 6,813 with 7,065 solid. Both endpoints retained their counts. Some fine dithering remains.
- **Replay** Fresh accelerated Rookie through Club photos and advanced tour resume with reload on both sizes. Matched 30 s cockpit runs starting at 0.8 scale and 123 m through the forest exit. Wall-clock draw interval median / p95 ms before → after, minimum / end scale unchanged. Mobile WebGL 16.7/24.3 → 16.7/22.0 and fallback 16.7/21.3 → 16.7/20.3 at .8/1. Desktop WebGL 36.2/73.4 → 34.7/65.2 at .65/.65 and fallback 19.5/26.8 → 19.3/26.2 at .8/.94. Single paired samples, no general speed claim. Mobile WebGL had a 146 ms outlier after versus 67 ms max before. Desktop WebGL still had a 222 ms gap. Software Chromium only.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S118 review light sources and streetlamp support visibility at the tunnel mouth against Night City. Compare with full-city lighting before committing any change.

**Checkpoint** 117 passes and 183 improvements including inherited work pending independent review, green validation and public replay.

### S118 · Night City streetlights

- **Problem** Moderate scenery discontinuity. At the Violet Tunnel exit, illuminated heads appeared suspended above the road. Thin dithered posts disappeared against the skyline while their halos remained visible.
- **184** Resolve the silhouettes of existing posts and crossarms earlier outside the portal. Give them a darker, slightly wider profile. Keep the lamp housing and glow on the original fade.
- **Replay** Compared 56 pairs of controlled frames across seven transition times, cockpit and exterior, WebGL and software fallback, 320×568 reduced motion and 1280×720. Near lamps read as connected, though distant arms can still be subpixel. At 35% city weight support coverage rose from 35% to full. Halo samples and mesh lengths matched the baseline at 10%, 35%, 70% and full city. Wider surfaces may shade more pixels. No speed gain claimed. Fresh two-print and veteran route pin/tour browser journeys with accelerated intervals persisted at both widths. Added coverage and brightness regression.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S119 fresh independent holistic assessment of fun, pacing and hierarchy. Target the most significant verified player issue.

**Checkpoint** 118 passes and 184 improvements including inherited work pending independent review, green validation and public replay.

### S119 · From two postcards to Club

- **Problem** High guidance priority. Both fresh saves showed “Club prints 2/2” alongside “dash cam”. Club still needed 1 trip, 20 km total, 3 bolts and 20,000 CR. Automation was optional and spending on it would delay the fee.
- **185** After both unique prints in the first Club run, Journey points to Crew at 9 km with remaining distance, the crew icon and the reason for the trip. FM still opens at 7 km. Dispatch remains deliberate. Defer the optional skill suggestion until a trip is complete and keep dash cam available in Garage. No prices, payouts, unlocks or save fields changed.
- **Replay** Fresh browser runs at 320×568 touch/reduced motion and 1280×720 mouse, using accelerated driving intervals. Compared the original prompt with the replacement, caught and corrected an FM icon mismatch, then followed Keep driving → Send recon. Verified active dispatch and reloaded with two prints and no dash cam. Veteran pin and touring saves persisted. Both starting print orders, 9 km unlock and unspent skill points at 12 km covered by regression tests. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S120 follow the first Recon return and verify that its pending bolts, the remaining fee and optional spending make sense together.

**Checkpoint** 119 passes and 185 improvements including inherited work pending review, green validation and public replay.

### S120 · Club bolt fee

- **Problem** High guidance priority. Both baseline journeys recommended more jobs after banking a bolt, then switched to a first skill while the two-bolt crate waited. No connection between the rewards and Club’s fee.
- **186** Journey tracks only held bolts against the fee. Show the job and pending Recon separately, then the return countdown or the ready crate. Prioritize collecting it over optional skill advice while short. Confirm coverage on the transaction receipt, separate from the skill card. No collection, currency, price or save changes.
- **Replay** Compared 320×568 reduced-motion touch and 1280×720 mouse browser journeys with accelerated intervals. The bar stayed at one through return, then the save held three after collection and reload. Veteran pin and tour saves persisted. Removed an ambiguous count beside skill points after inspecting captures. Final wording uses “3 of 3” to describe fee coverage even for larger payouts. Regression checks cover both claim orders, duplicate collection, reload and insufficient CR. Short landscape lacks room for a full toast. Human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S121 review the transition from banked bolts to funding the Club CR fee. Compare upgrade advice with actual time to entry.

**Checkpoint** 120 passes and 186 improvements including inherited work pending review, green validation and public replay.

### S121 · Saving for Club or investing a point

- **Problem** After banking three bolts, Journey replaced Club with a generic skill recommendation. The player could not see the remaining fee or what Torque would earn.
- **187** Keep the 20,000 CR fund and exact whole-credit shortfall visible on the first skill invitation. Clarify that Torque uses one point and no CR. Preview current and next cruise income from the same multiplier used by the engine, excluding temporary Boost. Viewing costs nothing. The permanent spending warning remains in Skills. No change to prices, saves, economy or allocation rules.
- **Replay** Paired 320×568 reduced-motion touch and 1280×720 mouse browser journeys with accelerated intervals through the first Recon return, preview, purchase and reload. Mobile preview 3.26 to 3.78 CR/s matched purchase. Six points became five, three bolts stayed held. Veteran tour saves persisted. Regression covers two ranks under Boost, unchanged wallet, reload and eligible Cup priority.
- **Simulation** Two repeatable 10 Hz fixture runs per path starting with 1,650 CR, three bolts, two prints, one trip and one engine. No further input. Eligibility after 3,926 s saving or 3,512 s investing one point, 414 s earlier. This is one simulated profile, not a promised wait time.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S122 independently reassess road enjoyment, visual hierarchy and progression, especially the length of the passive Club approach.

**Checkpoint** 121 passes and 187 improvements including inherited work pending review, green validation and public replay.

### S122 · Engine or Torque on the way to Club

- **Problem** High progression impact. A driver with six points saw another job prompt instead of a comparison with affordable upgrades. Garage emphasized a distant speed milestone over immediate earnings.
- **188** Compare the next affordable engine with Torque in the existing Skills detail. Name the permanent point action explicitly. In Garage, show cruise payback while retaining immediate speed and fuel milestones. Suggest saving inside the last cruise minute or when the gain cannot recover the cost before the fee. All purchases remain optional. No price, reward, skill or save changes.
- **Controlled comparison** Same 10 Hz profile as S121. From 1,650 CR, saving took 3,926 seconds, one Torque point 3,512, one engine upgrade 3,054, four upgrades costing 174 CR 1,881, and those four plus Torque 1,666. From 1,800.5 CR the respective times were 3,902 / 3,490 / 3,035 / 1,869 / 1,655. At 19,960 CR saving took 15 s and four upgrades took 30 s. These simulated waits vary with play. The reversal supports contextual guidance. No evidence yet for changing prices across all profiles.
- **Replay** Fresh 320×568 touch and 1280×720 mouse journeys with accelerated driving intervals. Observed about +1.28 CR/s for 16 CR versus +0.52 CR/s for one point. Bought four engine levels and reloaded at level five with three bolts and all six points. Checked near-fee advice using a controlled wallet and replayed veteran touring. Regression covers Boost, optional purchase and Cup priority. Physical hardware and human comprehension unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S123 investigate whether active driving rewards feel connected to the Club goal. Check compressed headroom before expanding UI.

**Checkpoint** 122 passes and 188 improvements including inherited work pending review, green validation and public replay.

### S123 · Comparable cruise rates and direct Engine review

- **Problem** At 320 px the Skills screen showed Torque as a resulting rate and Engine as a gain. The only bottom action spent a permanent point. Returning to Car could restore a different selected part.
- **189** Show both resulting CR/s at cruise with temporary Boost excluded. Use the existing split action row for Car and Torque. Car opens Engine without buying. Keep that target stable as the wallet crosses the fee and guard repeated taps. Preserve the point cost, permanence warning and near-fee saving advice.
- **Replay** Compared 320×568 touch/reduced motion and 1280×720 mouse with prior captures. Fresh accelerated journeys showed 3.26 CR/s becoming 3.78 with Torque or 4.54 with Engine on mobile. Two immediate Car taps did not buy anything. Four deliberate upgrades persisted with all six points and three bolts. Veteran tour reloads passed. Regression covers a previous Navigator selection, actual rate under Boost and the fee threshold.
- **Driving check** Separate early Navigator browser profiles, both sizes. Real-time bend calls awarded 13 CR and 18% charge. After natural recharge the Boost multiplier and countdown gave way to +43 CR. Accelerating recharge in the fixture had left the previous real-time toast visible. That did not reproduce at normal speed. No reward or timing changes.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Next** S124 recover compressed headroom through measured simplification. Keep existing rendering and offline behavior.

**Checkpoint** 123 passes and 189 improvements including inherited work pending review, green validation and public replay.

### S124 · From driving to the next Cup
- S123 shipped via #205 at 1f3104dc639ed5f95bc2b3b818eeaac0ec787491. Main 52138825584 and Pages 52139676472 green. Public Car review and deliberate purchase survived reload at both sizes.
- **High impact** Independent opening, middle and veteran critique found competing totals, a long Club wait and an end-of-season dead end. At 320×568 and 1280×720 the old chapter poster left the real cost and the next useful action scattered between screens.
- **190–193** One opening progress meter and a Journey path tied to the next fee or season car. Optional early team tune-up with review, capped spend and payback checks alongside permanent Torque. Combined bank for multiple ready payouts showing held versus incoming resources. Live clean exits now pair acceleration with four extra seconds of drive credits, retaining the late call and charge rules.
- **Play** Real-time opening to first bolt and Navigator call, accelerated fresh journey through two prints and Recon, disposable advanced saves. Mobile exit showed +24 CR versus +13 and +18% charge, 91 to 112 km/h. Canceled then fitted 126 CR Engine 1→4 and Navigator 0→1, +162% drive income, six points and three bolts preserved on reload. Touring showed 4/6 held before +3194 CR and three bolts. Veteran banking retained ascension. Independent landscape and desktop critique led to corrected cancel focus, held progress, CR preview and repeat guard. No save schema change.
- **Simulation** node scripts/club.cjs, 1650 CR Club fixture. Save 65m26s, Torque 58m32s, four Engine levels 31m21s, tune-up 30m55s. Matched active fitted policy fell from 20m07s to 17m51s. No offer at 19960 CR. Standard economy profiles matched at 13 checkpoints from 10s through day 30 because they skip the new inputs. Active still banks about 378T by day 30. These are modeled times. Human comprehension and enjoyment remain unverified.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Checkpoint** S124 targets 124 passes and 193 improvements including inherited work, subject to exact review, CI and public replay. S125 should revisit veteran progression and wealth with a meaningful season decision and recover code space.

### S125 · A living roadbook, from first bolt to the next season

- S124 shipped in #206, 28abf03f3889f37a47cb76670a3f17d8beb298e3. Main 52143405314 and Pages 52144281924 passed. Public 320 and 1280 tune-ups persisted.
- **High impact** The player lost track of bolt and skill balances. The previous header spent that space on historical earnings or a rate. At 320px, an eight-level build immediately suggested more purchases. The season preview buried a permanent use for CR inside the reset confirmation.
- **194 · Wallet** Gold CR and cyan bolt hardware stay together on the road and menu headers after collecting. Jobs, historical runs, spent shop levels, plates and previous seasons preserve zero. A paid Rally also remembers the unlock. Unclaimed cargo stays separate. No currency migration. Pending job/crew/stage payouts still require collection.
- **195 · Resource navigation** Skill points beside the tree and on the road, kits in Car and Pit, Cup progress in Journey. One briefly moving destination replaces competing dots. Balances react on change. Current totals have accessible descriptions and motion respects reduced motion. CR buys parts, songs and entry. Bolts fund entry, Rally and crew. Kits fit parts, points buy fixed skills, Cups mark progress, medals fund permanent tuning. Prints and stars stay earned.
- **196 · Art** Replaced the repeated abstract poster and tiny placeholder stamps with panoramas from the same painted road atlas. Moving road markings, drifting horizons and the appropriate car link the driving scene, Map, album and next Cup. No new download or 3D geometry. Tunnel preview uses its night skyline. Existing photos stay intact.
- **197 · Road test** Fit review leads to a before/after cruise comparison and a voluntary kilometre on the road. Its meter counts drive income once, excludes cargo and pauses outside driving. No second payout, forced input or save dependency. A reload ends the display and keeps the fitted parts. The focused test compares wallet against the meter through the final tick.
- **198 · Season decision** Show wallet reset and bring permanent song review ahead of confirmation. Keep driving for existing sponsor/stage/earnings medals or review the next car and start again. Review alone changes nothing. Permanent skills still reset only with a new game or ascension.
- **Browser evidence** Fresh engine, first job, Rookie, photos, Recon, fit and reload in Chromium at 320×568 and 1280×720, with accelerated travel between interactions. Disposable Touring and veteran fixtures. Independent replay verified 4 to 7 bolts and 15 to 16 points, preserved on fitting. Measured 35.64 to 78.65 CR/s. Reopened with 0 owned and 2 pending at both sizes and 568×320. Review led to refreshed point descriptions, the correct next chassis, a threaded bolt silhouette and explicit earned income. Captures in the review workspace include before125, finalmid125, finalvet125 and fitbalance125.
- **Controlled comparison** node scripts/economy.cjs --seasons. All active policies finish at 172806 simulated seconds. Holding the champion save ends day 30 at 377.85T CR with 3 ascensions. Retiring whenever eligible ends at 1.27T with 31 ascensions and 105 unused medals. Waiting for all three season CR thresholds ends just into season 16 with 8.50m and 9 medals. Both repeat policies cap tuning. These are different season phases, not equivalent wealth or proof of enjoyment. Kept retirement optional. Standard three-profile simulation matched S124 byte for byte at 13 snapshots from 10s to day 30.
- **Budget** 204584 / 204800 local gzip bytes. Shared scenery, fewer duplicated controls, comments moved onto standalone lines for the existing packer. No budget or dependency change.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Checkpoint** 125 passes and 198 improvements subject to exact review, green checks and live replay. S126 should redesign the actual driving scenery and post-tuning challenge around route mastery. Preserve the new resource hierarchy, address the remaining dense toolbar and test real comprehension before raising scores.

### S126 · Road lighting and the next drive after tuning
- **Previous release** S125 #207 b609fe9, Validate 52146537022, main 52147971035, Pages 52149255254, replayed v1.13.194.
- **Playtest and impact** Fresh intro and veteran drives on Chromium. High visual priority. Pine and Valley shared a flat road with little light variation. At the tuning limits, another medal prompt overlooked attainable permanent progress. Dashboard and Journey disagreed during the prototype.
- **199** Rebuilt asphalt with layered deterministic grain, worn tracks and pools of reflected light. Adjusted headlight spread, lane contrast and fog across WebGL and fallback. Reduced paint brightness after independent critique.
- **200** Warming sunset, timber inn and lanterns distinguish the forest approach. Set trees farther back. Inspected matched exterior and cockpit samples from 48 captures per build across six routes, both renderers at 320×568 and 1280×720. The inn reads in silhouette and blue light now reaches the city pavement. Capture set rally126, before and checked.
- **201** Once fully tuned with sponsorship complete, surface the closest available route star in Journey and on the road. Preserve ready stage priority, explicit pinning and NG+. No extra currency, price, skill or award changes. Keep the first kilometre road test clear of unlock prompts.
- **Verification** Seeded champion at 1,155 s on Pine. Both sizes previewed without changing Valley, pinned Pine, advanced 55 simulated seconds, saw Canyon next and retained mastery on reload. Runtime tests include ascension, pending cargo, first claim write failure, retry, zero balance and reset. Retain legacy zero-wallet tests. No day-30 wealth reduction claimed.
- **Performance** Exploratory 30 s cockpit transitions with concurrent work, median/p95 wall ms and end scale. Mobile GL 16.8/23.2 at 1 → 18.9/27.8 at .94, CPU 16.7/20.7 → 16.7/22.1 at 1. Desktop GL 36.7/84.1 → 37.1/70.1 at .65, CPU 20/28.4 → 20.8/35.6 at .94. Minimum .8 except desktop GL .65. Mixed, repeat in isolation. Production local gzip 204703/204800 before release stamping. No speed claim.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Checkpoint** Pending review, green checks and deployed replay, 126 passes and 201 improvements. S127 repeat isolated profiling, recover size headroom and connect scenic progress to the driving experience without another panel. Human comprehension unverified.

### S127 · Give scenic drives a visible payoff
- **Previous release** S126 #208 85cd19a, Validate 52151296009, main 52152623726, Pages 52153949418. Verified both v1.13.195 bundles, first bolt through zero, champion preview, pin, mastery and reload.
- **Problem and impact** High for feedback. After mastery the next route appeared without showing the return. In Chromium, a seeded 0.9999 km finish with 300 CR on the meter added the same 605.52 CR with and without a bend call, excluding the separate bend gift. Quiet showed 905 CR. During a call the meter disappeared and the call was the last message. No missing money.
- **202** Route stars now acknowledge the road and actual additional base CR/s at the current setup before revealing the next objective. The permanent journal increment scales with the build. Independently hold FM mastery constant, omit temporary Boost, fuel and wear. Highlight income gold with the same static status at reduced motion. Shortened the visual line after narrow review and raised two-line receipts clear of the desktop bottom.
- **203** Give road tests and stars one shared result slot. Finish the active notice first, combine coincident awards and discard a blocked result after six seconds. No additional claim, save fields or payout. Tests cover simultaneous FM and route thresholds, repeated calls, once-only metering, expiry and live-region text via the same receipt path. A later event cannot extend the deadline.
- **Playtest** Fresh intro, seeded timed crossings and veteran route pin with accelerated driving. Matched Chromium 320×568 reduced motion and 1280×720 with extra 568×320 candidate. Quiet and bend both showed 905 CR. Sunset Valley showed +47.49 base CR/s. Champion Pine persisted. Actual browser interactions with controlled threshold setup, not a human study.
- **Isolated performance** Sequential 30 s cockpit transitions on the same cloud host, pre and first working candidate before final receipt layout. Median/p95 wall ms and minimum→end scale. Mobile GL 16.7/25.1 .8→1 vs 16.7/23.7 .8→1, CPU 16.7/19.3 vs 16.7/20.2 both .8→1. Desktop GL 35.8/64.9 .655→.655 vs 38/71.7 .65→.65, CPU 19.5/28.3 .8→.94 vs 20.1/30.3 .8→1. Mixed. No speed claim. Artifacts rally127 include raw intervals and resolution. Trimmed separator whitespace in plain JS lines and directive-free shaders. Local 204689/204800 gzip before release stamping, still tight.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Checkpoint** Subject to exact review, CI and live replay, 127 passes and 203 improvements. S128 recover substantial size margin before expanding scene and map integration. Investigate desktop GL pacing and late-game scenic decisions. Human comprehension remains unverified.

### S128 · Scenic route selection and driving handoff
- **Previous release** S127 #209 4abe33a, PR 52156033561, main 52157155918, Pages 52157856573. Both live bundles matched and the quiet and overlapping 905 CR results replayed at 320, 568 and 1280.
- **Problem and impact** High for discovery. Small thumbnails and ten identical rows made routes hard to compare. The selected road said Pinned while a different road remained active. An earned +5% looked like the next star’s return. Only 109 gzip bytes remained.
- **204** Ten illustrated destinations with distinct landscapes, current flag, selected border and earned stars. Reuse each 224×88 canvas on the drive. At most 770 KiB raw RGBA for all ten cached canvases, allocated on demand. No new download. Club’s missing photo takes priority over star progress.
- **205** Preview before pinning, show the actual drive time and next base CR/s gain, and name Auto tour’s real destination. The road acknowledges the same card. Keep new income separate from already earned stars. Review prompted clearer time wording and refreshing accessible progress on focus and while open. No new payment or progression migration.
- **206** Pack both classic-script bundles with a pinned build-only UglifyJS version, no transitive dependencies or browser libraries. Mangle local bindings only, no expression transforms. Keep save keys, globals and the standalone asset format. Move the same locked install earlier in CI. Local candidate 192527/204800 gzip, previously 204691. Keep existing budgets and add a built Map interaction to the browser suite.
- **Playtest** Compared 320×568 and 1280×720 before/after, plus short 568×320. Seeded Club, one photo and 6.2 km, tapped Journey → view route → Pin → camera after simulated travel. Two photos and Crew next. Seeded champion previewed Pine without leaving Valley, pinned, advanced 55 simulated seconds, reached Canyon guidance and retained mastery on reload. The two profiles are controlled scenarios. Tests also cover cancelling preview, next Auto destination, keyboard refresh and packed globals. Captures and interval traces in rally128.
- **Performance** Isolated sequential 30 s cockpit transition, Chromium 1280×720 SwiftShader, same machine, seed and route, before final accessible-description edits. WebGL median/p95 38.1/69.3 ms at min/end .65/.65 → 35.6/67.1 at .655/.655. Fallback 19.9/30.5 at .8/.94 → 19.8/26.2 at .8/1. Separate instrumented GL run median 35.8 ms between draws but only 2.7 ms synchronous draw time, including 1.9 ms road generation. No direct GPU timing, hardware or speed claim. No resolution cuts.
- **Quality scores** FI 8.7 · VB 8.9 · AD 8.8 · UI 8.2 · UX 8.0 · CG 8.6 · FF 8.3 · GF 8.5 · AN 8.3 · RS 8.3 · ID 8.3 · PR 8.3 · EC 7.9 · LT 8.1 · MO 8.5 · DE 8.5 · AC 8.7 · PE U · ST 8.8 · OP 8.2. Carried forward. Physical devices, assistive speech and human listening tests unverified.
- **Independent review** A fast pin → Auto tour could leave the previous pin notice on screen. Reproduced in a 320 px fixture. Replaced only route acknowledgements on a new choice and tested that unrelated rewards retain priority.
- **Checkpoint** Pending full checks, independent approval and public replay, 128 passes and 206 improvements. Next test a cohesive visual and gameplay upgrade to active road photography and album discovery, including whether a driver can anticipate a worthwhile shot without opening a menu. Check desktop rendering cost separately. Human comprehension remains unverified.

### S129 · A continuous road career
- **Release baseline** S128 #210 · 4b39a4d0d6d8909a7f5175a5c1c6062020cd2f72 · head Validate 52160687311, main 52161676823, Pages 52162505098 green. Both public v1.13.197 scripts matched. Replayed the Club discovery, champion route, immediate Auto switch and fresh engine through road test and reload.
- **Critical review** A separate browser playthrough reassessed S128 at 7.8 overall. High severity for comprehension. The six-Cup Journey promoted a reset and a different car above a small bank button. A player with 2 bolts could not tell that 24 pending still left 10 short of Elite. Recon disappeared behind a job. The Pit showed a percentage with no economic meaning and the Skill opening lacked sources. The main barriers were competing priorities, disconnected reward handoffs and heavy navigation over plain panels.
- **207** Rebuilt Journey around a scenic destination and the car in use. A four-step ribbon tracks Rookie and Club milestones, animating only the current step briefly. A running Recon remains visible while claiming a job. Held bolts alone fill the fee. Keep driving remains possible. Short landscape uses a two-column summary.
- **208** When multiple rewards are ready in advanced play, put the combined quote above reset decisions. Compute job, stage and crew income in collection order, including veteran thresholds. Replace the quote in place with one receipt and the remaining fee. Keep racing and reset preview remain distinct choices.
- **209** Show unspent Skill stars with a lavender four-point icon and Skill label, including zero. Explain early sources and permanent choices. The first revision showed 31 available over sources totaling 64. Following review, show 64 earned, 0 spent and 33 Veteran, then 1 spent and 30 available after Torque. Scenic mastery still pays income. No changes to skill prices, earned balances or allocations.
- **210** Link wear to the CR penalty and repair reward to kits for parts. Demonstrate the first plug gesture in context. Keep five repair games and special orders.
- **Playtest** Chromium 320×568 reduced motion and 1280×720 fresh. Bought Engine, claimed bolt, bought Rookie, photographed two routes, sent Recon, claimed a job while two bolts remained pending, collected cargo, opened Skills, spent on Torque and entered Pit. Also replayed a seeded six-Cup wallet on both sizes and 568×320. +571k CR and 24 bolts took 2 to 26 against 36, clearing cargo without resetting. Browser interactions used accelerated game time between checkpoints. Automated regression covers claim replay, quote accuracy, Skill star earn, spent zero, reload and ascension. No economy or save-format changes.
- **Independent no-hints comparison** The reviewer replayed fresh and advanced 320 and 1280 sessions and identified the job now, the remaining two Recon bolts later, the Skill purchase, the plug gesture and Elite shortfall. A song unlock could replace a deliberate bolt receipt. Reproduced by crossing 2 km after collection. The latest passive milestone now waits for that receipt and is discarded if another action intervenes.
- **Reviewer scores** FI 8.5 · VB 8.4 · AD 8.7 · UI 7.9 · UX 8.2 · CG 7.6 · FF 7.7 · GF 7.9 · AN 7.9 · RS 8.4 · ID 8.2 · PR 8.2 · EC 7.6 · LT 7.5 · MO 8.0 · DE 8.2 · AC 7.6 · PE U · ST U · OP 8.2. Compared with the same reviewer’s fresh 7.8 baseline, reward clarity rose from 7.3 to 8.4 and progression from 7.4 to 8.2. Small type, moving subnavigation, core fun and long-term pacing still limit quality. No new isolated timing, endurance, physical-device, human comprehension or assistive speech evidence.
- **Checkpoint** Pending exact review, CI, deployment and public replay, 129 passes and 210 improvements. Next redesign ascension with one Diamond balance, earned payout preview, permanent upgrades and a deliberate new run. Audit legacy carryovers, including photos feeding Skill totals and season bypasses. Preserve the existing run on upgrade.

### S130 · A reason to drive each road
- **S129 verified** #211 · 5ae0f55b13a99cbcd8f40b6258fc520d6f5f968e · Validate 52164657413 and 52165752913, Publish Pages 52166628455 green. Both v1.13.198 scripts matched. Public opening to tune, test and reload plus separate Skills and Pit branch at 320/1280, veteran bank at 320/568/1280, six Cups retained.
- **Player problem** High impact. The Map offered attractive alternatives without an obvious reason to leave a road. A single line below the wallet disappeared during rewards. The first draft stretched across the desktop sky and sent a driver back to the picker after pinning Pine. Independent mobile and desktop review also caught a flat +25% claim even for later Cups.
- **211** Persistent, tappable road objective beside the wallet after the opening engine and kilometre. Keep purpose, payoff and progress visible through notices. Tap for the matching Journey action. Compact settings tile on narrow layouts, bounded desktop panel, a brief ready pulse with a static equivalent. No additional claim list.
- **212** Route cards flag missing station/road prints and show time to mastery where space permits. Inspect before changing routes. Pin for the shot or stay on Auto. Once pinned, Journey leads to the camera. Completing a real photo advances the Cup. A current location flag stays distinct from the missing print.
- **213** Use otherwise idle Cup funding intervals for nearby route or tuned FM stars, then a pending repair for kits and bolts. These pay via existing gameplay. Near a fee, let the player save. Show the marginal income benefit of each Cup across road and menus, retaining the total on receipt. Second Cup adds 20% relative to Rookie. All eight quotes tested against actual income.
- **Verification** Chromium 320×568 reduced motion, 568×320 and 1280×720. Compared controlled Club, Touring and champion saves. Previewed Pine, pinned, took a real shot for 2/2, advanced to Crew. Drove through Pine mastery and reloaded. Also ran fresh 320/1280 through Rookie, Recon, tune review, road test and reload. Accelerated travel between browser actions. A wide-only draw error in an intermediate build blocked the wallet. Fixed the pulse order and added a HUD regression across 13 widths. Automated tests cover pin handoff, single star gains and Cup quotes.
- **Simulation** Identical outputs from scripts/economy.cjs on S129 and this pass at 10s, 30s, 1/5/15/30 min, 1/4/12/24 h, 3/7/30 d for active, occasional and unattended policies. Active first finish 172806 s, day-30 wallet 377.85T CR remains unresolved. Separate Touring scenario with Pine at 47 s and Valley at 5 s gave 2 mastery stars with Pine pinned versus 1 on Auto by 30 s. By 300 s Auto led 6 to 5. FM and routes both count. This is an example of a short-term decision, not evidence of retention.
- **Independent no-hint review** Following revision, the reviewer identified the second print, the correct camera action, remaining Crew distance, a 13 s Pine opportunity worth +0.1 base CR/s and a champion star worth +47.49 base CR/s. They verified the switch to FM and the next champion target. Changed an ambiguous travel timer to “Drive” after review. Rapid simulated travel can advance past a short pin receipt before wall-clock expiry.
- **Reviewer scores** FI 8.5 · VB 8.4 · AD 8.7 · UI 8.2 · UX 8.6 · CG 7.8 · FF 7.9 · GF 8.0 · AN 7.9 · RS 8.6 · ID 8.4 · PR 8.6 · EC 7.8 · LT 7.8 · MO 8.3 · DE 8.4 · AC 7.8 · PE U · ST U · OP 8.4 from 8.2. Stronger causal guidance, tighter resource handoffs. Compact type, long-term economic motivation and limited active play still hold this back. No new isolated performance, endurance, physical device, human comprehension or assistive speech evidence.
- **Checkpoint** Pending exact approval, validation and public replay, 130 passes and 213 improvements. Next replace medals with a single Diamond prestige wallet. Confirm an explicit fresh-run whitelist and exact achievement-based payout with saved legacy balances, cancellation and reload tests. Preserve progress on update.

### S131 · Quests, Tasks and Milestones
- **S130 verified** #212 · 9548660b299a52529240e2cf4b3591b231af0abd · PR 52168780242, main 52169586254 and Pages 52170403231 green. Both public v1.13.199 bundles matched. Fresh 320/1280 Rookie through tune and reload, plus Club camera and Touring and champion mastery across 320/568/1280. One 1280 navigation timeout on reload. Full Touring retry with a longer timeout passed.
- **Player problem** High. At 8.9 km the next Crew unlock competed with a checklist, a fee, Cup tally, Path and a row of unexplained destinations. Selecting an income upgrade also shifted the camera toward the passenger.
- **214** Rebuilt Career around Quests, Tasks and Milestones. Keep destinations stationary as content changes. Quests gives the immediate objective and why, with the next Cup behind it. Removed the duplicate early checklist and kept entry details on Milestones. Introduce Milestones only when Cups unlock. Tasks explains repeatable income, returns to Drive and links to scarce bolts and Skill progress. Show Cups won on Milestones. Labels include keyboard and accessible controls and the playtest runner.
- **215** Removed View navigator, its N shortcut, passenger focus, automatic Garage zoom and cross-cabin interpolation. Kept the passenger, normal driver inspection, cockpit, zoom, camera tour, gamepad mode cycling, hiring and bend calls. No camera pose is stored in the save. Obsolete extra arguments select normal driver inspection only.
- **Playtest** Paired Chromium 320×568 reduced motion, 568×320 and 1280×720. Before, selecting View changed camera 0 to 4. After, selecting the same hire and returning kept 0, N did nothing, cockpit toggled back and reload retained the hire. Buying a first Navigator at 2 km on portrait and desktop and following the bend returned +24 CR and +18% charge. Used disposable saves, real browser inputs and accelerated travel between progression checks. Checked two photos to Crew, tab positions and task rewards without Cup spending, and veteran combined collection. Deterministic economy script identical to S130 through day 30.
- **Independent review** Without hints, the reviewer distinguished the next step, repeatable work and Cup requirements, including the full Club fee. They found an overlapping Unlocks caption and wording that implied a second kind of bolt. Moved the caption and clarified the Crew benefit. Their comprehension estimate was 8.8. The reviewer is an agent. Human comprehension, speech, physical hardware and isolated timing remain unverified.
- **Quality** OP 8.5 from 8.4 based on navigation and orientation. No new full rubric assessment. Prior FI 8.5 · VB 8.4 · AD 8.7 · UI 8.2 · UX 8.6 · CG 7.8 · FF 7.9 · GF 8.0 · AN 7.9 · RS 8.6 · ID 8.4 · PR 8.6 · EC 7.8 · LT 7.8 · MO 8.3 · DE 8.4 · AC 7.8 · PE U · ST U.
- **Checkpoint** Pending exact review, CI and deployed replay, 131 passes and 215 improvements. Next implement the Diamond prestige wallet and a deliberate new-run reset. Keep current saves intact on update and test legacy balances, permanent unlocks and historical records.

### S131 release verification
#213 d9a8d71b Validate 52171943143 → a743ed8a Validate 52172815969 and Pages 52174118648. v1.13.200 metadata and both scripts matched. Public Chromium replay confirmed driver camera after hiring, +24 CR bend reward, 2/2 prints, 2→26 bank and fresh tune persistence. A disposable real worker upgrade from .199 via Settings at 320 px kept the Navigator hire and bolt, removed the View option, renamed the tabs, reloaded once and restarted offline. Existing tabs stayed open. The remaining generic Cup links were in .200 itself.

### S132 · Update from anywhere and recognize the destination
- **216** High impact. A cached game could hide an available update in Settings indefinitely during a drive. Show a centered opt-in dialog on any page only for an installed waiting release with an active worker. Three pulses with static reduced-motion equivalent. Later and Escape retain Settings access. Hold the notice above live races and gestures, and wait for input to settle before offering buttons. Independent critique of the first draft flagged tap-through, focus and replacement-worker hazards. Native modal focus starts on Later, gamepad gameplay is suspended, and only the chosen controller can reload after saving. Block failed saves and allow retry.
- **217** Player-reported orientation issue. Replaced generic View Cups actions with the actual entry requirements or Milestones. Kept trophy counts and Auto tour as real gameplay concepts. Checked Rookie, Club, Elite and completed champion. Portrait bank comparison now shows Elite requirements beside 26/36 bolts after the same +24. No new cost, skill change or reset.
- **Evidence** Disposable Chromium with a generated local older fixture and current build, same origin and real worker. First installation and offline restart quiet. Checked every Book page and Pit at 320×568 and 568×320 plus desktop road, reduced motion, Later in a paused second tab, one deliberate reload, first engine/bolt and active plug repair bits=1 preserved. Added the notice transition alongside the historical Settings regression. Separate unit cases cover replacement controllers and failed storage. Gzip 196916/204800. Old clients need their existing update path once before the notice can help. No handset, human comprehension or spoken screen-reader evidence.
- **Checkpoint** Pending exact review, CI and live replay. Provisional 132 passes / 217 improvements. Last assessed OP 8.5, no rerating of the S131 rubric for release maintenance. Next Diamond prestige and explicit reset boundaries. Preserve existing runs until confirmation.
- **218 · Map handoff** Player found “Pin” unclear. Use Drive here on a preview, Stay here on the current automatic stop and Resume auto tour to leave a fixed route. Preserve the destination in accessible names, the star/photo payoff and the saved route. Existing preview, camera and resume assertions now check the new controls. First PR validation caught a window-level event target that is not a DOM node. Check the event path instead and rerun the full browser suite. Provisional total 218 pending verification.

### S132 release
#214 8005ff0b Validate 52177021855 → d3d1d83b Validate 52178421993 Pages 52179195035. Byte-matched public .201 HTML, PWA, worker and both game bundles. Pine photo 2/2 and Elite collection 2→26 bolts on portrait, landscape and desktop. Settings from .200 kept the first Engine, bolt and Navigator. One reload and offline restart. 132 passes / 218 improvements.

### S133 · A deliberate fresh run with Diamond rewards
- **219** Replaced the player-facing medal wallet 1:1 using the existing medals field. Never recompute prior spending from season count. Review shows held, earned, resulting balance and contributions. Cyan gem receipt and quiet reduced-motion equivalent. Spend on permanent power, offline endurance or crew speed. Cars remain earned by ascension.
- **220** Confirmed reset whitelist in season.restart. Retain season, trophies, elapsed/best/finishTime/won, pastCR history, model unlocks, perks, medals, records/rallyWins/stars, recordsBought and photo JPEGs, music/volume, repair sound, style/director/pause and save metadata. Start with empty run balances, tree, XP, kits, levels, wear, stages, tasks, Cups, crew, earned tracks, route/FM mastery and stamp credit. No refund or preset. The existing full erase remains separate. The newRun marker is set only on successful ascension.
- **221** Reopen camera and Recon gifts at the respective quest gates. Count only eligible offline Crew time. Honor previously promised Rally course records, stars and unlocked courses only when Rally reopens at Club + 20 km. Historical images marked Previous run can be credited again without passive overwrite. A deliberate camera shot can replace a photo.
- **222** Retired Cups contribute 4 base CR/s each up to 12 trophies. Repeat runs cover twice the original away distance. No additional wallet. Quote real first-engine gain. Avoid inaccessible Garage and rack actions, and let Recon fund another fee when waiting for tasks. Keep held bolts distinct from the ready distance task. The simulated driver now checks real task availability when the meter is showing bolts.
- **Play** Browser 320×568, 568×320 and 1280×720, simulated champion with 32 stamps, cancel, 3 + 11 = 14, no second reset, permanent power 5→6 costs 2, reload 12. Fresh 320 and 1280 Engine, bolt, Rookie, two prints, Recon and team tune. Independent critique found early camera overwrite and misleading fixed Engine quote. Distinct archived JPEG and actual engine gain regressions added. Large-balance fixture spends 2 of 125000, earns 11 once, stale tab blocked. Failed writes and cancellation preserve the old run.
- **Simulated, not elapsed play** Guided no-seed route initially stalled beyond 72 h with fresh gates. Faster travel alone still required a later visit. Revised route completes all 20 Cups at 60 h 10 s. scripts/economy.cjs samples 10s–30d. Against .201, first ascension unchanged at 14406 s active and 43218 s occasional. First championship 172806→115212 s active, 302412→259230 s occasional. Unattended remains at Garage. Holding the title leaves 324.8T CR on active day 30 vs 377.8T. With --seasons, immediate retirement dominates tuning speed (61 resets, all perks capped and 154 excess Diamonds) vs waiting for all income tiers (10 resets, 17/3/7 and 1 unspent). No expiry or artificial sink. This tradeoff needs further work.
- **Checkpoint** Pending independent exact-head review and release verification, provisional 133 passes / 222 improvements. Prior overall 8.5, no new full rating. Physical phones, human comprehension and assistive speech untested. Next compare meaningful reasons to stay champion against immediate ascension. Keep legacy balances and special purchases intact.

### S133 release

PR #215, head 9c13d8ed8543ed16bd709b0e25ff190052cd288f, Validate 52182079680. Main a1024640f224ea812bc5778ea7d287b583249428, Validate 52183466866 and Pages 52184778681 green. Public .202 matched local files. The three champion layouts banked 14 Diamonds and retained 12 after Power and reload. Cached .200 → .201 → .202 survived a blocked write and deliberate retry, second tab and offline restart. 133 passes, 222 improvements, 8.6/10.

### S134 · The champion's choice

- **High impact.** The fastest reset dominated month-end driving income. Completing every earnings goal cost time and the extra Diamonds lost value at maximum tuning. Quests now compares ascending immediately with the next permanent income step, including CR left, a progress bar and a first-time marker. It collapses to one reward at the final goal. The road shows the next income target when no stage, sponsor or route star needs attention. The review shows the resulting factor before commitment.
- **Progression.** Keep exactly the same Cup gates, cars, skills, Diamond awards, purchases and ordinary reset. Spending and away CR count. Only a successful ascension banks extra career growth. One best tier per run adds 1/3/9 inside the square root, plus four times the improvement over the previous best tier weight. Going straight to the last tier grants the same record component as climbing all three separately. Missing history starts at zero, existing qualifying runs count. No retroactive guesses, new currency, claims or deadline.
- **Independent design review.** Adopted a diminishing permanent benefit. The initial 1/3/9 repeat-only trial left occasional play at 2.83× for deep runs versus 5.17× immediate. Added a first-time component. The reviewer caught the Rally button below the drive forecast and a repeated payout at maximum. Aligned the drive action below its forecast when no stage is pending, restored Champion, labelled the first-time benefit and consolidated the maximum.
- **Deterministic simulation** via node scripts/economy.cjs --compare. One hour opening then four minutes every 4h active or 12h occasional, real save and offline credit, 10s–30d checkpoints. First championship unchanged at 115212s and 259230s. First 250B target took another 12h or 60h, including offline returns. At 30d active permanent factors for immediate, 250B, 2.5T, 25T moved from 6.73/6.10/5.71/4.66 to 6.73/6.99/7.55/7.83. Deep took 12 resets versus 61 immediate. Occasional moved from 5.17/3.66/2.89/1.93 to 5.17/4.03/4.54/3.84. Reaching 2.5T once then replaying reached 5.34 in 26 resets versus 5.17 in 30. At day 7 active deep and immediate were 4.50 and 4.46. Occasional deep still trailed 1.61 to 2.23. Permanent factor includes Power, excludes car effects. No promise about individual pacing. Quick play still buys tuning sooner. Staying indefinitely without ascension gives no permanent boost.
- **Chromium** at 320×568 reduced motion, 568×320 and 1280×720. Seeded 205B champion, opened preview, cancelled, drove on, injected 46B through the credit path, reviewed, confirmed once and reloaded. Before .202 both offers gave 1.70×. Revised 8 Diamonds and 1.70× became 9 and 2.05×. At 26T portrait and desktop retained 11 and 3.45×. Unit coverage includes tier edges, spending, failed write, retry, repeat, record, carryover, car gates and accessible quotes. Fresh browser replay uses accelerated time.
- **Checkpoint.** Candidate 134 passes / 224 improvements pending exact review, green release and public replay. Prior 8.6 overall. Physical devices, assistive speech and human comprehension untested. Next investigate occasional players' long gaps between champion goals and meaningful scenic driving during that wait. Avoid another menu.

### S134 release

PR #216 head 64f05ab0d6d0f9b7c6b8e440a39a96b364a6c36a Validate 52186599344. Main a14b68e1db42c31cc5f79cb4b0c98b57bb53488e Validate 52187979453 and Pages 52188989959 green. Five public files matched .203. Public 320, 568 and 1280 champion cancellation, 9 Diamonds and 2.05× after reload, fresh 320/1280 persisted. Independent approval 8.7 overall, 134 passes and 224 improvements.

### S135 · A shorter first leg for champions

- **High impact.** Occasional champions needed five 12h returns for the first income step. The actual simulated CR snapshots after those visits were approximately 4.26B, 17.2B, 50.2B, 137B and 335B. Added ascension choices at 2B, 12B, 45B and 120B. No extra tasks, spending, deadline or automatic retirement. The existing 250B goal still awards the first earnings Diamond.
- **Income and records.** Each checkpoint offers one more fifth of the first permanent career boost. Save units are backwards compatible, rounded to fifths. Existing whole tiers, Diamond rewards, tuning and skill rules stay intact. Repeat runs get the regular portion plus only the unearned record difference. The comparison and confirmation use the same forecast. A first champion without Power sees 1.70 → 1.78 → 1.86 → 1.93 → 1.99 → 2.05×. Only confirmed ascension changes the rate.
- **Interaction.** Segmented trail, pixel car and Diamond destination in the existing Quest space. Motion settles within a second and reduced motion shows the static position. The first prototype still showed sponsor 0/2 at every simulated return. Replayed with the unselected sponsor and now the road points to the next checkpoint. Banked stages and deliberately tracked sponsors take priority. No route or stage changes automatically.
- **Simulation.** node scripts/economy.cjs --compare, 14 independent 30-day scenarios, one-hour opening then four minutes per 4h or 12h return. Same first championships as S134. First occasional offer improved after 12h instead of 60h, followed by 24, 36, 48 and 60h. Active players already qualified near the title. Day-30 active income factors for immediate / first checkpoint / 250B / 25T / mixed (2.5T once then immediate) were 7.01 / 7.02 / 6.99 / 7.83 / 7.22. Occasional 5.17 / 4.56 / 4.03 / 3.84 / 5.34. Early resets still suit tuning, frequent 2B replay did not dominate. Long occasional runs still lag. This is a deterministic comparison, not player retention data.
- **Browser.** Seeded Chromium at 320×568 reduced motion, 568×320 and 1280×720. Cancelled, returned to the road, credited 4B through the real ledger from 343M and reopened Quests. With sponsor complete .203 stayed at 1.70×, revised offer 1.78×, both 8 Diamonds after reload. Also tested unselected sponsor with fewer stage wins and 4 Diamonds. Unit checks cover boundaries, carryover, prior records, repeat and failed saves. No physical phone, assistive speech or human comprehension measurements.
- **Checkpoint.** Pending exact-head review, CI and release replay. Candidate 135 passes and 226 improvements. Prior 8.7. Next assess long scenic drives and the gap between earnings objectives beyond the first Diamond, especially when the player wants to stay on the road.

### S135 release

PR #217 approved head 496cac6dafde5fdb9c96932f1c67d808b0b416be Validate 52190195585. Main 4b5594e428ba23e152fc7b319b40a56e5e7e1d83 Validate 52191119025 and Pages 52192420355 passed. Public .204 matched five files. 320, 568 and 1280 cancelled, crossed 2B, banked 4 Diamonds and 1.7826× on confirmation and reload. Fresh 320 and 1280 persisted. 135 passes / 226 improvements. Independent 8.7 overall.

### S136 · Scenic drives between Diamonds

- **High impact.** After 250B the road reverted to sponsor 0/2 even without opting into a challenge. The next earnings offer could be days away, and useful routes stayed hidden until full tuning. The old 335B example showed 2.16T left. The revised Quest compares ascending at 2.05× to reaching 500B for 2.16× and separately shows the 2.5T Diamond destination.
- **Progression.** Five income steps per leg. Added 500B, 1T, 1.5T, 2T then 5T, 10T, 15T, 20T. Interpolate the existing permanent growth by fifths and bank the unearned personal record difference only on confirmed ascension. All existing endpoint values, Diamond rewards and purchases remain. No extra claim, task quota or changes to permanent skills.
- **Scenery.** Following independent design advice, a moving car on a landscape postcard previews the nearest route star with the actual base income gain. A static alternative respects reduced motion. The earnings forecast stays on the road while the player drives or leaves auto tour on. Preview does not switch roads. Ready stages and a chosen sponsor take priority. Route stars only last for the run.
- **Browser.** Seeded Chromium 320×568 reduced motion, 568×320 and 1280×720. Opened Quests from High Desert, previewed Pine Forest, verified no premature switch, chose Drive here, advanced 28 seconds from 36 seconds of prior progress, earned the star, cancelled ascension, credited 450B from 335B through the ledger, confirmed and reloaded. 5 Diamonds both versions, 2.05× before and 2.1608× after. The 320px star receipt matched the preview of +15.57 base CR/s. A separate controlled 12h absence with the same parts and one versus zero stars yielded 14,731,594 vs 14,668,368 CR. Modest benefit, no guaranteed reduction in visits.
- **Simulation.** 16 deterministic 30-day scenarios via scripts/economy.cjs --compare. One hour opening, four-minute visits every 4h or 12h. Occasional first earnings Diamond at hour 132, next offer at 144 instead of waiting until 168. Third leg offered improvements at hours 192, 240, 288 and 324 before 372. Several checkpoints may clear together. Active / occasional day-30 factors for immediate 7.01 / 5.17, new 1.5T choice 7.43 / 4.06, 25T 7.83 / 3.84, mixed 7.22 / 5.34. Occasional 1.5T at day seven 2.36 versus immediate 2.23. Endpoint strategies remain unchanged. Repeated deep occasional runs still trail immediate over a month.
- **Checkpoint.** Candidate 136 passes / 228 improvements pending review, CI, release and public replay. Prior 8.7 overall. Next investigate the real return path from offline summary to meaningful progress, why low-frequency play still trails, and whether the remaining Career controls compete for attention. No physical handset, human study or assistive speech evidence.

### S136 release

PR #218 approved b496b6bc502597c264027cdd059af8d1cc81844d Validate 52193663922. Main f474f79f74e9b1c47b3d36abac1f8a5d34bdd394 Validate 52195116918 and Pages 52196067498 passed. Five .205 public files matched. Pine Forest preview, deliberate selection, star, cancel, then 5 Diamonds and 2.1608× persisted on all three layouts. Fresh 320 and 1280 persisted. Independent 8.7 overall. 136 passes / 228 improvements.

### S137 · A focused return to the road

- **High impact.** On a seeded 12h return the road highlighted both Fill and cargo, then sent the driver into 11 Crew controls. Collect replaced the cargo with dispatch offers. The next stage reward competed with ascension prices. The independent reviewer recommended isolating the return without taking choices away from normal Crew.
- **Return.** Keep fuel in place and distinguish already banked away gains from the pending shipment. The focused sheet has two controls before collection, close and a full-width exact amount. After the durable write the button becomes an inert receipt. A single Quest links to the relevant reward. Normal Crew keeps its trip choices and upgrades. No extra claim, new storage fields or balance changes.
- **Quests.** Completed champion stages now lead with a scenic stage banner and one full-width payout action. The ascension comparison returns after collection. Quieter tabs with a larger touch strip where space allows, sponsor progress and two-Diamond benefit, secondary guide and finish. Disabled receipt stays under repeat input. Reduced motion skips the collection movement. Previewed against the prior build at 320×568, 390×844, 568×320 and 1280×720.
- **Chromium.** Controlled timestamp and disposable veteran save, real road interactions. Refuel, review, collect, immediate repeated input, continue to Long Road, collect stage, repeat and reload. Review kept 2 bolts, 564 pending, then exactly 566 before the separate stage payout. No dispatch or reset. First draft repeated the receipt above Quests and left keyboard focus on the disabled control. Revised handoff suppresses only the matching receipt and focuses Continue. 435 unit tests include keyboard Escape, quota failure and retry. Guest mode uses the existing storage rules. No economy changes. S136 simulation remains the comparison baseline.
- **Checkpoint.** Candidate 137 passes / 231 improvements pending independent exact review, CI, Pages and public replay. Prior 8.7. Next assess returning players with multiple pending rewards and whether navigation rows still crowd ordinary Career. Physical phones, human comprehension and assistive speech unverified.

### S137 released
PR #219, 151dadb6c484d34b432f128c7c3b3f41fbcc8fb2, Validate 52198552762. Main b4aa5c8a917cba5c0d796205b0c49690761382d8, Validate 52200039691, Pages 52201184660. v1.13.206 matched all five deployed files. Public Chromium replays at 320/390/568/1280 banked 564 pending bolts once (2 → 566), then 517k CR, six bolts and a kit once from Long Road. A 390 reload exceeded the original nine-second allowance and passed on rerun with longer network allowance. Fresh 320/1280 also passed. 137 passes, 231 improvements. Independent polish 8.8.

### S138 • One way out of a panel
- The player expected Drive to do something. A veteran could dismiss Quests, the finish summary, stage tracking or Pit by tapping a prominent action that did exactly what the corner × did. High impact on trust in the main action.
- Removed those exits across Garage, Career, FM, Pit and Rally results. Distance to a bolt, free song progress and stage tracking stay visible as information. Keep genuine route changes, camera aim, test drive, resume, claims, navigation and explicit cancellations. No replacement footer close. Keep the × reachable on short screens and return keyboard focus to Resume on a paused road.
- Compared 24 panel states in Chromium with a disposable champion at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Quests, Tasks, Stages, finish, Pit and Get songs had no duplicate Drive action after the change. All sampled × targets at least 44×44. Checked Escape and touch/mouse return. Regression tests caught a widened ascension review overlapping the confirm area and paused keyboard focus loss. Restored spatial separation and fixed focus before release. 435 unit tests passed and simulated career playtest completed. No economy or persistence changes.
- Candidate 138 / 232 pending exact review, validation and public replay. Hold prior 8.8 pending critique. A single exit asks more reach on tall phones. Next reassess dense veteran navigation and thumb travel across the whole return journey. Physical phones, human comprehension and assistive speech unverified.

### S138 released
PR #220 cb10f604024991ad3899b09d1a8ae6ed9b992f08, Validate 52204230198. Main 98733cd257be2c316debaf1c6e9ac351da53f4e5, Validate 52205680233, Pages 52207073052. v1.13.207, 200379 gzip, 436 tests. Five files matched. Public Chromium 24 veteran panels and fresh simulated 320/1280 through road test and reload passed. The first local desktop replay exposed a rapid guide return and claim sharing a tap location. Repeated input at 100 ms stayed blocked and an intentional 500 ms tap granted one bolt. Independent 8.8. 138 passes / 232 improvements.

### S139 • Champion priorities and deliberate input
- High impact. On the 320px champion save two reset columns competed with a cramped sponsor button, while a legacy Legend could see a checked 0/32 requirement after winning. First Garage controller focus went to Buy engine. Quest actions could reuse focus across a fee or dispatch.
- Lead with remaining CR and compare reset timing beneath it. Widen the sponsor target and show its activity, count and Diamond payoff. Give priority to collection or the scene when available. Keep one short accent for the sponsor when primary and static status under reduced motion. Move the champion unlock guide to Milestones alongside a scenic Legend trophy and ascension preview. Retain ×, early guidance and existing progression.
- Separate fee and dispatch identities, select safe inspection controls on controller entry, enter paused Rally on Resume by keyboard and keep confirmation cancellation. Tested first engine navigation, eligible Cup, a two-bolt cargo claim followed by deliberate Recon, pause, repeat and reset safeguards. No save or economic changes.
- Local Chromium. Compared 320×568 reduced motion, 390×844, 568×320 and 1280×720. Seven veteran panels per viewport, guide round trip and keyboard plus simulated controller Garage entry. Fresh simulated 320/1280 through prints, Crew, tune and road test with reload. 440 tests passed. Interim reviewer 8.7 vs prior 8.8, flagged reset timing ambiguity and dispatch focus, both revised. No physical devices, human comprehension or spoken accessibility verification.
- Candidate 139 / 234 pending final review, CI, Pages and public replay. Next evaluate the five-destination veteran strip on narrow phones and whether returning players can find the right activity without hunting through tabs.

### S139 released
PR #221 cb94a7b04754a60251b135ecbc0a7d05010af847 Validate 52208745209, main 48e6a5113c77de42f937d105b2dad41559a8f352 Validate 52210279686, Pages 52211202672. v1.13.208, 440 tests, 200491 bytes gzip. Five files matched, public 28 veteran views plus keyboard and simulated controller, fresh 320 and 1280 through road test and reload. Final independent 8.8. 139 passes / 234 improvements.

### S140 • One continuous Career decision
- High impact. At 320px the navigation strip split the Club objective from the Recon payoff and action. A completed distance task hid the CR amount, Boost showed only a percentage, and Collect all didn't itemize the pending gains. Independent initial visual critique scored advanced navigation 6.5 and reward comprehension 7.
- Dock local tabs under the action on stacked layouts, keep the two-column landscape arrangement, remove competing highlights and keep direct access and the corner ×. Explain Proto's payout on preview. On Tasks retain the amount beside each completed row, name the sources and quote combined CR, bolts and kits using the same calculation as Quests. Replace the duplicate Goal shortcut with contextual Crew access after collection. Label Boost and keep it in the same position. Brief receipt line with static reduced-motion equivalent. No save format, payout or progression changes.
- Chromium comparisons at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Seeded champion one task, one stage and cargo quoted 1,071,549 CR (1.07m displayed), 14 bolts and one kit. Receipt matched, held bolts 2 → 16, cargo cleared. Inspected Crew and guide round trips, keyboard and simulated controller. Fresh 320 and 1280 with simulated time reached Crew, collected, tuned, finished road test and reloaded. Four-size regression covers rejected write, successful retry, repeated tap and reload. 441 tests passed.
- Interim independent visual reassessment 8 for advanced navigation and 8.5 for reward comprehension. Revised Proto preview and removed the extra NG+ underline. Candidate 140 / 236 pending independent exact review, green CI, deployment and public replay. Next inspect whether players can see the impact of completed tasks on Skill stars and the next meaningful purchase. No physical-device, assistive speech or human comprehension evidence.

### S140 released
PR #222 approved 89a66926ea0ca39c1a428ee9820bf972a9f56991 Validate 52212809663, main 05c86beeac87ae5f8c8a2b4b6a9889732456ab91 Validate 52213613207, Pages 52214782186. v1.13.209, 441 tests, 200942 bytes gzip. Five public files matched. Public Chromium 28 panels plus Crew and keyboard/simulated controller checks, fresh 320/1280 through road test and reload. 140 passes / 236 improvements. Independent 8.8.

### S141 • What will one minute of driving earn?
- High impact. The Club Quest showed a 20k target and percentage beside an unrelated-looking Skill option. Its tune review omitted the time to recover the cost. The two purchases can stack and only one consumes a star.
- Simulated with node scripts/club-forecast.cjs, starting at 1650 CR, 3 bolts, 1 trip, two prints and level 1 engine. Seconds until eligible in foreground cruising vs active (attempt Boost and collect completed Tasks every 30s) were 3922/2851 no spend, 3509/2497 Torque, 1852/1261 tune, 1639/1090 both. No offline assumption. Fixed-rate time for no spend was 6429s, overstating the actual wait as the career grows. A full countdown would mislead. The 126 CR tune is especially strong in this save. No pacing or price change.
- Compare net CR over the same next minute at today's cruise rate, before future discoveries and claims. No spend +171, Torque +199, tune +322 after cost. The tune review quotes 2.85 to 7.47 CR/s, 28s payback. After Torque the tune gives +394 net and pays back in 24s. Skill preview keeps the fixed choice and uses matching rounded differences. No extra confirmation, refund or automatic purchase. Bar motion settles immediately under reduced motion. Revised after critique to put net earnings first, keep the comparison on inspection, and refresh the accessible warning as the wallet approaches the fee.
- Chromium before/after seeded returning 320×568 reduced motion, 390×844, 568×320, 1280×720. Cancelled review, inspected Torque, spent exactly one point, reviewed updated tune, fitted and reloaded with both and three bolts intact. Fresh simulated-time journeys at 320 and 1280 through first print, Crew and test drive persisted. 443 tests including purchase order, boost exclusion, fee crossover and no-spend inspection. No physical phones, speech or human comprehension tests.
- Candidate 141 / 238 pending final independent critique, exact CI and public replay. Prior 8.8. Next inspect whether the 1 km road test and subsequent driving provide a satisfying earned payoff while the Club fund grows.

- S141 released v1.13.210 via #223. Reviewed 7c98ab2902d4630dcd4bd2f552ce0bfea16dfce6 Validate 52216513474. Main e7dc3edcadd314c134c4cd8ef909a6613d5ee8ef Validate 52218041944, Pages 52218975945, five files matched and public fresh and Club replays passed. Independent 8.9/10. 141 verified / 238 improvements.

### S142 • From a team tune to the next bolt

- High impact early Club disconnect. At 320×568 with two completed distance Tasks, 1650 CR, three bolts and engine 1, the test ended at about 1.13/2 km of Task progress. Even at 2 km the road Quest pointed to Skills and a 20,000 CR fund. A ready payout was invisible there.
- Show the actual cruise change (92 to 93 km/h in this build) with the 2.85 to 7.47 CR/s change. Meter foreground credits and quarter marks on the optional test. Give its banked result a five-second spot in the Quest area independent of bend calls. Use the same space to finish the nearby distance Task and go directly to Tasks for a deliberate claim. Yield to fuel, pending stage or Crew and eligible entry. Limit the handoff to 120 driving seconds, within 2400 m, same Task and Club. No new reward, save field or required action.
- Chromium paired before/after captures at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Real inputs with seeded Club saves and simulated driving ticks. Around 298 CR banked on 320, then about 550 m left after another 12 simulated seconds. Actual offer updated with income to 250 CR plus one bolt. All four claimed and reloaded with four bolts and three distance completions. Unit checks cover overlapping bend notice, quiet finish, competing cargo, actual single credit, repeat claim rejection and persistence. 444 tests passed.
- Candidate 142 / 240 pending independent assessment, exact validation and public replay. No physical handset, human enjoyment or spoken screen reader evidence. Next investigate whether the first individual engine purchase delivers comparable driving feedback before team tuning unlocks.

- S142 released v1.13.211 via #224. Independent approval 3983212204a3849dd3c640c51d619db9458bbcc8, Validate 52220469124. Main 5adf7504aa0d8b909ae5dece229f18691025b82c, Validate 52221958874, Pages 52223202286. Five files matched, public fresh and Club replays passed. 8.9/10, 142 verified / 240 improvements. Review prioritized the competing Boost over further engine work.

### S143 • Collect the earned reward

- A completed distance Task looked like the inactive rows. Charged Boost was the brightest action even when arriving via Claim distance. In paired Chromium replays, the existing ready row now becomes a mint Collect target with the exact payout. Later on, outlined individual rewards leave Collect all as the primary action. Boost stays available and quiet through collection. No changes to amounts or storage.
- Receipt distinguishes banked CR and bolts from the next target, including actual new unspent Skill stars. A brief check animation and receipt sweep have static reduced-motion equivalents. Removed a prototype check beside the next unearned payout after inspecting compact captures.
- Seeded 320×568 reduced motion, 390×844, 568×320 touch and 1280×720 keyboard. Repeated activation on the third distance Task produced one 89 CR / one bolt payout and one Skill star. Simulated later progression in the same session, collected three more Tasks plus Crew, reloaded with 14 bolts in all four layouts. 446 unit tests include rejected write and retry, rapid repeat, overlapping stage + Tasks + Crew and held simulated gamepad confirmation.
- Candidate 143 / 242 pending exact review, CI and public replay. Prior 8.9/10. Physical controls, assistive speech and human comprehension unverified. Next examine the clarity of the new Skill star handoff to a permanent choice.
- Review caught a 1512 CR quote displayed as 1511 after collection due to truncation of a fractional wallet difference. Rounded only the receipt to match the quote, preserved the wallet, added fractional regression and included earned stars in the live region. Revalidate revised head before release.

- S143 released v1.13.212 via #225, approved 977cb61cd50e026dcf2b3d6ae070d8ff1e1b12fb Validate 52227263124. Main fd082436e0ed5c021079f2081624d5fd1bd238d7 Validate 52228951571 Pages 52229742638. Five public assets matched. 447 tests. One local Pit focus failure at capture.cjs:728 passed on unchanged rerun. Four public layouts retained 14 bolts and both fresh replays passed. Independent 8.9/10, 143 verified / 242 improvements.

### S144 • From an earned Skill star to a deliberate upgrade

- After a third Task the receipt gave no destination. Beyond Club, Torque lost its actual income forecast. Spending immediately replaced the offer without showing what the purchase delivered. Permanent allocation made accidental repeat touch particularly costly.
- Show owned stars on the road even before Skills opens, distinguish a saved star from an actionable one, and highlight the existing Skills tab after collection when other rewards are clear. Preview costs no star. Retain the unlocked zero count. Keep a single tree with fixed allocations.
- Extend cruise comparisons through advanced careers and show actual Boost duration and recharge changes. Confirm a successful allocation beside the balance, including cruise after Torque. Keep the static receipt with reduced motion. Guard a repeat pointer at the purchase position only after success. No change to progression values or storage.
- Chromium paired seeded Club 320×568 reduced motion and 568×320, later career 390×844 and 1280×720. Distance claim, optional Skills, double tap or double click, reload. Club cruise 10.11 to 11.73 CR/s and later 18.21 to 21.12 matched the preview. All four spent exactly one and retained four bolts. 448 unit tests including active Boost comparison, rejected write, immediate retry, rapid repeat, later deliberate spend and reload. Separate 390px focus probe retained inspect through 30 empty/refilled transitions. Earlier intermittent focus loss remains unexplained.
- Candidate 144 / 244 pending review, exact checks and live replay. No physical device, human comprehension or speech evidence. Next evaluate whether indirect skills communicate their actual value as clearly as Torque.

- S144 released v1.13.213 via #226 approved 4b92461b3e01676ec57898e3023c50febcaec0ae Validate 52231029311. Main 4a39ed31fa8a40152de492db8f0e783f28f93e88 Validate 52231916536 Pages 52233243350. Five files matched. Public fresh 320/1280 and four Club/veteran replays retained the intended spend. 8.9/10 independent, 144 verified / 244 improvements.

### S145 • Choosing a photo window or a longer return

- Focus previously promised only a wider zone. Reserve gave percentages and hours without an example. Both are fixed purchases. Use the actual cosine sweep for a live timing preview and the current green zone with its prospective extension. A thicker road target gives immediate alignment feedback. Reduced motion keeps a static preview and removes the extra road cue.
- Compare the share of every 100 driving CR credited away and the maximum time. Show the purchased result and record the actual rate at return. Crew cargo remains separate. For fully capped saves show Scout access or completion only. No change to skill rules, photo scoring, payouts or save fields.
- Sampled every millisecond over a manual pass for all five Focus levels. Duration matched within 1 ms. First point 485 to 585 ms, same edge shot improved from ordinary to perfect. Matched simulated hour paid 35% vs 42% on identical driving production, and ten hours credited eight vs nine. Confirmed the historical rate stays fixed after further spending.
- Browser comparison at 320×568 reduced, 390×844, 568×320 and 1280×720, seeded Club and later careers, both purchases, real camera control, simulated one-hour absence and reload. Baseline desktop reload repeated on an isolated build after concurrent rebuild interrupted the initial fixture. Capped phone and desktop still unlocked Scout and blocked another nonproductive point. 450 local tests.
- Candidate 145 / 246 pending independent review and exact release gates. Previous 8.9. Next examine how the player recognizes a successful manual shot and its value compared with automatic prints. Physical devices, spoken accessibility and human understanding remain unverified.

- S145 released v1.13.214 via #227 approved 7364e5e3297c4afee168729f57b5bbced3dceab7 Validate 52234586024. Main 99cca8e11d64eb4f465be217b98d97b6b7095b92 Validate 52235820381 Pages 52236821860. Five files matched. Four public simulated returns and fresh 320/1280 replays passed. Replay accounts for newly earned points. Independent 8.8/10, 145 verified / 246 improvements.

### S146 • Protect the Quest during road challenges

- High severity. At 1280×720 Sprint covered 114.5 pixels of the Quest. At 910px Sprint intercepted the actual Quest tap and Settings overlapped its edge. At 1920×1080 the event covered about 100 pixels. Center-only checks missed two of these.
- Reserve actual header space between Settings and Quest for events and unlocks. Without enough room use separate columns beneath the header or stack on phones. Anchor return drawing and controls to the same geometry. Keep regular receipts clear of bottom driving tools and provide a full-height night photo target.
- Before/after Chromium, seeded ten-minute absence with low fuel, Crew cargo and Sprint. 320 reduced motion, 390, 568 landscape, 910, 1280 and 1920. Full bounds and center hit checks passed after. Opened Quest via touch or keyboard, returned, won one bolt, refueled and collected four cargo bolts. Reload retained five additional bolts and zero cargo. Separate Pit visits 320/1280 filled via the actual Pit control and preserved unclaimed cargo through Sprint and reload. A first probe outlasted the temporary return shortcut on desktop. No change to receipt duration.
- 452 tests including six challenge types across 20 layouts, held Quest focus with a simulated controller. Candidate 146 / 248 pending independent assessment and release gates. Physical controls, human comprehension and speech unverified. Next inspect competing transient cues during active driving, especially photo feedback.

- S146 v1.13.215 via #228 independently approved 16ee2beb57c2915dab7ed52b0552a59afe30ae77 Validate 52238259677. Main aa2d57af5b2e46d402554ed1b51b61b927c085e2 Validate 52239511204 Pages 52241115752. Five assets matched, six public layouts retained Sprint and cargo, two fresh replays passed. Independent 8.9, 146 verified / 248 improvements. Slow review lost the ten-second return shortcuts.

### S147 • Take time on a return

- After 10.8 seconds inspecting Quest, the shortcut vanished and the road showed a generic collection total plus a tiny Pit caption. In the same road header, pending Crew cargo now makes the balance a review target separate from Quest. A late review compares current holdings with unclaimed CR and bolts. Cancelling leaves the route back intact. No timer on availability or automatic spend.
- Once cargo clears, earned Tasks stay accessible through the balance when a different Quest such as Cup entry occupies the main control. The link leaves after collection. Free fill stays on the existing Pit target with its fuel penalty separated from wear. Preserve keyboard and controller focus on the pump path after shortcut expiry.
- Seeded ten-minute away returns in Chromium 320×568 reduced motion, 390×844, 568×320 and 1280×720. Real wait in Quests, Sprint win, Pit fill, review, cancel, reopen and collect four bolts once. Reload preserved five extra bolts including Sprint and cleared cargo. Separate 320 and 1280 Cup-ready checks opened Tasks without spending the entry fee. Unit coverage includes a minute delay, interruption by another receipt, failed storage retry, stale activation and controller navigation. 456 tests.
- Candidate 147 / 250 pending review, exact checks and public replay. Prior assessment 8.9. Next examine first-glance reward comprehension across repeated returns and whether the Quest and balance compete. Human comprehension, assistive speech and physical controls unverified.
- Independent review reproduced obsolete tap CR guidance with concurrent stage and cargo. Name Tasks, NG+ and Quests > Unlocks explicitly. Regression follows the separate Crew and Quest routes without claiming.

S147 #229 released v1.13.216. Head f5b553444bc6295897f2d813305627aaaca70fca Validate 52244728318, main 00e47fbfa13cb2257bf340969c32b2e51609f9d5 Validate 52245702572, Pages 52246585235. Five deployed files matched. Public delayed return, refuel, cancel, collect and reload passed at 320, 390, 568 and 1280. Fresh 320 passed. Fresh desktop preserved levels and bolts but spare went 6 to 7 across a live reload, requiring a rank-aware replay. Independent 8.9. 147 / 250.

### S148 • Stars on a new run
- High severity player report reproduced on public .216 at 320×568. Cancel retained veteran ranks. Confirmed season 3 to 4 cleared ranks, gallery, trips and jobs. Diamonds went 3 to 14. With permanent upgrades new CR crossed rank 7 at 3823 CR in about 25 simulated seconds while Skills remained locked. No historical stars were restored.
- Make spendable points follow the same gate as the tree. Keep every current-run threshold banked for Rookie + 12 km and preserve earlier legitimate access. The guide explains banking. No save rewrite, changed income, refunds or points removed.
- Removed the standing lock warning and animated Focus and Reserve examples. The actual learn action retains its accessible permanence warning. Preview shows 485 to 585 ms and 51 to 58 percent over 12 to 13 hours on the sample car.
- Local Chromium 320×568 reduced motion, 568×320 and 1280×720, disposable veteran, actual cancel and confirm, advanced clock with real engine, bolt, Rookie and Torque inputs. Zero available before and after locked reload. After unlock the spend persisted. 458 tests include quota rollback, stale writer and new-run earnings. No physical devices, human comprehension or speech verification.
- Candidate 148 / 252 pending independent review and release checks. Next Garage level badges and per-part Mechanic slots.

S148 #230 v1.13.217 head 60c0f9e6072cc72de332e2318d05c146377f8b91 Validate 52247743724, main 351d441133410aa9617b0a08154c83f2ac7836c2 Validate 52248789156, Pages 52249878274. Five public files matched. Independent 8.9. Public reset, unlock, spend and reload passed at 320, 568 and 1280. Prior S147 fresh desktop rank-aware rerun 6 points before and after, 3352 CR. 148 / 252.

### S149 • A Garage that remembers each part
- High impact. The old single target survived selection but enabling a second part silently replaced the first. The relative bars gave no exact level. Legacy target 0 was active with no Engine badge when inspecting Navigator.
- Each Mechanic rank now allows one part, up to ten. Selecting another part never changes the list. A full list leads to a skill preview. Each selection shows level and active Auto, alongside used capacity, individual switches and a separate paint action.
- Retain valid old target including Engine zero. Persist rotation with each successful fit, one affordable eligible purchase per three seconds, protect ready Cup fees and release maxed parts. Roll back rejected toggles, payments and slot changes. Both resets clear choices.
- Existing Veteran bonuses still start above 31 earned stars. Expanded tree allows up to nine previously excess ranks to fund skills as well. No automatic allocation or respec. Taper test now references the original income threshold independently of tree size.
- Before and after Chromium at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Real controls with legacy saves, full-slot review, rank purchase, both parts gaining levels with accelerated ticks, reload then independent disable. Fresh engine to team fit and reload at 320 and 1280. 460 tests, 204171 compressed bytes locally. A rollback issue with the compatibility getter was caught and corrected before review.
- Candidate 149 / 255. Await independent assessment and release. Next check compact kit and paint action legibility and whether first-time players understand the cost of automation. Physical phones, speech and human comprehension unverified.
- Independent review blocked the initial head. A 100 ms repeat at the Slots + coordinates could train Mechanic. Apply the shared 480 ms guard including delayed release and verify a later deliberate purchase. Added visible affordable cadence and explicit accessible spending order. Desktop also correctly skipped an unaffordable Engine. Fund both parts for the separate rotation replay.

S149 #231 v1.13.218 head 517c3bd41714939a0567088eeab7cafc67993281 Validate 52252816204, main 0e7577387302c76edd0a9dc01aceabe3778747c9 Validate 52254680643 Pages 52256470575. All five public files matched. Four funded replays verified rotation and persistence. 461 tests. Independent 8.9 after repeat fix. 149 / 255.

### S150 • What Auto will spend
- Before at 320×568 the Garage promised Affordable with less than 5k CR against a 510m Engine and an unaffordable Navigator. Paint shared the purchase row with kits, Auto and CR. High risk of confusion over spending.
- Use one queue lookup for the three-second simulation check and preview. Show the next eligible part and countdown, waiting for CR, protected Cup fee or paused state in the existing hint. Keep the accessible description updated without announcing each second. Distinguish active selectors with filled Auto badges.
- Move the paint swatch to the car strip and widen actions. Guard the transition after using the last kit against a follow-up CR purchase. Preserve slot order, actual prices, save format, skill gates and resets.
- Matched Chromium 320×568 reduced motion, 390×844, 568×320 and 1280×720. Seeded two active slots, one kit, five CR. Changed paint and fitted livery with the kit. Controlled funding below Engine cost and advanced four simulation seconds. Navigator advanced, Engine stayed L40, both choices and L3 livery persisted. Tests cover protected fee, timing boundary, queue change and repeat input. Local gzip 204394 bytes.
- Candidate 150 / 257 pending exact checks and review. Next examine how the Garage explains spending during the first Mechanic unlock. No physical devices, speech or human comprehension evidence.

S150 #232 v1.13.219 head 6eea5d77cb2d394f76208685d043e22c0a5cd7ba Validate 52257778873, main fb0040695c1e89d5a6d31bb80d48f9ded7e936ef Validate 52259592366 Pages 52260720620. Five files and four public replays matched. Independent scoped 8.9. 150 / 257.

### S151 • First Auto decision
- The first tap previously authorized ongoing spending without a visible explanation. In the same space review one affordable part per three active seconds, CR cost and ready Cup protection. Cancel spends nothing. Successful opt-in enables direct switches for this run, including after reload. Existing active assignments are recognized. Switching off the last part resets the check clock. Brief selection flash respects reduced motion.
- Chromium before and after at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Cancel, enable Engine then Navigator, both levels increased with seven simulated seconds, disable independently, reload and re-enable without repeating review. Regression covers rejected storage, pause, re-enable, timing and reset. No new currency or price change.
- Fresh holistic review scored S150 8.2 overall, 8.8 art identity, 7.7 feel, 7.8 clarity. This broader assessment supersedes the scoped Garage score. Full charge suppresses the promised bend prompt during the 1 km test. Dash cam competes with the manual shutter, and first-print feedback misses Club progress. Next prioritize the playable test and photo handoff. Physical devices, speech and human comprehension remain unverified.
- Candidate 151 / 259 pending exact checks and independent review.

S151 #233 v1.13.220 head cd69b983c4c8584d224f6017def5801e8613f5a3 Validate 52261904266, main a60efa779d13e4c702c79bb2de5ced7b17c19fa4 Validate 52263251318 Pages 52264209394. Five file matches, four public replays, 464 tests. 151 / 259. Scoped 8.9. Short landscape review text remains compressed.

### S152 • A playable Navigator handoff
- Independent holistic blocker reproduced. Full charge prevents bend rewards but the 1 km test unconditionally advertised one. At 320×568 the stacked controls also suppressed the label on a real call.
- Preview cruise or use Boost first when full. During the test the speed control itself shows Boost at full charge, Bend on an actual turn and +CR for the remaining late window. Preserve speed, charge, live multiplier and event priority. No added controls, steering changes, payout changes or requirement to tap.
- Matched before/after Chromium at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Disposable Club-goal saves, 70 m route position, real tune-up, test, Boost and bend inputs with accelerated clock to the actual curve. 320 showed +126 CR and +18% charge. Finish then reload retained Navigator. Regression draws all three states on three layouts and verifies a single follow. Existing passive road-test regression remains.
- Candidate 152 / 260 pending review and release. Broader 8.2 remains provisional. Next recover compressed headroom and fix first manual postcard guidance versus Dash cam, including the actual captured image and Club payoff. Physical phones, human comprehension and assistive speech unverified.
- Independent paired replays passed but a desktop Sprint receipt suppressed the still-actionable Bend label. Removed that suppression inside the speed control and tested receipt overlap. Reviewer simulation found identical passive earnings, distance and charge over 45 seconds.

S152 #234 v1.13.221 head 4c7463208ee3fbbe4b4ce1892e59c3a71b70f16e Validate 52267218086 main 54ba10fa7ba05e880ca1b33ab61d1c0f5d027283 Validate 52268738710 Pages 52270556786. Five files matched 204706 gzip. Public 320 390 568 1280 Navigator and reload. 465 tests. 152/260 scoped 8.5 prior holistic 8.2.

### S153 • From shutter to Club postcard

High impact guidance conflict. Show camera lit the shutter while the road advertised buying Dash cam. The first print paid CR with little connection to Club. Keep the free manual Quest and highlighted shutter together during the handoff. Leave automatic photography optional in Quests. Show the captured landscape, actual CR and Club count in the existing receipt, then point toward Map. No payout or timing changes.

Paired Chromium at 320, 390, 568 landscape and 1280. Both distinct prints survived reload. Accelerated automatic collection at 320 and 1280. Real button input with controlled game time. Cancel, expiry, repeat and accounting tests. The original three-day simulation caught a lost Dash cam path. Restored the secondary choice and passed all 467 tests. Existing minifier syntax folding reduced base gzip 204706 to 203390, candidate 203821 of 204800. No speed inference.

Candidate 153/263 including packaging, handoff and receipt. Prior overall 8.2 pending independent assessment. No physical phone, human comprehension or speech testing. Resume with exact revision review, verify, CI and deployed replay, then reassess progression after the second print.

S153 #235 v1.13.222 f2be9c15376502ca39fc2e6f77477147e693b2c2 Validate 52272491746 main ebc199e66a1cb9f75e5208fadeee479d65095833 Validate 52273887478 Pages 52274961252. Five files matched. 203818 gzip. 467 tests, 320 390 568 1280 persisted and 320 1280 passive. 153/263 holistic 8.5 postcard 9.0.

### S154 • Finish the Club pair at your own pace

High guidance impact. At 9.1 km Crew displaced Pine Forest with Dash cam. A controlled crossing of 10 km just after the shutter replaced the framed print with a song title. Preserve the route once Map distance is reached, leave Auto photos secondary and let the existing receipt slot show the latest passive milestone after the manual print. No payout, unlock or storage change.

Paired Chromium 320 reduced motion, 390, 568 landscape and 1280. Real shutter, immediate repeat, route selection on candidate and controlled travel ticks. Before required a fixture route choice. After showed 1/2 and View route, then framed 2/2 followed by Speed Rally. Two prints after reload at all sizes. Automatic first print checked at 320 and 1280. 53 career tests passed including 8.99, 9 and 19 km, original legacy early Map behavior and song ownership after reload.

Candidate 154/265. Prior holistic 8.5 pending independent review. Physical phone, human comprehension and speech unverified. Resume with exact revision checks and live replay then assess Crew handoff.

S154 #236 v1.13.223 013aa04c0d9bfce31305df283786a93852fe54b8 Validate 52276433486 main c56b16acae24e85e6eb248c5ce554f011cabc176 Validate 52277533868 Pages 52279434201. Five files matched. 203857 gzip. 469 tests, 320 390 568 1280 persisted and 320 1280 passive. 154/265 holistic 8.5 postcard 9.1.

### S155 • Recon to Club

High guidance impact. The first Quest showed 0/1 trips without duration or the three-bolt link. A rapid second tap on collected cargo opened Skills. Quote actual Recon time and payout, show the remaining Task opportunity, track held bolts separately from travel progress and keep a brief animated cargo receipt in place before revealing the next action. Reduced motion uses static icons. Dispatch rolls back on failed writes.

Paired Chromium 320 reduced motion, 390, 568 landscape and 1280 with disposable 8.9 km saves and accelerated travel through unlock. Sent Recon, banked one Task bolt, collected two, repeated at the same coordinate, verified three after reload. Cancelled recall, then recalled and resent on 320. Simulated 180s away and waited past shortcut on 390. 54 career tests including faster crew, storage rejection and single payout. Direct Crew preview also names the trip and bolt requirement.

Candidate 155/268. Prior holistic 8.5 pending independent review. Physical phone, human comprehension and speech unverified. Resume with exact revision checks, deployed replay and review of the next decision after cargo.

S155 #237 v1.13.224 06b471e08b86744710e269eca4464eacfe32e809 Validate 52282492676 main bcc96b58c9666e4865cf4fb72538d794706bcccd Validate 52283892639 Pages 52285111314. Five public files matched. 204296 gzip. 470 tests, 320 390 568 1280 persisted. 155/268 holistic 8.6.

### S156 • Funding Club after Recon

High pacing impact. Fresh 320 and 1280 Chromium journeys through the road test left a long saving interval. At 5k the returning Quest pointed only to a permanent skill. Offer optional ordinary-price tuning at a quarter and half of Club funding for underdeveloped cars (under 9 and 13 total income part levels). Preserve prior investments, payback checks, review, cancel and test drive. Compare estimated minutes to fund Club at current cruise including cost. Future Boost, discoveries, idle rates and claims change actual times. Short landscape now shows failed collection inline and retains the crate.

Run node scripts/club-forecast.cjs. Simulated seconds from 900 CR after Recon for saving / first tune / staged / staged with Torque. Idle foreground 4270 / 2070 / 1310 / 1150. Active at 10s intervals 2970 / 1370 / 800 / 730. Away at 600s intervals 13800 / 7200 / 4800 / 4200. Orders in these fixtures 126, 347 and 734 CR. No price or payout changes.

Paired 320 reduced motion, 390, 568 landscape and 1280 Chromium. Disposable near-Crew saves with accelerated ticks. 5k review and cancel preserved parts, stars and bolts. Fit increased cruise and persisted. Rejected landscape collection retained cargo, retry paid once. Candidate 156/271. Previous holistic 8.6 pending review. No physical hardware, human comprehension or speech testing. Resume exact CI and release checks and review the Club-to-Rally transition.

S156 #238 v1.13.225 c0ae21a3412e182a312add5202f5b5d4f2ecff04 Validate 52286865542 main 525f37f75c81f951aaed896aca29a25f3959c594 Validate 52288710014 Pages 52290158051. Five files matched, 204376 gzip. 472 tests. 156/271 holistic 8.7.

### S157 • See the tune from the road

High discovery impact. At 5k with spare Stars the road said Club fund and after buying Torque it only said Club tune. Reuse the Quest offer for the wrench cue, price and percentage income gain with existing bounded motion and static reduced-motion status. Return to Club progress after eight seconds. Keep the full quote in the accessible description and optional comparison. Club unlock now names free practice and offers a Rally preview beside Dash cam for an unrecorded first course when available. No automatic race, purchase or new panel.

Paired Chromium from disposable 4800 CR saves, 320 reduced motion, 390, 568 landscape and 1280 keyboard. Controlled ticks through 5k and 10k with and without Torque. 347 CR +81% and 734 CR +59% matched parts in these profiles. Quest and Sprint centre hits with simulated receipt. Checked wait, cancellation, fit, road tests, Club purchase, optional free practice preview and reload. All 12 scripts/club-forecast.cjs simulations unchanged including saving directly. Career regression compares actual purchased rates and rejects repeats.

Candidate 157/273. Prior holistic 8.7 pending review. No human comprehension, physical phone or assistive speech measurements. Resume with exact CI and deployed replay then evaluate the first free lap and finish reward.

S157 #239 v1.13.226 d44b7b04a4267f601d53b6aa21152e8b9d36d60d Validate 52293736092 main a20631b9c3618f7f835dddfdb4414f7dd759b210 Validate 52295103340 Pages 52296343982. Five files matched, 204530 gzip. 475 tests. Funded repeat and legacy saving priority fixed during review. 157/273 holistic 8.7 scoped 8.9.

### S158 • Free first lap

High discovery and reward impact. Live Club saves with Dash cam suggested practice but offered only Tasks. Both entry buttons shared one prominent paid prize. Put the optional Pine Bend preview beside the current Quest action until the first record. Group each reward with its button and highlight first practice. Label the gold precision line. Show the earned bolt and course unlock together, then compare repeats to personal best. Protect the next-course transition from repeated paid entry. Remove unused locals via the pinned minifier. No race physics, economics or storage changes.

Paired disposable saves with and without Dash cam, zero and funded balances. Chromium 320 reduced motion, 390, 568 short landscape and 1280 keyboard. Used real buttons, scripted steering and accelerated physics. Each first finish earned 1 bolt, zero prize CR and zero kits, unlocked Red Mesa and persisted. Each repeat earned no bolt. Normal idle income separate. Same-coordinate funded repeat on Next course stayed in preview. 476 local tests. No physical phone, human comprehension, timed human steering or speech measurements.

Candidate 158/276. Previous holistic 8.7 pending review. Resume with exact checks and deployed replay, then examine first-course driving feedback and the transition to paid racing.

### S159 · Learning the gold line

Medium impact. The live S158 replay ignored a same-position free restart at 600 ms. Keep the 480 ms general guard and protect only paid entry for 1.1 seconds, including a press held beyond expiry. Practice and paid entry now have separate targets. No scoring, rewards, save or physics changes.

The previous grey count gave no useful correction. Use the scored gold band for a gate arrow or check, then show and announce Gold or the missed side from the interpolated crossing for the existing 1.6 s split. Hazard priority stays intact. Reduced motion keeps the static result. Independent critique caught the ambiguity with pace arrows and the late screenshot. Added a gate label and captured at crossing.

Baseline and candidate Chromium, disposable Club saves with zero or funded wallets, with and without Dash cam. The 320 reduced-motion replay showed Too far left, then a scripted precision retry hit both gates while slower than the first finish. One first bolt, no repeat bolt, records retained. This demonstrates the choice of line versus time, not human learning. One earlier uncontrolled coast expired 10 m short. No physical phone, spoken output or human steering evidence. Budget 204736/204800 gzip, no speed claim.

Candidate 159/278. Draft review 8.6 overall. Verify exact head, deployed files, 390, 568 landscape and 1280 keyboard replays, then examine how drivers learn the trade between pace and precision before the first paid attempt.

PR follow-up. The beta build exceeded the gzip cap by 13 bytes (204813). Enabled local variable reduction and collapsing in the existing minifier. Local beta now measures 204613 bytes with the same cap and no new dependencies. All four scripted precision retries hit 2/2, with no extra bolt. Inspect the next release for whether a first-time player can predict the permanent earnings benefit before entry.

### S160 · Two ways to improve a Rally prize

High impact. Public S159 grid screenshots showed a literal colour code where the paid bolt price belonged. A reversed draw argument affected visible text despite the correct accessible fee. Restored the race cost, insufficient-bolt state and Tasks source. The grid now pairs finish, pace and two gates with the permanent per-star benefit and the current extra CR per paid win before clean bonuses. The quote excludes star gains during the booked lap. Reused the distance slot for throttle guidance, with exact metres retained in the practice description.

Independent draft critique 8.2. The initial receipt dimmed older stars and crowded the payout. Now retain the course record, underline new stars, separate this lap's gate count and PB or penalty, name the retry course beside the newly unlocked course and suggest the remaining goal. No new panel, physics, save or economy change. Use the existing minifier for the radio script with unchanged playlist and media.

Controlled Club simulation, same car and wear. Finish only 1482 CR on Pine Bend, then either speed or precision 1525, both 1569. Red Mesa 2371, 2440 and 2509. Base rate 9.5904 throughout. The marginal amount varies with rounding and car condition. Regression tests cover crossing order, legacy PBs, unchanged booked prize, paid input, locked and fully earned states and persistence.

Chromium, scripted steering with accelerated physics and real browser controls. In the 320 reduced-motion beta replay 37.90s earned finish and pace. At 46.56s both gates raised total from +6% to +9% with the speed star still lit. One first bolt, none on repeat, records persisted. Prior version and draft comparison includes 390 portrait, 568 landscape and 1280 keyboard. No human, speech or physical-phone performance claim.

Candidate 160/280. Recheck exact review, CI, public files and four replays. Next inspect whether a first-time player can translate the earnings decision into actual steering and throttle control.

### S161 · Turn a paid Rally win into a useful upgrade

High player impact. At 390 px, a clean two-gate run paid 3425 CR and two kits. Garage showed a four-kit engine and asked the player to earn more while tyres were affordable for one. Paid bonus information also disappeared when course stars remained.

Compared two simultaneous bonus lines against one contextual cue on 320 px. The first version crowded the star forecast. Now show the clean bonus first and highlight two gates when that is the next missing course star. Keep both independent rules in the paid action description. The receipt names kits and their sources with a short highlight, static in reduced motion. No new balance, skill change or payout rule.

Independent draft critique identified the missing return to driving and ambiguous 2/1 kit counter. Preview a usable part through the existing Garage. Show kit cost and zero CR, with a separate deliberate purchase. Keep the next course on a first win. In this preview the Pit shortcut temporarily returns to the same course grid, never directly to a paid start. Short landscape drops the course dots to retain route space.

Chromium fixtures with first and legacy Rally records. Scripted steering, accelerated clock, touch and keyboard controls at 320 reduced motion, 390, 568 landscape and 1280. The 320 beta run paid 3232 on a 2585 quote, one win and two kits. Tyres advanced to level 1 with one kit left, six bolts and the PB intact after returning and reloading. Runtime tests cover all four clean/gate combinations, same-position repeats, reload and zero CR spend. Physical devices, speech and human comprehension unverified.

Candidate 161/283. Verify remaining replays, review and exact deployment. Next assess whether the player can feel the benefit of the new tyres on a comparable lap and understand the tradeoff against CR upgrades.

### S162 · Grip and the actual best lap

The S161 HUD showed a road speed receipt after fitting tyres. A faster practice result could celebrate all three career stars while the driver hit fewer gates than before. Pair the current lap with the previous course record, measuring time and gates separately. Preserve the fee, reward, penalty and accumulated-star distinctions. Missing legacy gate counts stay unknown. Only a new fastest finish replaces the saved pair. It survives ascension with the PB, clears on New Game and grants nothing.

Show current and next Rally grip up to level six. Under load, highlight the tyre readout when lateral force exceeds the stock tyre's capacity at equivalent longitudinal load. Impact and slide warnings retain priority. Follow-up critique restored practice penalties, removed duplicate grip text and changed fitting feedback. Keep the surface readable during the brief green plus cue. No steering assist or economy changes.

Chromium 320 reduced motion, 390, 568 landscape and 1280 keyboard. First Pine Bend record 46.558s and 2/2, one kit spent, then 33.192s and 1/2 using a different throttle and steering policy. This is not a tyre speed gain. Older 41s PBs had unknown gates. Repeat practice gave zero CR, kits and bolts and the faster record persisted. Controlled analog simulation with the same policy on twelve courses matched S161 lap times at printed precision. Level 0/1/6 hit 23/24/24 gates out of 24, all twelve finishes each. No physical-device, human learning or speech claim.

Candidate 162/286. Existing minifier also handles PWA and worker after inventory replacement. Verify exact PR, offline upgrade, main and Pages, then look at actionable time loss at the two intermediate gates without inventing earlier splits.

### S163 · One correction on the next lap

On Pine Bend a 46.558s 2/2 lap followed by 33.192s 1/2 earned a time star but gave no direction for the missed gate. Replace generic result guidance with one correction. First impact or excursion flags its section, otherwise the first missed gate gives a steering correction. Clean accurate finishes can target the largest moving-time regression of at least 0.1s versus the preceding completed lap on this course in memory. Sample at the physics gate crossings, exclude one second per penalty and leave old saves untouched. Official elapsed time still includes penalties. Keep reward and unlock priority. Offer free retry when neither a next course nor a kit action occupies that space.

Chromium trials with disposable first-record and legacy careers, accelerated steering, 320 reduced motion, 390, 568 landscape and 1280. Different throttle policies, no causal speed claim. Check paid prize, tyre fit, second gate left correction, free retry, retirement, reload. No changes to payouts. Use existing minifier constant and syntax simplifications under the same 200 KiB ceiling.

Independent S162 fresh and ten-minute return sample 8.2/10 for idle journey. Physical phones, spoken feedback and human comprehension unverified. Candidate 163/288. Next unify competing Crew cargo and combined collection paths, then surface the actual missing Cup requirement.

### S164 · One return claim and the actual next requirement

A simulated ten-minute return at Sport showed Collect 3 and Crew cargo together. Taking cargo left two more rewards. Even after combined collection the receipt celebrated 15/9 bolts while roughly 292k CR remained. The combined Quest now owns review on the road whenever it includes cargo. A quieter free fill remains independent. Already credited away gains stay banked. Separate cargo review remains available when the Quest has another purpose.

Project pending CR and bolts onto a temporary Cup target table. After the atomic claim, switch the meter to the real outstanding requirement and show the income benefit. Share the Tasks receipt logic for newly earned Skill stars. The check and payout lift once unless motion is reduced. Keep failed writes retryable without clearing cargo. No changes to payout or save format.

Chromium before and after with simulated away time, 320 reduced motion, 390 slow return, 568 landscape Sprint and rejected storage, 1280 keyboard. Sport fixture 7 bolts held, 2,073 CR + 8 bolts + 1 kit quoted, 15 bolts after reload. Additional tests cover cancellation, repeated input, a capped return, and separate vs combined controls across 20 sizes and six events. Independent 390 and desktop replay with 3 starting bolts ended at 11 with no pending cargo. Scoped return assessment 8.7/10. No physical phone, human understanding or speech output measured.

Candidate 164/290. Next address competing Rookie, cockpit and engine guidance after the first bolt. Verify PR, main, deployed files and public replay before counting.

### S165 · First bolt to Rookie

On 320px the first bolt receipt said Rookie, the Quest switched to cockpit, and an enlarged Garage promoted an engine. Keep one Rookie funding goal through the incidental unlocks. The flag shows current CR toward entry and the remaining drive when funded. The Quest shows the one-bolt cost, postcard payoff, and a ready task or an optional engine review when its marginal income repays its price before entry at the current rate. Keep the ordinary Garage, protect rapid taps and briefly lift the earned bolt unless motion is reduced. No economy or save changes.

Fresh Chromium trials (320 reduced motion, 390, 568 landscape, 1280). Real-time first bolt on 320, accelerated follow-up driving and disposable backdated saves. Checked review without purchase, the second claim, entry and reload. The independent first replay found a two-bolt balance mislabeled as one held and a task replacing the goal at 4 km. Revised the card to state cost and retain the funding meter during the claim. Controlled fresh simulation at 20 steps/s, first engine when affordable, one distance claim at 40s, no further claims. Saving reached entry at 521s, fitting level two at the first bolt reached it at 403s. Both retained the bolt. No universal timing promise.

Candidate 165/292. Initial scoped opening review 8.6/10. Physical hardware, assistive speech and human learning unverified. Recheck exact reviewed head, main, deployed bundle and live replay. Next examine the stretch to entry after level two and the handoff to taking a manual postcard.

### S166 · Two views for Club

The first manual hint expired into an equipment offer. A Dash cam owner instead got a generic route unlock. An independent 320px replay confirmed the split (8.5/10 scoped). Keep the same two-photo Club objective after the hint, count down metres to Map on both paths, and offer the shutter directly when the missing view is already in frame. Retain the optional camera, automatic touring and route preview. Two camera stamps animate on the manual postcard receipt (static with reduced motion). Perfect timing earns CR, not a Skill star. Queue a simultaneous equipment unlock behind the new manual print.

Disposable 4.2 km Chromium saves at 320 reduced motion, 390, 568 landscape and 1280 covered shutter, rapid repeat, Map preview, switching, second shot, song overlap and reload. Automatic first photo checked at 320 and 1280. In 20 Hz fixture simulation from 4.2 km with Engine 1 and automatic touring, first/second photos arrived at 0/82 s with immediate manual shots and 24/96 s with level-one Dash cam. Same two Club collectibles. No changes to prices, payouts or save format. Existing minifier folds more local expressions under the same budget. No speed claim.

Candidate 166/294. Physical touch, speech and human comprehension unverified. Verify exact beta, release and public replay. Next evaluate how a slow return to the tour handles a missed scene and a pending Task.

### S167 · One Club bolt goal

At 320 px the second postcard led to three prompts for Recon and Tasks. Show the held fraction and one action on the road. The required first trip leads even with three bolts already owned. During Recon a needed Task can be claimed immediately. Cargo stays pending until collection. The Quest shows the shortfall, amount ready and delivery timing, and the last filled bolt lifts briefly on collection (static with reduced motion). Tasks and Crew remain available separately. Kept costs, transactions, save format and the code limit. Applied the existing shader whitespace and comment cleanup to motor.js.

Chromium at 320 reduced motion, 390, 568 landscape and 1280 covered dispatch, Task first, 122 simulated seconds or a backdated return, immediate repeat, collection and reload. Fresh 320 run through Rookie and postcards used accelerated follow-up driving. Reverse-order entry fixture at 320 and 1280 started with enough CR, blocked the crate write, retried, claimed the Task and spent three bolts. Tests check the exact 20,000 CR debit, both orders, no duplicate shortcuts, failed storage and the fully funded trip requirement. 494 tests passed. Independent replay from second photo to entry rated this flow 8.8/10. No physical hardware, speech or human learning assessment.

Candidate 167/296. Verify exact PR, main and Pages. Next make earned free Rally practice the payoff after Club instead of immediately promoting another purchase.

### S168 · Club opens Pine Bend

The first screen after promotion led to a Dash cam purchase or Tasks. The earned lap was a small secondary link to another menu. The Quest now previews Pine Bend with its actual course trace, forest art, limit, steering and first-win reward. One Free practice tap starts with automatic throttle. Closing the invitation keeps Rally in the toolbar. The run remembers that choice, and existing course records prevent another first-win invitation. Ready combined claims still take priority. After a win, return to Touring funding without pitching the Dash cam or announcing an unrelated prestige preview.

Disposable Chromium careers at 320 reduced motion, 390, 568 landscape and 1280 exercised both Club purchase paths, keyboard and touch, zero and spare bolts, both camera ownership states, scripted steering, repeat, Red Mesa and reload. First practice win +1 bolt, no CR or kit, second +0. Fresh starts at 320 and 1280 reached practice via Rookie, photos, Recon and accelerated driving with refuelling. The no-tuning strategy crossed 132 and 137 km respectively before purchase in 600-second simulation steps. Those are sampled odometer readings, not minimum times. Check pacing against the 20 km requirement. Independent initial scoped assessment 8.9/10. Reviewer found multiple prompts after finishing, addressed in follow-up. Physical devices, human learning and assistive speech untested.

Candidate 168/298. Verify exact PR, main, Pages and public replay. Next compare post-win Touring goals with the long low-investment Club wait.

Exact review follow-up. The hidden Club unlock hint still reached the live region. Skip it before announcing and verify both lessons remain recorded. Independent handoff score 9.0/10 before this correction, not a whole-game score.

### S169 • Funding the next entry

S168 shipped v1.13.237 at bbe01a9 (#250), 168 passes and 298 improvements. High impact for early careers. Club's second useful tuning opportunity took 560 seconds. Touring offered no early package and then three within ten seconds. Two changes for review:

* Offer optional four-level fits on the way to both fees. Individual upgrades count toward the same steps. Keep ordinary prices, a quarter-wallet ceiling for early fits, and the existing reviewed transaction. Avoid suggesting an order that delays funding. No change to passive income, paid race rewards, fee, rare resources, save fields or reset.
* Compare the cost and one-purchase cruise forecast against saving and available Torque. Show the next funding threshold on the road-test invitation when relevant. Existing full team builds stay available. A forecast excludes future purchases, active play, fuel changes and mileage.

Reproduce with node scripts/funding.cjs (also copy it into #250). Start at 900 CR with the required photos, trip and bolts, 13/24 km, no legacy exemptions. Observe at whole seconds on road, including refuel, or first actual five-minute reload for away. Check profitable builds every five seconds until funded. Active adds Boost and Tasks. Rally steers three paid Pine Bend races at 0/300/600 seconds instead. These are isolated simulated decisions, not natural session times.

| Run | No fit, both builds | Tuned funds before → after | Tuned eligibility before → after |
|---|---:|---:|---:|
| Club cruise | 4266 | 1301 → 957 | 1301 → 957 |
| Club active | 2890 | 805 → 567 | 805 → 567 |
| Club away | 13500 | 4200 → 3300 | 4200 → 3300 |
| Touring cruise | 6045 | 1281 → 1164 | 2116 → 2110 |
| Touring active | 3716 | 927 → 772 | 2030 → 2020 |
| Touring away | 19500 | 4800 → 4500 | 6300 → 6300 |
| Touring paid | 5711 | 1110 → 882 | 2135 → 2127 |

Club cruising fits now at 0/180/420/660s. Touring starts at 115/300/485s, still clusters at full workshop unlock. Paid driving finished with 15 bolts from six but did not beat Boost plus Tasks to entry. The road to 80 km remains the bottleneck. The unchanged 10s–30d economy profiles had byte-identical outputs with their own purchase policies. Active/occasional first finish at 115212/259230s, unattended never entered.

Chromium comparison at 320 reduced motion, 390, 568 landscape and 1280. Reviewed 347 CR, cancelled, fitted, drove the test and checked reload. Older saves retained bolts and skills. Separate new run through first engine, Tasks, photos, Recon and Club with accelerated driving intervals. Blocked write, repeat and mileage regression in career tests. Independent replay rated funding 8.6/10, flagged constant-rate projection and handoff. Revised heading and next threshold accordingly. Whole-game reassessment pending. No physical devices, speech or human comprehension tests.

Candidate 169/300. Check exact validation, main, Pages and live replay. Next address the long funded drive to Touring and whether a deliberate repair shortcut is actually discoverable.

### S170 • Touring after funding

S169 shipped v1.13.238 (#251, b8d7ac34), 169 passes, 300 improvements. High impact. At 46 km with 130k CR and six bolts the Quest proposed another income build even though the only missing requirement was distance. With no repair available, the initial redesign still advertised an impossible shortcut. The independent mobile critique caught this and the revised Quest counts down cruise kilometres instead.

* Touring now takes 55 real kilometres, or 44 with the existing 20% shortcut. Earlier qualified 20 km saves keep that route. Preserve fee, ordinary income, permanent choices and all other current Cup distances.
* Once funded, show road progress and the available shortcut target instead of another build offer. The existing Pit test and reward animation lead straight to entry when qualified. No new unlock, counter or modal.
* Bank the repair, stage, shortcut, credits, kit and bolts together. A rejected write rolls them back with the completed repair ready to retest. Preserve session-only guest repairs. Pack five-bit font rows for release, with exact decoded glyph and dial comparison to protect visual fidelity and the existing code budget.

Isolated Touring simulation (seconds since the 24 km funding fixture). Run node scripts/funding.cjs --ten-minute on both versions, copying the updated script to #251. The fit policy checks offers every five seconds while on the road. Away means the first observed ten-minute visit. The --repair alternative completes an available test at funding with zero input time, a best case only.

| Profile with fits | Fee funded | Before eligible | Now eligible | With available repair |
|---|---:|---:|---:|---:|
| Cruise | 1164 | 2110 | 1182 | 1164 |
| Boost and Tasks | 772 | 2020 | 1129 | 772 |
| Paid Rally | 882 | 2127 | 1199 | 882 |
| Ten-minute returns | 4800 | 6600 | 4800 | 4800 |

Active post-funding wait falls from 1248 to 357 seconds. At 50 km cruise had already passed the target on funding. At 60 km active still waited 534 seconds. No-fit eligibility unchanged in all four profiles. The 10s–30d economy model advanced active players to three Cups by 30 minutes versus two. Active and occasional finish times remained 115212 and 259230 seconds, with unchanged final wallets. Unattended play did not buy entry. Earlier eligibility does mean fewer incidental Tasks before promotion (22 versus 30 bolts in the active fit fixture).

Chromium disposable saves, 320 reduced motion, 390 portrait, 568 landscape and 1280 desktop. Compare road and Quest, open Pit, script the repair steps, hold and release the engine test, reload, purchase and reload again. Separate fresh engine to practice path uses accelerated driving intervals. Unit regression covers blocked write, repeat, retry, ordinary cruise and grandfathered mileage. No physical-device, speech or human comprehension evidence. Independent pacing assessment 8.7/10, limited to Touring.

Candidate 170/303 pending exact review, CI and public replay. Next investigate subsequent seasons from Touring to Sport (200 km), including first ascension versus continued driving and the cost of skipping income builds.

### S171 • Take Sport or ascend now

S170 shipped v1.13.239 (#252, 5a5dc9b), 170 passes and 303 improvements. The old Quest named the retirement car but left the extra Diamond undisclosed. From Touring, the active fixture cleared every condition except distance in 215 seconds, then waited another 4841 seconds.

* Sport takes 100 km (80 with the chapter shortcut), retaining the grandfathered 36 km route. This gives the stretch goal 45 km beyond Touring, or 25 km from the same starting point with a repair. The entry fee, retirement conditions, existing rewards and save fields stay unchanged.
* One shared outstanding requirement feeds the HUD, Quest progress and Milestones. Crew trips and unique prints surface before passive distance once funded. When only driving remains, the first season can take a pending repair directly. The Quest contrasts the ascension quote now and after promotion. Only confirmed retirement banks Diamonds.

Run node scripts/sport.cjs on this and the previous tree. Simulated seconds from a common 55 km save with Dash cam, four prints, five bolts, one trip, 20k CR and fixed parts. Coast includes claims, dispatch and fuel. Active also uses Boost and shutter. Visits check every 600 seconds. The second column in each pair assumes an existing shortcut.

| Sport eligibility | Before normal / shortcut | Now normal / shortcut |
|---|---:|---:|
| Active | 5056 / 3660 | 1570 / 874 |
| Cruise | 5373 / 3891 | 1669 / 928 |
| Visits | 16200 / 12000 | 7200 / 7200 |

Immediate reset pays one Diamond in this fixture. Continuing costs 300k CR and nine bolts and pays two on reset, delaying the Club Hatch. Other Stage achievements can change totals. No universal optimal strategy claimed. Visits now wait on prints. In the separate 10s–30d model, active/occasional first finishes stayed at 115212/259230 seconds. Day-30 active wallet rose from 324.7T to 332.8T, occasional unchanged. Excess wealth remains open.

Chromium 320 reduced motion and 1280 preview, cancel, confirm and reload. 390 purchase Sport then confirm retirement and reload. 568 landscape opens the pending repair. Disposable advanced saves. Independent replay confirmed both payouts and flagged ambiguous remaining distance and the initial 15-byte budget overrun. Added “left”, separated incremental and total quotes, tightened the controller summary and compacted preview metadata. Regression covers the first prototype's HUD type error, unchanged balance before retirement, repeat protection, shortcut and legacy saves. No physical device or speech testing. Independent scoped score 8.7/10. Insufficient evidence for a new whole-game score.

Candidate 171/305 awaiting exact-head checks and deployed replay. Next examine how occasional players can find missing prints and progress toward Pro after Sport without making idle touring feel compulsory.

### S172 · Returning to the road and finding the next print

S171 shipped in #253 at e08eeca, v1.13.240 (171 verified, 305 improvements). Candidate 306–308. Independent baseline sampling in six Chromium sessions (320×568 and 1280×720, fresh, return and veteran) rated the overall game 8.1/10. Strong opening and scenery, weaker direction after a claim, repeated Rookie guidance and ambiguous champion targets. The previous Sport-only assessment does not describe the whole game.

* High impact. After banking a batch with low fuel and a large CR shortfall, requirements repeated the deficit. Quests now offer free recovery first, then an optional engine review only if it pays back before entry at current rates. Review spends nothing. Requirements remain in Milestones.
* High impact. A missing print now has a specific road and FM destination in the Quest. Five taps through requirements and album become three from the road through capture. The existing photo receipt shows Cup progress. Preview neither retunes nor awards a card. Fixed-station cruising can only fill ten slots on one dial.
* Remove duplicate Rookie reward guidance while the same Task is already primary. Bundle radio with touring in source order to stay within the unchanged limit, checking all 26 references across the loaded scripts. No audio change or measured startup claim.

Local Chromium before/after path172 and return172 captures at widths 320 (reduced motion), 390, 568 landscape and 1280 with disposable progressed saves. Inspected compact 7/8 Sport receipt, batch collection, free refuel and Garage handoff. All eight candidate replays passed. Cruise tests 44/44 including Pro station switch, repeat and reload. No economic or save format change.

Simulation via node scripts/postcards.cjs, seconds from controlled starts. Sport continuous prints 264, eligible 1668. Ten-minute away checks finished prints at 7200 versus 2400 with optional short photo stops, eligible at 7200 versus 5400. Pro checks 10800 versus 3006 for prints but both needed 28800 for distance. Continuous fixed FM still missed 14 prints after 12 hours despite 360 km at 9628 seconds. These are different play choices already possible before the shortcut. No claim of faster automatic production.

Checkpoint pending independent exact-head review, CI, Pages and replay. Next assess the champion checkpoint versus full leg and reset comparison, plus sustained Pro cruising. Physical devices, human comprehension, audio and assistive speech unverified.

### S173 · Visual redesign across Road, Quest, Garage and Skills

S172 v1.13.241 #254 6f5b060 passed exact review, CI, Pages and eight public replays. 507 tests, 172 verified passes, 308 improvements. Independent sample 8.3 overall, 8.8 scoped. Direct player feedback identifies visual overload despite the better routing.

High priority. Compared player Nav L24 capture privately against earlier 115 and 125 renders and matched v1.13.241 saves. The small original engine view kept the car visible and led with the part. Current advanced views repeated headings, levels, Auto, Skill balance and source breakdown. Independent before critique requested quiet navigation, compact assignments and one payoff. Candidate changes 309–312:

* Road and menu now share a dark blue surface, cyan bolt badge, consistent active tab and a clearer compact objective. Keep balances, direct tabs, focus and ×.
* Quest shows current progress above paired Diamond outcomes. Preview still leads to reset details. The first candidate showed a nonexistent next Cup in an eight-Cup pre-champion season. Independent reviewer reproduced it. Corrected render now gives next chapter, actual award and one preview action.
* Garage uses distinct part pictograms, current level badges, a power mark for assigned Auto, one slot control, next level and cost fill. A short purchase highlight follows the actual fit. Minor Pit wear uses a condition strip with exact loss retained in the accessible description.
* Skills use the space for illustrated connected ranks and the selected benefit. Removed standing totals and spending history from the grid. One spend receipt and icon lift with static feedback under reduced motion. No changes to progression, saves, point allocation or automatic purchase policy.

Local Chromium disposable advanced career at 320×568 reduced motion, 390×844, 568×320 and 1280×720. Compared basedash173 and betadash173 captures, exercised purchases, tab switching and independent Auto toggling. Added level, slot, focus-context, fixed-choice and restored eighth Cup regressions. Corrected 320 final-Cup replay verified separately. Candidate pending exact review, CI and deployed replay. Keep scoring independent from physical phone, comprehension, speech and retention tests which remain unverified. Next priority after release is matched PS2-style lighting and surface texture with road visibility and frame pacing checks.

### S174 · Afterglow

S173 shipped #255 95d78fb v1.13.242. Exact review, 509 tests, PR/main/Pages green, seven published files matched and four public replays passed. 173 verified passes, 312 improvements. Independent UI sample 8.5 but direct player review still finds too much on screen. Treat this as unresolved.

The old dark road looked flat with short abrupt lamp pools. Candidate 313–315. Reworked the existing aggregate and bent only the reflected light with surface grain. Wider warm headlight pools ease in beneath the bumper and taper away. Cooler atmospheric depth, violet tunnel light and softer lamp falloff separate distant buildings. Both rasterizers use existing meshes and atlas. No additional pass, HUD displacement, texture request, save change or new motion. Review rejected the first intense fallback reflections resembling lane stripes. Replaced squared highlights with a softer distance-limited response. Compared six successive positions in city and tunnel. Some grain remains at low scale.

Matched disposable career, 123 m, time 25, 92 km/h, scale .8, exterior and cockpit. Compared 48 views per revision across Sunset Valley, Night City and Violet Tunnel at 320×568 reduced motion, 390×844, 568×320 and 1280×720, WebGL and software fallback. Local captures old174 and soft174. Sunset is the warm control. Two 30-second Night City cockpit runs per configuration, order reversed on repeat. Raw uncapped draw gap median and p95 ms, gaps over 100 ms, minimum/end scale, and median of ten Boost pointerdown-to-next-animation-frame samples in ms. Baseline to candidate, grouped by run.

| Chromium | Median | p95 | Long | Scale | Input |
|---|---|---|---|---|---|
| 320 GL | 16.7→16.7 both | 21→21.6, 20.5→18 | 0→1, 0→0 | .8/1 all | 54.5→45.5, 55.5→49 |
| 320 fallback | 16.7→16.7 both | 18.9→20.3, 20.6→19.5 | 0 all | .8/1 all | 56.5→65, 61→67 |
| 1280 GL | 38.1→31.5, 31.3→29.1 | 57.3→50, 49.3→47.4 | 0→1, 3→2 | .65/.65 except second candidate .655/.655 | 41→32.5, 32.5→33 |
| 1280 fallback | 18.9→19, 19.3→20.6 | 25.6→25.6, 26.1→29.4 | 0→0, 0→1 | .8/1→.8/.94 then .8/.94 both | 41→38.5, 39.5→36.5 |

Mixed pacing, especially desktop fallback and compact fallback input. No speed claim. These are browser observations, not hardware or display latency. Pending final independent review and green release. S175 must reduce entire sections on Road, Quest, Garage and Skills with one obvious action and more scenery. Test density and interaction with the actual player feedback as the standard.

### S175 · Give the road back to the player

S174 #256 35e48bd shipped as v1.13.243. Exact review, PR/main and Pages passed. Seven public files matched, eight public driving replays, 509 tests. 174 verified passes, 315 improvements. Independent visuals 8.6, with remaining fallback grain. The player's direct rejection of the S173 density takes priority.

Before at 320×568 the advanced Quest filled 500px, Garage 420 and four Skill rows 496. Prototype review scored only 7.4 for density, citing icon collisions on Engine versus Navigator, empty early Quest space, unnamed parts and a 36px learning target. Reworked those states before review. Candidate 316–319:

* One progression action on Pro. Removed the dual retirement forecast and duplicate preview button. The NG+ destination opens the same deliberate preview. Current progress and incremental Diamond benefit remain. The compact card takes 328px, leaving 172px more scene. Rookie and Touring now take 402px. Career dock stays anchored.
* Healthy Pit access moves beside parts, keeping the larger service strip for actionable maintenance. Auto has secondary emphasis. Retained short names after the icon-only experiment made recognition harder. Removed overlapping art from Engine and Navigator. Garage takes 376px in the advanced sample.
* Skills grow with unlocked rows. Four rows take 434px. Show the actual effect and one purchase instead of a second selected-rank block. After spending, the rate reads as current income. Keep permanent-choice description and star balance.
* Road drops the repeated Diamond teaser and redundant ready cues. Panels drop secondary rate lines on the main three pages and remove three repeated utility labels while retaining named direct controls.

Inspected compact, typical portrait, short landscape and desktop, including 320 reduced motion. Disposable saves and browser emulation. Added compact Pro navigation, 44px purchase and no-spend regressions. Verified 5km post-task part comparison. No changed prices, save schema, reset or automatic purchase behavior. Independent final review, CI, public replay and human assessment pending. Next check whether a novice can read the selected effect and navigate the remaining grid without repeated explanation.

S175 review correction. Validate 52402403271 caught lost Pit focus when fuel crossed the refuel threshold on a touch device. Keep the same target and change its live status in place. Existing browser assertion retained.

### S176 · One part or skill at a time

S175 #257 2acfa08 shipped as v1.13.244. PR and main Validate, Pages and four public replays passed. Six files matched and the worker revision agreed. 175 verified passes and 319 improvements. The player's complaint about crowding remains the criterion.

Candidate 320–321. An advanced Garage now shows one selected part and a Parts picker instead of ten competing choices. Pit, Auto, kit and upgrade remain direct. The first two-part comparison stays visible. Skills keeps the three starting choices and replaces the expanded tree with the selected rank and effect. Opening either picker restores the full overview including level, Auto and prerequisite states. A change takes two taps instead of one. A repeat at the selection point cannot immediately spend. Keyboard and controller can return to the picker.

In 320×568 portrait Garage goes from 376 to 318px and Skills from 434 to 270px. Nine and eleven fewer selector targets respectively. No changes to prices, save schema, skill permanence or reset. Independent blind browser sample scored the prototype 8.4/10 for this flow. The reviewer identified the unaffordable 1.21m Engine and 2.51m Navigator, toggled Auto, refueled, and trained Focus. Removed the misleading timer while waiting for funds and used the selected part artwork in spare landscape space. Early 12 CR Engine retained. Local 511 tests, including every part and all twelve skills, and disposable browser replays with reduced motion at 320, typical portrait, short landscape and desktop. No physical phone or human assessment. Next investigate whether the upper utility row is still too prominent and whether the picker is obvious at first unlock. Pending exact review, CI and release replay.

S176 review and packaging. Exact first head received independent approval at 8.5/10 for the picker flow. Landscape spacing remains generous. Validate 52408130932 found 205,063 compressed code bytes against 204,800 with the complete music inventory. The local sparse checkout excludes audio and understated worker size. Bake the 49 original HUD glyphs into a 14px strip on the existing engine atlas. The same local beta input changed from 204,673 to 203,264 compressed code bytes. PNG grew from 29,134 to 30,614 bytes, total raw app shrank 1,988 bytes. No startup or transfer speed claim. Chromium compared all RGBA pixels of every icon with its source at two tints, including the fallback. Final CI uses the full inventory.

### S177 · Keep the road beside the next action

S176 #258 shipped as v1.13.245 f1e1dff, 176 verified passes and 321 improvements. Exact review, main 52410182811, Pages 52411364653 and four public replays passed. Seven files matched plus worker revision. Full package 203,602 compressed code bytes. Independent picker assessment 8.5/10.

Candidate 322–323. A full inventory previously showed eight destinations and a close control across two rows. Five career destinations now stay direct and More exchanges their row for FM, Photos and Settings. No new panel. Back restores the same selection. Two fewer permanent targets. The tradeoff is a second tap for those utilities from a panel. Settings remains direct on the road and before another utility unlocks. Direct radio, cargo, free refueling, skill balance and controller cycling are preserved. Short motion only moves the labels and icons, with stable targets and a static reduced-motion path.

At 568×320 the selected Garage, expanded-tree skill detail and compact Pro Quest previously occupied 556×310, leaving 5% outside the panel. Garage and Pro now occupy 332×308, leaving 44% outside and a 224px-wide continuous view on the left. Skills takes 332×270. The camera reframes the actual car. Dense pickers, reviews and longer tasks still use both columns when needed. No changes to progression or saves.

Independent no-hint browser walkthrough at 320, 568 and 1280 found all destinations, fresh Engine, Pit and Crew, including exactly 15→239 bolts. Prototype navigation 8.4/10. Addressed the spoken Back, FM and Photos names and the crowded 320px low-fuel warning. Reopening More between utilities is a remaining cost. Local 512 tests include target sizes, no-spend tab changes, unlocks, keyboard and controller plus four viewport browser coverage. No new whole-game score or human, physical device or speech testing. Next assess road control competition when the fuel tank is low and cargo is ready. Pending exact review, CI, deployment and replay.

S177 verified · #259 / 082c4e8150b3aaea6a094ec887e0a5d8001f7022 · v1.13.246 · Validate 52414727057 (203948 compressed bytes), Pages 52416470138, seven files and worker checked, four public layouts replayed. 177 passes / 323 improvements.

### S178 · Free refuel → pending cargo
High priority on return. At 320px the bright green cargo choice competed with a subdued “Fuel −22%” and the recap expired before slower players could decide. Give free fuel the primary color and quote recoverable CR/s at current boost and wear. Keep actionable cargo visible in cyan, then promote it in green once filled. After timeout use the same positive free quote on the pump with a brief lift (static with reduced motion). The independent first prototype review read the negative pump amount as a price, so it now shows positive recovery. No new panel, no new targets (13 on the sampled event return, 11 after recap), no change to transactions or progression. Pit still opens for inspection.

Browser cases use simulated absence, a veteran with 224 pending bolts, actual collection to 239 from 15, and reload. Independent Chromium fallback walkthrough covered fresh Engine, prompt and delayed returns at 320, 568 and 1280, keyboard and cargo. Prototype return clarity 8.3/10. Added failed-write, boosted income, separate balances and repeated fill coverage. Heat Wave still competes with the recap. Next evaluate transient event priority without losing timed play. No whole-game reassessment, real phone, human comprehension or assistive speech evidence. Candidate improvements 324–325 pending exact review, CI, Pages and live replay.

S178 verified · #260 / 22c51d87cca869d3c0fd3c2b13472f4a8ebd30c2 · v1.13.247 · Validate 52419525066 (204115 compressed bytes), Pages 52420404988. 513 tests, seven files and worker checked, four public layouts replayed. Return UX 8.6. 178 passes / 325 improvements.

### S179 · Give the return recap first turn
High priority. Returning to Heat Wave previously asked for steering during free refill and cargo review. The event could expire under the recap. Now an unfinished event brought back from absence waits with its remaining seconds intact. Its artwork, target and input arrive together after the recap. A failed return write preserves that pause for the error. Existing active play, later incidents, wear, crew and earnings keep their clocks. Automatic boost still reserves Sprint charge. No new saved fields, reward changes or panels.

At 320×568 (reduced motion), 65s simulated absence, road controls 13→12 during return. Removing the 53px event surface moves the recap up 57px and leaves the car clear. Compared 390×844, 568×320 and 1280×720 too. Browser walkthroughs used real controls and disposable saves. Independent fresh Engine and veteran return replay at 320, 568 and 1280 found free fill first, then cargo. Tab retained cargo and moved expired Fill to Pit. Holding L then releasing earned 181k CR and one bolt separately from 224 pending. Scoped prototype 8.7/10. No new whole-game rating or physical-device, human or assistive speech evidence.

515 tests including six challenge types, no hidden win, repeat/reload, failed refill followed by expiry. Next investigate why the Auto purchase immediately after a 36.3m claim looks like missing CR. Also revisit the fresh tutorial's 12/12 meter. Candidate improvements 326–327 pending exact review, CI, deployment and public replay.

S179 verified · #261 / aa699829c7db99950b0b2c039bb8b710b35d3e61 · v1.13.248 · Validate 52423170711 (204180 bytes), Pages 52424504631, 515 tests. Seven public files and worker checked. Four public returns and four additional manual Boost → Sprint Burst and blocked save replays locally. 179 passes / 327 improvements.

### S180 · Explain immediate spending
High impact. At 320 a 36.3m CR Crew receipt showed a 34.3m wallet without mentioning the Navigator purchase. Auto acts every three seconds, including during review. The first prototype tracked only fits made after collection. Independent no-hint review (8.0/10) caught an earlier 1.1m drop during free refill. Revised the first receipt to count successful Auto payments from return, then start over for subsequent claims. The total uses actual prices after successful writes, never wallet subtraction. Manual spending and passive income stay separate. The record is transient, with no new save data, blocked spending, or slot and cadence changes.

Gross CR and bolts move to the scenic receipt. The live wallet stays in the header. Gold spending replaces the redundant confirmation, with one part and level or a count and a brief lift unless motion is reduced. The review exposes spending in the button description. Tasks and Quest receipts share the debit when space permits, preserving rare Skill awards. No added controls.

At 320 reduced and 568 landscape, 36.3m CR and 224 bolts received, two Auto fits totaling 3,730,460 CR in the blocked-claim retry walkthrough. 390 Auto off showed no debit. Also tested 1280 and delayed cargo after recap, rapid repeat, resumed writes and reload. Disposable saves and simulated absence. 519 tests include failed fitting rollback, manual and disabled Auto, two distinct upgrades and first claim across the tap. No human comprehension, physical device, screen reader speech or new whole-game score. Candidate 328–329 pending final independent review, exact checks and release. Next check whether Auto spending during road-only play is clear before the player opens a receipt.
Independent revised walkthrough 8.8/10. First engine debit 1.21m before collection, then 5.59m total across three upgrades. Moved the time reference beside the debit, removed repeated Auto in the description and kept live spending updates active in Crew.

S180 verified · #262 / 6f2c4ca5034f4dbea287b3728601e0190aaa3821 · v1.13.249 · Validate 52427860452 (204571 compressed bytes), Pages 52428926808. 519 tests, seven files and worker checked. Four public returns: 3.73m in two fits at 320 and desktop, 5.59m in three at 568, no spend at 390 with Auto disabled. 180 passes / 329 improvements.

### S181 · Smaller renderer and visible road spending
Only 229 compressed bytes remained. Consolidated accessible descriptions, lookup of active controls and receipt access. Reused the existing service atlas for fixed lamp, trim and stand artwork. Build-time masking preserves the variable paint behind the arch and lets the grime and jack overlap it. No new request. The existing wallet briefly shows each saved Auto price instead of the rate for 1.4s with an accessible part name. No new targets, motion or save fields. Failed payments don't announce a fit.

Matched local production trials without audio inventory: 204182→202812 gzip code bytes, 1523307→1523014 total bytes including the atlas growing 30614→34462 (+3848 on disk, 1800×48 extra decoded pixels). No budget changes. Rejected an icon-table experiment. Six alternating Chromium pairs timed first wheel draw including readback at median 21.5→20.2 ms, repeated draws ~0.18 ms both. Mixed individual results, no general speed claim. Seeded identical initial save, viewport, camera and clock: road before purchase and wheel screen PNGs identical at 320 reduced, 390, 568 and 1280. Fifteen panel/tyre combinations matched pixel hashes. New automated checks compare all five paints to direct artwork and verify failed fit, debit, expiry and reload.

521 local tests. No physical phone, human or speech evidence. Candidate improvements 330–331 pending final exact review, CI, public gameplay and release. Next reassess guidance and visual hierarchy across a fresh career.

### S182 · Champion stage sets and keyboard entry
S181 shipped on 8e698c70. The 35 h flat-rate estimate came from a synthetic champion with 100m lifetime CR, below the 200m final fee alone. Even starting at 500m run CR, the 1.5b gap is 23 h at a static 18,046/s. This is an optional income record. Ascension is already available.

The same three-stage sets that grant a Diamond on retirement now also raise current base production to 1.1×, 1.2× and 1.3× for World Tour champions. Existing clears count. Choose distance including away travel, perfect shots, wins or repairs. Rate-linked rewards scale too. The existing road objective leads with the tracked activity during the first leg, retaining selected sponsor, near-record and ready collection priorities. Quests compares the short goal with reset progress. No new save fields, currency, price or reset change. Direct-focus Skip intro now honors native keyboard activation. Reproduced Enter advancing the wrong tip before, with Tab already working.

Controlled simulation with 500m run CR, season 3, eight Cups, Engine 26, Navigator 24, 5 Hz foreground, same start and collection policy. Boost when charged and collect each stage reached three clears at 7m23 and nine at 29m27. Cruise collecting every half-hour hit three at 90m. Reload every ten minutes hit three at 30m. Total run CR before → after at 30/60/120 minutes, millions:
- Active 599.9→610.7 / 685.2→722.2 / 880.5→976.2
- Cruise 566.2→566.2 / 623.9→623.9 / 753.3→760.0
- Check-ins 515.5→515.5 / 527.2→528.4 / 550.8→555.9
Diamond counts unchanged at two hours (6/4/5). The long tail after nine clears remains. No claim of measured player retention.

Chromium baseline and candidate 320 reduced, 390, 568 landscape and 1280. Drove the final segment of Long Road, claimed six bolts, one kit and CR, reloaded at 21 bolts with four Diamonds previewed. Independent prototype review 8.6/10 scoped flagged a missing activation receipt, conflicting Tasks notice and tight landscape figures. Revised all three and removed a repeated multiplier. 524 tests including failed bulk save, price ordering, legacy sets, cap, retirement and direct focus. No physical device, human or speech testing. Candidate 332–333 pending exact review, CI, deployment and live replay. Next inspect post-set pacing and the remaining competing reset and sponsor cues.

### S183 · The champion's choice
S182 released on 009a9aff. After nine Long Road clears a 320px champion saw 1.49b CR remaining, 250b for another Diamond, Proto and an unexplained 0/2. The independent baseline playtest mistook optional CR for an ascension gate. Quests now compares six Diamonds now with eight after sponsorship on this save. Two stage segments show partial work. The road counts all remaining wins, perfect shots, km or repairs. Tracking stays optional. Events and paid Rally wins count for Pace Setter, free practice does not. Sponsor selection rolls back on failed save. Cleared sponsor Diamonds remain a preview until confirmed ascension. No thresholds, multipliers, currency rules or save fields changed.

Controlled season-three simulation starting with 500m run CR, nine clears, engine 26 and navigator 24. Ascending immediately gives six Diamonds, Proto and 1.70× career CR. Taking available Sprint boosts and banking stages yielded sponsor clears at 17:08 and 36:45, then returning to Long Road reached 2b at 6h09m36s. Cruising with half-hour collections reached it at 7h36m11s. At 24h these paths projected 8 and 6 Diamonds respectively and 1.78× career CR. Ten-minute and six-hour return profiles reached 1.918b and 1.386b at 24h with 6 Diamonds and 1.70×. These differences reflect chosen activities. No acceleration from the interface itself is assumed.

Browser evidence includes 320 reduced, 390, 568 landscape and 1280. Synthetic wins for controlled two-stage bank, preview, cancel and confirmed reset. Separate 320/1280 real Sprint boost from one win short, collection and reload. One desktop fixture reload crossed a local rebuild and failed, so repeat against immutable output. Independent prototype decision score 7.6→8.6, then corrected per-stage road ambiguity and clarified practice eligibility. 526 tests including all four sponsor rotations, failed write and duplicate protection. No human, device or speech testing. Candidate improvements 334–335 pending exact review, CI, deployment and replay. Next check how occasional players find a useful alternative after the sponsor, including the distant earnings preview.

### S184 · Retire with the distance already covered
S183 shipped as #265 at 9deee918, v1.13.252. The independent baseline playtest rated the post-sponsor decision 7.4/10. At 24.8b the 45b quote took another simulated 10h10 with Auto or 24h22 without. Both choices gave eight Diamonds. Separating the current award from the next income improvement matters more here than another task.

Between the first 2b record and the 120b Diamond chase, each of three income-only legs now credits fifths of that leg at deliberate retirement. The 24.8b champion can take 1.87× instead of 1.86× or drive another 400m CR to 1.89×. Quest compares the two outcomes. The secondary car tracks Diamond progress. A selected sponsor and ready claims still take priority. No new wallet, current-run multiplier or recurring pass-through reward. Old fifths are exact multiples of the new precision. First-record growth still telescopes. First record, full stops, Diamond thresholds and maximum payout unchanged.

Matched fixture simulation starting at 500m in season three with nine clears, Engine 26 and Navigator 24. Immediate retirement stayed six Diamonds at 1.70×. After 24 hours Sprint play reached 7.842b and eight Diamonds, cruise with half-hour claims 6.080b and six. Both projections rose from 1.78× to 1.81×. Ten-minute check-ins reached 1.918b at 1.70× unchanged. After 30 days six-hour returns reached 80.136b (1.93× to 1.95×), daily 24.783b (1.86× to 1.87×). Same simulated CR and Diamond totals in each pair. These are synthetic profiles, not observed retention.

Chromium at 320 reduced motion, 390, 568 landscape and 1280. Opened Quest, previewed Proto, cancelled, reloaded, confirmed and reloaded again. Seven Diamonds became fifteen once, season four began with 2.2 growth and .44 best. Unit checks cover all fifteen subdivisions, rejected write, retry and repeat record. Local 529 passed. Independent working-build decision score 8.5/10. The reviewer reached the next step in simulated 42m25 with Auto and 56m31 without. Follow-up restores the untracked sponsor outside the final 10% of an income step and keys the existing HUD pulse to each increment. Still a long wait from 120b to 250b, and tiny veteran gains may round together. Physical devices, spoken accessibility and human comprehension untested. Next check whether the next run actually demonstrates the benefit. Candidate 184 / 337 pending CI and deployed replay.

### S185 · What changed on the first drive?
S184 shipped as #266 on 3f951349, v1.13.253. On a disposable 24.8b season-three save the previous four-second receipt showed Proto and +8 Diamonds, leaving the new 61.76 CR/s unexplained. In blind Chromium comparisons at 320 and 1280 the independent reviewer mistook an unlabeled 33 for the prior veteran rate. The revised receipt names Base 33, shows the career factor and starting rate, and reports both the award and 15 held. A brief line follows the existing Diamond pulse, static in reduced motion. No extra panel. The first action stays Fit engine (12 CR, +1.22 CR/s and +6 km/h) then drive 1 km.

Quest, preview, confirmation and receipt use the same precision rule. Distinct nearby retirement outcomes that would both read 6.44× now read 6.4384× and 6.4389× on the season-24 fixture. First and champion retirements, blocked write, retry, duplicate prevention and reload covered. No migration, new payout or save field. Accelerated paired play from seasons 0, 3 and 24 produced identical wallet, rate and Diamond counts at 0, 10, 60 and 600 seconds. At 600s the balances were 12,071, 42,479 and 146,139 CR rounded down.

Browser checks at 320 reduced, 390, 568 landscape and 1280 cover cancellation, opening drive, Engine purchase and reload. 532 tests passed locally. Exact review caught a 6.44× preview changing digits on arrival. The regression follows all 27 transitions on three careers. Independent prototype score 8.2/10 for this flow only. No inference about human comprehension, spoken output or physical devices. Next investigate whether players can find their first meaningful permanent purchase after fitting the engine. Candidate 185 / 339 pending exact review, CI and deployed replay.

### S186 · A choice after the Engine
S185 shipped as #267 on 9af88522, v1.13.254. After fitting the Engine the previous road hid permanent tuning behind Quests → NG+ → Legacy tuning. For an ascended driver with an affordable upgrade the existing Quest now offers a one-tap review during the first kilometre. The task keeps advancing. A ready claim takes priority, and opening the review returns the road to its normal objective. Review, cancellation and switching owned cars cost nothing. Spending still takes a separate confirmation.

The independent first and repeat ascension prototype review at 320 and 1280 scored this flow 8.4/10. It caught a misleading next-car hero, a cost resembling the balance and the next gain replacing the applied gain. The revised first-run car display identifies the equipped car and a free alternative. The road labels cost, the purchase receipt reports the applied benefit and tuning identifies the next gain. No new currency, car charge, automatic purchase or save field.

Controlled season-three retirement, eight Diamonds awarded. After Engine, Proto drove at 62.98 CR/s, Works at 72.42 with all Diamonds held, permanent Power on Proto at 68.02 with seven held. Ten-minute simulation balances 43,662 / 50,204 / 47,158 CR respectively, excluding separate photo and task choices. First and season-24 simulations also kept the existing multipliers. Actual Chromium 320 reduced, 390, 568 landscape and 1280: preview and cancel reset, ascend, fit, review, switch both ways, cancel Power, confirm once, reload with 14 of 15 held. Local 534 tests including capped, unaffordable, claim, failed write and persistence cases.

Candidate 186 / 341 pending final review and public replay. No whole-game score change. Human comprehension, spoken accessibility and physical devices untested. Next check whether endurance and pit crew have a useful near-term payoff at their moment of discovery. Recover compressed headroom before expanding UI.

PR validation caught 204,882 compressed bytes in the complete build, 82 over budget. Enabled the pinned minifier's scope-checked declaration simplification on the two game bundles only. Matched local beta gzip with the same revision and no music inventory dropped from 204,495 to 203,412 bytes including the accessibility correction. Compared top-level names and declaration types (147 and 125 unchanged) and 16 deterministic browser captures (byte-identical before/after packaging). No budget, service worker or player data changes. No speed claim.

### S187 · Away pay or quicker cargo
S186 shipped #268 at e6560e5c on v1.13.255. On the old tuning screen a driver had to translate "+1h +4 pt" and "Next trips -4%" into actual play. Endurance now compares the actual away rate and hour limit. Pit Crew compares the duration of the next Recon and indicates the unlock or active trip constraint. Both draw from the existing simulation. The review and accessible quote cost nothing. Prices, permanent spending confirmation, reset policy and payout formulas are unchanged.

Independent 320 and 1280 fresh and ascended prototype assessment 7.3 → 8.6/10 for this decision. Simultaneous applied and future values were still ambiguous. Revised the row to show the owned rate and duration, kept the separate next upgrade comparison, and limited the receipt to the applied value. Browser comparisons at 320 reduced, 390, 568 landscape and 1280. Deliberate two-upgrade path from 15 Diamonds should leave 13 after reload. No physical device, spoken screen reader or human comprehension testing.

Accelerated season-four fixture, first Engine, Rookie, full access and 15 Diamonds. One hour away produced 3,370.8 banked CR and 60 pending bolts. Power yielded 3,668.2 and 60. Endurance yielded 3,756 and 60 and extended the limit from eight to nine hours. Pit Crew yielded 3,370.8 and 62 from 31 automatic trips instead of 30. At nine hours Endurance yielded 30,108 CR and 540 pending bolts versus 24,565.5 and 500 for Pit Crew. Long unattended returns favor Endurance, while shorter or foreground Crew sessions can gain deliveries with Pit Crew. Manual Recon already underway retained 120s, then the next took 115.2s. No reason here to increase rewards. Check the value of manual trips alongside automatic scouting next.

Candidate 187 / 343, local 537 passed. Exact CI, independent final review and public replay pending.

### S188 · Two crews, one timing rule

S187 shipped in #269 at 82cff1704c1a6e2da1611a0cbb947997367ac806. Main 52458365459 and Pages 52459434138 green, public replay passed. 187 verified / 343 improvements.

A manual Recon halfway through a trip got no benefit from Pit Crew while automatic scouting immediately used the new duration. Medium severity for a permanent purchase. Keep seconds already driven on both clocks. Pit Crew and Scout now subtract the actual duration saving from a dispatched trip. Only the normal dispatch tick creates cargo, even when already due. The price, payouts, reset and stored fields stay unchanged. The review shows the live trip saving. Passive unlocks wait for the purchase receipt. The Crew summary replaces a repeated timer with the separate automatic arrival and bolt value.

Matched ascended saves, controlled game clock, 320 reduced motion, 390, 568 landscape and 1280 desktop. At 63.2 seconds elapsed the displayed manual timer fell from 57 to 52 seconds after buying rank one. Independent prototype review 8.3/10 scoped. Separate 320 replay had 70s manual and 90s auto, then two completed trips and four pending bolts after simulated time. Revised manual naming and earlier arrival emphasis after the reviewer found the parallel timers ambiguous. Replaced an obstructing Violet FM unlock with the applied 115.2s receipt during the purchase. No extra controls.

Regression coverage includes season one, automatic season two, Scout stacking on Service and Enduro, cancellation, failed purchase, retry at 119s, reload, one claim for both cargoes and no repeat. First-rank saving 4.8s per full Recon, 24s Service, 144s Enduro before Scout. No sustained rate change versus starting the next trip with the upgrade already owned. No physical device, spoken assistive technology or human comprehension evidence. Whole-game score unchanged pending broader testing.

Candidate 188 / 345. Check independent final review, exact CI, deployment and public replay before counting. Next inspect collecting the first of two staggered deliveries while the other remains in progress.

### S189 · Staggered Crew deliveries

S188 verified in #270 at 3778f389775a10d6f70c21d72dd82af2dbe7fcad. Main 52462378270 and Pages 52463372217 green, live replay passed. 188 verified / 345 improvements.

The same two bolts could be from either crew. On manual arrival the panel lost Auto's countdown, while return review lost both timers. Medium severity for reward comprehension. Replaced two generic uses with source rows for ready CR and bolts. The held balance and countdown stay separate from the amount to collect. A single claim still banks everything. Legacy cargo keeps its total under Crew, without guessing its origin. Automatic share and route metadata are optional and never determine payout.

Matched Chromium captures at 320 reduced motion, 390, 568 landscape and 1280. Controlled clocks with advanced saves. Auto delivered 836k CR and two bolts with manual Recon 22 seconds away. Manual first left 47 seconds to Auto. Both ready showed 1.67m CR and four bolts combined. Independent no-hint screenshot review 7.5 → 8.5/10 scoped. Added the missing combined amount in short landscape and retained arrivals after collection when no Auto purchase receipt needs that space. No extra interactive targets.

A three-day suggested-action simulation caught an initial pricing regression. Preserved the existing ordering for automatic versus manual trip rank credit. All 482 traced checkpoints match the prior build. Exercised failed collection, retry, reload, offline legacy cargo, simultaneous arrivals and duplicate taps. No physical device, human comprehension or spoken screen-reader assessment. Whole-game score unverified.

Candidate 189 / 347. Local 544 passed. Pending exact independent review, CI and public replay. Next reassess the full journey and immediate useful purchases after collection instead of always returning to a distant Quest.

### S190 · A useful decision after collection

S189 verified in #271 at c1ce94ecc94c9ac2dbfb96548d7d57253c61e8e0. Main 52466328770 and Pages 52467465213 green, public replay passed. 189 verified / 347 improvements.

High impact for returning drivers. A distant CR goal hid an affordable investment and an inert Tank full button competed with collection. Share return actions, retire that button after filling and offer one optional Workshop review on eligible receipts. Preserve the Cup bolt fee, urgent service and existing priority actions. Show the actual marginal drive gain. Opening the offer spends nothing.

Independent matched Chromium sample, prior → revised. Fresh 390×844 Engine 12 CR, 1 → 1.65 CR/s. Returning 568×320 free fill restored 1,885 CR/s and Collect all credited 78 bolts once, 15 → 93. Review opened Workshop with 93 intact, 3 bolts for +22%. Veteran 1280×720 earned six bolts and one kit. Controlled 320 reduced motion, 390, 568 landscape and 1280 replays covered failed save, retry, repeated input, manual and automatic trips, reload and deliberate purchase 21 → 18. The first prototype displaced three priority actions and was revised before submission. Shared rendering cut local compressed code from 204381 prototype to 204208, baseline 204148 excluding production inventory. No budget change.

Independent sampled overall 8.3 → 8.4/10, clarity 7.5 → 8, progression 8 → 8.2, fun 8, art 9, motion 8.2. Other categories unscored. No physical phone, human comprehension or assistive speech testing. Next investigate lingering −40% after filling, ambiguous held/required bolts and competing veteran goals.

Candidate 190 / 349. Local 546 passed. Independent exact review, CI and live replay pending.

### S191 · Cup fee versus spare bolts, fuel versus wear

S190 verified in #272 at 88b4daa51f64404d3dd87ac5c370f0fd40d348d0. Validate 52469435686 / 52470830142 and production Pages 52472017791 green. Published assets and four-width replay passed after waiting for desktop button readiness. 190 verified / 349 improvements.

Returning drivers saw their whole wallet twice and no guidance on how much could go to Workshop without delaying entry. Replace the repeated balance and spend instruction with the actual next Cup bolt fee and surplus or shortage. Amber affordable costs dip into the fee. Spending remains voluntary, with no forced reserve. The final Cup has no future fee. Pending cargo never counts. Simplify live descriptions across road, Map, Crew and Career and preserve their focus updates.

The reported stale loss was real wear, not a stale fuel multiplier. Prior and revised one-hour return fixtures at 320×568 reduced motion, 390×844, 568×320 and 1280×720: fuel factor .78 → 1, income 7183 → 9209 CR/s against 15349 unpenalized. Name the remaining 40% wear on the car and Pit description. Five healthy parts clear it. First prototype and baseline transaction comparison included blocked save, repeat, reload, 21 banked → 18 after a deliberate 3-bolt purchase, Sport fee 9 unchanged. Tests cover insufficient, exact, surplus, later Pro and champion, with pending cargo excluded. Local tests 548 passed. Compressed code excluding production inventory 204210 → 204185 bytes after sharing control updates (first prototype 204319). No performance claim.

Independent no-hint Chromium sample correctly interpreted wear and 93 held minus 9 for Sport as 84 spare, and identified the Workshop and Logistics tradeoff. Fresh Engine and veteran stage paths intact. Sample clarity 8 → 8.3, overall 8.4 unchanged. Other categories not rescored. No physical phone, human or spoken screen-reader test. Short landscape still tight, shortened separator after critique. Next compare competing veteran sponsor and ascension choices and their actual payout timing.

Candidate 191 / 351. Exact review, CI and public replay pending.

### S192 · One repair, one real income gain

S191 verified in #273 at c9c9e0de86f342ab1f50cc6bfda18cbdee4ba9ac. Validate 52474175435 / 52475433529 and Pages 52476394797 passed. Public four-width replay verified. 191 passes / 351 improvements.

The 320px wear percentage was hard to read and gave no estimate of what one repair could restore. Reuse the existing Pit target for the recommended part icon and the current marginal driving gain. Fuel still takes priority. Share the compact fuel and repair presentation and reuse the short unlock animation after refueling with static reduced motion. The selected task previews the gain plus kits. The result now identifies the repaired part and remaining count instead of implying every fault was fixed. No change to payout, saves or minigames.

Matched one-hour return, Chromium 320×568 reduced, 390×844, 568×320, 1280×720. Income 7183 → 9209 after filling, then 10698 CR/s for perfect plugs. Display +1488 uses the existing integer formatter for the 1488.836 delta. Wear 40% → 32%, four orders still due. Closed and reopened Pit, advanced tool steps through Service.act, exercised touch and mouse starter with controlled rev clock, earned two bolts and one kit, fitted suspension deliberately and verified reload. Earlier harness sampled a detached control, so final replay reads the mounted target at clock freeze. Gesture coverage in automated tests. Added 24 fuel, boost and training cap comparisons plus failed payout and kit write retries. 550 tests passed. Local code excluding inventory 204182 → prototype 204277 → revised 204224, still 42 bytes above baseline.

No-hint local review of fresh, returning and veteran paths plus matched repair screenshots scored overall 8.4 and scoped clarity 8.5. Reviewer identified the ambiguous 100% receipt and competing prompts. Revised receipt after critique. Other categories, physical devices, human comprehension and spoken accessibility unverified. Next show the concrete part benefit before spending the earned kit within the existing choice.

Candidate 192 / 353. Independent exact review, CI, published replay pending.

Verified S192 • PR #274 cd53ee636b131dc4b03be25ac5f8a671f72ae4f3 → a80ed817b435ceba60198e982d2aac6066eb36f5 v1.13.261. Independent approval, Validate 52479163895 / 52480444779 and Pages 52482333847 green. Production 204616 / 204800. Seven file matches plus worker revision. On one slow 320 reload the fitted level and consumed kit persisted but the order paid flag was false. New incident vs persistence unresolved. Reusing downloaded public responses, four widths passed with paid record, level and kit preserved. 192 passes / 353 improvements.

### S193 • Direct Garage and Skills
High friction reported by player. Nested pickers hid completed upgrades and opened Skills on a spent rank. Restore direct grids, pair icon and level tier with separate checks, readiness signs, locks and Auto. Open on a trainable choice, allow intentional inspection and keep spending separate. Remove the pictured Pause row. Space, background behavior and Resume remain.

From road at 320, S175 / S192 / trial taps to Navigator 2/3/2, Focus 3/4/3 (2 to see it already selected), Workshop 3/3/3, Quest 1/1/1 and Map 2/2/2. Independent 390 replay including collection 15 → 13 taps. Navigator 2.16 → 2.38 s, Focus 2.72 → 2.55 s including automation delays. No overall speed claim. Nine bolts and one star collected. More visible choices trade scene space for direct access. Reviewer blocked unnamed permanent choice at 568 landscape. Added selected name and cap, passed screenshot recheck. Retained distinct muted skill icons with separate lock. Scope improved for direct access, no fresh overall score.

Chromium 320 reduced, 390, 568, 1280. Veteran selection preserved balances and Auto. Spent one Focus star, reloaded rank 2. Scripted empty, last and complete trees. Fresh and near-max independent checks. Local compressed 204028 before release stamp. No physical phone, human comprehension or spoken assistive tests. Next investigate delayed repair order replacement and short landscape locked-state recognition. Candidate 193 / 356 pending exact review, CI and public replay.

Independent review also found 33.6 / 39.2 px targets at 480×320. Scale the side layout and row break with the touch minimum. Replayed selection, spending, reload and Settings at 480 and added the 44 px regression. A controlled 100 s absence on public v1.13.261 changed paid ticket 1 into active ticket 33 while preserving the repair level, kit debit and installed upgrade. This explains a possible cause of the earlier flag change. The initial trace did not record the ticket.

Verified S193 • #275 4a90ec271bd55695738d48a0a84b3b5082f7cbdc → 21ed63e924a33e7c19b65011c483d760acb28196 v1.13.262. Independent approval, Validate 52483604749 / 52484759365 and Pages 52485997346 green. Production 204433 / 204800. Seven file matches plus worker SHA, four public replays passed. 551 tests. Final 480 targets measured 46.7 and 46.3 px. 193 passes / 356 improvements.

### S194 • Crew dispatch and Workshop
High friction. A player buying a Workshop level had to switch pages twice to send the next trip. Compare S175 beta 257, S193 production, integrated trial. Independent mobile play from the road through Workshop L1 and Recon took 6 / 6 / 4 taps. Mid career 390×844 took 6.62 / 5.12 / 3.91 seconds, veteran 568×320 took 8.28 / 4.88 / 4.16. Single automated samples with 160 ms per tap. Fresh Crew stayed locked. No performance inference.

One route row replaces the page switch and duplicate Recon action. After unlock seven choices share one view instead of five per page. The tradeoff is two more simultaneous targets. Full-width landscape routes, fixed upgrade positions, separate claim area and a fee comparison keep the same functions reachable. Prioritize cargo over upgrade highlighting. Receipt stays clear of spend targets. Press and Sponsors now quote the marginal change in the actual factor after existing ranks and car upgrades. Trip estimates use current base earnings, while actual CR settles at delivery. Payout and save format unchanged.

Independent trial found a repeated Collect tap dismissed Crew. Added same-position protection to collection and investment. With 6 bolts incoming the paired repeat replay stayed in Crew, 20 → 26, no purchase or dispatch. Separate Chromium run at 320 reduced, 390, 568 and 1280 with 20 banked bolts, capped Logistics, unaffordable Sponsors. Workshop 20 → 17, dispatch and reload, simulated 121 seconds, collect to 19. Tests cover six target sizes, failed writes, reload, capped states, superfluous taps and marginal prices. 553 tests. No physical device, human comprehension, spoken assistance or new whole-game score. Next revisit short-screen density and progression handoffs. Candidate 194 / 358 pending exact CI, review and release.

Verified S194 • #276 2959db392abe2d1ee36fd7d00933f89287eb8d58 → a93bed110d4c2fa698da8decc6f207be89f01d31 v1.13.263. Independent approval, Validate 52487956588 / 52489826411, Pages 52491192597 green. Production 204475 / 204800. Seven public files and worker revision matched. Four public replays. 553 tests, 194 passes / 358 improvements. Scoped 8.4.

### S195 • Cup fee and Crew choices
High risk of spending bolts intended for the next Cup. All four prices could turn amber without showing the resulting deficit. Keep one-tap purchases, quote the cost and resulting shortfall, and highlight the shortest single trip that covers the current bolt gap or the largest trip if none covers it. Pending cargo takes priority. Suppress the second highlight during a trip. Recess unavailable tiles, retain colored levels and completion checks and shrink a fully capped portrait Workshop. At 320×568 this freed 77 px for scenery. No change to earnings, saves or spending eligibility.

Independent Chromium replay of fresh, mid, advanced and capped saves. Fresh Crew stayed gated. From Pro 12/16, reviewer identified Service +7 and predicted Workshop would leave 9 held, 7 short. Confirmed after deliberate purchase. Workshop then Recon stayed four taps, capped Recon three. First mid/landscape samples 2.82/3.61 → 7.19/7.92 s with concurrent work, capped 3.32 → 3.76. Isolated alternating ABBA runs (including automation and 160 ms per tap) mid 3.278 / 3.181 / 3.010 / 2.941 s and landscape 3.459 / 3.174 / 3.126 / 3.582. No reliable speed claim.

Matched 320 reduced, 390, 568 and 1280. Controlled Recon settlement 1059165 CR matched unchanged rate after reload and simulated 121 s. Added all-route quote/claim, fee boundary, pending cargo, champion and max-rank checks. No physical device, human or spoken assistive tests. No new overall score. Seven choices still dense at 320. Next investigate Sport receipts sending players through requirements when only prints remain. Candidate 195 / 360 pending exact review, CI, release and replay.

Review found the existing high-rank Workshop quote truncated 259843 to 259k. Use the exact integer debit for the tile, accessible description and receipt. Replayed the L29 purchase from 1000000 to 740157 at 320px. Added a final Sponsors price and receipt assertion at four widths.

Verified S195 • #277 6e2bad5ed94e8df08a81aefd2087721bea7e386d → c434c97a1c8d7fc2a041f28b247390fbc9190a7d v1.13.264. Validate 52493205180 / 52494627315 and Pages 52496385851 green. 556 tests, 204682 compressed bytes. Public replay at 320 reduced, 390, 568 and 1280. Scoped 8.5/10, 195 passes / 360 improvements.

### S196 • From collection to the last Cup activity

High impact on Touring and Sport. Independent baseline found suggestions for practice, Workshop or a duplicate requirements screen when only a print was missing. Share the Milestones routes for one outstanding activity after collection. Show Find print, Crew or Tasks as appropriate. Keep Milestones, deliberate route selection, paid entry and multi-goal review. Keep a selected photo objective ahead of practice on the road.

At 320 reduced, 390, 568 landscape and 1280 the Sport path from road through Collect all to Drive for print took four activations instead of five. First paired receipt-to-preview samples in ms were 986→406, 834→425, 916→545, 1993→1126 including automation overhead. No speed claim. Preview kept route, station, gallery, bolts and Cup intact. Independent replay found a Dash cam capture could switch the preview to star hunting. After correction, waiting 4.6 s at the three phone sizes retained Drive for print on the next missing scene. Manual choices stay selected. No new controls, reward changes or save fields.

Fresh Garage gates retained. Added regressions for actual post-claim balances, inspection, automatic capture and manual selection. The initial Validate check rejected generated paths. Retain the 26 explicit paths and derive the matching display titles, checking both ordered lists. Pack shader locals into unused letters with an exact inverse assertion and an external binding regression. Sparse local build excludes audio. 560 tests. Scoped assessment 8.5/10 for this handoff only. Physical devices, human comprehension and assistive speech unverified. Pending exact review, CI and public replay before counting two changes. Next inspect the transition from the final print to paid entry, particularly if funds change during preview.

Additional four-width fallback browser comparison with seeded Sport careers. Crew-only and bolt-only routes took three taps from the road rather than four, while multiple missing goals retained four taps to Crew and complete careers still reached Buy cup review in three. No purchase by navigation. Review also identified the station count competing with Cup progress. The guided photo hint now shows the actual Cup print target in place of general camera advice.

Verified S196 • #278 916b0040a905950ed3f7f996ac66012892a9cd9a → 4140f5b4ad8c21544b9a55a637774c705c8babad v1.13.265. Independent approval, 560 tests, Validate 52499176978 / 52501286443 and Pages 52503307872 green. Public replay 320 reduced, 390, 568 and 1280. 204609 compressed bytes. 196 passes / 362 improvements, independent scope 8.7.

### S197 • One postcard objective

High clarity cost. On 320px a driver saw station 7/10, 7 prints, 0 stars and Sport 7/8. Replaced those competing figures with a single guided Cup count and progress line. A manual selection or station change still goes straight to album browsing and its totals. Four taps from road through collection to deliberate drive in both builds. No new buttons. Independent fresh and veteran Chromium replays reached early Garage and Sport 2/8 on 320, 390, 568 and 1280. Timed manual example 846k CR. Hands-free sample took 26s. Reviewer flagged blurry sky previews, unclear capture mode and lost income context. Revised with route illustrations, camera mode and income benefit.

Carry the actual print goal into the existing reward receipt. Keep the photo slide with a static reduced-motion equivalent. Removed the duplicate HUD calculation and Club-only two-camera decoration. When Dash cam finishes during preview, Milestones opens fee review without paying. Real seeded Sport 7/8 to 8/8 on all four widths, manual at 320 reduced and 1280, automatic at 390 and short landscape, persisted through reload. Unit coverage includes duplicate shutter and rapid repeat over entry. 561 tests, sparse local 204108 compressed bytes vs 204219. No economy, asset, save or reset changes. Scoped 8.6 pending final review, no overall rescore. Physical devices, speech output and human comprehension untested. Next inspect simultaneous Sprint, Tasks and Milestone urgency on return to driving. Two changes pending release verification.

S197 released in #279, main 7924515db38ce1bc8371dadc85af6c9cd03f04f9 v1.13.266. Validate 52504910014 and 52507001060, Pages 52508175973 green. Public replay at four widths, manual and automatic Sport 7/8 → 8/8. 197 passes, 364 improvements.

### S198 • One driving objective

High priority. On 320×568 a champion saw Claim stage and a separate cargo prompt, with the brightest control launching unrelated Rally. Grouped the driving controls over local backgrounds, freed the road from the full lower gradient, subdued idle controls and split speed from its units. Preserved direct targets. Shortened timed cards without reducing their hit areas, retired the burst instruction during cooldown and shortened redundant tank confirmation. Independent Chromium play found the Burst label touching compact speed digits, so raised it six pixels.

Reused the existing atomic reward review for simultaneous stage and cargo after the return recap. Two separate review/claim pairs become one two-tap decision. Retained standalone return cargo access. Seeded 320 reduced, 390, 568 landscape and 1280 keyboard entry. Three tasks, one stage and Crew earned 15 bolts (15 → 30), one kit, eight Cups retained across reload. Independent replay also saw 5.4m CR and one Skill star. Fresh Engine and burst one tap each. Away replay waited past ten seconds, refuelled and collected without losing cargo. Regression covers failed storage, retry, repeat and reload. 562 tests in candidate testing. No economy or schema changes. Three improvements pending release. Next check simultaneous Sprint, repair and receipt attention. No whole-game rescore, physical device, human comprehension or speech testing.

S198 released #280 eb2a7223e71e0a12ad93a245d22af90a1515953e v1.13.267. Validate 52510038792 / 52511260531, Pages 52512994836 green. Seven public files matched and worker revision verified. Eight Chromium journey replays. Scoped 8.6. 198 passes, 367 improvements.

### S199 • The next eight kilometres

High progression cost. After five rewards the sampled champion saw 395m CR left at 25.4k/s (4.3 hours if unchanged), even while earning an eight-kilometre stage (4.4 minutes at 109 km/h). Those are fixed-rate comparisons. Follow the live distance and stage payout once driving, only with sponsor complete and a record over ten base-income minutes away. Quest opens the actual stage choices in one tap instead of two. Keep close record forecasts and the other activities' return to Long Road. No change to awards, tracked stage, resets or save format.

During timed challenges keep the car condition graphic and Pit hit target instead of advertising a new repair before rounded loss, unless focused. Preserve low fuel priority. Pause the Quest pulse and omit the duplicate already-reviewed collection toast while the event owns that space. Independent 320 and landscape prototype play found the next goal clear, Sprint paid one bolt plus CR in one tap. Reviewer flagged boosted repair previews as potentially misleading. First prototype diverted the existing Track Long Road shortcut, fixed before submission. Regression covers 4.5 km remaining, direct access, six bolts plus one kit exactly once, reload and nearby record. 563 local tests, sparse build 204126 compressed vs 204000. Two changes pending verification. No new overall score. Real devices, human understanding and spoken output unverified.

Pre-merge check caught a second regression. An unfinished distance goal inherited the ready-stage rule suppressing the Tasks shortcut. Kept direct collection access for the driving leg and added an explicit assertion.

S199 released #281 d856dfc5cffd5f2719c2a36b41a15327c35ab4b3 v1.13.268. Validate 52515173311 / 52516648166 and Pages 52518019142 green. Eight fresh and champion public replays, including ready Tasks after Sprint. 199 passes, 369 improvements.

### S200 • Play the lesson and trust the payoff

Independent broad sample on v1.13.268, 8.3 overall (fun 7.6, simplicity 8.1, visuals 8.8, progression 8.4). Local Chromium fresh and seeded veteran 320 and 1280. Sunset and champion car read well compared with S175, but the lesson switched at 8/12 CR to 238/1000 m before the purchase. Collect 5 → Collect all banked 15 bolts and a Skill star. Review Workshop then lost the recommended 3-bolt upgrade among seven choices. This remains a known limitation. No physical phones, human study, speech, listening or sustained economy retest. No overall uplift assumed.

High impact opening. Preserve the engine meter across tips and turn that same area into a deliberate 12 CR fit with the normal pickup and road handoff. No new tap on the passive path. Remove the competing three-icon progress row and duplicate final dismissal. In the held lesson one tap replaces Drive then Buy. Skip and manual navigation stay available, no automatic spending or free pre-engine Boost.

High trust cost in Pit. Controlled one-hour away save, refuel, identical 40% wear and a charged Boost. Live income 9209 → 18418 CR/s. Old plug quote 1488 → 2977. New quote 1488 throughout. Live boosted gain 2977.67 remains real until expiry. Reuse the normal quote from HUD through completion. Garage becomes a single wrench beside the reward during work, keeping one-tap access without competing with the gesture. Browser replay uses scripted service steps and controlled rev timing, then verifies +1 kit, 40 → 32% wear, fitting and reload. Regression compares all five orders under three fuel conditions, and checks first fit, repeat and reload. Two changes in the final release candidate.

Independent review requested the exact engine benefit before purchase. Reused the road preview (+0.65 CR/s and +6 km/h on a fresh save) in the same button and accessible description.

**Final release record • PR #282** — 565 tests passed on game revision 1bd9883, Validate 52520552854 green. Independent review approved that revision. Eight Chromium replays covered fresh fit and returning repairs at 320, 390, 568 and 1280 pixels, including compact reduced motion, desktop keyboard purchase and reload. Scoped assessment 8.5/10. The independent whole-game sample remains 8.3/10. Crew density and repetitive champion stages remain limitations.

This is the last requested iteration. The release total is 200 passes and 371 improvements once main validation, Pages publication and public replays succeed. See the linked [release checks](https://github.com/fischerjooo/rally-and-chill/actions) and the final handoff for deployment evidence. No further development scheduled.
