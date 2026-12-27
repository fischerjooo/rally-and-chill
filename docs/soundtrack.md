# Soundtrack loop notes

The 26 recordings in `dist/music/` use only the supplied audio. Tracks 11–20 use 80 kbps stereo MP3. Tracks 21–26 use 128 kbps stereo MP3. Both sets retain their full duration and use estimated tempos. The music budget is 64 MiB.

A single pass through the original ten edited loops takes **30 min 11.6 s**, retaining 97.8% of the original running time. Their combined size is 28,994,688 bytes.

## How the player works

Velocity Drift starts unlocked. The next 17 recordings unlock through exploration. **Play** opens with playable tracks. **Get** shows the next free unlock alongside optional permanent records. The final eight cost 100 to 75,000 CR each. Select a price and confirm to buy and play. Purchases persist by filename across seasons. Existing saves use their exploration progress, with the featured track of a saved FM station preserved. If the saved song is locked, playback returns to Velocity Drift. Automatic playback, skipping and offline recovery use only owned songs.

Music starts with the drive. The Play, Get and FM controls appear at 7 km of exploration. The 16 FM presets still count toward route pairings. Tuning a preset starts its featured song. Picking a song directly leaves the preset unchanged. Auto DJ can cycle through earned presets every 44 seconds without cutting a song short.

The playlist contains 26 MP3s. Each plays twice, with a third pass for recordings shorter than 170 seconds. A Web Audio source loops on the decoded sample clock. During the final 12 seconds the player prepares one successor. It fades across the last 0.9 seconds when ready. If a seek leaves too little time, the current song keeps looping until the next is ready. Skipping cancels a stale request. Seeking within the current recording reuses its buffer.

The service worker installs only the core game. It caches complete recordings on demand and keeps them across code updates when the album is unchanged. The two release channels have separate caches. The player skips missing or damaged files. Offline, it plays the recordings already in this installation’s cache. A single cached song keeps looping. If the cache is empty, the engine and tyres stay audible and the player retries when the network returns. The separate standalone HTML embeds all 26 recordings for local playback.

Filenames identify songs in saved games. Upgrading from v1.10 preserves the current MP3, its playhead and the volume. If a save referred to one of the removed interludes, the next MP3 starts from its beginning.

## Edits to the original ten tracks

The source files were stereo 48 kHz MP3s. The analysis compared repeating beat intervals in several frequency bands at the beginning, middle and end. The edits align the closing phrase with the opening. The table uses the measured pulse. Some songs also work at double time. The music plays at its original speed.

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

## Playback and checks

- The files use stereo MP3 at 128 kb/s with gapless encoder delay and padding information. Embedded artwork and source tags were removed. The player supplies titles.
- A 36-frame taper at each edge reduces clicks. The edit lowers gain equally across the recordings to leave headroom. FFmpeg’s EBU R128 meter measured the final decoded files. The highest true peak was -2.5 dBTP.
- All ten loops decoded to the frame counts above with FFmpeg and Chromium Web Audio at 48 kHz. At 44.1 kHz, Chromium resampled to within one frame of each target. Use the actual decoded buffer duration when scheduling a repeat. Container duration can include encoder padding.
- Both the first and last 100 ms of every decoded loop measured at least -51.6 dBFS RMS. This checks for padded silence at the join. A full listening test on phone speakers and headphones remains useful for judging the musical transitions.
