# Break: what was tested, what broke, what it costs
By `breaker`, who built none of the games. Software-drawn browser on four cores: triangles, draw calls and script time are measured, the frame rate of a phone, sound and vibration are not.

## Result
| Test | Commit | Result |
|---|---|---|
| `simtest`: moments, sweep 0 to 3, shows, games, day, town | fe393e2 | all pass |
| `gametest`, 30 more seeds at six times of day | b328ca4 | no crash, no stuck train; two false alarms, corrected in the test |
| `standtest`: every car can be walked | 0d50289 | pass |
| 89 games, levels and scenes with the autopilot at .9 and .3, one size each | 8840c5f, unfinished and failed ones again on faec846 | all reach the end; no page or console errors in any full game |
| The same 96 (with the newer ones), good and bad player, 192 runs | 4883ea1 | pass: all reach the end without errors. Only `mgr_day` started alone fails, it needs its game around it; Cold start and Two halves found no sleeping train at a quarter past five and ended at once (both pass at night, on faec846) |
| Each left by the real buttons at three random moments, then five minutes of railway, 96 runs | 4883ea1, two again on fe3635b | 93 pass and leave nothing behind; `mgr_day` as above; two showed finding 1 and pass on the fixed version |
| Clumsy thumbs for a minute each, 96 runs: 18,222 touches, 572 turns of the phone, 880 pauses | 4883ea1 | pass: no game broke, nobody was stuck, nothing left behind (`mgr_day` as above) |
| Smoke test, 73 games and levels in one page, both shapes | 4977f85 | pass (in two parts; my time limit cut the first) |
| Main menu: every page looked at, then mishandled for a minute (taps, back, turning, close and reopen, games started and left), both shapes | 9e1688d | pass: 1,285 touches, 33 turns, 21 games left, no error, no dead end. One wish: the switches in Settings are 34 pixels high, small for a thumb |
| A long sitting (`sit.cjs`): 34 minutes of play in two runs of 20 and 14, menu, every game for 15 s, station, inside trains | main after 8ecf671 | pass in the second run: no error; memory level, shapes level off once every game was visited. The first run reached 20 minutes, its error list was cut off by a time limit |
| Twelve games one after another, then again | faec846 | no leak: second round flat (first 8 games of it; my time limit ended the run) |
| Clean copy: clone, `npm ci`, both builds, one game in each | fe393e2 | pass: Driver and Conductor played to the end; the small build is 2.4 MB, .9 MB packed |

## Findings, most serious first
1. **The station could freeze for good.** Fixed in main (fe3635b). The menu or a game has the camera on a train, its journey ends meanwhile, and back in the station the info bar asks for a train that is gone. The error stopped the loop, because three.js asks for the next picture only after the present one. `node tools/break/gone.cjs`. `carbar()` in `src/main.js` lets go of the train, and the loop in `src/engine.js` survives a bad picture. Found by 2 of 96 leaving runs.
2. **A waiting train was overtaken for ever.** Fixed in main (73a3910). RB 6206 stood 200 s overdue while later trains of its line left, without any job taken. `node tools/break/overtaken.mjs 0` (also 1, 2). Cause: in `src/sim/trains.js` the block ahead went to whoever was asked first in the tick it fell free.
3. **A crash when a train ended out of sight with somebody in its door.** Fixed in main since 7d44004. `node tools/break/foot.mjs` crashes three times out of three without the guard in `boarded()` (`src/sim/onboard.js`): the person was put into a train whose slot was already empty.
4. **Looking at the depot threw an error in every picture** (main from 3c43a78 until 22305cf): the new passengers were to be seated in the shunting engine.
5. **The picture cost too much** (next chapter): up to 5.6 million triangles, half of it for shadows. Mostly cut.
6. **Short freezes.** Longest single frames of script on this machine; a phone is likely slower.
   - Driver: .7 to .9 s at the start, looking for a place for the glass of water. Fixed here (`src/play/drive/glass.js`): same place in every cab, .01 to .3 s. Another .07 s builds the cab.
   - Conductor and Trolley: .2 to .4 s in the middle of play when the first passenger is seen close up (`bodyGeo`, `makeHead` in `src/play/crew/person.js`, about .14 to .22 s) together with the first cut-open car (`_cutPools` in `src/trains.js`, .12 s). Now built ahead: people in small pieces (`src/chores.js`), carriages behind the loading picture.
   - Jumping the calendar takes .3 to .7 s, but in the dark.
