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
3. **Looking at the depot threw an error in every picture** (main from 3c43a78 until 22305cf): the new passengers were to be seated in the shunting engine.
4. **The picture cost too much** (next chapter): up to 5.6 million triangles, half of it for shadows. Mostly cut.
5. **Short freezes.** Longest single frames of script on this machine; a phone is likely slower.
   - Driver: .7 to .9 s at the start, looking for a place for the glass of water. Fixed here (`src/play/drive/glass.js`): same place in every cab, .01 to .3 s. Another .07 s builds the cab.
   - Conductor and Trolley: .2 to .4 s in the middle of play when the first passenger is seen close up (`bodyGeo`, `makeHead` in `src/play/crew/person.js`, about .14 to .22 s) together with the first cut-open car (`_cutPools` in `src/trains.js`, .12 s). Now built ahead: people in small pieces (`src/chores.js`), carriages behind the loading picture.
   - Jumping the calendar takes .3 to .7 s, but in the dark.
6. **The whole station was drawn behind the technician's opaque bench**, 2.6 million triangles nobody sees. Fixed here for every table with a background (`src/play/kit.js`, `E.covered`).
7. **"Start again" in the pause menu forgot the chosen level.** Fixed here (`src/play/kit.js`).
8. **A single scene crashed when no fitting train was there, and its "Play again" did nothing.** Fixed here: it waits up to 40 s for a train. Only tests start single scenes; `mgr_day` still needs its game around it.
9. **Scores where the robot or the scale is wrong** (first matrix, 8840c5f; several of these games were changed since): Trolley 3 gave 0 stars to the good player, Trolley 2 as well; The cake, rush and change, 0 stars for the good one and 1 for the bad one; Dispatcher 2 and four levels of the signal box do not tell careful from careless.
10. **After an early departure from the game the station keeps the game's day** in the first matrix (snow after Dispatcher 2 and 4, Announcer 4, Signal box snow). Closing the menu now goes back to the day before (ddac18c).

## What a picture costs
Thousands of triangles (picture plus shadow) and draw calls, on the evening of a working day, upright 412x915 / sideways 915x412. "Before" is the state in front of the five cuts and before every train had its real passengers (branch at 61b71b8); "now" is 5d78ebe, with real passengers in every train.

| View | First version, upright | Before | Now |
|---|---|---|---|
| Opening view | 2,887 (144) | 3,121 (317) / 3,650 (366) | 2,841 (316) / 3,158 (367) |
| Hall at rush hour | 2,583 (114) | 2,900 (248) / 3,592 (282) | 2,924 (284) / 3,302 (322) |
| Among the people in the hall | 3,082 (112) | 3,378 (245) / 4,682 (288) | 3,524 (276) / 3,693 (351) |
| Platform | 2,671 (126) | 2,831 (248) / 3,208 (267) | 3,109 (302) / 3,411 (325) |
| Town, low | 2,721 (138) | 3,069 (293) / 3,879 (353) | 2,843 (308) / 3,298 (352) |
| Dispatcher | not there | 3,427 (314) / 5,625 (346) | 3,159 (327) / 3,650 (351) |

The real passengers cost .1 to .4 million here; with their switch in Settings off, the hall was 2,646 / 3,102, the people in the hall 2,902 / 3,342 and the platform 2,578 / 2,815 (measured before they were added, with the cuts).

Other games now, after twelve seconds: Announcer 3,266 (479) / 3,120 (430) · Trolley 3,187 (489) / 3,619 (559) · Under the clock 2,802 / 3,625 · Conductor 2,067 / 3,368 (436) · Earworm 2,409 / 2,671 · Help desk 2,369 (439) / 2,690 (457) · Station manager 2,163 / 2,019 · Driver 2,122 / 2,451 · Night attendant 2,084 / 2,753 · Two by two 2,068 / 2,122 · Signal box 1,808 / 2,086 · Night shift 1,551 / 1,940 · Shunter 1,409 / 1,605 · The cake 1,093 / 1,322 · Technician 79 / 86 (the station behind the bench is not drawn).

**Over the goal** (3.0 million upright, 3.5 sideways, 350 calls): people in the hall, platform, Dispatcher, Announcer and Trolley, by 4 to 18%; calls in Trolley, Help desk, Announcer and Conductor sideways.

**Script** is no problem: .2 to 1.5 ms for an ordinary frame, simulation included.

### What was cut
1. Big things in pieces (`src/tile.js`): identical pictures.
2. People by the real height of the screen. The crowd assumed 900 pixels, also on a phone lying on its side with 412: 300 people had the finest body at half the intended size. That was the largest single item, up to 2 million triangles for the Dispatcher.
3. Shadows of people from the next simpler body; the smallest people are a few boxes with a little over 60 triangles, and below 2.5 pixels they are left out.
4. Bicycles beyond 85 metres and cars beyond 55 in a simple shape.
5. Closed carriages with real passengers throw the shadow of the plain shell; their inside is drawn as far as the height of the screen allows.
Compared side by side by day at a quarter past five; the last one also pixel by pixel (at most .8% differ, at the edges of shadows). Night and snow were compared only for the first.

### Freezes
Conductor, worst frame in play: 183 to 79 ms; Dispatcher 84 to 38 ms (one run each on a quiet machine, before the interiors moved behind the loading picture).

### Quality by itself (`src/quality.js`)
The old rule could never climb back on a 60 Hz screen: it waited for frames under 12.5 ms. Now it judges whole seconds, goes down in seven steps, tries one step up after a good while and waits twice as long after a failure. Nine make-believe phones (`node tools/break/quality.mjs`): fast ones are left alone, slow ones reach 60 pictures a second, one that gets hot comes back, one that saves power gets its quality back after a trial of about twenty seconds. In the real page all steps down and back were seen. Not tried on a real phone.

### Still worth doing
1. The town: 500 to 1,400 thousand in most views, half of it shadow. Trees 300 metres away have 650 to 920 triangles each.
2. A simpler inside for carriages beyond 40 metres: a high-speed coach costs about 36 thousand triangles.
3. Draw calls of Trolley and Help desk: many small parts on the table that could be one.

## Tools (`tools/break/`)
`run.cjs` one game played, left or mishandled · `all.sh` every game of `list.txt`, three at a time, can be interrupted · `sum.py` only what is not normal · `cost.cjs` triangles and calls by owner · `hitch.cjs` slowest frames and what they did · `leak.cjs` · `overtaken.mjs`, `foot.mjs`, `aboard.mjs` for the simulation · `quality.mjs`.

## Not tested
A real phone: frame rate, heat, memory of the browser, sound, vibration. Memory was only counted in geometries, textures and programs. Safari and Firefox. More than about six minutes of play in one go.
