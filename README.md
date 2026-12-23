# Rally Rama

An idle rally game with a moving 3D camera, a low-resolution sunset and 16 instrumental radio stations. Let the car drive through ten landscapes, take the wheel for a road event or pull into the pit for a repair.

**GitHub Pages** · [Main game](https://fischerjooo.github.io/rally-rama/) · [PR betas](https://fischerjooo.github.io/rally-rama/beta/) · [Screenshot gallery](https://fischerjooo.github.io/rally-rama/screenshots/) · [Actions](https://github.com/fischerjooo/rally-rama/actions)

These Pages links are the deployment targets. They become available after the first successful publication.

## Your first drive

The car starts on its own. Spend credits (CR) in the garage to improve your income. The lifetime total unlocks new routes, stations and parts even after you spend your balance.

Music starts automatically where the browser allows it. Otherwise, tap the road or press a driving key to start the radio. Tap the music note and choose **Mute**, or press **M**. The game remembers your choice, even offline.

After about 15 seconds, the first repair becomes available. Tap the **small car on the dashboard** to inspect the five color-coded regions. Green means healthy. Yellow and red show increasing wear. Ignored repairs gradually reduce passive income by up to 40% across all five parts.

Follow the arrows. A short swipe turns the wrench, and spares snap into place when you drag them across a marked socket. Hold the coolant bottle until the gauge fills. For the engine test, hold to rev and release anywhere in the green band. You can retry a miss and keep completed steps. Finish all five types of repair to unlock a crew that earns kits while you drive.

## Controls

| Intent | Touch or mouse | Keyboard |
| --- | --- | --- |
| Steer | Hold and drag the car sideways. Release to ease back. | Hold J or L |
| Quick burst | Tap the moving car for 2.4 seconds of extra speed. The cooldown is four seconds. | — |
| Charged boost | Tap the speed display when charged | X |
| Frame a shot | Drag the scenery to orbit. Pinch or scroll to zoom. | C cycles cameras, D selects the driver, + / − zoom, 0 resets zoom |
| Take a postcard | Tap the camera as the marker crosses green | P |
| Open garage or pit | Tap the wrench or the dashboard car | B or W |
| Tune the radio | Tap the music note | R opens stations, M toggles audio |
| Settings and fullscreen | Tap the title for settings or the corner brackets for fullscreen | F toggles fullscreen, Space pauses, Esc returns to the road |

Single taps on the scenery leave the HUD visible. Use **H** or Drive settings to hide the controls and tap to bring them back. A quick burst leaves the charged boost available. During a steering event, you can also drag the meter into the green band. The camera tour resumes after a short idle period when enabled. Press A to toggle it.

For keyboard repairs, focus a tool with Tab, hold Space or Enter, use the arrows to move it, then release. Left and right turn a wrench. A tap alone cannot complete a repair.

## Install on Android

1. Open the [main game](https://fischerjooo.github.io/rally-rama/) in Chrome while online. Wait for the road to appear and the app to finish caching.
2. Tap **Rally Rama** and choose **Install**, or open Chrome’s menu and choose **Add to Home screen** → **Install** when offered.
3. Launch from the home screen. Portrait and landscape layouts adapt to rotation. Once cached, the game can restart offline. When an update is ready, use **Update** in drive settings between repairs.

## Saves and privacy

Progress, radio preferences and in-game postcards stay in browser storage. The camera button captures the game's view. No camera permission or account is required. Clearing site data can erase progress. The previous site's saves do **not** transfer automatically to GitHub Pages because the browser origin changes. Each PR beta uses its own save key and offline cache.

## Development

Edit the static source in [dist](dist/). Run `npm start` with Python 3 available and open [localhost](http://127.0.0.1:8000/). See [Contributing](CONTRIBUTING.md) for design review, automated checks, Android playtests and releases.
