# Soundtrack and song collection

[Back to Rally Rama](../README.md) · [Career and resets](gameplay.md) · [Design notes](gameplay.md#song-rewards)

Open **Songs** at 7 km of exploration. Use the arrows to browse five pages. The first table follows exploration distance. The second lists optional purchases by price.

## Exploration rewards

The exploration counter can pause at career milestones while the odometer keeps moving. If a song is still locked, check the [first drive milestones](gameplay.md#first-drive).

| Exploration | Song |
| ---: | --- |
| Start | Velocity Drift |
| 2 km | Speed Trial |
| 4 km | Midnight Ridge |
| 6 km | Apex Shift |
| 7 km | Midnight Drift |
| 10 km | Speed Rally |
| 12 km | Street Arcade |
| 16 km | Street Deck |
| 18 km | Ridge Racer |
| 24 km | Blue Bird Flight |
| 28 km | Cyber Scene |
| 34 km | Daybreak |
| 40 km | Distant Surface |
| 46 km | Drifting Currents |
| 54 km | Dusty Groove |
| 62 km | Fast Rally |
| 72 km | Funk Royale |
| 86 km | Human Unity |

## Record prices

Select **Buy**, then **Confirm** on the same song. The first tap leaves the wallet unchanged. If you are short on credits, the game shows how much more you need. A successful purchase starts playback and replaces the price with a play button.

| Song | Wallet CR |
| --- | ---: |
| Keep It Up | 100 |
| Kick Drum Pulse | 300 |
| Atmospheric Drift | 800 |
| Cyber Pulse | 2,000 |
| Dark Flow | 5,000 |
| Drift Away | 12,000 |
| Glitch Dream | 30,000 |
| Resonant Horizon | 75,000 |
| **All eight** | **125,200** |

## Saves and seasons

Ascension keeps exploration and purchased songs. **Erase all** clears both and starts playback with Velocity Drift. Audio and volume preferences survive.

Existing saves use their exploration progress and retain the featured song of a saved FM station. A previously played song can now be locked. If the saved file is missing from the playlist or locked, the player selects Velocity Drift. Version 1.10 saves use playlist positions. A removed interlude maps to the following recording at its start if owned.

## How the player works

The Songs and FM controls appear at 7 km of exploration. The 16 FM presets still count toward route pairings. Tuning a preset starts its featured song. Picking a song directly leaves the preset unchanged. Auto DJ can cycle through earned presets every 44 seconds without cutting a song short.

Playback, skips and offline recovery are limited to owned recordings. Each song plays twice, with a third pass for recordings shorter than 170 seconds. A Web Audio source loops on the decoded sample clock. During the final 12 seconds the player prepares one successor. It fades across the last 0.9 seconds when ready. If a seek leaves too little time, the current song keeps looping until the next is ready. Skipping cancels a stale request. Seeking within the current recording reuses its buffer.

The service worker installs only the core game. It caches complete recordings on demand and keeps them across code updates when the album is unchanged. The two release channels have separate caches. The player skips missing or damaged files. Offline, it plays the recordings already in this installation’s cache. A single cached song keeps looping. If the cache is empty, the engine and tyres stay audible and the player retries when the network returns. The separate standalone HTML embeds all 26 recordings for local playback.

## Audio assets

The music budget is 64 MiB. The game uses the supplied recordings in `dist/music/`. Tracks 11–20 use 80 kbps stereo MP3 and tracks 21–26 use 128 kbps stereo MP3. These 16 tracks retain their full duration and use estimated tempos.

## Edits to the original ten tracks

A single pass through the original ten loops takes 30 min 11.6 s. The source files were stereo 48 kHz MP3s. The analysis compared repeating beat intervals in several frequency bands at the beginning, middle and end. The edits align the closing phrase with the opening. The table uses the measured pulse. Some songs also work at double time. The music plays at its original speed.

Each loop spans whole groups of four beats, rounded once to the nearest sample frame. The crossfade blends the original tail into the opening on that grid. The entry point sits just before the first attack. The longer blend on Apex Shift joins the soft opening swell and trailing ambience. Tracks with sharp attacks use shorter blends to keep the attack clear.

| Song | Pulse (BPM) | Beats | Decoded seconds | Stereo frames at 48 kHz | Blend (ms) | LUFS | Peak (dBTP) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Apex Shift | 135 | 256 | 113.777771 | 5,461,333 | 1650 | -18.0 | -3.7 |
| Blue Bird Flight | 120 | 400 | 200.000000 | 9,600,000 | 70 | -18.0 | -3.5 |
| Midnight Drift | 88 | 256 | 174.545458 | 8,378,182 | 30 | -18.0 | -3.5 |
| Midnight Ridge | 120 | 368 | 184.000000 | 8,832,000 | 41 | -18.0 | -4.0 |
| Ridge Racer | 120 | 352 | 176.000000 | 8,448,000 | 31 | -18.1 | -3.7 |
| Speed Rally | 85 | 256 | 180.705875 | 8,673,882 | 30 | -18.0 | -3.1 |
| Speed Trial | 110 | 448 | 244.363646 | 11,729,455 | 29 | -18.0 | -3.2 |
| Street Arcade | 96 | 316 | 197.500000 | 9,480,000 | 30 | -18.1 | -2.5 |
| Street Deck | 120 | 240 | 120.000000 | 5,760,000 | 34 | -18.0 | -3.5 |
| Velocity Drift | 87 | 320 | 220.689646 | 10,593,103 | 50 | -18.1 | -3.2 |

### Checks for the original ten loops

- The files use stereo MP3 at 128 kb/s with gapless encoder delay and padding information. Embedded artwork and source tags were removed. The player supplies titles.
- A 36-frame taper at each edge reduces clicks. The edit lowers gain equally across the recordings to leave headroom. FFmpeg’s EBU R128 meter measured the final decoded files. The highest true peak was -2.5 dBTP.
- All ten loops decoded to the frame counts above with FFmpeg and Chromium Web Audio at 48 kHz. At 44.1 kHz, Chromium resampled to within one frame of each target. Use the actual decoded buffer duration when scheduling a repeat. Container duration can include encoder padding.
- Both the first and last 100 ms of every decoded loop measured at least -51.6 dBFS RMS. This checks for padded silence at the join. A full listening test on phone speakers and headphones remains useful for judging the musical transitions.