7. **The whole station was drawn behind the technician's opaque bench**, 2.6 million triangles nobody sees. Fixed here for every table with a background (`src/play/kit.js`, `E.covered`).
8. **"Start again" in the pause menu forgot the chosen level.** Fixed here (`src/play/kit.js`).
9. **A single scene crashed when no fitting train was there, and its "Play again" did nothing.** Fixed here: it waits up to 40 s for a train. Only tests start single scenes; `mgr_day` still needs its game around it.
10. **Scores where the robot or the scale is wrong** (first matrix, 8840c5f): Trolley 3 gave 0 stars to the good player, Trolley 2 as well; The cake, rush and change, 0 stars for the good one and 1 for the bad one; Dispatcher 2 and four levels of the signal box do not tell careful from careless. In the last matrix (4883ea1) two are left: The cake, rush, gives 0 stars to the good and the bad player, and Signal out alone gives the good player .34 and the bad one .67.
11. **After an early departure from the game the station keeps the game's day** in the first matrix (snow after Dispatcher 2 and 4, Announcer 4, Signal box snow). Closing the menu now goes back to the day before (ddac18c).

## What a picture costs
Thousands of triangles (picture plus shadow) and draw calls, on the evening of a working day, upright 412x915 / sideways 915x412. "Before" is the state in front of the five cuts and before every train had its real passengers (branch at 61b71b8); "now" is 4883ea1, with real passengers in every train.

| View | First version, upright | Before | Now |
|---|---|---|---|
| Opening view | 2,887 (144) | 3,121 (317) / 3,650 (366) | 2,865 (318) / 3,192 (371) |
| Hall at rush hour | 2,583 (114) | 2,900 (248) / 3,592 (282) | 2,922 (285) / 3,577 (335) |
| Among the people in the hall | 3,082 (112) | 3,378 (245) / 4,682 (288) | 3,546 (280) / 4,094 (339) |
| Platform | 2,671 (126) | 2,831 (248) / 3,208 (267) | 3,121 (304) / 3,583 (319) |
| Town, low | 2,721 (138) | 3,069 (293) / 3,879 (353) | 2,843 (310) / 3,445 (372) |
| Dispatcher | not there | 3,427 (314) / 5,625 (346) | 3,172 (327) / 3,663 (351) |

The real passengers cost .3 to .8 million here; with their switch in Settings off, the hall was 2,646 / 3,102, the people in the hall 2,902 / 3,342 and the platform 2,578 / 2,815 (measured before they were added, with the cuts).

Other games now, after twelve seconds: Announcer 3,266 (481) / 3,463 (477) · Trolley 3,198 (492) / 3,271 (488) · Conductor 3,128 (374) / 3,417 (454) · Under the clock 2,717 / 3,513 · Help desk 2,373 (439) / 2,716 (483) · Earworm 2,369 / 2,657 · Night attendant 2,356 / 2,769 (385) · Station manager 2,164 / 1,884 · Driver 2,144 / 2,619 · Two by two 2,072 / 2,111 · Signal box 1,835 / 2,203 · Night shift 1,575 / 1,964 · Shunter 1,432 / 1,637 · The cake 1,118 / 1,355 · Technician 79 / 86 (the station behind the bench is not drawn).

**The limits** are 3.5 million upright and 4.5 sideways; the owner's phone draws this very smoothly. Everything measured keeps them, except the people in the hall upright, 1% over; the platform comes close when a train is full.

**Script** is no problem: .2 to 1.5 ms for an ordinary frame, simulation included.

### What was cut
1. Big things in pieces (`src/tile.js`): identical pictures.
2. People by the real height of the screen. The crowd assumed 900 pixels, also on a phone lying on its side with 412: 300 people had the finest body at half the intended size. That was the largest single item, up to 2 million triangles for the Dispatcher.
3. Shadows of people from the next simpler body; the smallest people are a few boxes with a little over 60 triangles, and below 2.5 pixels they are left out.
4. Bicycles beyond 85 metres and cars beyond 55 in a simple shape.
5. Closed carriages with real passengers throw the shadow of the plain shell.
Compared side by side, upright by day and by night, sideways by day and in snow. Pixel by pixel at most 1.3% differ, on carriages at the edges of shadows (in snow every flake falls elsewhere, so only the eye can judge: no difference seen).

