# Developing Rally Rama

## From idea to playable beta

1. Open a [feature or bug issue](https://github.com/fischerjooo/rally-rama/issues/new/choose). Describe what a player does and what they should see. Give each acceptance criterion a reproducible input and expected state.
2. Sketch the interaction and its failure cases. For example, a short tap on the car starts a burst, a drag steers, and lifting a finger after a drag should never trigger a burst. Include what happens on cancellation, screen rotation, a background tab and a restored save.
3. Branch from the current `main`. Add a regression test that fails for the reported behavior, then implement the change. Keep generated builds, screenshots, saved games and browser profiles out of Git.
4. Open a PR against `main`. Link each criterion to an assertion, screenshot or manual observation. Review the current beta on desktop and a phone. Record anything untested. Prefer a squash merge for one release increment per PR.

Keep the drive readable at a glance. Give gestures room for small movements and keep failed repairs retryable. Check whether an unattended player can still progress. List startup assets in `dist/sw.js` so offline restarts still work. Put [recordings](docs/soundtrack.md) in `dist/music/` and register each in `dist/radio.js`. The build creates a separate on-demand cache inventory.

### Changing the soundtrack

- Keep filenames stable. Saves identify purchased records and the current song by filename. Check preset indices and legacy saves before changing playlist order.
- In `dist/radio.js`, register the title, path, BPM and decoded frame count at 48 kHz. In `dist/journey.js`, the first entries use `songKm` and the remaining entries use `songPrices`. Keep each featured song available when its FM station opens.
- Update the count in `scripts/check.cjs` and `scripts/offline.cjs`, the [collection tables](docs/soundtrack.md), the README and the page description. Check playlist wraparound and the last menu page with `node --test tests/radio.test.cjs tests/reveal.test.cjs`.
- Verify that a new season retains purchased filenames and a full reset clears them. Test a locked saved song, a failed save and an unaffordable purchase. A failed purchase must leave both the wallet and ownership unchanged.

## Work locally

Use a full Git checkout, Node.js 22, npm and Python 3. Edit `dist/` directly. `npm start` serves raw files at <http://127.0.0.1:8000/> without registering a service worker. Use a separate port for the built PWA so its service worker does not control the development URL.

```sh
npm ci --ignore-scripts
npx playwright install --with-deps chromium
npm run verify
python3 -m http.server 8001 --bind 127.0.0.1 --directory _site
```

For a local PR build, run `PR_NUMBER=42 npm run build` and then `npm run e2e`. Rebuild without the variable to return to main. The build replaces `_site/`.

| Check | Coverage |
| --- | --- |
| `npm run check` | Syntax, assets, manifest and cache inventory, stable and beta builds, publishing fixtures |
| `npm test` | Node simulations of credit accrual, save migrations, steering, events, radio settings, repair gestures, car meshes and PWA lifecycle |
| `npm run build` | Versioned static package, service worker revision, isolated PR save key and standalone `artifacts/Rally-Rama.html` |
| `npm run budget` | App up to 2 MiB excluding screenshots and on-demand music, music up to 64 MiB, gzipped code up to 200 KiB, ten simulated minutes in 6 s and a 24-hour return in 1.5 s |
| `npm run playtest` | [Career simulations](docs/gameplay.md) covering four real-time schedules, three ascensions and the finish, plus unattended and offline driving |
| `npm run playtest:rally` | [Rally simulations](docs/rally.md) with steering delays, clean bonuses, practice unlocks, a failed entry and two matched careers |
| `npm run e2e` | Playwright Chromium against a project subpath, WebGL frames, desktop controls, virtual gamepad input, audio state, touch emulation, portrait, landscape, repair interactions and offline reload |

`npm run verify` runs the seven steps in order. Review the CI reports in `artifacts/playtest.json`, `artifacts/rally.json`, `artifacts/budget.json`, `artifacts/browser.json` and `_site/screenshots/index.html`. Simulation time measures game logic. Inspect the screenshots for clipping and legibility. Check sustained frame rate and touch feel on hardware.

## Manual Android acceptance

Record the build version, phone, Android and Chrome versions, orientation and results in the PR.

- Open the HTTPS beta, install to the home screen, launch standalone and rotate both ways. Check fullscreen exit, safe areas, HUD reachability and text.
- Confirm the welcome animates over the driving scene. Try a manual step, Skip and a fresh profile with no input. Return to the game and check that the welcome stays closed. Verify new feature tips follow actual unlocks and the Journey path remains readable on a short screen.
- Skip immediately. Before 12 CR, check the title is the only menu target. Try G, W, V, P, X and controller shortcuts. Check for no photos, repairs or race entries. Fit the engine and claim the first distance job.
- On a fresh career, check for five playable tracks when the radio opens at 7 km. Skip in both directions past locked songs. With at least 100 CR, select Keep It Up, check that the wallet is unchanged, then confirm. Reload and verify ownership and a single 100 CR charge.
- Check the first title appears once. After unlocking Songs, drag near the end of a recording on each lap. Listen at the join and the automatic change. Try rapid skips, volume, mute and a reload. Turn off data and test both a cached song and an unplayed one. The queue should find a cached recording or leave only driving sounds until reconnection.
- After 2.6 km tap once for the 2.4 s burst, try again during cooldown, then repeat after four seconds. Drag and release the car, pinch to zoom and check that canceling a gesture leaves no stuck controls.
- Enter the cockpit via the wheel icon, turn, let go, and return to the same exterior shot. Test both orientations. Check the horizon, wheel and gauges during a turn.
- Drag the upper windscreen to look across the cabin. On Pine Bend hold steering and gas together, rotate, pause and return after a phone interruption. Check a free retry, the one-time practice bolt and a paid finish.
- Follow the first goal from CR. Check postcards at Rookie, Skills at 12 km, the first car preview at Club and Rally after Club and 20 km. Preview a team build and cancel it, then fit a new quote after a rotation. Collect a stage, check cup requirements and cancel the season review. On a disposable beta save, confirm the reset, fit another model and relaunch. Check the album, selected model, permanent ability and medals. On World Tour, buy Legend and check the number 1 plate and first finish after a reload. Ascend again for Proto.
- Open Ascension from the title, cancel a medal spend and confirm it separately. On a disposable save only, cancel each full reset step. Verify the last screen starts on Cancel with a controller. Complete the reset offline, relaunch and check the first engine goal, preferences and empty album. Verify other installs keep their progress.
- At 11 km plus 15 seconds, pull one plug, background the app and reopen it. Complete the repair, verify its color and income recovery, then reload to check the reward was paid once. Test each [special order](docs/repairs.md) with a tap, cancellation and a long swipe.
- Launch offline after the first online visit. Reconnect, apply a newer build when available and confirm progress survives. Open main separately to check beta isolation.

## Controller acceptance

The controller browser test replaces only the gamepad hardware input. The live render loop polls a mutable device at slot 2. Node tests drive a full career from practice through three paid wins, check partial triggers, and complete each repair with the normal movement rules. The controller guide, course focus and steering meters appear in the screenshot gallery.

For hardware checks, record the browser, device, operating system, controller and connection type. Test both wired and Bluetooth if available.

- Press a button to reveal the pad. Leave the sticks neutral and check for drift. Open the guide with the right stick, then use both sticks together in the cockpit.
- Choose Rally with View or the flag, test partial braking and steering together, then hold left and pause. Resume should stay selected. Disconnect during practice and reconnect with the throttle held. The clock must stay stopped until resume.
- Hold A on a tool, follow its arrow, cancel with B and repeat through release. Use the bumpers to change jobs and the triggers to traverse all controls. Verify keyboard and touch still work after unplugging.

## Release flow

In repository settings, choose **Pages → Source → GitHub Actions**. The **Validate** workflow runs on main pushes and PR updates. It keeps reports for 14 days and a successful `tested-site` artifact for 90 days. The **Publish Pages** workflow assembles tested files using scripts from main. It publishes the latest successful main build at the project root and matching open same-repository PR builds at `beta/pr-N/`. Fork PRs can run checks but receive no public beta. Closing a PR triggers a refreshed index.

Treat previews as public. They share the Pages origin with main even though the game uses separate storage keys and caches. Keep secrets and personal data out of builds. A failed validation can leave an older deployment visible. Check the revision before reviewing a beta.

`version.json` sets major and minor. Starting at **v1.3.0**, each first-parent commit after the latest change to that file increments the patch. A beta appends `-beta.PR.shortSHA` using the tested revision. The generated `version.json` also records the PR head separately. Full history is required.

After merging, check both workflows and compare [deployed metadata](https://fischerjooo.github.io/rally-rama/version.json) with main. For an expired artifact, rerun **Validate** on main. Retry a transient deployment failure with **Publish Pages**. For a regression, revert through a reviewed PR to retain release history.
