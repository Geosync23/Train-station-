# Break: what was tested, what broke, what it costs
By `breaker`, who built none of the games. Software-drawn browser on four cores: triangles, draw calls and script time are measured, the frame rate of a phone, sound and vibration are not.

## Result
| Test | Commit | Result |
|---|---|---|
| `simtest`: moments, sweep 0 to 3, shows, games, day, town | fe393e2 | all pass |
| `gametest`, 30 more seeds at six times of day | b328ca4 | no crash, no stuck train; two false alarms, corrected in the test |
| `standtest`: every car can be walked | 0d50289 | pass |
| 89 games, levels and scenes with the autopilot at .9 and .3, one size each | 8840c5f, unfinished and failed ones again on faec846 | all reach the end; no page or console errors in any full game |
| The same 96 (with the newer ones), current main | fe393e2 | still running |
| Each left by the real buttons at three random moments, then five minutes of railway | same | still running |
| Clumsy thumbs for a minute: taps, drags, two fingers, pause, turning the phone | same | still running |
| Twelve games one after another, then again | faec846 | no leak: second round flat (first 8 games of it; my time limit ended the run) |
| Clean copy: clone, `npm ci`, both builds, one game in each | fe393e2 | pass: Driver and Conductor played to the end; the small build is 2.4 MB, .9 MB packed |

## Findings, most serious first
1. **A waiting train was overtaken for ever.** Fixed in main (73a3910). RB 6206 stood 200 s overdue while later trains of its line left, without any job taken. `node tools/break/overtaken.mjs 0` (also 1, 2). Cause: in `src/sim/trains.js` the block ahead went to whoever was asked first in the tick it fell free.
2. **A crash when a train ended out of sight with somebody in its door.** Fixed in main since 7d44004. `node tools/break/foot.mjs` crashes three times out of three without the guard in `boarded()` (`src/sim/onboard.js`): the person was put into a train whose slot was already empty.
3. **The picture costs too much** (next chapter). 2.2 to 5.4 million triangles in busy scenes, half of it for shadows.
4. **Short freezes.** Longest single frames of script on this machine; a phone is likely slower.
   - Driver: .7 to .9 s at the start, looking for a place for the glass of water. Fixed here (`src/play/drive/glass.js`): same place in every cab, .01 to .3 s. Another .07 s builds the cab.
   - Conductor and Trolley: .2 to .4 s in the middle of play when the first passenger is seen close up (`bodyGeo`, `makeHead` in `src/play/crew/person.js`, about .14 to .22 s) together with the first cut-open car (`_cutPools` in `src/trains.js`, .12 s). Smallest fix: build one person and the cut car behind the opening card.
   - Jumping the calendar takes .3 to .7 s, but in the dark.
5. **The whole station was drawn behind the technician's opaque bench**, 2.6 million triangles nobody sees. Fixed here for every table with a background (`src/play/kit.js`, `E.covered`).
6. **"Start again" in the pause menu forgot the chosen level.** Fixed here (`src/play/kit.js`).
7. **A single scene crashed when no fitting train was there, and its "Play again" did nothing.** Fixed here: it waits up to 40 s for a train. Only tests start single scenes; `mgr_day` still needs its game around it.
8. **Scores where the robot or the scale is wrong** (first matrix, 8840c5f; several of these games were changed since): Trolley 3 gave 0 stars to the good player, Trolley 2 as well; The cake, rush and change, 0 stars for the good one and 1 for the bad one; Dispatcher 2 and four levels of the signal box do not tell careful from careless.
9. **After an early departure from the game the station keeps the game's day** in the first matrix (snow after Dispatcher 2 and 4, Announcer 4, Signal box snow). Closing the menu now goes back to the day before (ddac18c).

## What a picture costs
Thousands of triangles, picture plus shadow, and draw calls, at 412x915 on the evening of a working day. `whole` is this version without the cut below. People differ a little between versions, so differences under 5% mean nothing.

| View | First version (1b6b51b) | Before (8840c5f) | Now, in pieces |
|---|---|---|---|
| Opening view | 2,887, 144 calls | 3,439, 249 calls | 2,952, 308 calls |
| Hall at rush hour | 2,583, 114 | 3,407, 207 | 2,702, 242 |
| Platform | 2,671, 126 | 3,256, 204 | 2,704, 242 |
| Town, low | 2,721, 138 | 3,831, 250 | 3,017, 285 |
| Seat by the window | not there | 3,548, 297 | 3,323, 321 |

Sideways more fits into the picture: the opening view was 4,018 (298 calls) before.

Games after twelve seconds, on faec846, upright / sideways: Dispatcher 3,130 / 5,377 · Under the clock 3,776 / 3,730 · Trolley 3,644 / 3,945 (434 / 462 calls) · Announcer 3,022 / 3,159 · Technician 2,617 / 2,939 (559 calls sideways) before finding 5 · Help desk 2,562 / 3,143 (430 / 455 calls) · Earworm 2,503 / 2,995 · Conductor 2,346 / 2,736 · Driver 2,229 / 2,618 · Two by two 2,189 / 3,027 · Station manager 1,911 / 2,184 · Signal box 1,780 / 2,074 · Shunter 1,477 / 1,400 · Night shift 1,381 / 1,745 · The cake 1,002 / 1,219.

**Script** is no problem: .2 to 1.5 ms for an ordinary frame, simulation included, in every view and game measured (first version .2 to .9).

### Done: big things in pieces (`src/tile.js`)
The station, the districts and the forests were single objects of up to 800 metres; one corner in sight, or in the shadow map, drew all of it. They are now cut into cells. Compared pixel by pixel by day, on a winter night and in autumn, upright and sideways: identical (cab .06% of pixels). It saves 6 to 21% of the triangles in the table and costs 24 to 59 more draw calls. Upright the views stay under 350 calls, but Trolley and Help desk do not.

### Still worth doing, cheapest first
Sizes are what the thing costs now, so the most that can be won.
1. **Shadows of people close by from the simpler body.** `src/people.js`: the near body has 3,511 triangles, the far one 356. On a platform sideways the near shadows alone are 1,043 of 5,377 thousand; nine tenths of that would go. The shadow of a person differs by a finger's width.
2. **Simpler bicycles beyond about 90 metres, without shadow.** `src/town/lifekit.js`, `life.js`: over 1,000 triangles each, 107 + 107 thousand in nearly every view near the hall, for about 95 parked bicycles.
3. **No shadow for the smallest people** (`crowd.tiny`, 182 triangles each): 181 thousand in the opening view, 363 in the trolley. Leave out those only a few pixels high altogether.
4. **Parked cars further away as simple boxes** (`src/carpark.js`): 93 + 93 thousand in nearly every view.
5. **Ground of the valley** (`wd.terr`), 166 thousand triangles, never culled before; now in pieces.
None of these five was built or tried here except the last.

## Tools (`tools/break/`)
`run.cjs` one game played, left or mishandled · `all.sh` every game of `list.txt`, three at a time, can be interrupted · `sum.py` only what is not normal · `cost.cjs` triangles and calls by owner · `hitch.cjs` slowest frames and what they did · `leak.cjs` · `overtaken.mjs`, `foot.mjs`, `aboard.mjs` for the simulation.

## Not tested
A real phone: frame rate, heat, memory of the browser, sound, vibration. Memory was only counted in geometries, textures and programs. Safari and Firefox. More than about six minutes of play in one go.