### Freezes
Conductor, worst frame in play: 183 to 79 ms; Dispatcher 84 to 38 ms (one run each on a quiet machine, before the interiors moved behind the loading picture).

### Quality by itself (`src/quality.js`)
The old rule could never climb back on a 60 Hz screen: it waited for frames under 12.5 ms. Now it judges whole seconds, goes down in seven steps, tries one step up after a good while and waits twice as long after a failure. Nine make-believe phones (`node tools/break/quality.mjs`): fast ones are left alone, slow ones reach 60 pictures a second, one that gets hot comes back, one that saves power gets its quality back after a trial of about twenty seconds. In the real page all steps down and back were seen. Not tried on a real phone.

### How many people could it carry?
Bookings for every train times 1.5 and 2 and the caps raised, on a private copy (not built in). Rush hour on a Tuesday, 17:25. Trains stay as they are, so they fill up to 1.8 times their seats.

| | Today | 1.5 times | Twice |
|---|---|---|---|
| People at once | 3,174 | 4,451 | 5,529 |
| of them aboard / in town / in hall and on platforms | 918 / 706 / 1,550 | 1,642 / 711 / 2,098 | 1,720 / 729 / 3,080 |
| Simulation, one tick (ten a second) | 3.7 ms | 4.4 ms | 4.9 ms |
| The slowest ticks (1 in 100) | 15 ms | 17 ms | 16 ms |
| Building the simulation at the start | 2.3 s | 2.7 s | 3.2 s |
| Script for one picture, hall sideways | 1.6 ms | 2.0 ms | 2.5 ms |
| Triangles: opening view | 2,865 / 3,192 | 2,988 / 3,331 | 3,099 / 3,461 |
| Hall | 3,057 / 3,697 | 3,117 / 3,827 | 3,178 / 3,949 |
| Among the people | 3,465 / 4,204 | 3,585 / 4,443 | 3,801 / 4,652 |
| Platform | 3,518 / 3,820 | 3,594 / 3,921 | 3,619 / 3,990 |
| Punctual, delay, contentment | 85%, 2.6 min, .74 | 85%, 2.7, .74 | 85%, 2.6, .74 |

Times on this machine while other tests ran; read them against each other, not as phone times. (Triangles of today differ from the table above because a little more time had passed.)
- **People are cheap.** Twice as many cost 60 to 450 thousand triangles, no draw call and about one millisecond. The town and the building cost far more than the crowd.
- Against the limits of 3.5 and 4.5 million: upright, the platform is at the limit today, 3% over with either number; among the people 2% over at 1.5 times and 9% at twice, sideways 3% at twice. Hall and opening view always fit.
- **What stands in the way:** `MAX` = 6,144 places for people (`src/sim/motion.js`), of which 5,608 were used at the peak with twice as many: beyond that it has to grow. The cap of 3,600 plus the town is set in `src/sim/index.js` and again every second in `src/sim/town.js`. Trains are limited to 1.08 times their seats (`src/sim/timetable.js`).
- Nobody got stuck in that minute. A whole day with more people was not run, nor what queues and gates do with it; only one minute was watched.

### Still worth doing
1. Draw calls of Trolley, Help desk, Announcer and Conductor sideways (430 to 490): many small parts on the table that could be one.
2. The town: 500 to 1,400 thousand triangles in most views, half of it shadow. Trees 300 metres away have 650 to 920 each. Only needed for weaker phones.

## Tools (`tools/break/`)
`run.cjs` one game played, left or mishandled · `all.sh` every game of `list.txt`, three at a time, can be interrupted · `sum.py` only what is not normal · `cost.cjs` triangles and calls by owner · `menu.cjs` the main menu · `hitch.cjs` slowest frames and what they did · `leak.cjs` · `overtaken.mjs`, `foot.mjs`, `aboard.mjs` for the simulation · `quality.mjs` · `more.mjs` (what more people cost).

## Not tested
A real phone: frame rate, heat, memory of the browser, sound, vibration. Memory was only counted in geometries, textures and programs. Safari and Firefox. More than about six minutes of play in one go.
