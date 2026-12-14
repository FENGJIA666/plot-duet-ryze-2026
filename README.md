# Plot Duet

Hear two lines trade places. Remove one score to discover which evidence disappeared.

## Try it

Open `index.html` in a current desktop browser. Keep the other files together. Use a comfortable listening volume. The instrument makes sound only after you press a control. No install, sign-in, server, microphone, external library or network is needed for local playback. The guide and exact values are available without sound.

1. In **Overtake**, press **Hear 3–4**. A plays first, with a pluck. B plays second, with a reed sound. Higher scores produce higher pitches. At sample 3 the second note is higher. At sample 4 the first is higher.
2. The differences A minus B are −18 and +6. Under straight-line interpolation the gap closes by 24 points per step. The crossing is 18/24 of the way from 3 to 4, at 3.75. This is an estimate between observations.
3. Press **Hide B4**, then **Hear 3–5**. The double knock replaces one missing note. With no B4 we cannot locate the crossing. **Restore B4** brings the comparison back.
4. In **Photo finish**, use the slider with the arrow keys or click the plot. Turn on **Sound on step** to hear individual pairs. Compare the one-point difference at sample 2 with the equal scores at sample 5. The slider's numeric value is the sample number. Its accessible description gives both scores and the leader's margin, a tie or a missing comparison. A status message repeats that information for manual steps. Automatic playback sends a status message at the end only.
5. **Edit data** accepts 2–24 equally spaced rows of two integer scores between 0 and 100, separated by a comma. A question mark denotes a missing score. Try the following rows. They yield two strict crossings, then a gap. Custom rows live in memory until reload. Avoid identifiable data.

```
2,0
0,2
2,0
?,1
0,2
```

## How it works

- `math.js` checks the sign of the difference at both ends of each complete interval. Only opposite nonzero signs give a strict interior crossing. A zero or run of zeros is a separate tie or coincident segment, including a tie that changes the leader. A gap breaks the line. For differences L and R at adjacent samples i and i+1, the exact position is i + |L| / (|L| + |R|). The code reduces the fraction and uses a short terminating decimal where exact. Other results keep the fraction.
- `voice.js` synthesizes a 24 kHz mono PCM buffer. One measure lasts 0.92 seconds. The pluck starts at 0 and the reed at 0.42. Each lasts about 0.355 seconds. The base frequency is 220 × 2^(score / 50) Hz. A zero score is a 220 Hz note. Missing values produce two short noise bursts. The current position follows the Web Audio clock.
- `graph.js` uses circles on a solid line and diamonds on a dashed line. `app.js` connects controls, status text and the detailed table. Short gaps or near ties can be hard to hear or see. Use the exact numbers to settle them. The table shows frequencies rounded to 0.1 Hz.

## Reproduce the checks

From this folder run `node checks.cjs` with Node.js 22. Add `--notes` for each sample's note list in sheet order. Fields are sheet, sample, time in seconds, series, instrument and frequency in Hz.

The checks enumerate all 66,420 charts with 2–5 samples whose two scores are each 0, 1 or missing. A separate reference checks crossings by finding reversed complete unequal binary pairs. Deleting incomplete pairs before reconnecting adds a strict crossing in 3,770 charts. The gap detector flags those same cases. These are counts in a deliberately small universe, not estimates about real datasets.

The tests also check 230,000 positions, all combinations of two opposite difference magnitudes 1–100 at 23 starting indices. They measure the rendered notes for all 101 scores in both voices. Browser checks used desktop Chromium and emulated touch. With the keyboard at 320 and 1440 pixels wide, the Chrome accessibility tree exposed the sample details in the slider description in both regular and forced colors. This checks browser metadata. Actual speech may differ with the reader and its settings. No student trial, screen-reader assessment or accessibility certification has been conducted.

## Origins and AI use

Original work for the Accessible Education track at Ryze Hacks 2026. All example scores are invented. OpenAI Codex designed and implemented the interface, algorithms, synthesis, tests, copy, graphics and demonstration. Anthropic Claude challenged the definition of a crossing and asked for tests of gaps, adjacent crossings, equality and audio precision. No third-party data, recordings, artwork or runtime packages are bundled. The video is a scripted browser demonstration with sound from the instrument.
